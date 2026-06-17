import { TechniqueCard } from '../types';

export const TECHNIQUE_CARDS: TechniqueCard[] = [
  {
    id: 'defamiliarization_juxtapose',
    name: '陌生化并置',
    description: '将自然意象与抽象情感并置，创造陌生化效果',
    effect: {
      emotional: { 浸润性: 3, 疏离感: 2 },
      narrative: { 意象密度: 2 },
      rhythm: '平稳'
    },
    chainBonus: { synesthesia: '感官共鸣', symbolism: '隐喻深化' }
  },
  {
    id: 'synesthesia',
    name: '通感修辞',
    description: '打通不同感官边界，让视觉听见，让听觉看见',
    effect: {
      emotional: { 浸润性: 4 },
      narrative: { 意象密度: 3 },
      rhythm: '舒缓'
    },
    chainBonus: { defamiliarization_juxtapose: '感官并置', blank_space: '留白回响' }
  },
  {
    id: 'repetition',
    name: '重复变奏',
    description: '通过词语或句式的重复，营造韵律感',
    effect: {
      emotional: { 紧张度: 2 },
      narrative: { 意象密度: 1 },
      rhythm: '平稳'
    },
    chainBonus: { short_burst: '节奏强化', montage: '片段叠加' }
  },
  {
    id: 'blank_space',
    name: '留白艺术',
    description: '使用省略号或短句留白，激发读者想象',
    effect: {
      emotional: { 疏离感: 3 },
      narrative: { 意象密度: 1 },
      rhythm: '舒缓'
    },
    chainBonus: { flashback: '回忆留白', symbolism: '象征留白' }
  },
  {
    id: 'short_burst',
    name: '短促迸发',
    description: '使用极短句子，制造急促的节奏感',
    effect: {
      emotional: { 紧张度: 4 },
      narrative: { 情节密度: 2 },
      rhythm: '急促'
    },
    chainBonus: { repetition: '重复冲击', montage: '蒙太奇加速' }
  },
  {
    id: 'symbolism',
    name: '象征隐喻',
    description: '用具体物象指代抽象概念',
    effect: {
      emotional: { 浸润性: 2 },
      narrative: { 意象密度: 3 },
      rhythm: '平稳'
    },
    chainBonus: { defamiliarization_juxtapose: '隐喻并置', blank_space: '象征留白' }
  },
  {
    id: 'montage',
    name: '蒙太奇',
    description: '将不同时空的片段拼接，创造新意义',
    effect: {
      emotional: { 紧张度: 2 },
      narrative: { 情节密度: 3 },
      rhythm: '急促'
    },
    chainBonus: { flashback: '时空交织', short_burst: '节奏切割' }
  },
  {
    id: 'flashback',
    name: '闪回',
    description: '打破时间顺序，插入回忆片段',
    effect: {
      emotional: { 浸润性: 3 },
      narrative: { 情节密度: 2 },
      rhythm: '舒缓'
    },
    chainBonus: { montage: '记忆蒙太奇', blank_space: '记忆留白' }
  }
];

export const STARTING_SCENES = [
  { id: 'rainy_night', name: '雨夜', description: '窗外的雨丝编织着城市的梦境' },
  { id: 'empty_station', name: '空车站', description: '末班车上的最后一位乘客' },
  { id: 'old_bookstore', name: '旧书店', description: '泛黄的书页间藏着时光的秘密' },
  { id: 'cafe_corner', name: '咖啡馆角落', description: '角落里的陌生人正在写着什么' }
];
