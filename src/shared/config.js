// Butterfly Conservatory 共用常數、5 款花蜜果香食譜與色盤設定

export const BUTTERFLY_CONFIG = {
  refWidth: 640,
  refHeight: 480,
  miniWidth: 320,
  miniHeight: 240,
  roofY: 22,
  soilHeight: 62, // 底部花圃泥土與礦物水窪高度
};

export const GLOW_PALETTE = {
  bgSunTop: '#0d2336',
  bgSunMid: '#13313c',
  bgSunBot: '#12261e',
  bgMoonTop: '#060a18',
  bgMoonMid: '#0b132b',
  bgMoonBot: '#091a1c',

  vineCore: '#74d68c',
  vineGlow: '#1b7a46',
  woodCore: '#cfa57a',
  woodGlow: '#6e4520',
  soilCore: '#9c7858',
  soilGlow: '#47311e',
  puddleCore: '#7eeeff',
  puddleGlow: '#1a88b8',
  petalCore: '#ff9ec8',
  petalGlow: '#c9387a',

  // 12 種世界名蝶與夜蛾專屬流光色盤
  morpho:       { core: '#52e0ff', glow: '#0068e8', accent: '#c8f8ff', edge: '#0f2042' },
  helena:       { core: '#7ef2ff', glow: '#1a75ff', accent: '#ffffff', edge: '#18335e' },
  birdwing:     { core: '#5effa0', glow: '#00a859', accent: '#ffe46b', edge: '#0e291b' },
  emerald:      { core: '#4dffd2', glow: '#0d9980', accent: '#a8fff0', edge: '#0b2626' },
  blue_swallow: { core: '#6ea8ff', glow: '#2b4ee0', accent: '#d6e8ff', edge: '#121c3d' },
  monarch:      { core: '#ff9a3c', glow: '#d94800', accent: '#fff4d6', edge: '#2b160a' },
  dead_leaf:    { core: '#5eb8ff', glow: '#e07a18', accent: '#ffba52', edge: '#8a623c' },
  glasswing:    { core: '#d8f6ff', glow: '#78b8e0', accent: '#ffb88c', edge: '#9e6844' },
  paper_kite:   { core: '#f2f8ff', glow: '#8ab4d6', accent: '#fff3a8', edge: '#2b3545' },
  sunset_moth:  { core: '#ff70c8', glow: '#8e3dff', accent: '#72ff9e', edge: '#ffe866' },
  luna_moth:    { core: '#9effb8', glow: '#28c77a', accent: '#fff5b8', edge: '#e8ffef' },
  atlas_moth:   { core: '#ff905c', glow: '#b83c14', accent: '#ffe4a8', edge: '#fff2d6' },
};

// 5 款蝴蝶專屬花蜜、熟成水果泥與礦物露水
export const NECTAR_TYPES = {
  hibiscus: {
    id: 'hibiscus',
    name: '扶桑花蜜',
    shortName: '扶桑蜜',
    icon: '🌺',
    core: '#ff7eb3',
    glow: '#c92068',
    hex: 0xff7eb3,
    emissive: 0x6b0c36,
    size: 5.0,
    isMineral: false,
    boostDance: true,
    favorites: ['morpho', 'helena', 'birdwing', 'emerald', 'sunset_moth'],
  },
  orange: {
    id: 'orange',
    name: '甜橙果泥',
    shortName: '甜橙泥',
    icon: '🍊',
    core: '#ffaa44',
    glow: '#cc5800',
    hex: 0xffaa44,
    emissive: 0x733200,
    size: 5.2,
    isMineral: false,
    boostDance: false,
    favorites: ['monarch', 'dead_leaf', 'morpho', 'blue_swallow'],
  },
  watermelon: {
    id: 'watermelon',
    name: '西瓜甜汁',
    shortName: '西瓜汁',
    icon: '🍉',
    core: '#ff667a',
    glow: '#c41835',
    hex: 0xff667a,
    emissive: 0x6b0b1d,
    size: 4.8,
    isMineral: false,
    boostDance: false,
    favorites: ['dead_leaf', 'paper_kite', 'birdwing', 'atlas_moth'],
  },
  banana: {
    id: 'banana',
    name: '熟香蕉泥',
    shortName: '香蕉泥',
    icon: '🍌',
    core: '#ffeb70',
    glow: '#c99c00',
    hex: 0xffeb70,
    emissive: 0x705600,
    size: 5.2,
    isMineral: false,
    boostDance: false,
    favorites: ['morpho', 'dead_leaf', 'luna_moth', 'atlas_moth'],
  },
  mineral: {
    id: 'mineral',
    name: '礦物露水',
    shortName: '礦物露',
    icon: '💧',
    core: '#78f0ff',
    glow: '#1490c9',
    hex: 0x78f0ff,
    emissive: 0x0b4f70,
    size: 4.5,
    isMineral: true, // 滴落地面會補充礦物水窪，吸引群蝶「吸水派對」！
    boostDance: false,
    favorites: ['blue_swallow', 'emerald', 'glasswing', 'helena', 'monarch'],
  },
};

export const NECTAR_TYPE_ORDER = ['hibiscus', 'orange', 'watermelon', 'banana', 'mineral'];

export const JAR_CONFIG = {
  particleCount: 110,
  pourAngleDeg: 30,
  maxTiltDeg: 105,
  sendIntervalMs: 120,
};

// 2 分鐘蝴蝶變態生命週期設定（珍珠蝶卵 12s → 毛毛蟲啃葉 73s → 倒掛翡翠金蛹 35s → 破蛹留空殼＆稀有異色變異！）
export const LIFECYCLE_CONFIG = {
  totalDurationSec: 120,
  eggDurationSec: 12,
  larvaDurationSec: 85,
  chrysalisDurationSec: 35,
  maxLarvae: 6,
  mistGrowthBoostSec: 8.0,
  nectarGrowthBoostSec: 4.0,
  mistSizeBonusPerSpray: 0.035,
  maxMistSizeBonus: 0.22,
  variantBaseChance: 0.14,
  variantMistBonus: 0.14,
};
