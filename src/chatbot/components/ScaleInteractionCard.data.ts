/** Scale templates and UI metadata for ScaleInteractionCard. */

import type { ScaleTemplate, ScaleFriendlyMeta } from './ScaleInteractionCard.types';

export const SCALE_TEMPLATES: Record<'SRS-22' | 'ODI' | 'VAS', ScaleTemplate> = {
  'SRS-22': {
    id: 'SRS-22',
    name: 'SRS-22 脊柱侧弯患者问卷',
    maxScore: 25,
    questions: [
      { id: 1, text: '在过去 6 个月中，您觉得背部的疼痛程度如何？', category: 'pain', options: [
        { score: 1, text: '极度疼痛 😢' }, { score: 2, text: '重度疼痛 😟' },
        { score: 3, text: '中度疼痛 😐' }, { score: 4, text: '轻度疼痛 🙂' },
        { score: 5, text: '完全无痛 😊' },
      ]},
      { id: 2, text: '因为背部原因，您的日常家务、学习等活动受限程度如何？', category: 'function', options: [
        { score: 1, text: '极度受限 🚫' }, { score: 2, text: '严重受限 ⚠️' },
        { score: 3, text: '中度受限 🔄' }, { score: 4, text: '轻微受限 👍' },
        { score: 5, text: '完全不受限 🏃‍♂️' },
      ]},
      { id: 3, text: '您如何评价自己穿衣服时的外观与体态形象？', category: 'self_image', options: [
        { score: 1, text: '非常不满意 😔' }, { score: 2, text: '不满意 😕' },
        { score: 3, text: '中立 😐' }, { score: 4, text: '满意 😊' },
        { score: 5, text: '非常满意 🌟' },
      ]},
      { id: 4, text: '在过去的一个月中，您有多少时间感到焦虑或情绪沮丧？', category: 'mental_health', options: [
        { score: 1, text: '几乎总是 😭' }, { score: 2, text: '经常如此 😰' },
        { score: 3, text: '有时如此 😶' }, { score: 4, text: '很少如此 🙂' },
        { score: 5, text: '从未如此 😆' },
      ]},
      { id: 5, text: '您对目前进行的脊柱侧弯针对性康复训练效果感到满意吗？', category: 'satisfaction', options: [
        { score: 1, text: '非常不满意 🛑' }, { score: 2, text: '不满意 📉' },
        { score: 3, text: '中立 ⚖️' }, { score: 4, text: '满意 📈' },
        { score: 5, text: '非常满意 🏆' },
      ]},
    ],
  },
  'ODI': {
    id: 'ODI',
    name: 'ODI 功能障碍指数量表',
    maxScore: 25,
    questions: [
      { id: 1, text: '背痛对您目前疼痛强度的影响程度：', category: 'pain', options: [
        { score: 1, text: '疼痛极度剧烈，无法忍受 😢' }, { score: 2, text: '疼痛很重，不吃药无法工作 😟' },
        { score: 3, text: '疼痛较重，但吃药可缓解 😐' }, { score: 4, text: '轻微疼痛，无需服药 🙂' },
        { score: 5, text: '完全没有背痛 😊' },
      ]},
      { id: 2, text: '背痛对您日常生活自理（洗漱、穿衣）的影响：', category: 'function', options: [
        { score: 1, text: '完全无法自理，需要他人全天照料 🚫' }, { score: 2, text: '非常困难，需要部分帮助 ⚠️' },
        { score: 3, text: '有些困难，动作缓慢但可独立完成 🔄' }, { score: 4, text: '轻度影响，偶尔需要注意姿势 👍' },
        { score: 5, text: '完全没有任何障碍，非常轻松 🏃‍♂️' },
      ]},
      { id: 3, text: '背痛对您提重物能力的影响：', category: 'function', options: [
        { score: 1, text: '完全无法提起任何地上的物品 ❌' }, { score: 2, text: '只能提起较轻物品，十分困难 🎒' },
        { score: 3, text: '可以提起中等重物，但会诱发疼痛 📦' }, { score: 4, text: '只能轻度限制提拿非常沉重的物品 💪' },
        { score: 5, text: '完全不受限，可提拿任何重物 🏋️‍♂️' },
      ]},
      { id: 4, text: '背痛对您社交生活（外出、游玩）的影响：', category: 'self_image', options: [
        { score: 1, text: '完全没有任何社交，被迫闭门不出 🏠' }, { score: 2, text: '社交受到严重限制，无法外出 🚷' },
        { score: 3, text: '社交有些许影响，只能局限于近处 🚶‍♂️' }, { score: 4, text: '社交基本无影响，但稍微缩短时间 🗺️' },
        { score: 5, text: '完全没有影响，社交生活极其丰富 🎉' },
      ]},
      { id: 5, text: '您对目前腰椎康复方案和自愈信心的情绪状态：', category: 'mental_health', options: [
        { score: 1, text: '极度焦虑恐慌，感觉无法恢复 😭' }, { score: 2, text: '比较沮丧，偶尔感到焦虑 😰' },
        { score: 3, text: '情绪中立，顺其自然 😶' }, { score: 4, text: '比较乐观，对恢复充满希望 ✨' },
        { score: 5, text: '充满绝对信心，积极乐观配合 🏆' },
      ]},
    ],
  },
  'VAS': {
    id: 'VAS',
    name: 'VAS 疼痛视觉模拟评分',
    maxScore: 5,
    questions: [
      { id: 1, text: '请评估您当下身体背部/颈部的主观疼痛级别：', category: 'pain', options: [
        { score: 1, text: '剧烈疼痛（痛苦不堪，影响睡眠） 😢' }, { score: 2, text: '重度疼痛（疼痛难忍，影响日常） 😟' },
        { score: 3, text: '中度疼痛（明显疼痛，但可忍受） 😐' }, { score: 4, text: '轻度疼痛（轻微隐痛，不影响工作） 🙂' },
        { score: 5, text: '完全无痛（身体感觉极其轻松） 😊' },
      ]},
    ],
  },
};

