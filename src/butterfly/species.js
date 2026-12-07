// 12 種世界經典名蝶與夢幻夜蛾原創發光線稿繪製引擎＋毛毛蟲與翡翠金點垂蛹：
// 大藍閃蝶、光明女神閃蝶、亞歷山大鳥翼蝶、琉璃翠鳳蝶、藍鳳蝶、帝王蝶、
// 枯葉蝶（合翅枯葉偽裝！）、透翅蝶（半透明水晶翅）、大白斑蝶、日落太陽蛾（流動彩虹）、
// 月亮蛾（翡翠雙長飄尾夜飛）、皇蛾（蛇頭巨翼夜王）

import { GLOW_PALETTE } from '../shared/config.js';
import { glowCircle, glowDot, glowLine, glowStroke } from './glow-draw.js';

export const BUTTERFLY_SPECIES = [
  {
    id: 'morpho',
    name: '大藍閃蝶',
    tag: '金屬閃藍',
    group: 'morpho',
    palette: GLOW_PALETTE.morpho,
    size: 1.16,
    wingspanRange: [130, 165],
    nocturnal: false,
    hasTails: false,
    flapRate: 6.2,
  },
  {
    id: 'helena',
    name: '光明女神閃蝶',
    tag: '星帶閃翼',
    group: 'morpho',
    palette: GLOW_PALETTE.helena,
    size: 1.06,
    wingspanRange: [95, 118],
    nocturnal: false,
    hasTails: false,
    flapRate: 6.8,
  },
  {
    id: 'birdwing',
    name: '亞歷山大鳥翼蝶',
    tag: '世界巨蝶',
    group: 'swallowtail',
    palette: GLOW_PALETTE.birdwing,
    size: 1.38,
    wingspanRange: [210, 265],
    nocturnal: false,
    hasTails: false,
    flapRate: 4.8,
  },
  {
    id: 'emerald',
    name: '琉璃翠鳳蝶',
    tag: '翡翠尾突',
    group: 'swallowtail',
    palette: GLOW_PALETTE.emerald,
    size: 1.12,
    wingspanRange: [95, 120],
    nocturnal: false,
    hasTails: true,
    flapRate: 6.4,
  },
  {
    id: 'blue_swallow',
    name: '藍鳳蝶',
    tag: '深海藍尾',
    group: 'swallowtail',
    palette: GLOW_PALETTE.blue_swallow,
    size: 1.14,
    wingspanRange: [105, 132],
    nocturnal: false,
    hasTails: true,
    flapRate: 6.0,
  },
  {
    id: 'monarch',
    name: '帝王蝶',
    tag: '彩繪翅脈',
    group: 'classic',
    palette: GLOW_PALETTE.monarch,
    size: 1.04,
    wingspanRange: [88, 108],
    nocturnal: false,
    hasTails: false,
    flapRate: 5.5,
  },
  {
    id: 'dead_leaf',
    name: '枯葉蝶',
    tag: '枯葉偽裝',
    group: 'classic',
    palette: GLOW_PALETTE.dead_leaf,
    size: 1.06,
    wingspanRange: [82, 102],
    nocturnal: false,
    hasTails: false,
    leafCamo: true,
    flapRate: 6.5,
  },
  {
    id: 'glasswing',
    name: '透翅蝶',
    tag: '透明水晶',
    group: 'classic',
    palette: GLOW_PALETTE.glasswing,
    size: 0.92,
    wingspanRange: [56, 68],
    nocturnal: false,
    hasTails: false,
    transparent: true,
    flapRate: 7.4,
  },
  {
    id: 'paper_kite',
    name: '大白斑蝶',
    tag: '飄逸滑翔',
    group: 'classic',
    palette: GLOW_PALETTE.paper_kite,
    size: 1.18,
    wingspanRange: [120, 148],
    nocturnal: false,
    hasTails: false,
    flapRate: 4.5,
  },
  {
    id: 'sunset_moth',
    name: '日落太陽蛾',
    tag: '虹彩鱗粉',
    group: 'moth',
    palette: GLOW_PALETTE.sunset_moth,
    size: 1.10,
    wingspanRange: [82, 105],
    nocturnal: false,
    hasTails: true,
    iridescent: true,
    flapRate: 6.4,
  },
  {
    id: 'luna_moth',
    name: '月亮蛾',
    tag: '翡翠夜尾',
    group: 'moth',
    palette: GLOW_PALETTE.luna_moth,
    size: 1.16,
    wingspanRange: [105, 135],
    nocturnal: true,
    hasTails: true,
    longLunaTails: true,
    flapRate: 5.2,
  },
  {
    id: 'atlas_moth',
    name: '皇蛾',
    tag: '巨翼夜王',
    group: 'moth',
    palette: GLOW_PALETTE.atlas_moth,
    size: 1.42,
    wingspanRange: [220, 275],
    nocturnal: true,
    hasTails: false,
    atlasHooks: true,
    flapRate: 4.4,
  },
];

