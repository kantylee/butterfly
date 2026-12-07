// 互動蝴蝶籠立體花房棲地：
// - 雙純淨主題：🌸 陽光熱帶花房 (greenhouse) 與 🌙 夢幻月光花谷 (moonlight)
// - 鮮明 ☀️ 陽光白天（暖金斜射光束） vs 🌙 月光深夜（深靛夜色＋彎月＋流螢）
// - 有機聯通植物結構：紮根泥土的開花藤蔓拱門、中央搖曳蜜源花叢、底部熟果盤與礦物水窪（Puddling）
// - 🍃 花瓣微風 ＋ ✨ 彩色鱗粉 ＋ 💦 晨露細霧與前景玻璃水珠 ＋ 👆 指尖停棲光環游標

import { BUTTERFLY_CONFIG, GLOW_PALETTE } from '../shared/config.js';
import { glowCircle, glowDot, glowLine, glowStroke } from './glow-draw.js';
import { drawEmptyShell } from './species.js';

export class ButterflyHabitat {
  constructor() {
    this.w = BUTTERFLY_CONFIG.refWidth;
    this.h = BUTTERFLY_CONFIG.refHeight;
    this.theme = 'greenhouse'; // 'greenhouse' | 'moonlight'
    this.isDay = true;         // 預設陽光白天，滿場名蝶起舞！
    this.dayMix = 1;

    this.tempC = 25.4;
    this.humidity = 72;

    // 👆 指尖停棲游標（靜止 0.4 秒後吸引彩蝶輕停指尖！）
    this.finger = {
      x: this.w * 0.5,
      y: this.h * 0.45,
      active: false,
      stillTime: 0,
      fade: 0,
    };

    // 🍃 微風陣風狀態
    this.breezePower = 0;

    this.vines = [];
    this.flowers = [];
    this.nightFlowers = [];
    this.leaves = [];
    this.fruitDish = { x: 0, y: 0, rx: 38 };
    this.puddle = { x: 0, y: 0, rx: 56, level: 0.72 };

    this.pollinationCount = 0;
    this.extraBlooms = 0;

    this.motes = [];
    this.petals = [];
    this.scales = [];
    this.leafChips = [];
    this.emptyShells = [];
    this.mistDrops = [];
    this.glassDrops = [];
    this.floatingIcons = [];

    this._rebuildGeometry();
    this._seedParticles();
  }

  get groundY() {
    return this.h - BUTTERFLY_CONFIG.soilHeight;
  }

  resize(w, h) {
    const nw = Math.max(460, w);
    const nh = Math.max(360, h);
    if (Math.abs(nw - this.w) < 1 && Math.abs(nh - this.h) < 1) return;
    this.w = nw;
    this.h = nh;
    this._rebuildGeometry();
    this._seedParticles();
  }

  setTheme(theme) {
    this.theme = theme === 'moonlight' ? 'moonlight' : 'greenhouse';
  }

  setDay(isDay) {
    this.isDay = Boolean(isDay);
  }

  setFinger(x, y, active) {
    const moved = Math.hypot(x - this.finger.x, y - this.finger.y);
    this.finger.x = Math.max(24, Math.min(this.w - 24, x));
    this.finger.y = Math.max(BUTTERFLY_CONFIG.roofY + 26, Math.min(this.groundY - 12, y));
    this.finger.active = Boolean(active);
    if (active) {
      this.finger.fade = 1.0;
      if (moved > 8) this.finger.stillTime = 0;
    } else {
      this.finger.stillTime = 0;
    }
  }

