// 蝴蝶 5 款專屬花蜜、熟成水果泥與礦物露水物理＋線稿：
// 🌺 扶桑花蜜（激發群蝶共舞）、🍊 甜橙果泥、🍉 西瓜甜汁、🍌 熟香蕉泥、💧 礦物露水（補充水窪吸引吸水派對！）

import { BUTTERFLY_CONFIG, NECTAR_TYPES } from '../shared/config.js';
import { glowCircle, glowDot, glowStroke } from './glow-draw.js';

export class NectarSystem {
  constructor() {
    this.items = [];
  }

  spawn(x, count = 1, nectarId = 'hibiscus', habitat = null) {
    const spec = NECTAR_TYPES[nectarId] || NECTAR_TYPES.hibiscus;
    const w = habitat ? habitat.w : BUTTERFLY_CONFIG.refWidth;
    const n = Math.max(1, Math.min(8, count));

    for (let i = 0; i < n; i++) {
      if (this.items.length >= 40) this.items.shift();
      this.items.push({
        x: Math.max(26, Math.min(w - 26, x + (Math.random() - 0.5) * 44)),
        y: BUTTERFLY_CONFIG.roofY + 14 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 24,
        vy: 16 + Math.random() * 22,
        spec,
        sipsLeft: spec.isMineral ? 2 : 3,
        maxSips: spec.isMineral ? 2 : 3,
        settled: false,
        onFlowerIdx: -1,
        age: 0,
      });
    }
  }

  update(dt, habitat, timeSec) {
    const gY = habitat.groundY;
    const w = habitat.w;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.age += dt;
      if (it.age > 45 || it.sipsLeft <= 0) {
        this.items.splice(i, 1);
        continue;
      }

      if (!it.settled) {
        it.vy += 220 * dt;
        it.x += (it.vx + habitat.breezePower * 35) * dt;
        it.y += it.vy * dt;

        if (it.x < 18) { it.x = 18; it.vx = Math.abs(it.vx) * 0.4; }
        if (it.x > w - 18) { it.x = w - 18; it.vx = -Math.abs(it.vx) * 0.4; }

        // 若花蜜滴落在蜜源花蕊附近，直接凝結成閃亮花蜜露珠！
        if (!it.spec.isMineral) {
          for (let fi = 0; fi < habitat.flowers.length; fi++) {
            const fp = habitat.getFlowerPos(fi, timeSec);
            if (Math.hypot(it.x - fp.x, it.y - fp.y) < 20) {
              it.settled = true;
              it.onFlowerIdx = fi;
              it.x = fp.x;
              it.y = fp.y;
              it.vx = 0;
              it.vy = 0;
              break;
            }
          }
          if (it.settled) continue;
        }

        // 落在熟果花蜜盤或濕泥礦物水窪
        const dish = habitat.fruitDish;
        const onDish = Math.abs(it.x - dish.x) < dish.rx - 4;
        const stopY = onDish ? dish.y - 8 : gY - 2;
        if (it.y >= stopY) {
          it.y = stopY;
          it.vx = 0;
          it.vy = 0;
          it.settled = true;
          if (it.spec.isMineral) {
            habitat.replenishPuddle(0.14);
          }
        }
      } else if (it.onFlowerIdx >= 0) {
        const fp = habitat.getFlowerPos(it.onFlowerIdx, timeSec);
        it.x = fp.x;
        it.y = fp.y;
      }
    }
  }

  draw(ctx, timeSec) {
    for (const it of this.items) {
      const { spec } = it;
      const ratio = Math.max(0.45, it.sipsLeft / it.maxSips);
      const pulse = 1 + Math.sin(timeSec * 3.8 + it.x) * 0.07;

      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.scale(ratio * pulse, ratio * pulse);

      if (spec.isMineral) {
        // 晶瑩礦物露珠
        glowStroke(ctx, spec.core, spec.glow, 1.7, 10, () => {
          ctx.moveTo(0, -6);
          ctx.quadraticCurveTo(5.5, 1.5, 0, 5.5);
          ctx.quadraticCurveTo(-5.5, 1.5, 0, -6);
        });
        glowDot(ctx, -1, 0.5, 1.8, '#ffffff', spec.glow, 6);
      } else {
        // 發光花蜜球／果泥珠
        ctx.fillStyle = spec.glow;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        glowCircle(ctx, 0, 0, 5.6, spec.core, spec.glow, 1.7, 10);
        glowDot(ctx, -1.6, -1.6, 1.6, '#ffffff', spec.core, 5);
        if (spec.boostDance) {
          glowCircle(ctx, 0, 0, 8.8, '#ffd6ec', spec.glow, 0.85, 6);
        }
      }

      ctx.restore();
    }
  }
}