export const BUTTERFLY_SPECIES_MAP = Object.fromEntries(BUTTERFLY_SPECIES.map((s) => [s.id, s]));

// 繪製一隻展翅或停棲的蝴蝶／夜蛾
export function drawButterfly(ctx, b, timeSec) {
  const sp = b.species;
  const scale = sp.size * (b.sizeMult || 1.0);
  const isResting = b.mode === 'rest' || b.mode === 'sleep' || b.mode === 'finger' || b.mode === 'sip' || b.mode === 'puddle' || b.mode === 'drying';

  // 枯葉蝶合翅偽裝：停棲或睡覺時瞬間化身帶葉脈的枯葉！
  if (sp.leafCamo && (b.mode === 'sleep' || (b.mode === 'rest' && Math.sin(timeSec * 0.6 + b.phase) < 0.65))) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.perchAngle || 0.25);
    ctx.scale(b.facing * scale, scale);
    ctx.fillStyle = 'rgba(116, 76, 38, 0.78)';
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(-4, -18, 17, -11);
    ctx.quadraticCurveTo(10, 6, -16, 4);
    ctx.closePath();
    ctx.fill();
    glowStroke(ctx, '#c79660', '#5c3818', 1.5, 6, () => {
      ctx.moveTo(-16, 4);
      ctx.quadraticCurveTo(-4, -18, 17, -11);
      ctx.quadraticCurveTo(10, 6, -16, 4);
      // 中央逼真枯葉主葉脈與側脈
      ctx.moveTo(-15, 3);
      ctx.lineTo(15, -10);
      ctx.moveTo(-4, -2);
      ctx.lineTo(1, -11);
      ctx.moveTo(4, -5);
      ctx.lineTo(8, -11);
    });
    ctx.restore();
    return;
  }

  let core = sp.palette.core;
  let glow = sp.palette.glow;
  let accent = sp.palette.accent;

  // ✨ 稀有異色變異：金箔閃光型 / 星塵異色型
  if (b.variant === 'gold') {
    core = '#ffe878';
    glow = '#ff9d00';
    accent = '#ffffff';
  } else if (b.variant === 'stardust') {
    const sh = (timeSec * 64 + b.phase * 40) % 60;
    core = `hsl(${190 + sh}, 98%, 74%)`;
    glow = `hsl(${265 + sh * 0.6}, 90%, 56%)`;
    accent = '#fff5b8';
  }

  // 日落太陽蛾：流動彩虹漸變鱗粉！
  if (sp.iridescent) {
    const hue = (timeSec * 48 + b.phase * 60) % 360;
    core = `hsl(${hue}, 96%, 68%)`;
    glow = `hsl(${(hue + 55) % 360}, 92%, 48%)`;
    accent = `hsl(${(hue + 140) % 360}, 100%, 76%)`;
  }

  // 拍翅週期：飛行時優雅振翅，停棲／指尖時緩慢呼吸開合，睡覺時輕合
  let flap;
  if (b.mode === 'sleep') {
    flap = 0.14 + Math.sin(timeSec * 1.1 + b.phase) * 0.04;
  } else if (b.mode === 'drying') {
    flap = 0.35 + Math.abs(Math.sin(timeSec * 2.2 + b.phase)) * 0.65;
  } else if (isResting) {
    flap = 0.25 + Math.abs(Math.sin(timeSec * 1.9 + b.phase)) * 0.62;
  } else {
    flap = 0.20 + Math.abs(Math.sin(timeSec * sp.flapRate * 2.1 + b.phase)) * 0.85;
  }

  // 閃蝶結構色隨振翅角度閃爍！
  const morphoFlash = sp.group === 'morpho' ? 0.55 + flap * 0.45 : 1.0;

  ctx.save();
  ctx.translate(b.x, b.y);
  const tilt = isResting ? (b.perchAngle || 0) : Math.max(-0.48, Math.min(0.48, (b.vy || 0) / 210));
  ctx.rotate(tilt);
  ctx.scale(b.facing * scale, scale);

  // 繪製左右成對翅膀（以 3D 透視投影呈現拍翅張合立體感）
  const wingAlpha = sp.transparent ? 0.22 : (0.34 * morphoFlash);
  const wingSpreadX = 0.28 + flap * 0.72;
  const wingLiftY = -4 - (1 - flap) * 14;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side === 1 ? wingSpreadX : -wingSpreadX * 0.78, 1);
    if (side === -1) ctx.globalAlpha = 0.78;

    // 1. 前翅（Forewing）
    const fwTipX = sp.atlasHooks ? 24 : (sp.id === 'birdwing' ? 25 : 21);
    const fwTipY = sp.atlasHooks ? wingLiftY - 11 : wingLiftY - 13;

    ctx.fillStyle = sp.transparent ? 'rgba(210, 245, 255, 0.16)' : glow;
    ctx.globalAlpha *= wingAlpha * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.bezierCurveTo(6, fwTipY - 6, fwTipX + 2, fwTipY - 4, fwTipX, fwTipY + 4);
    ctx.bezierCurveTo(fwTipX - 4, 2, 10, 4, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = side === -1 ? 0.78 : 1.0;

    glowStroke(ctx, core, glow, sp.transparent ? 1.5 : 1.85, sp.nocturnal ? 13 : 9, () => {
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(6, fwTipY - 6, fwTipX + 2, fwTipY - 4, fwTipX, fwTipY + 4);
      ctx.bezierCurveTo(fwTipX - 4, 2, 10, 4, 0, 2);
    });

    // 2. 後翅（Hindwing）
    ctx.fillStyle = sp.transparent ? 'rgba(200, 240, 255, 0.12)' : glow;
    ctx.globalAlpha *= wingAlpha * 1.25;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.bezierCurveTo(12, 2, 16, 10, 10, 15);
    ctx.bezierCurveTo(4, 17, 1, 11, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = side === -1 ? 0.78 : 1.0;

    glowStroke(ctx, core, glow, 1.65, sp.nocturnal ? 12 : 8, () => {
      ctx.moveTo(0, 1);
      ctx.bezierCurveTo(12, 2, 16, 10, 10, 15);
      ctx.bezierCurveTo(4, 17, 1, 11, 0, 6);
      // 鳳蝶尾突／月亮蛾超長雙飄尾
      if (sp.longLunaTails) {
        ctx.moveTo(8, 14);
        ctx.quadraticCurveTo(12, 24, 6 + Math.sin(timeSec * 5 + b.phase) * 2.5, 31);
      } else if (sp.hasTails) {
        ctx.moveTo(9, 14);
        ctx.quadraticCurveTo(13, 19, 11, 22);
      }
    });

    // 3. 品種招牌翅紋點綴
    if (sp.id === 'helena') {
      // 光明女神閃蝶：純白星帶斜紋
      glowLine(ctx, 4, -3, 15, fwTipY + 3, '#ffffff', '#7ef2ff', 2.0, 8);
    } else if (sp.id === 'monarch') {
      // 帝王蝶：彩繪翅脈＋外緣白星點
      glowLine(ctx, 2, -2, 16, fwTipY + 2, '#2b160a', glow, 1.1, 2);
      glowDot(ctx, 18, fwTipY + 3, 1.2, '#ffffff', '#ff9a3c', 4);
      glowDot(ctx, 15, 9, 1.2, '#ffffff', '#ff9a3c', 4);
    } else if (sp.id === 'birdwing') {
      // 鳥翼鳳蝶：金黃翅脈高光
      glowLine(ctx, 4, -2, 19, fwTipY + 2, accent, glow, 1.5, 6);
    } else if (sp.id === 'atlas_moth') {
      // 皇蛾：招牌透明三角眼窗
      glowStroke(ctx, '#fff8e0', glow, 1.3, 6, () => {
        ctx.moveTo(8, -3);
        ctx.lineTo(13, -6);
        ctx.lineTo(12, 0);
        ctx.closePath();
      });
    } else if (sp.id === 'luna_moth') {
      // 月亮蛾：眼狀斑
      glowCircle(ctx, 11, -3, 2.3, accent, glow, 1.2, 6);
    } else if (sp.id === 'paper_kite') {
      // 大白斑蝶：優雅墨點
      glowDot(ctx, 12, -4, 1.4, '#1b2636', '#8ab4d6', 2);
      glowDot(ctx, 9, 8, 1.3, '#1b2636', '#8ab4d6', 2);
    } else if (sp.id === 'glasswing') {
      // 透翅蝶：溫潤赤褐外緣細線
      glowDot(ctx, 14, fwTipY + 4, 1.3, '#ffffff', '#78b8e0', 5);
    } else {
      glowDot(ctx, 12, fwTipY + 5, 1.4, accent, glow, 5);
    }

    // 稀有異色變異專屬閃爍星芒／金箔光邊
    if (b.variant === 'gold') {
      glowDot(ctx, 9, fwTipY + 6, 1.7, '#ffffff', '#ffae00', 10);
      glowDot(ctx, 7, 8, 1.5, '#fff4b8', '#ffae00', 8);
    } else if (b.variant === 'stardust') {
      glowDot(ctx, 10, fwTipY + 6, 1.6, '#ffffff', '#7ef2ff', 10);
      glowDot(ctx, 6, 7, 1.5, '#f2b8ff', '#a25cff', 9);
    }

    ctx.restore();
  }

  // 4. 纖細蝶身、捲曲口器（吸蜜／吸水時伸出！）與優雅棒狀觸角
  glowStroke(ctx, sp.nocturnal ? '#fff3cc' : accent, glow, 2.2, 7, () => {
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 10);
  });
  // 雙觸角
  glowStroke(ctx, accent, glow, 1.1, 5, () => {
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(3, -13, 7, -14);
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(-2, -13, -5, -14);
  });
  // 吸蜜或水窪吸水時伸出細長捲曲口器
  if (b.mode === 'sip' || b.mode === 'puddle') {
    glowStroke(ctx, '#ffe89e', '#ff9e44', 1.1, 5, () => {
      ctx.moveTo(1, -6);
      ctx.quadraticCurveTo(6, -2, 4, 5);
    });
  }

  ctx.restore();
}

