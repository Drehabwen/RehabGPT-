#!/usr/bin/env python3
"""
生成符合中国版权保护中心计算机软件著作权申报标准的源代码文档
软件名称：儿童脊柱健康 AI 陪伴助手系统 V1.0（小柱 Agent）
"""

import os
import sys

# ============================================================
# 配置
# ============================================================
SOFTWARE_NAME = "儿童脊柱健康 AI 陪伴助手系统 V1.0"
PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))

# 需要包含的源代码文件（相对 PROJECT_ROOT）
SOURCE_FILES = [
    # ---- 前端入口 ----
    "src/main.tsx",
    "src/App.tsx",
    # ---- 核心 Store（Zustand 状态管理） ----
    "src/chatbot/store/agentCoreSlice.ts",
    "src/chatbot/store/agentLLMSlice.ts",
    "src/chatbot/store/agentReportSlice.ts",
    "src/chatbot/store/agentToolSlice.ts",
    "src/chatbot/store/agentTypes.ts",
    "src/chatbot/store/useAgentStore.ts",
    "src/chatbot/store/useChatbotStore.ts",
    "src/chatbot/store/useScaleStore.ts",
    # ---- 对话引擎 ----
    "src/chatbot/constants/branches.ts",
    "src/chatbot/constants/flow.ts",
    "src/chatbot/constants/questions.ts",
    "src/chatbot/types.ts",
    # ---- 提示词系统 ----
    "src/chatbot/prompts/index.ts",
    "src/chatbot/prompts/riskMessages.ts",
    "src/chatbot/prompts/adaptiveSystemPrompt.ts",
    "src/chatbot/prompts/corePersona.ts",
    "src/chatbot/prompts/clinicalCore.ts",
    # ---- 工具函数 ----
    "src/chatbot/utils/agentChatService.ts",
    "src/chatbot/utils/riskCalculator.ts",
    "src/chatbot/utils/followupStorage.ts",
    "src/chatbot/utils/rehabGuidance.ts",
    "src/chatbot/utils/reportInterpreter.ts",
    "src/chatbot/utils/contextWindow.ts",
    "src/chatbot/utils/responseCache.ts",
    "src/chatbot/utils/tokenCounter.ts",
    # ---- 上下文工程 ----
    "src/context/ChildContextStore.ts",
    "src/context/types.ts",
    "src/context/updateRules.ts",
    "src/context/intentRouter.ts",
    "src/context/injectionEngine.ts",
    "src/context/extractionService.ts",
    "src/context/index.ts",
    "src/context/useChildContext.ts",
    # ---- 对话组件 ----
    "src/chatbot/components/AppLayout.tsx",
    "src/chatbot/components/ChatInput.tsx",
    "src/chatbot/components/ChatMessage.tsx",
    "src/chatbot/components/ChatOptions.tsx",
    "src/chatbot/components/ChatSlider.tsx",
    "src/chatbot/components/ChatTyping.tsx",
    "src/chatbot/components/ChatWindow.tsx",
    "src/chatbot/components/ErrorBoundary.tsx",
    "src/chatbot/components/ToolConfirmCard.tsx",
    "src/chatbot/components/ScaleInteractionCard.tsx",
    "src/chatbot/components/ScaleForm.tsx",
    "src/chatbot/components/ChildHealthHeader.tsx",
    # ---- 结果展示 ----
    "src/chatbot/components/RiskGauge.tsx",
    "src/chatbot/components/RiskResult.tsx",
    # ---- 业务页面 ----
    "src/pages/ChatPage.tsx",
    "src/pages/LoginPage.tsx",
    "src/pages/ResultPage.tsx",
    "src/pages/TrackingPage.tsx",
    "src/pages/ScalesPage.tsx",
    "src/pages/PrescriptionsPage.tsx",
    # ---- 页面级 Hooks ----
    "src/pages/hooks/useChatPageData.ts",
    "src/pages/hooks/useAssessmentSummary.ts",
    "src/pages/hooks/useTreatmentPlan.ts",
    # ---- 首页卡片组件 ----
    "src/components/assistant/BottomNavUnified.tsx",
    "src/components/assistant/ChildProfileHeader.tsx",
    "src/components/assistant/LastScreeningResult.tsx",
    "src/components/assistant/TodayActions.tsx",
    "src/components/assistant/WeeklyCheckIn.tsx",
    "src/components/assistant/XiaozhuAdvice.tsx",
    "src/components/assistant/XiaozhuGreeting.tsx",
    # ---- 康复师工作台组件 ----
    "src/components/clinical/AssessmentModuleCard.tsx",
    "src/components/clinical/ClinicalTaskCard.tsx",
    "src/components/clinical/PatientContextBar.tsx",
    "src/components/clinical/PatientQueueCard.tsx",
    "src/components/clinical/RiskRadarCard.tsx",
    "src/components/layout/AppShell.tsx",
    "src/components/layout/PageHeader.tsx",
    "src/components/layout/SectionHeader.tsx",
    "src/components/layout/SidebarNav.tsx",
    "src/components/report/DataCompletenessCard.tsx",
    "src/components/report/MetricDelta.tsx",
    "src/components/report/ReportModuleCard.tsx",
    "src/components/report/ReportStatusPanel.tsx",
    "src/components/report/TrendMiniChart.tsx",
    "src/components/ui/Button.tsx",
    "src/components/ui/Card.tsx",
    "src/components/ui/Chip.tsx",
    "src/components/ui/EmptyStateActionPanel.tsx",
    "src/components/ui/Progress.tsx",
    # ---- 追踪打卡 ----
    "src/tracking/store/useTrackingStore.ts",
    "src/tracking/types.ts",
    "src/tracking/components/DailyTrackingForm.tsx",
    "src/tracking/components/TrackingDashboard.tsx",
    # ---- API 层 ----
    "src/api/prescriptionApi.ts",
    "src/api/scaleApi.ts",
    "src/types/screening.ts",
    # ---- 病种页面（康复工作台附加页面） ----
    "src/pages/assessment/AssessmentPage.tsx",
    "src/pages/dashboard/DashboardPage.tsx",
    "src/pages/data-center/DataCenterPage.tsx",
    "src/pages/reports/ReportsPage.tsx",
]