/** Friendly UI metadata per scale type — shown on the intro screen. */
export function getScaleFriendlyMeta(scaleId: 'SRS-22' | 'ODI' | 'VAS'): ScaleFriendlyMeta {
  const map: Record<string, ScaleFriendlyMeta> = {
    'SRS-22': {
      duration: '1 分钟',
      accentColor: 'from-emerald-500/10 to-teal-500/10 border-emerald-100',
      badgeBg: 'bg-emerald-50 border-emerald-100 text-emerald-700',
      themeGradient: 'from-emerald-500 to-teal-600 shadow-emerald-500/20',
      iconColor: 'text-emerald-600',
      dimensions: ['背部疼不疼', '日常活动', '穿衣体态', '心情状态', '康复效果'],
      welcomeTitle: '了解孩子脊柱侧弯的情况',
      details: '这个问卷能帮康复师了解孩子最近的疼痛感受、心情变化和日常活动情况。您按实际情况回答就行，结果会同步给康复师，方便ta调整下阶段的训练方案哦😊',
    },
    'ODI': {
      duration: '1 分钟',
      accentColor: 'from-amber-500/10 to-orange-500/10 border-orange-100',
      badgeBg: 'bg-orange-50 border-orange-100 text-orange-700',
      themeGradient: 'from-orange-500 to-amber-600 shadow-orange-500/20',
      iconColor: 'text-orange-600',
      dimensions: ['腰痛程度', '生活自理', '提东西', '出门社交', '心情信心'],
      welcomeTitle: '看看腰背对孩子生活的影响',
      details: '这个问卷能帮康复师了解腰背不舒服对孩子日常生活的影响有多大——比如走路、提东西、出门玩有没有受影响。填完后康复师会据此调整训练方案😊',
    },
    'VAS': {
      duration: '30 秒',
      accentColor: 'from-rose-500/10 to-red-500/10 border-red-100',
      badgeBg: 'bg-red-50 border-red-100 text-red-700',
      themeGradient: 'from-rose-500 to-red-600 shadow-rose-500/20',
      iconColor: 'text-rose-600',
      dimensions: ['现在疼不疼'],
      welcomeTitle: '帮孩子说说哪里不舒服',
      details: '这个只需要几秒钟，让孩子说说现在背部或脖子有没有不舒服的感觉。康复师看到结果就知道孩子最近的疼痛情况啦😊',
    },
  };
  return map[scaleId] || {
    duration: '1 分钟',
    accentColor: 'from-blue-500/10 to-emerald-500/10 border-blue-100',
    badgeBg: 'bg-blue-50 border-blue-100 text-blue-700',
    themeGradient: 'from-blue-500 to-emerald-600 shadow-blue-500/20',
    iconColor: 'text-blue-600',
    dimensions: ['健康维度评估'],
    welcomeTitle: '康复量表在线评估',
    details: '主观康复问卷评定。',
  };
}