// 繪製葉片上慢慢啃葉長大的可愛毛毛蟲
export function drawLarva(ctx, lv, timeSec) {
  const prog = Math.max(0, Math.min(1, lv.progress || 0));
  const segCount = 5;
  const sc = 0.65 + prog * 0.55;
  const sp = lv.species;
  const crawl = Math.sin(timeSec * 5.2 + lv.phase);

  ctx.save();
  ctx.translate(lv.x, lv.y);
  ctx.scale(lv.dir * sc, sc);

  for (let i = segCount - 1; i >= 0; i--) {
    const sx = -i * 5.2;
    const arch = Math.sin((i / segCount) * Math.PI) * (2.2 + crawl * 1.4);
    const r = i === 0 ? 4.2 : 3.8 - i * 0.22;
    ctx.fillStyle = i % 2 === 0 ? '#8ef59a' : '#d6ff9e';
    ctx.beginPath();
    ctx.arc(sx, -arch - 2, r, 0, Math.PI * 2);
    ctx.fill();
    glowCircle(ctx, sx, -arch - 2, r, sp.palette.core, '#24a852', 1.2, 5);
  }
  // 小觸角與亮眼
  glowDot(ctx, 2.2, -3.2, 1.1, '#102418', '#ffffff', 2);
  ctx.restore();
}