  triggerBreeze(strength = 1.0) {
    this.breezePower = Math.max(this.breezePower, Math.min(1.6, strength));
    const count = Math.round(14 * strength);
    const colors = ['#ff9ec8', '#ffd87a', '#9effd6', '#b8d8ff', '#ffe8f5'];
    for (let i = 0; i < count; i++) {
      if (this.petals.length >= 42) this.petals.shift();
      this.petals.push({
        x: Math.random() * this.w * 0.4,
        y: BUTTERFLY_CONFIG.roofY + 20 + Math.random() * (this.groundY - 50),
        vx: 90 + Math.random() * 110,
        vy: -14 + Math.random() * 34,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length],
        size: 3.2 + Math.random() * 2.5,
        life: 2.4 + Math.random() * 1.4,
      });
    }
  }

  spawnScaleDust(x, y, color, count = 4) {
    for (let i = 0; i < count; i++) {
      if (this.scales.length >= 70) this.scales.shift();
      this.scales.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 26 + this.breezePower * 45,
        vy: 8 + Math.random() * 18,
        r: 1.0 + Math.random() * 1.4,
        color,
        life: 0.9 + Math.random() * 0.6,
        maxLife: 1.5,
      });
    }
  }

  sprayMist(xNorm = 0.5, strength = 1.0) {
    const cx = Math.max(40, Math.min(this.w - 40, xNorm * this.w));
    const count = Math.round(28 * strength);
    for (let i = 0; i < count; i++) {
      this.mistDrops.push({
        x: cx + (Math.random() - 0.5) * 180,
        y: BUTTERFLY_CONFIG.roofY + 8 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 24,
        vy: 38 + Math.random() * 56,
        r: 1.0 + Math.random() * 1.4,
        life: 1.6 + Math.random() * 0.9,
      });
    }
    const dropCount = Math.round(12 * strength);
    for (let i = 0; i < dropCount; i++) {
      if (this.glassDrops.length >= 26) this.glassDrops.shift();
      this.glassDrops.push({
        x: Math.max(24, Math.min(this.w - 24, cx + (Math.random() - 0.5) * 290)),
        y: BUTTERFLY_CONFIG.roofY + 26 + Math.random() * (this.groundY * 0.55),
        r: 2.0 + Math.random() * 2.2,
        vy: 11 + Math.random() * 20,
        life: 4.5 + Math.random() * 3.5,
        maxLife: 8.0,
        trailY: 0,
      });
    }
    this.humidity = Math.min(96, this.humidity + 13 * strength);
    this.puddle.level = Math.min(1.0, this.puddle.level + 0.12 * strength);
  }

  replenishPuddle(amount = 0.18) {
    this.puddle.level = Math.min(1.0, this.puddle.level + amount);
  }

  spawnFloatingIcon(x, y, glyph, color) {
    if (this.floatingIcons.length > 32) this.floatingIcons.shift();
    this.floatingIcons.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: -22 - Math.random() * 14,
      glyph,
      color,
      life: 1.5,
      maxLife: 1.5,
      phase: Math.random() * Math.PI * 2,
    });
  }

  spawnLeafChip(x, y) {
    if (this.leafChips.length >= 24) this.leafChips.shift();
    this.leafChips.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + 1,
      vx: (Math.random() - 0.5) * 18,
      vy: 14 + Math.random() * 20,
      r: 1.3 + Math.random() * 1.1,
      life: 0.8 + Math.random() * 0.4,
    });
  }

  spawnEmptyShell(x, y, species) {
    if (this.emptyShells.length >= 6) this.emptyShells.shift();
    this.emptyShells.push({
      x,
      y,
      color: species?.palette?.core || '#8effc4',
      life: 7.5,
      maxLife: 7.5,
      phase: Math.random() * Math.PI * 2,
    });
  }

  pollinateFlower(idx) {
    const fl = this.flowers[idx];
    if (!fl) return false;
    fl.bloomPulse = 1.0;
    this.pollinationCount++;
    this.spawnScaleDust(fl.x, fl.y, '#ffe878', 5);
    if (this.pollinationCount % 4 === 0 && this.extraBlooms < 3) {
      this.extraBlooms++;
      const w = this.w;
      const gY = this.groundY;
      const spots = [
        { x: w * 0.36, y: gY - 76, stemBotX: w * 0.37, stemBotY: gY + 4, color: '#ffa8e2', glow: '#c92e8e', r: 12 },
        { x: w * 0.56, y: gY - 128, stemBotX: w * 0.55, stemBotY: gY + 4, color: '#82ffd2', glow: '#14a872', r: 13 },
        { x: w * 0.69, y: gY - 78, stemBotX: w * 0.68, stemBotY: gY + 4, color: '#ffe078', glow: '#d48c00', r: 12 },
      ];
      const sp = spots[(this.extraBlooms - 1) % spots.length];
      this.flowers.push({ ...sp, phase: Math.random() * Math.PI * 2, bloomPulse: 1.2 });
      this.spawnFloatingIcon(sp.x, sp.y - 18, '🌸', sp.color);
      return true;
    }
    return false;
  }

  getNightFlowerPos(idx, timeSec) {
    const nf = this.nightFlowers[idx % this.nightFlowers.length];
    const sway = Math.sin(timeSec * 1.4 + nf.phase) * (2.2 + this.breezePower * 8);
    return { x: nf.x + sway, y: nf.y, fl: nf };
  }

  _rebuildGeometry() {
    const w = this.w;
    const gY = this.groundY;

    // 紮根花圃泥土的優雅溫室開花藤蔓拱門與側枝（零懸空！）
    this.vines = [
      // 拱門主藤蔓：左土 → 頂弧 → 右土
      {
        p0: { x: w * 0.08, y: gY + 6 },
        p1: { x: w * 0.50, y: Math.max(BUTTERFLY_CONFIG.roofY + 22, gY - 315) },
        p2: { x: w * 0.92, y: gY + 6 },
        thick: 5.0,
      },
      // 左側優雅花枝
      {
        p0: { x: w * 0.14, y: gY - 120 },
        p1: { x: w * 0.26, y: gY - 175 },
        p2: { x: w * 0.36, y: gY - 150 },
        thick: 3.4,
      },
      // 右側蘭花垂枝
      {
        p0: { x: w * 0.85, y: gY - 135 },
        p1: { x: w * 0.72, y: gY - 190 },
        p2: { x: w * 0.62, y: gY - 156 },
        thick: 3.4,
      },
    ];

    // 7 朵紮根花圃與藤蔓的搖曳蜜源花叢（蝴蝶可停駐吸蜜！）
    this.flowers = [
      { x: w * 0.19, y: gY - 152, stemBotX: w * 0.16, stemBotY: gY - 122, color: '#ff8cc6', glow: '#c92478', r: 12, phase: 0.3, bloomPulse: 0 },
      { x: w * 0.33, y: gY - 156, stemBotX: w * 0.30, stemBotY: gY - 164, color: '#ffd066', glow: '#d47c00', r: 11, phase: 1.2, bloomPulse: 0 },
      { x: w * 0.44, y: gY - 92,  stemBotX: w * 0.42, stemBotY: gY + 4,   color: '#ff7aa8', glow: '#bf1b5b', r: 14, phase: 2.1, bloomPulse: 0 },
      { x: w * 0.53, y: gY - 114, stemBotX: w * 0.52, stemBotY: gY + 4,   color: '#c98aff', glow: '#6c2bd9', r: 15, phase: 2.9, bloomPulse: 0 },
      { x: w * 0.62, y: gY - 86,  stemBotX: w * 0.63, stemBotY: gY + 4,   color: '#ffaa55', glow: '#c95200', r: 13, phase: 3.7, bloomPulse: 0 },
      { x: w * 0.71, y: gY - 170, stemBotX: w * 0.74, stemBotY: gY - 180, color: '#80eaff', glow: '#1488c9', r: 11, phase: 4.5, bloomPulse: 0 },
      { x: w * 0.81, y: gY - 146, stemBotX: w * 0.84, stemBotY: gY - 135, color: '#ff92d0', glow: '#b8257a', r: 12, phase: 5.2, bloomPulse: 0 },
    ];

    // 3 朵僅於🌙月光深夜綻放的微光夜來香（吸引月亮蛾與皇蛾！）
    this.nightFlowers = [
      { x: w * 0.24, y: gY - 68, stemBotX: w * 0.24, stemBotY: gY + 4, r: 12, phase: 0.8 },
      { x: w * 0.49, y: gY - 76, stemBotX: w * 0.49, stemBotY: gY + 4, r: 13, phase: 2.4 },
      { x: w * 0.78, y: gY - 72, stemBotX: w * 0.78, stemBotY: gY + 4, r: 12, phase: 4.1 },
    ];

    // 6 片停棲＆寄主綠葉（全部可讓毛毛蟲啃食與倒掛結成翡翠金蛹！）
    this.leaves = [
      { x: w * 0.25, y: gY - 166, angle: -0.22, hasHost: true },
      { x: w * 0.74, y: gY - 176, angle: 0.24,  hasHost: true },
      { x: w * 0.38, y: gY - 228, angle: -0.14, hasHost: true },
      { x: w * 0.62, y: gY - 228, angle: 0.14,  hasHost: true },
      { x: w * 0.16, y: gY - 78,  angle: -0.35, hasHost: true },
      { x: w * 0.84, y: gY - 82,  angle: 0.35,  hasHost: true },
    ];

    // 底部左側熟果花蜜盤 ＋ 右側濕泥礦物水窪（Puddling）
    this.fruitDish = { x: w * 0.28, y: gY - 2, rx: 38 };
    this.puddle = { x: w * 0.74, y: gY + 3, rx: 58, level: this.puddle?.level ?? 0.75 };
  }

  _seedParticles() {
    this.motes = [];
    const gY = this.groundY;
    const n = Math.max(22, Math.round(this.w / 28));
    for (let i = 0; i < n; i++) {
      this.motes.push({
        x: Math.random() * this.w,
        y: BUTTERFLY_CONFIG.roofY + 20 + Math.random() * (gY - 40),
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 7,
        r: 1.0 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  getFlowerPos(idx, timeSec) {
    const fl = this.flowers[idx % this.flowers.length];
    const sway = Math.sin(timeSec * 1.6 + fl.phase) * (2.5 + this.breezePower * 9);
    return { x: fl.x + sway, y: fl.y, fl };
  }

  update(dt, timeSec) {
    const targetDay = this.isDay ? 1 : 0;
    this.dayMix += (targetDay - this.dayMix) * Math.min(1, dt * 3.0);

    this.humidity += (68 - this.humidity) * dt * 0.03;
    const targetTemp = this.isDay ? 26.2 : 21.8;
    this.tempC += (targetTemp - this.tempC) * dt * 0.4;

    if (this.breezePower > 0) {
      this.breezePower = Math.max(0, this.breezePower - dt * 0.55);
    }

    if (this.finger.active) {
      this.finger.stillTime += dt;
    } else {
      this.finger.fade = Math.max(0, this.finger.fade - dt * 3.0);
    }

    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.x += (p.vx + this.breezePower * 40) * dt;
      p.y += (p.vy + Math.sin(timeSec * 4 + i) * 16) * dt;
      p.rot += p.vrot * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x > this.w + 20 || p.y > this.groundY + 8) this.petals.splice(i, 1);
    }

    for (let i = this.scales.length - 1; i >= 0; i--) {
      const s = this.scales[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.scales.splice(i, 1);
    }

    for (let i = this.leafChips.length - 1; i >= 0; i--) {
      const c = this.leafChips[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.life -= dt;
      if (c.life <= 0 || c.y > this.groundY + 4) this.leafChips.splice(i, 1);
    }

    for (let i = this.emptyShells.length - 1; i >= 0; i--) {
      this.emptyShells[i].life -= dt;
      if (this.emptyShells[i].life <= 0) this.emptyShells.splice(i, 1);
    }

    for (const fl of this.flowers) {
      if (fl.bloomPulse > 0) fl.bloomPulse = Math.max(0, fl.bloomPulse - dt * 1.4);
    }

    for (let i = this.mistDrops.length - 1; i >= 0; i--) {
      const m = this.mistDrops[i];
      m.x += (m.vx + this.breezePower * 30) * dt;
      m.y += m.vy * dt;
      m.vy += 20 * dt;
      m.life -= dt;
      if (m.life <= 0 || m.y > this.groundY + 6) this.mistDrops.splice(i, 1);
    }

    for (let i = this.glassDrops.length - 1; i >= 0; i--) {
      const d = this.glassDrops[i];
      d.life -= dt;
      const slide = d.vy * (0.4 + 0.6 * Math.abs(Math.sin(timeSec * 1.8 + i)));
      d.y += slide * dt;
      d.trailY = Math.min(22, d.trailY + slide * dt * 0.45);
      if (d.life <= 0 || d.y > this.h - 10) this.glassDrops.splice(i, 1);
    }

    for (let i = this.floatingIcons.length - 1; i >= 0; i--) {
      const ic = this.floatingIcons[i];
      ic.life -= dt;
      ic.x += (ic.vx + Math.sin(timeSec * 4 + ic.phase) * 10) * dt;
      ic.y += ic.vy * dt;
      if (ic.life <= 0) this.floatingIcons.splice(i, 1);
    }

    for (const m of this.motes) {
      m.x += (m.vx + this.breezePower * 60 + Math.sin(timeSec * 1.1 + m.phase) * 6) * dt;
      m.y += (m.vy + Math.cos(timeSec * 0.9 + m.phase) * 4) * dt;
      if (m.x < 10) m.x = this.w - 10;
      if (m.x > this.w - 10) m.x = 10;
      if (m.y < BUTTERFLY_CONFIG.roofY + 12) m.y = this.groundY - 14;
      if (m.y > this.groundY - 10) m.y = BUTTERFLY_CONFIG.roofY + 16;
    }
  }

  drawBack(ctx, timeSec, isHolo = false) {
    const w = this.w;
    const h = this.h;
    const gY = this.groundY;
    const isMoonTheme = this.theme === 'moonlight';

    if (isHolo) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (this.dayMix > 0.5 && !isMoonTheme) {
        grad.addColorStop(0, GLOW_PALETTE.bgSunTop);
        grad.addColorStop(0.55, GLOW_PALETTE.bgSunMid);
        grad.addColorStop(1, GLOW_PALETTE.bgSunBot);
      } else if (this.dayMix > 0.5 && isMoonTheme) {
        grad.addColorStop(0, '#0f1b38');
        grad.addColorStop(0.6, '#142640');
        grad.addColorStop(1, '#0e2124');
      } else {
        grad.addColorStop(0, GLOW_PALETTE.bgMoonTop);
        grad.addColorStop(0.55, GLOW_PALETTE.bgMoonMid);
        grad.addColorStop(1, GLOW_PALETTE.bgMoonBot);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // ☀️ 白天溫室斜射陽光束 vs 🌙 深夜彎月與微光星塵
    if (!isHolo) {
      ctx.save();
      if (this.dayMix > 0.05) {
        for (let i = 0; i < 3; i++) {
          const bx = w * (0.18 + i * 0.28) + Math.sin(timeSec * 0.35 + i) * 12;
          const sg = ctx.createLinearGradient(bx, BUTTERFLY_CONFIG.roofY, bx + 115, gY);
          sg.addColorStop(0, `rgba(255, 240, 175, ${0.20 * this.dayMix})`);
          sg.addColorStop(1, 'rgba(255, 225, 140, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(bx - 32, BUTTERFLY_CONFIG.roofY);
          ctx.lineTo(bx + 44, BUTTERFLY_CONFIG.roofY);
          ctx.lineTo(bx + 160, gY);
          ctx.lineTo(bx + 24, gY);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (this.dayMix < 0.92) {
        const na = 1 - this.dayMix;
        const mx = w * 0.84;
        const my = 66;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 82);
        mg.addColorStop(0, `rgba(170, 220, 255, ${0.24 * na})`);
        mg.addColorStop(1, 'rgba(110, 160, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 82, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.82 * na;
        glowStroke(ctx, '#d4eeff', '#6aaeff', 1.9, 12, () => {
          ctx.arc(mx, my, 15, 0.4, Math.PI * 1.75);
        });
      }
      ctx.restore();
    }

    // 浮游花粉微光／夜間流螢
    for (const m of this.motes) {
      const a = (this.isDay ? 0.28 : 0.56) + 0.28 * Math.sin(timeSec * 2.2 + m.phase);
      ctx.save();
      ctx.globalAlpha = a;
      glowDot(ctx, m.x, m.y, m.r, this.isDay ? '#fff6bd' : '#a8ffcf', this.isDay ? '#ffb84d' : '#2ee89a', 7);
      ctx.restore();
    }

    // 溫室頂部圓弧玻璃骨架線
    glowLine(ctx, 10, BUTTERFLY_CONFIG.roofY, w - 10, BUTTERFLY_CONFIG.roofY,
      this.isDay ? '#9ef5d8' : '#7eb6ff', this.isDay ? '#1b8a68' : '#2856b8', 1.6, 8);

    // 紮根花圃的溫室開花藤蔓拱門與側枝
    for (const v of this.vines) {
      glowStroke(ctx, GLOW_PALETTE.vineCore, GLOW_PALETTE.vineGlow, v.thick, 8, () => {
        ctx.moveTo(v.p0.x, v.p0.y);
        ctx.quadraticCurveTo(v.p1.x, v.p1.y, v.p2.x, v.p2.y);
      });
    }

    // 停棲綠葉（包含毛毛蟲與垂蛹的寄主葉）
    for (const lf of this.leaves) {
      const sway = Math.sin(timeSec * 1.4 + lf.x * 0.02) * (0.04 + this.breezePower * 0.14);
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.angle + sway);
      ctx.fillStyle = 'rgba(36, 118, 66, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      glowStroke(ctx, '#7effad', '#188844', 1.4, 6, () => {
        ctx.ellipse(0, 0, 18, 7.5, 0, 0, Math.PI * 2);
        ctx.moveTo(-16, 0);
        ctx.lineTo(16, 0);
      });
      ctx.restore();
    }

    // 7+ 朵搖曳蜜源花叢（含花莖、五瓣花冠與亮金花蕊＋授粉綻放光暈）
    for (let i = 0; i < this.flowers.length; i++) {
      const { x, y, fl } = this.getFlowerPos(i, timeSec);
      const pulseScale = 1 + (fl.bloomPulse || 0) * 0.28;
      glowStroke(ctx, '#68d486', '#167a40', 2.2, 5, () => {
        ctx.moveTo(fl.stemBotX, fl.stemBotY);
        ctx.quadraticCurveTo((fl.stemBotX + x) * 0.5, (fl.stemBotY + y) * 0.5 + 10, x, y + 4);
      });
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pulseScale, pulseScale);
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5 + Math.sin(timeSec * 0.8 + fl.phase) * 0.06;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = fl.glow;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.ellipse(fl.r * 0.62, 0, fl.r * 0.58, fl.r * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.92;
        glowStroke(ctx, fl.color, fl.glow, 1.35, 7 + (fl.bloomPulse || 0) * 8, () => {
          ctx.ellipse(fl.r * 0.62, 0, fl.r * 0.58, fl.r * 0.34, 0, 0, Math.PI * 2);
        });
        ctx.restore();
      }
      glowDot(ctx, 0, 0, 3.2, '#fff5a8', '#ffae00', 8);
      ctx.restore();
    }

    // 🌙 夜晚限定綻放的微光「月光夜來香」（專門吸引月亮蛾與皇蛾！）
    if (this.dayMix < 0.78) {
      const nightOpen = Math.min(1, (0.78 - this.dayMix) / 0.65);
      for (let i = 0; i < this.nightFlowers.length; i++) {
        const { x, y, fl } = this.getNightFlowerPos(i, timeSec);
        ctx.save();
        ctx.globalAlpha = nightOpen * 0.92;
        glowStroke(ctx, '#68d4a6', '#167a5a', 1.8, 5, () => {
          ctx.moveTo(fl.stemBotX, fl.stemBotY);
          ctx.lineTo(x, y + 4);
        });
        ctx.translate(x, y);
        ctx.scale(0.5 + nightOpen * 0.55, 0.5 + nightOpen * 0.55);
        for (let p = 0; p < 6; p++) {
          const a = (p * Math.PI * 2) / 6 + timeSec * 0.12;
          ctx.save();
          ctx.rotate(a);
          glowStroke(ctx, '#e2fbff', '#62d8ff', 1.3, 10, () => {
            ctx.ellipse(fl.r * 0.58, 0, fl.r * 0.54, fl.r * 0.24, 0, 0, Math.PI * 2);
          });
          ctx.restore();
        }
        glowDot(ctx, 0, 0, 3.2, '#ffffff', '#7effd4', 12);
        ctx.restore();
      }
    }

    // 底部花圃泥土層
    ctx.save();
    const soilGrad = ctx.createLinearGradient(0, gY, 0, h);
    soilGrad.addColorStop(0, 'rgba(44, 62, 42, 0.55)');
    soilGrad.addColorStop(1, 'rgba(14, 24, 18, 0.92)');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, gY, w, h - gY);
    ctx.restore();

    glowStroke(ctx, '#7ec48c', '#1c6e42', 1.8, 8, () => {
      ctx.moveTo(0, gY);
      for (let x = 0; x <= w; x += 32) {
        ctx.lineTo(x, gY + Math.sin(x * 0.04) * 1.8);
      }
    });

    // 左側木製熟成水果花蜜盤
    const d = this.fruitDish;
    glowStroke(ctx, '#f2c894', '#8f5822', 2.0, 7, () => {
      ctx.moveTo(d.x - d.rx, d.y - 6);
      ctx.lineTo(d.x + d.rx, d.y - 6);
      ctx.quadraticCurveTo(d.x + d.rx - 4, d.y + 4, d.x, d.y + 4);
      ctx.quadraticCurveTo(d.x - d.rx + 4, d.y + 4, d.x - d.rx, d.y - 6);
    });

    // 右側反光濕泥礦物水窪（Puddling — 蝴蝶群聚吸水補充礦物質！）
    const pd = this.puddle;
    const prx = pd.rx * (0.72 + pd.level * 0.32);
    ctx.save();
    ctx.fillStyle = 'rgba(72, 212, 255, 0.22)';
    ctx.beginPath();
    ctx.ellipse(pd.x, pd.y + 6, prx, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    glowStroke(ctx, GLOW_PALETTE.puddleCore, GLOW_PALETTE.puddleGlow, 1.6, 10, () => {
      ctx.ellipse(pd.x, pd.y + 6, prx, 11, 0, 0, Math.PI * 2);
    });
    // 水波微光漣漪
    const rip = ((timeSec * 0.6) % 1);
    ctx.globalAlpha = (1 - rip) * 0.55;
    glowStroke(ctx, '#ccfaff', '#22b8e8', 1.1, 6, () => {
      ctx.ellipse(pd.x, pd.y + 6, prx * rip, 9 * rip, 0, 0, Math.PI * 2);
    });
    ctx.restore();
  }

  drawFront(ctx, timeSec) {
    // 飄舞花瓣
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(0.88, p.life * 0.65);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 枝條下破蛹留下的半透明空蛹殼
    for (const sh of this.emptyShells) {
      drawEmptyShell(ctx, sh, timeSec);
    }

    // 毛毛蟲啃葉飄落的翠綠小葉屑
    for (const c of this.leafChips) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, c.life * 1.2);
      glowDot(ctx, c.x, c.y, c.r, '#9effa8', '#1e9c44', 4);
      ctx.restore();
    }

    // 閃爍鱗粉微粒
    for (const s of this.scales) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife) * 0.85;
      glowDot(ctx, s.x, s.y, s.r, s.color, s.color, 6);
      ctx.restore();
    }

    // 前景玻璃凝結晨露水珠
    for (const d of this.glassDrops) {
      const a = Math.min(0.72, (d.life / d.maxLife) * 1.1);
      ctx.save();
      ctx.globalAlpha = a * 0.38;
      ctx.strokeStyle = '#a8f6ff';
      ctx.lineWidth = Math.max(1, d.r * 0.55);
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - d.trailY);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();

      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(186, 248, 255, 0.34)';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r, d.r * 1.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(225, 252, 255, 0.85)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    // 空中晨露細霧
    for (const m of this.mistDrops) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.8, m.life * 0.6);
      glowDot(ctx, m.x, m.y, m.r, '#b6fcff', '#22d8ff', 6);
      ctx.restore();
    }

    // 浮動圖示（💛 / 💃 / ✨ / 🌺）
    for (const ic of this.floatingIcons) {
      const alpha = Math.max(0, ic.life / ic.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 15px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = ic.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = ic.color;
      ctx.fillText(ic.glyph, ic.x, ic.y);
      ctx.restore();
    }

    // 👆 指尖停棲光環游標（靜止超過 0.4s 時外環變金色表示「歡迎彩蝶停駐！」）
    if (this.finger.fade > 0.02) {
      const { x, y, fade, stillTime } = this.finger;
      const ready = stillTime >= 0.4;
      ctx.save();
      ctx.globalAlpha = fade * 0.88;
      glowCircle(
        ctx,
        x,
        y,
        (ready ? 15 : 11) + Math.sin(timeSec * 8) * 2,
        ready ? '#ffe87a' : '#8ef8ff',
        ready ? '#ffaa22' : '#24b8ff',
        1.6,
        12
      );
      glowDot(ctx, x, y, 3.0, '#ffffff', ready ? '#ffaa22' : '#24b8ff', 8);
      ctx.restore();
    }
  }
}
