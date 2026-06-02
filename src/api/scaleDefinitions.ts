/** Scale definitions — question templates for all supported scales. */

export interface ScaleDefinition {
  id: string;
  name: string;
  description: string;
  type: 'standard' | 'custom';
  estimatedMinutes: number;
  questions: ScaleQuestion[];
}

export interface ScaleQuestion {
  id: string;
  text: string;
  category?: string;
  type: 'rating' | 'choice' | 'text' | 'multiline';
  options?: { value: number | string; label: string }[];
  min?: number;
  max?: number;
  required?: boolean;
}

// ── Scale Definitions ──

export const SRS22_SCALE: ScaleDefinition = {
  id: 'SRS-22',
  name: 'SRS-22 脊柱侧弯生活质量问卷',
  description: '评估脊柱侧弯对患者生活质量的影响，包含功能活动、疼痛、自我形象、心理健康、满意度五个维度',
  type: 'standard',
  estimatedMinutes: 5,
  questions: [
    { id: 'f1', text: '您在进行日常活动（如走路、上下楼梯）时是否感到受限？', category: 'functionActive', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常受限'},{value:2,label:'比较受限'},{value:3,label:'一般'},{value:4,label:'轻度受限'},{value:5,label:'不受限'}], required: true },
    { id: 'f2', text: '您在弯腰或提重物时是否感到困难？', category: 'functionActive', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常困难'},{value:2,label:'比较困难'},{value:3,label:'一般'},{value:4,label:'轻度困难'},{value:5,label:'不困难'}], required: true },
    { id: 'f3', text: '您在长时间站立或坐着时是否感到不适？', category: 'functionActive', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常不适'},{value:2,label:'比较不适'},{value:3,label:'一般'},{value:4,label:'轻度不适'},{value:5,label:'无不适'}], required: true },
    { id: 'f4', text: '您的身体状况是否影响了您的工作或学习？', category: 'functionActive', type: 'rating', min: 1, max: 5, options: [{value:1,label:'严重影响'},{value:2,label:'较大影响'},{value:3,label:'一般'},{value:4,label:'轻度影响'},{value:5,label:'无影响'}], required: true },
    { id: 'p1', text: '您在过去一周是否经历过背部疼痛？', category: 'pain', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常频繁'},{value:2,label:'经常'},{value:3,label:'有时'},{value:4,label:'很少'},{value:5,label:'无疼痛'}], required: true },
    { id: 'p2', text: '您的疼痛程度如何？', category: 'pain', type: 'rating', min: 1, max: 5, options: [{value:1,label:'剧烈疼痛'},{value:2,label:'中度疼痛'},{value:3,label:'轻度疼痛'},{value:4,label:'轻微疼痛'},{value:5,label:'无疼痛'}], required: true },
    { id: 's1', text: '您对自己身体外观的满意度如何？', category: 'selfImage', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常不满意'},{value:2,label:'不满意'},{value:3,label:'一般'},{value:4,label:'满意'},{value:5,label:'非常满意'}], required: true },
    { id: 's2', text: '您是否因为脊柱侧弯而感到自卑或回避社交？', category: 'selfImage', type: 'rating', min: 1, max: 5, options: [{value:1,label:'总是'},{value:2,label:'经常'},{value:3,label:'有时'},{value:4,label:'很少'},{value:5,label:'从不'}], required: true },
    { id: 'm1', text: '您是否感到焦虑或担心自己的病情？', category: 'mentalHealth', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常焦虑'},{value:2,label:'比较焦虑'},{value:3,label:'一般'},{value:4,label:'轻度焦虑'},{value:5,label:'不焦虑'}], required: true },
    { id: 'm2', text: '您对未来的康复是否充满信心？', category: 'mentalHealth', type: 'rating', min: 1, max: 5, options: [{value:1,label:'完全没有'},{value:2,label:'不太有'},{value:3,label:'一般'},{value:4,label:'比较有'},{value:5,label:'非常有'}], required: true },
    { id: 'sat1', text: '您对目前接受的康复治疗效果是否满意？', category: 'satisfaction', type: 'rating', min: 1, max: 5, options: [{value:1,label:'非常不满意'},{value:2,label:'不满意'},{value:3,label:'一般'},{value:4,label:'满意'},{value:5,label:'非常满意'}], required: true },
    { id: 'sat2', text: '您是否愿意向其他患者推荐当前的治疗方案？', category: 'satisfaction', type: 'rating', min: 1, max: 5, options: [{value:1,label:'完全不愿意'},{value:2,label:'不太愿意'},{value:3,label:'一般'},{value:4,label:'比较愿意'},{value:5,label:'非常愿意'}], required: true },
  ],
};

export const HOME_WEEKLY_FEEDBACK_SCALE: ScaleDefinition = {
  id: 'HOME_WEEKLY_FEEDBACK_V1',
  name: '居家康复训练周反馈表',
  description: '记录本周康复训练执行情况，帮助康复师调整方案',
  type: 'custom',
  estimatedMinutes: 3,
  questions: [
    { id: 'training_freq', text: '本周训练频次', category: 'training', type: 'multiline', required: true },
    { id: 'pain_status', text: '是否有异常疼痛或不适？', category: 'pain', type: 'text', required: true },
    { id: 'difficulties', text: '训练过程中遇到什么困难？', category: 'difficulty', type: 'multiline', required: false },
    { id: 'improvements', text: '本周有哪些改善或进步？', category: 'improvement', type: 'multiline', required: false },
    { id: 'questions', text: '您有什么问题想咨询康复师？', category: 'question', type: 'multiline', required: false },
  ],
};

export const MBI_SCALE: ScaleDefinition = {
  id: 'MBI',
  name: '改良巴氏指数评定量表',
  description: '评估日常生活活动能力',
  type: 'standard',
  estimatedMinutes: 8,
  questions: [
    { id: 'mbi_feeding', text: '进食：是否需要帮助？', category: 'selfCare', type: 'choice', options: [{value:0,label:'完全依赖他人'},{value:5,label:'需要部分帮助'},{value:10,label:'完全独立'}], required: true },
    { id: 'mbi_bathing', text: '洗澡：是否需要帮助？', category: 'selfCare', type: 'choice', options: [{value:0,label:'完全依赖他人'},{value:5,label:'完全独立'}], required: true },
    { id: 'mbi_grooming', text: '个人卫生（洗脸、刷牙、梳头）', category: 'selfCare', type: 'choice', options: [{value:0,label:'完全依赖他人'},{value:5,label:'完全独立'}], required: true },
    { id: 'mbi_dressing', text: '穿衣：是否需要帮助？', category: 'selfCare', type: 'choice', options: [{value:0,label:'完全依赖他人'},{value:5,label:'需要部分帮助'},{value:10,label:'完全独立'}], required: true },
    { id: 'mbi_bowels', text: '大便控制', category: 'continence', type: 'choice', options: [{value:0,label:'完全失禁'},{value:5,label:'偶尔失禁'},{value:10,label:'完全能控制'}], required: true },
    { id: 'mbi_bladder', text: '小便控制', category: 'continence', type: 'choice', options: [{value:0,label:'完全失禁或留置尿管'},{value:5,label:'偶尔失禁'},{value:10,label:'完全能控制'}], required: true },
    { id: 'mbi_toilet', text: '如厕：是否需要帮助？', category: 'selfCare', type: 'choice', options: [{value:0,label:'完全依赖他人'},{value:5,label:'需要部分帮助'},{value:10,label:'完全独立'}], required: true },
    { id: 'mbi_transfer', text: '床椅转移', category: 'mobility', type: 'choice', options: [{value:0,label:'完全依赖'},{value:5,label:'需要大量帮助'},{value:10,label:'需要少量帮助'},{value:15,label:'完全独立'}], required: true },
    { id: 'mbi_walking', text: '平地行走', category: 'mobility', type: 'choice', options: [{value:0,label:'不能行走'},{value:5,label:'需轮椅'},{value:10,label:'需要1人帮助'},{value:15,label:'完全独立'}], required: true },
    { id: 'mbi_stairs', text: '上下楼梯', category: 'mobility', type: 'choice', options: [{value:0,label:'完全依赖他人'},{value:5,label:'需要帮助'},{value:10,label:'完全独立'}], required: true },
  ],
};

export const BERG_SCALE: ScaleDefinition = {
  id: 'Berg',
  name: 'Berg 平衡量表',
  description: '评估孩子在日常活动中保持平衡的能力',
  type: 'standard',
  estimatedMinutes: 10,
  questions: [
    { id: 'berg_sit_to_stand', text: '从坐到站', category: 'transfer', type: 'choice', options: [{value:0,label:'需要大量帮助'},{value:1,label:'需要少量帮助'},{value:2,label:'需尝试数次'},{value:3,label:'需手支撑'},{value:4,label:'完全独立'}], required: true },
    { id: 'berg_stand_unsupported', text: '独立站立2分钟', category: 'standing', type: 'choice', options: [{value:0,label:'不能'},{value:1,label:'<30秒'},{value:2,label:'30-60秒'},{value:3,label:'1-2分钟需监督'},{value:4,label:'安全站2分钟'}], required: true },
    { id: 'berg_sit_unsupported', text: '独立坐2分钟', category: 'sitting', type: 'choice', options: [{value:0,label:'不能'},{value:1,label:'<30秒'},{value:2,label:'30-60秒'},{value:3,label:'1-2分钟需监督'},{value:4,label:'安全坐2分钟'}], required: true },
    { id: 'berg_stand_to_sit', text: '从站到坐', category: 'transfer', type: 'choice', options: [{value:0,label:'需要帮助'},{value:1,label:'动作不受控'},{value:2,label:'需腿/手控制'},{value:3,label:'不够流畅'},{value:4,label:'安全流畅'}], required: true },
    { id: 'berg_transfer', text: '椅子间转移', category: 'transfer', type: 'choice', options: [{value:0,label:'需两人帮助'},{value:1,label:'需一人帮助'},{value:2,label:'需监督'},{value:3,label:'需手支撑'},{value:4,label:'完全独立'}], required: true },
    { id: 'berg_stand_eyes_closed', text: '闭眼站立10秒', category: 'standing', type: 'choice', options: [{value:0,label:'需帮助'},{value:1,label:'<3秒'},{value:2,label:'3-5秒'},{value:3,label:'5-10秒轻微摇晃'},{value:4,label:'稳定10秒'}], required: true },
    { id: 'berg_stand_feet_together', text: '并脚站立1分钟', category: 'standing', type: 'choice', options: [{value:0,label:'需帮助'},{value:1,label:'<15秒'},{value:2,label:'15-30秒'},{value:3,label:'30秒-1分钟'},{value:4,label:'安全站1分钟'}], required: true },
    { id: 'berg_reach_forward', text: '前伸测试', category: 'standing', type: 'choice', options: [{value:0,label:'失去平衡'},{value:1,label:'<5cm'},{value:2,label:'5-12cm'},{value:3,label:'12-25cm'},{value:4,label:'>25cm且稳定'}], required: true },
    { id: 'berg_pick_up', text: '从站立捡起地上物品', category: 'standing', type: 'choice', options: [{value:0,label:'不能尝试'},{value:1,label:'捡不到'},{value:2,label:'需监督'},{value:3,label:'稍有困难'},{value:4,label:'轻易捡起'}], required: true },
    { id: 'berg_turn_look', text: '转身向后看', category: 'standing', type: 'choice', options: [{value:0,label:'需帮助'},{value:1,label:'需监督'},{value:2,label:'双脚不全转'},{value:3,label:'一侧不如另一侧'},{value:4,label:'安全向两侧转'}], required: true },
    { id: 'berg_turn_360', text: '原地转圈', category: 'standing', type: 'choice', options: [{value:0,label:'需帮助'},{value:1,label:'需监督'},{value:2,label:'>4步'},{value:3,label:'≤4步双侧差'},{value:4,label:'≤4步对称'}], required: true },
    { id: 'berg_alternate_foot', text: '交替踏脚', category: 'standing', type: 'choice', options: [{value:0,label:'不能'},{value:1,label:'<2次'},{value:2,label:'2-4次'},{value:3,label:'5-7次'},{value:4,label:'≥8次'}], required: true },
    { id: 'berg_tandem', text: '前后脚站立30秒', category: 'standing', type: 'choice', options: [{value:0,label:'立刻失衡'},{value:1,label:'<5秒'},{value:2,label:'5-10秒'},{value:3,label:'步幅不够'},{value:4,label:'独立站30秒'}], required: true },
    { id: 'berg_single_leg', text: '单腿站立', category: 'standing', type: 'choice', options: [{value:0,label:'不能'},{value:1,label:'<3秒'},{value:2,label:'3-5秒'},{value:3,label:'5-10秒'},{value:4,label:'>10秒'}], required: true },
  ],
};

export const MMT_SCALE: ScaleDefinition = {
  id: 'MMT',
  name: '徒手肌力检查',
  description: '评估孩子各主要肌群的力量等级',
  type: 'standard',
  estimatedMinutes: 10,
  questions: [
    { id: 'mmt_shoulder_flexion', text: '肩关节前屈肌力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级：无肌肉收缩'},{value:1,label:'1级：有收缩无活动'},{value:2,label:'2级：水平移动'},{value:3,label:'3级：对抗重力'},{value:4,label:'4级：对抗部分阻力'},{value:5,label:'5级：正常'}], required: true },
    { id: 'mmt_shoulder_abduction', text: '肩关节外展肌力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_elbow_flexion', text: '肘关节屈曲肌力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_elbow_extension', text: '肘关节伸展肌力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_wrist_flexion', text: '腕关节屈曲肌力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_hip_flexion', text: '髋关节屈曲肌力', category: 'lowerLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_knee_extension', text: '膝关节伸展肌力', category: 'lowerLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_ankle_dorsiflexion', text: '踝关节背屈肌力', category: 'lowerLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
    { id: 'mmt_core', text: '核心肌群肌力', category: 'trunk', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'2级'},{value:3,label:'3级'},{value:4,label:'4级'},{value:5,label:'5级'}], required: true },
  ],
};

export const MAS_SCALE: ScaleDefinition = {
  id: 'MAS',
  name: '改良 Ashworth 痉挛评定量表',
  description: '评估孩子肌肉紧张程度（痉挛）',
  type: 'standard',
  estimatedMinutes: 8,
  questions: [
    { id: 'mas_shoulder_adductor', text: '肩内收肌群肌张力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级：正常'},{value:1,label:'1级：末端轻微阻力'},{value:2,label:'1+级：半程轻微阻力'},{value:3,label:'2级：大部分阻力'},{value:4,label:'3级：被动困难'},{value:5,label:'4级：僵直'}], required: true },
    { id: 'mas_elbow_flexor', text: '肘屈肌群肌张力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'1+级'},{value:3,label:'2级'},{value:4,label:'3级'},{value:5,label:'4级'}], required: true },
    { id: 'mas_wrist_flexor', text: '腕屈肌群肌张力', category: 'upperLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'1+级'},{value:3,label:'2级'},{value:4,label:'3级'},{value:5,label:'4级'}], required: true },
    { id: 'mas_hip_adductor', text: '髋内收肌群肌张力', category: 'lowerLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'1+级'},{value:3,label:'2级'},{value:4,label:'3级'},{value:5,label:'4级'}], required: true },
    { id: 'mas_knee_flexor', text: '膝屈肌群肌张力', category: 'lowerLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'1+级'},{value:3,label:'2级'},{value:4,label:'3级'},{value:5,label:'4级'}], required: true },
    { id: 'mas_ankle_plantarflexor', text: '踝跖屈肌群肌张力', category: 'lowerLimb', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'1+级'},{value:3,label:'2级'},{value:4,label:'3级'},{value:5,label:'4级'}], required: true },
    { id: 'mas_trunk', text: '躯干肌群肌张力', category: 'trunk', type: 'choice', options: [{value:0,label:'0级'},{value:1,label:'1级'},{value:2,label:'1+级'},{value:3,label:'2级'},{value:4,label:'3级'},{value:5,label:'4级'}], required: true },
  ],
};

/** Scale definition lookup map. */
export const SCALE_DEFINITIONS: Record<string, ScaleDefinition> = {
  'SRS-22': SRS22_SCALE,
  'HOME_WEEKLY_FEEDBACK_V1': HOME_WEEKLY_FEEDBACK_SCALE,
  'MBI': MBI_SCALE,
  'Berg': BERG_SCALE,
  'MMT': MMT_SCALE,
  'MAS': MAS_SCALE,
};

export function getScaleDefinition(scaleId: string): ScaleDefinition | undefined {
  return SCALE_DEFINITIONS[scaleId];
}