// 繪製枝條下方倒掛的「翡翠金點垂蛹（Chrysalis）」！
export function drawChrysalis(ctx, lv, timeSec) {
  const sp = lv.species;
  const pProg = Math.max(0, Math.min(1, lv.pupaProgress || 0));
  const sway = Math.sin(timeSec * 1.8 + lv.phase) * 0.08;
  const pulse = 0.75 + 0.25 * Math.sin(timeSec * 4.2 + lv.phase);

  ctx.save();
  ctx.translate(lv.x, lv.y);
  ctx.rotate(sway);

  // 絲質懸掛柄
  glowLine(ctx, 0, -2, 0, 6, '#e8ffe8', '#5effa0', 1.3, 4);

  // 翡翠半透明垂蛹本體（越接近羽化越透出內部彩蝶翅色！）
  ctx.fillStyle = pProg > 0.65 ? sp.palette.glow : 'rgba(42, 184, 118, 0.58)';
  ctx.globalAlpha = 0.55 + pProg * 0.28;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(9, 9, 8, 22, 0, 27);
  ctx.bezierCurveTo(-8, 22, -9, 9, 0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  glowStroke(ctx, pProg > 0.7 ? sp.palette.core : '#7effb8', '#14995a', 1.8, 10 * pulse, () => {
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(9, 9, 8, 22, 0, 27);
    ctx.bezierCurveTo(-8, 22, -9, 9, 0, 5);
  });

  // 招牌帝王蝶式金色點綴光斑！
  glowDot(ctx, -3.2, 12, 1.4, '#fff29e', '#ffae00', 8);
  glowDot(ctx, 3.2, 12, 1.4, '#fff29e', '#ffae00', 8);
  glowDot(ctx, 0, 18, 1.3, '#fff29e', '#ffae00', 8);

  // 羽化倒數進度微光弧
  if (pProg > 0.1) {
    ctx.save();
    ctx.globalAlpha = 0.65;
    glowStroke(ctx, '#ffe87a', '#ffaa00', 1.3, 6, () => {
      ctx.arc(0, 16, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pProg);
    });
    ctx.restore();
  }

  ctx.restore();
}

// 繪製葉背晶瑩珍珠蝶卵（具微光縱肋紋與孵化閃爍）
export function drawEgg(ctx, lv, timeSec) {
  const prog = Math.max(0, Math.min(1, lv.eggProgress || 0));
  const pulse = 0.75 + 0.25 * Math.sin(timeSec * (4 + prog * 6) + lv.phase);
  const sp = lv.species;

  ctx.save();
  ctx.translate(lv.x, lv.y - 3);
  ctx.fillStyle = 'rgba(245, 255, 252, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  glowStroke(ctx, prog > 0.65 ? sp.palette.core : '#f2fff8', sp.palette.glow, 1.4, 9 * pulse, () => {
    ctx.ellipse(0, 0, 4.2, 5.2, 0, 0, Math.PI * 2);
    ctx.moveTo(0, -4.8);
    ctx.lineTo(0, 4.8);
  });
  glowDot(ctx, -1.2, -1.8, 1.3, '#ffffff', '#aaf8ff', 6);
  ctx.restore();
}

// 繪製破蛹羽化後殘留在枝條下的半透明空蛹殼（隨風輕晃並漸漸淡出）
export function drawEmptyShell(ctx, sh, timeSec) {
  const alpha = Math.max(0, Math.min(0.65, (sh.life / sh.maxLife) * 0.75));
  const sway = Math.sin(timeSec * 2.4 + sh.phase) * 0.12;
  ctx.save();
  ctx.translate(sh.x, sh.y);
  ctx.rotate(sway);
  ctx.globalAlpha = alpha;
  glowLine(ctx, 0, -2, 0, 6, '#e2f8ec', '#4ec98a', 1.1, 3);
  glowStroke(ctx, '#dff8ec', sh.color || '#62d99a', 1.3, 6, () => {
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(7.5, 9, 6.5, 21, 0, 25);
    ctx.bezierCurveTo(-6.5, 21, -7.5, 9, 0, 5);
    // 裂開的羽化開口
    ctx.moveTo(-3, 18);
    ctx.lineTo(3, 21);
  });
  ctx.restore();
}