def collect_code_lines():
    """收集所有源代码行，返回列表[(file_path, code_lines)]"""
    all_files = []
    for rel_path in SOURCE_FILES:
        abs_path = os.path.join(PROJECT_ROOT, rel_path)
        if not os.path.exists(abs_path):
            print(f"  [跳过] 文件不存在: {rel_path}")
            continue
        with open(abs_path, "r", encoding="utf-8", errors="replace") as f:
            raw = f.read()
        lines = raw.split("\n")
        all_files.append((rel_path, lines))
        print(f"  [已读] {rel_path} ({len(lines)} 行)")
    return all_files


def generate_docx(all_files, output_path):
    """生成符合软著标准的 Word 文档"""
    try:
        from docx import Document
        from docx.shared import Pt, Cm, Inches, RGBColor
        from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
        from docx.oxml.ns import qn
        from docx.oxml import OxmlElement
    except ImportError:
        print("\n错误: 需要 python-docx 库。请运行: pip install python-docx")
        sys.exit(1)

    doc = Document()

    # ---- 页面设置：A4 ----
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(1.5)
    section.bottom_margin = Cm(1.5)
    section.left_margin = Cm(1.8)
    section.right_margin = Cm(1.2)

    # ---- 设置默认字体为等宽字体 ----
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Courier New"
    font.size = Pt(7.5)
    style.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")

    # 段落格式：紧凑行距
    pf = style.paragraph_format
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)
    pf.line_spacing = Pt(10.5)

    # ---- 设置页眉 ----
    header = section.header
    header.is_linked_to_previous = False
    header_para = header.paragraphs[0]
    header_para.paragraph_format.space_before = Pt(0)
    header_para.paragraph_format.space_after = Pt(4)

    # 页眉左侧：软件全称+版本号
    run_left = header_para.add_run(SOFTWARE_NAME)
    run_left.font.size = Pt(8)
    run_left.font.name = "宋体"
    run_left.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")

    # 页眉右侧：页码（使用 Word 域代码）
    header_para.paragraph_format.tab_stops.add_tab_stop(Cm(18.0), WD_TAB_ALIGNMENT.RIGHT)

    run_tab = header_para.add_run("\t")
    run_page = header_para.add_run()
    fldChar1 = OxmlElement("w:fldChar")
    fldChar1.set(qn("w:fldCharType"), "begin")
    run_page._r.append(fldChar1)

    instrText = OxmlElement("w:instrText")
    instrText.set(qn("xml:space"), "preserve")
    instrText.text = " PAGE "
    run_page._r.append(instrText)

    fldChar2 = OxmlElement("w:fldChar")
    fldChar2.set(qn("w:fldCharType"), "end")
    run_page._r.append(fldChar2)

    run_page.font.size = Pt(8)
    run_page.font.name = "宋体"
    run_page.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")

    # ---- 写入源代码内容 ----
    all_lines = []
    for rel_path, code_lines in all_files:
        all_lines.append(f"// ====== {rel_path} ======")
        all_lines.extend(code_lines)

    LINES_PER_PAGE = 65
    total_lines = len(all_lines)
    page_num = 0
    idx = 0

    while idx < total_lines:
        page_num += 1
        chunk = all_lines[idx : idx + LINES_PER_PAGE]
        idx += LINES_PER_PAGE

        for line in chunk:
            para = doc.add_paragraph()
            para.paragraph_format.space_before = Pt(0)
            para.paragraph_format.space_after = Pt(0)
            para.paragraph_format.line_spacing = Pt(10.5)
            run = para.add_run(line if line.strip() else " ")
            run.font.name = "Courier New"
            run.font.size = Pt(7.5)
            run.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")

    # ---- 保存 ----
    doc.save(output_path)
    print(f"\n✅ 文档已生成: {output_path}")
    print(f"   总页数: {page_num}")
    print(f"   总代码行数: {total_lines}")
    print(f"   包含文件数: {len(all_files)}")


def main():
    print("=" * 60)
    print(f"  软件著作权源代码文档生成器")
    print(f"  软件名称: {SOFTWARE_NAME}")
    print("=" * 60)

    print("\n[1/2] 收集源代码文件...")
    all_files = collect_code_lines()

    if not all_files:
        print("错误: 未找到任何源代码文件！")
        sys.exit(1)

    output_path = os.path.join(PROJECT_ROOT, f"{SOFTWARE_NAME}_源代码文档.docx")
    print(f"\n[2/2] 生成 Word 文档 → {output_path}")
    generate_docx(all_files, output_path)


if __name__ == "__main__":
    main()
