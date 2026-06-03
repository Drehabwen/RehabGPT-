/**
 * Agent LLM Slice — LLM 集成 + 自由文本对话
 *
 * 改进点：
 * 1. 使用结构化上下文模型 + 意图路由 + 动态注入（~200-570 tokens）
 * 2. Token 感知的历史消息截断
 * 3. 对话后异步要点提取（闭环回写 ChildContext）
 */
import { nanoid } from 'nanoid';
import type { ChatMessage } from '../types';
import type { AgentState, AgentToolId } from './agentTypes';
import {
  sendChatMessageStream,
  checkLLMAvailable,
  shouldFallback,
  resetFailureCount,
  type PatientContext,
} from '../utils/agentChatService';
// 新上下文工程
import {
  shouldExtract,
  scheduleExtraction,
  assembleFreeChatContext,
} from '../../context';
import { countTokens } from '../utils/tokenCounter';
import { buildLLMMessages, getTruncationStats } from '../utils/contextWindow';
import { responseCache } from '../utils/responseCache';
import { consolidateSessionIfNewDay } from './agentLLMSlice.consolidate';

// ── Slice 类型 ──
export interface AgentLLMSlice {
  checkLLMStatus: () => Promise<boolean>;
  resetLLMStatus: () => void;
  sendFreeTextStream: (text: string) => Promise<void>;
  executeToolFromLLM: (toolId: string, reason?: string) => void;
}

export function createAgentLLMSlice(
  set: (partial: Partial<AgentState> | ((s: AgentState) => Partial<AgentState>)) => void,
  get: () => AgentState,
): AgentLLMSlice {
  return {
    // ── LLM 状态检测 ──
    checkLLMStatus: async () => {
      const available = await checkLLMAvailable();
      set({ llmAvailable: available });
      return available;
    },

    resetLLMStatus: () => {
      resetFailureCount();
      set({ llmAvailable: true, llmProcessing: false });
      console.log('[AgentStore] LLM status reset');
    },

    // ── 发送自由文本到 LLM（WebSocket 流式） ──
    sendFreeTextStream: async (text) => {
      try {
        await consolidateSessionIfNewDay(
          get().messages,
          get().patientName,
          get().lastAssessmentSummary,
          set,
        );

        const state = get();
        const { patientName, hasDueReminder } = state;

        if (shouldFallback()) {
          set({ llmAvailable: false });
        }

        if (!state.llmAvailable) {
          // 快速重试一次健康检查（可能异步检测尚未完成）
          const rechecked = await checkLLMAvailable().catch(() => false);
          if (rechecked) {
            set({ llmAvailable: true });
          } else {
            get().advanceStep(text);
            return;
          }
        }

        // 本地缓存命中 — 即时响应
        const cachedResponse = responseCache.get(text);
        if (cachedResponse) {
          const botMsgId = nanoid(8);
          const userMsg: ChatMessage = {
            id: nanoid(8),
            role: 'user',
            text,
            timestamp: Date.now(),
          };
          set((s) => ({
            llmProcessing: false,
            messages: [
              ...s.messages,
              userMsg,
              { id: botMsgId, role: 'bot', text: cachedResponse, timestamp: Date.now() },
            ],
          }));
          return;
        }

        const botMsgId = nanoid(8);
        const userMsg: ChatMessage = {
          id: nanoid(8),
          role: 'user',
          text,
          timestamp: Date.now(),
        };
        set((s) => ({
          llmProcessing: true,
          messages: [
            ...s.messages,
            userMsg,
            { id: botMsgId, role: 'bot', text: '', timestamp: Date.now() },
          ],
        }));

        // Phase B: 新上下文工程 — 意图路由 + 动态注入
        // 如果上下文工程失败，降级到简单模式
        let systemPrompt: string;
        let userMessage: string;
        let patientContext: PatientContext;
        let llmMessages: Array<{ role: 'system' | 'user' | 'assistant' | 'tool'; content: string }>;
        let intentLabel = 'chat';

        try {
          const childCtx = useChildContextStore.getState().context;
          const assembledContext = assembleFreeChatContext(text, childCtx);
          systemPrompt = assembledContext.systemPrompt;
          userMessage = assembledContext.userMessage || text;
          intentLabel = assembledContext.intent || 'chat';

          // Token 感知的消息构建
          llmMessages = buildLLMMessages(
            systemPrompt,
            state.messages,
            userMessage,
          );

          // 调试：记录 token 使用情况和截断统计
          const systemTokens = countTokens(systemPrompt);
          const stats = getTruncationStats(state.messages, llmMessages.slice(1, -1) as unknown as ChatMessage[]);
          console.log(`[LLM] Intent: ${intentLabel} | System: ${systemTokens}t | History: ${stats.originalCount}→${stats.truncatedCount} msgs`);

          patientContext = {
            name: assembledContext.snapshot.identity.displayName,
            age: assembledContext.snapshot.identity.age,
            hasHistory: state.hasHistory,
            hasDueReminder,
            riskLevel: assembledContext.snapshot.clinical.assessment?.riskLevel ?? null,
            lastAssessmentSummary:
              assembledContext.snapshot.clinical.assessment?.summaryText ?? state.lastAssessmentSummary,
          };
        } catch (ctxErr) {
          // 上下文工程失败时降级：构造一个简单的 system prompt 和 messages
          console.warn('[AgentStore] Context assembly failed, falling back to simple mode:', ctxErr);
          const fallbackSystemPrompt =
            `你是小柱，儿童脊柱康复小助手，用温暖简单的话和家长聊天。不做医学诊断，只说"筛查风险"。` +
            `家长相关信息：${state.patientName ? `服务对象：${state.patientName}` + (state.patientAge ? `，${state.patientAge}岁` : '') : ''}`;
          systemPrompt = fallbackSystemPrompt;
          userMessage = text;

          llmMessages = buildLLMMessages(
            systemPrompt,
            state.messages,
            userMessage,
          );

          patientContext = {
            name: state.patientName || '孩子',
            age: state.patientAge,
            hasHistory: state.hasHistory,
            hasDueReminder,
            riskLevel: state.lastAssessmentSummary ? 'low' : null,
            lastAssessmentSummary: state.lastAssessmentSummary,
          };
        }

        // 捕获回复文本用于提取
        let streamedReplyText = '';

        sendChatMessageStream(
          {
            messages: llmMessages,
            patientContext,
            availableTools: state.suggestedTools as AgentToolId[],
            systemPrompt,
          },
          {
            onToken: (token) => {
              streamedReplyText += token;
              set((s) => ({
                messages: s.messages.map((m) =>
                  m.id === botMsgId ? { ...m, text: m.text + token } : m,
                ),
              }));
            },
            onDone: (result) => {
              resetFailureCount();
              const finalText = result.content || streamedReplyText;
              if (result.content) {
                responseCache.set(text, result.content);
              }
              set((s) => ({
                llmProcessing: false,
                messages: s.messages.map((m) =>
                  m.id === botMsgId
                    ? {
                        ...m,
                        text: finalText,
                        ...(result.toolCall ? { toolCall: result.toolCall } : {}),
                      }
                    : m,
                ),
              }));

              // Phase C: 异步要点提取（不阻塞对话）
              try {
                if (shouldExtract(text, finalText)) {
                  const childCtx = useChildContextStore.getState().context;
                  scheduleExtraction(text, finalText, childCtx);
                }
              } catch (extractErr) {
                console.warn('[AgentStore] Extraction scheduling failed (non-fatal):', extractErr);
              }
            },
            onError: (error) => {
              console.warn('[AgentStore] Stream error:', error);
              set((s) => ({
                llmProcessing: false,
                messages: s.messages.map((m) =>
                  m.id === botMsgId
                    ? { ...m, text: '小柱暂时无法连接，让我用另一种方式帮您。' }
                    : m,
                ),
              }));
              if (shouldFallback()) {
                set({ llmAvailable: false });
                get().advanceStep(text);
              }
            },
          },
        );
      } catch (err) {
        // 外层兜底：捕获所有未处理的异常，防止 UI 冻结
        console.error('[AgentStore] sendFreeTextStream unexpected error:', err);
        set((s) => {
          // 给用户一条友好的回复
          const lastMsg = s.messages[s.messages.length - 1];
          if (lastMsg && lastMsg.role === 'bot' && lastMsg.text === '') {
            // 替换那个空 bot 消息
            return {
              llmProcessing: false,
              messages: s.messages.map((m) =>
                m.id === lastMsg.id
                  ? { ...m, text: '小柱暂时无法连接，让我用另一种方式帮您。' }
                  : m,
              ),
            };
          }
          return { llmProcessing: false };
        });
        // 尝试规则引擎兜底
        try {
          get().advanceStep(text);
        } catch {
          // 彻底兜底
        }
      }
    },

    // ── 执行 LLM 请求的工具调用 ──
    executeToolFromLLM: (toolId, _reason) => {
      void _reason;
      const cleanId = toolId.replace(/^invoke_/, '');

      if (['vision3', 'rom', 'scales', 'comparison'].includes(cleanId)) {
        get().invokeTool(cleanId as AgentToolId);
      } else if (cleanId === 'psych') {
        get().invokeTool('psych');
      } else {
        console.warn('[AgentStore] Unknown LLM tool call:', toolId);
      }
    },
  };
}
