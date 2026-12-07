// 蝴蝶群體生態 AI 與 2 分鐘毛毛蟲→翡翠金蛹→破蛹晾翅生命週期：
// - 優雅正弦波振翅飛舞、蜜源花蕊吸蜜、濕泥礦物水窪吸水（Puddling）
// - 👆 指尖停棲：手指／游標靜止超過 0.4s 時，附近蝴蝶溫柔飛來停在指尖輕輕開合翅膀！
// - 💃 群蝶螺旋共舞：圍繞中央花叢跳起螺旋求偶舞，灑落彩色鱗粉
// - ☀️/🌙 鮮明日夜切換：白天日行蝶飛舞吸蜜、夜蛾歸蔭休息；深夜日行蝶收翅安睡（枯葉蝶合翅偽裝！）、月亮蛾＆皇蛾展開巨翼夜飛
// - 🐛 2 分鐘變態生命週期：葉片毛毛蟲啃食成長 → 枝條下倒掛翡翠金點垂蛹 → 破蛹晾乾翅膀起飛！

import { BUTTERFLY_CONFIG, LIFECYCLE_CONFIG } from '../shared/config.js';
import {
  BUTTERFLY_SPECIES,
  BUTTERFLY_SPECIES_MAP,
  drawButterfly,
  drawChrysalis,
  drawEgg,
  drawLarva,
} from './species.js';

export class ButterflyFlock {
  constructor(habitat, nectarSystem, callbacks = {}) {
    this.habitat = habitat;
    this.nectar = nectarSystem;
    this.onDance = callbacks.onDance || (() => {});
    this.onSip = callbacks.onSip || (() => {});
    this.onLand = callbacks.onLand || (() => {});
    this.onMetamorphosis = callbacks.onMetamorphosis || (() => {});
    this.onBloom = callbacks.onBloom || (() => {});

    this.butterflies = [];
    this.larvae = [];
    this.eclosedSpecies = new Set();
    this.recordWingspanMm = 0;
    this.recordSpeciesName = '';
    this.maxButterflies = 12;
    this.danceCount = 0;
    this.totalSips = 0;
    this.danceTimer = 0;

    // 真實養蝶體驗：一開缸全部從「珍珠蝶卵 → 毛毛蟲 → 翡翠金蛹」開始培育！
    this._spawnLarva(0, 'morpho', LIFECYCLE_CONFIG.totalDurationSec - 3.5);
    this._spawnLarva(1, 'birdwing', LIFECYCLE_CONFIG.totalDurationSec - 14);
    this._spawnLarva(2, 'monarch', LIFECYCLE_CONFIG.larvaDurationSec - 9);
    this._spawnLarva(3, 'dead_leaf', LIFECYCLE_CONFIG.larvaDurationSec * 0.52);
    this._spawnLarva(4, 'luna_moth', 6.5); // 葉背晶瑩珍珠蝶卵，約 5.5 秒後孵化！
  }

  _spawnById(speciesId, initial = false, opts = {}) {
    const sp = BUTTERFLY_SPECIES_MAP[speciesId] || BUTTERFLY_SPECIES[0];
    const [minW, maxW] = sp.wingspanRange || [90, 120];
    const sizeMult = opts.sizeMult || 1.0;
    const wingspanMm = Number(((minW + Math.random() * (maxW - minW)) * sizeMult).toFixed(1));
    const gY = this.habitat.groundY;

    const shouldSleepNow = this.habitat.isDay ? sp.nocturnal : !sp.nocturnal;
    const leaf = this.habitat.leaves[Math.floor(Math.random() * this.habitat.leaves.length)];
    const x = opts.x ?? (shouldSleepNow && initial ? leaf.x : (70 + Math.random() * (this.habitat.w - 140)));
    const y = opts.y ?? (shouldSleepNow && initial ? leaf.y : (80 + Math.random() * (gY - 140)));

    const b = {
      id: `${speciesId}-${Math.random().toString(36).slice(2, 7)}`,
      species: sp,
      wingspanMm,
      sizeMult,
      variant: opts.variant || null, // null | 'gold' | 'stardust'
      x,
      y,
      vx: (Math.random() - 0.5) * 40,
      vy: (Math.random() - 0.5) * 20,
      facing: Math.random() < 0.5 ? 1 : -1,
      perchAngle: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,

      // 'fly' | 'rest' | 'sleep' | 'sip' | 'puddle' | 'finger' | 'dance' | 'drying'
      mode: opts.mode || (shouldSleepNow && initial ? 'sleep' : 'fly'),
      targetX: 80 + Math.random() * (this.habitat.w - 160),
      targetY: 70 + Math.random() * (gY - 130),
      flowerIdx: -1,
      leafIdx: -1,
      stateTimer: opts.dryingTimer || (2.5 + Math.random() * 4.5),
      sipCooldown: 0,
      danceAngle: Math.random() * Math.PI * 2,
      danceRadius: 55 + Math.random() * 65,
    };

    this.butterflies.push(b);
    return b;
  }

  _spawnLarva(hostSlot, speciesId = null, initialAge = 0) {
    const hosts = this.habitat.leaves.filter((l) => l.hasHost);
    const host = hosts[hostSlot % hosts.length] || this.habitat.leaves[0];
    const pool = ['morpho', 'helena', 'birdwing', 'monarch', 'sunset_moth', 'luna_moth', 'emerald', 'glasswing'];
    const spId = speciesId || pool[Math.floor(Math.random() * pool.length)];
    const sp = BUTTERFLY_SPECIES_MAP[spId] || BUTTERFLY_SPECIES[0];

    const eggEnd = LIFECYCLE_CONFIG.eggDurationSec || 12;
    const pupaStart = LIFECYCLE_CONFIG.larvaDurationSec;
    const stage = initialAge < eggEnd ? 'egg' : (initialAge >= pupaStart ? 'chrysalis' : 'larva');

    this.larvae.push({
      id: `larva-${Math.random().toString(36).slice(2, 7)}`,
      hostSlot,
      species: sp,
      stage,
      age: initialAge,
      mistCount: 0,
      x: host.x,
      y: host.y - 3,
      dir: Math.random() < 0.5 ? 1 : -1,
      phase: Math.random() * Math.PI * 2,
      eggProgress: Math.min(1, initialAge / eggEnd),
      progress: Math.max(0, Math.min(1, (initialAge - eggEnd) / (pupaStart - eggEnd))),
      pupaProgress: Math.max(0, (initialAge - pupaStart) / LIFECYCLE_CONFIG.chrysalisDurationSec),
    });
  }

  _findFreeHostSlot() {
    const used = new Set(this.larvae.map((l) => l.hostSlot));
    const total = this.habitat.leaves.filter((l) => l.hasHost).length || 6;
    for (let i = 0; i < total; i++) {
      if (!used.has(i)) return i;
    }
    return -1;
  }

  addSpecies(speciesId) {
    if (this.butterflies.length + this.larvae.length >= this.maxButterflies + LIFECYCLE_CONFIG.maxLarvae) {
      return { ok: false, reason: `蝴蝶籠已達上限（最多 ${this.maxButterflies} 隻成蟲與 ${LIFECYCLE_CONFIG.maxLarvae} 隻幼蛹）` };
    }
    const freeSlot = this._findFreeHostSlot();
    if (freeSlot >= 0 && this.larvae.length < LIFECYCLE_CONFIG.maxLarvae) {
      this._spawnLarva(freeSlot, speciesId, LIFECYCLE_CONFIG.larvaDurationSec * 0.35);
      const lv = this.larvae[this.larvae.length - 1];
      this.habitat.spawnFloatingIcon(lv.x, lv.y - 16, '🐛', lv.species.palette.core);
      return { ok: true, isLarva: true, larva: lv };
    }
    if (this.butterflies.length >= this.maxButterflies) {
      return { ok: false, reason: `蝴蝶籠已達上限（最多 ${this.maxButterflies} 隻）` };
    }
    const b = this._spawnById(speciesId, false);
    this.habitat.spawnScaleDust(b.x, b.y, b.species.palette.core, 8);
    return { ok: true, isLarva: false, butterfly: b };
  }

  removeSpecies(speciesId) {
    for (let i = this.butterflies.length - 1; i >= 0; i--) {
      if (this.butterflies[i].species.id === speciesId) {
        this.butterflies.splice(i, 1);
        return true;
      }
    }
    for (let i = this.larvae.length - 1; i >= 0; i--) {
      if (this.larvae[i].species.id === speciesId) {
        this.larvae.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  getSpeciesCounts() {
    const counts = {};
    for (const b of this.butterflies) {
      counts[b.species.id] = (counts[b.species.id] || 0) + 1;
    }
    for (const lv of this.larvae) {
      counts[lv.species.id] = (counts[lv.species.id] || 0) + 1;
    }
    return counts;
  }

  applyPreset(speciesIds) {
    this.butterflies = [];
    this.larvae = [];
    const list = speciesIds.slice(0, LIFECYCLE_CONFIG.maxLarvae);
    const ages = [
      LIFECYCLE_CONFIG.totalDurationSec - 3.0,
      LIFECYCLE_CONFIG.totalDurationSec - 12.0,
      LIFECYCLE_CONFIG.larvaDurationSec - 6.0,
      LIFECYCLE_CONFIG.larvaDurationSec * 0.65,
      LIFECYCLE_CONFIG.larvaDurationSec * 0.35,
      LIFECYCLE_CONFIG.larvaDurationSec * 0.12,
    ];
    list.forEach((id, idx) => {
      this._spawnLarva(idx, id, ages[idx % ages.length]);
    });
  }

  // ☀️/🌙 日夜切換時的鮮明生態反應！
  onDayNightChange(isDay) {
    const hab = this.habitat;
    for (let i = 0; i < this.butterflies.length; i++) {
      const b = this.butterflies[i];
      if (b.mode === 'drying') continue;
      const activeNow = isDay ? !b.species.nocturnal : b.species.nocturnal;
      if (activeNow) {
        b.mode = 'fly';
        b.leafIdx = -1;
        b.stateTimer = 3.5 + Math.random() * 4;
        b.targetX = 70 + Math.random() * (hab.w - 140);
        b.targetY = 60 + Math.random() * (hab.groundY - 120);
        hab.spawnScaleDust(b.x, b.y, b.species.palette.core, 5);
      } else {
        // 尋找葉片收翅安睡（枯葉蝶會直接變身枯葉偽裝！）
        const lfIdx = i % hab.leaves.length;
        const lf = hab.leaves[lfIdx];
        b.mode = 'fly';
        b.leafIdx = lfIdx;
        b.wantSleep = true;
        b.targetX = lf.x;
        b.targetY = lf.y;
      }
    }
  }

  // 🍃 微風花扇：吹飛所有停棲＆偽裝中的蝴蝶（枯葉蝶瞬間展翅現形！）
  onBreeze(strength = 1.0) {
    const hab = this.habitat;
    for (const b of this.butterflies) {
      if (b.mode === 'drying') continue;
      b.wantSleep = false;
      b.mode = 'fly';
      b.leafIdx = -1;
      b.flowerIdx = -1;
      b.vx += (70 + Math.random() * 65) * strength;
      b.vy += (-35 - Math.random() * 35) * strength;
      b.stateTimer = 3.5 + Math.random() * 3.5;
      b.targetX = 80 + Math.random() * (hab.w - 160);
      b.targetY = 60 + Math.random() * (hab.groundY - 130);
      hab.spawnScaleDust(b.x, b.y, b.species.palette.core, 6);
    }
  }

  // 💦 晨露噴霧：加速毛毛蟲／金蛹成長，並增加羽化後的翼展紀錄！
  onMistBoost() {
    for (const lv of this.larvae) {
      lv.age += LIFECYCLE_CONFIG.mistGrowthBoostSec;
      lv.mistCount = Math.min(8, (lv.mistCount || 0) + 1);
      this.habitat.spawnFloatingIcon(lv.x, lv.y - 16, '💧', '#8ef8ff');
    }
  }

  // 💃 一鍵號召「群蝶螺旋求偶共舞」
  triggerSpiralDance() {
    const dancers = this.butterflies.filter((b) => b.mode !== 'drying');
    if (dancers.length === 0) return false;
    this.danceTimer = 6.5;
    this.danceCount++;
    dancers.forEach((b, idx) => {
      b.mode = 'dance';
      b.wantSleep = false;
      b.danceAngle = (idx / dancers.length) * Math.PI * 2;
      b.danceRadius = 46 + (idx % 3) * 32;
      this.habitat.spawnScaleDust(b.x, b.y, b.species.palette.core, 6);
    });
    this.habitat.spawnFloatingIcon(this.habitat.w * 0.5, this.habitat.h * 0.36, '💃', '#ff9ec8');
    this.onDance({ dancers: dancers.length });
    return true;
  }

  pickInspectableAt(x, y, maxDist = 38) {
    let best = null;
    let bestD = maxDist;
    for (const b of this.butterflies) {
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < bestD) { bestD = d; best = { kind: 'butterfly', entity: b }; }
    }
    if (best) return best;
    for (const lv of this.larvae) {
      const cy = lv.stage === 'chrysalis' ? lv.y + 14 : lv.y - 2;
      const d = Math.hypot(lv.x - x, cy - y);
      if (d < bestD) { bestD = d; best = { kind: 'larva', entity: lv }; }
    }
    return best;
  }

  getStatusText(entity, kind = 'butterfly') {
    if (kind === 'larva') {
      if (entity.stage === 'egg') return '珍珠蝶卵孵化中';
      return entity.stage === 'chrysalis' ? '倒掛翡翠金蛹變態中' : '葉片啃食成長中';
    }
    if (entity.mode === 'dance') return '螺旋求偶共舞中';
    if (entity.mode === 'finger') return '指尖溫柔停棲中';
    if (entity.mode === 'sip') return '花蕊吸蜜中';
    if (entity.mode === 'puddle') return '水窪吸礦物中';
    if (entity.mode === 'drying') return '破蛹晾乾翅膀中';
    if (entity.mode === 'sleep' || entity.mode === 'rest') {
      return entity.species.leafCamo ? '枯葉合翅偽裝中' : '葉背收翅安睡中';
    }
    return '翩翩飛舞中';
  }

  update(dt, timeSec) {
    const hab = this.habitat;

    // 1. 更新 2 分鐘毛毛蟲 → 翡翠金蛹 → 破蛹羽化生命週期
    this._updateLarvae(dt, timeSec);

    // 2. 更新群蝶螺旋共舞計時
    if (this.danceTimer > 0) {
      this.danceTimer = Math.max(0, this.danceTimer - dt);
      if (this.danceTimer === 0) {
        for (const b of this.butterflies) {
          if (b.mode === 'dance') {
            b.mode = 'fly';
            b.stateTimer = 3 + Math.random() * 3;
          }
        }
      }
    }

    // 3. 更新指尖停棲邀請（靜止 0.4s 後，最多邀請 2 隻鄰近蝴蝶飛來停在指尖！）
    const fingerReady = hab.finger.active && hab.finger.stillTime >= 0.4;
    let perchedOnFinger = this.butterflies.filter((b) => b.mode === 'finger').length;

    for (const b of this.butterflies) {
      if (b.sipCooldown > 0) b.sipCooldown = Math.max(0, b.sipCooldown - dt);

      if (b.mode === 'drying') {
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
          b.mode = 'fly';
          b.stateTimer = 4;
          hab.spawnScaleDust(b.x, b.y, b.species.palette.core, 10);
        }
        continue;
      }

      if (b.mode === 'dance') {
        b.danceAngle += dt * (2.2 + (b.species.flapRate * 0.1));
        const cx = hab.w * 0.5;
        const cy = hab.groundY * 0.48;
        const tx = cx + Math.cos(b.danceAngle) * b.danceRadius * 1.35;
        const ty = cy + Math.sin(b.danceAngle) * b.danceRadius * 0.65;
        b.vx = (tx - b.x) * 4.5;
        b.vy = (ty - b.y) * 4.5;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (Math.abs(b.vx) > 5) b.facing = b.vx > 0 ? 1 : -1;
        if (Math.random() < dt * 4.5) hab.spawnScaleDust(b.x, b.y, b.species.palette.core, 1);
        continue;
      }

      if (b.mode === 'finger') {
        if (!hab.finger.active || hab.finger.stillTime < 0.05) {
          b.mode = 'fly';
          b.vy = -45;
          b.stateTimer = 2.5;
        } else {
          b.x += (hab.finger.x - b.x) * Math.min(1, dt * 10);
          b.y += ((hab.finger.y - 6) - b.y) * Math.min(1, dt * 10);
          b.vx = 0; b.vy = 0;
        }
        continue;
      }

      if (b.mode === 'sleep' || b.mode === 'rest' || b.mode === 'sip' || b.mode === 'puddle') {
        if (b.mode === 'sip' && b.flowerIdx >= 0) {
          const fp = hab.getFlowerPos(b.flowerIdx, timeSec);
          b.x = fp.x;
          b.y = fp.y - 8;
        }
        b.stateTimer -= dt;
        // 停棲時若有花蜜剛滴下或指尖邀請，優雅起飛！
        if (fingerReady && perchedOnFinger < 2 && b.mode !== 'sleep' && Math.hypot(b.x - hab.finger.x, b.y - hab.finger.y) < 180) {
          b.mode = 'fly';
          b.targetX = hab.finger.x;
          b.targetY = hab.finger.y - 6;
          continue;
        }
        if (b.mode !== 'sleep' && b.stateTimer <= 0) {
          b.mode = 'fly';
          b.flowerIdx = -1;
          b.leafIdx = -1;
          b.stateTimer = 3.2 + Math.random() * 4.0;
          b.targetX = 65 + Math.random() * (hab.w - 130);
          b.targetY = 60 + Math.random() * (hab.groundY - 125);
        }
        continue;
      }

      // ---- 飛行模式 ('fly') ----
      let aimX = b.targetX;
      let aimY = b.targetY;
      let seekingFinger = false;
      let seekingNectar = null;

      if (b.wantSleep && b.leafIdx >= 0) {
        const lf = hab.leaves[b.leafIdx % hab.leaves.length];
        aimX = lf.x;
        aimY = lf.y;
      } else if (fingerReady && perchedOnFinger < 2 && Math.hypot(b.x - hab.finger.x, b.y - hab.finger.y) < 220) {
        aimX = hab.finger.x;
        aimY = hab.finger.y - 6;
        seekingFinger = true;
      } else if (b.sipCooldown <= 0 && this.nectar.items.length > 0) {
        const food = this.nectar.items.find((it) => it.settled && it.sipsLeft > 0);
        if (food) {
          aimX = food.x;
          aimY = food.y - 8;
          seekingNectar = food;
        }
      }

      const dx = aimX - b.x;
      const dy = aimY - b.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 16) {
        if (b.wantSleep) {
          b.mode = 'sleep';
          b.wantSleep = false;
          b.vx = 0; b.vy = 0;
          b.perchAngle = (hab.leaves[b.leafIdx % hab.leaves.length]?.angle || 0);
          continue;
        }
        if (seekingFinger) {
          b.mode = 'finger';
          b.vx = 0; b.vy = 0;
          perchedOnFinger++;
          hab.spawnFloatingIcon(b.x, b.y - 22, '✨', b.species.palette.core);
          this.onLand({ species: b.species.name });
          continue;
        }
        if (seekingNectar) {
          seekingNectar.sipsLeft--;
          this.totalSips++;
          b.sipCooldown = 3.0;
          b.mode = seekingNectar.spec.isMineral ? 'puddle' : 'sip';
          b.flowerIdx = seekingNectar.onFlowerIdx;
          b.stateTimer = 2.6 + Math.random() * 2.0;
          const isFavorite = Array.isArray(seekingNectar.spec.favorites) && seekingNectar.spec.favorites.includes(b.species.id);
          hab.spawnFloatingIcon(b.x, b.y - 24, isFavorite ? '💛' : seekingNectar.spec.icon, isFavorite ? '#ffe866' : seekingNectar.spec.core);
          this.onSip({ species: b.species.name, food: seekingNectar.spec.shortName, isFavorite });
          // 扶桑花蜜激發短暫開心鱗粉與加速幼蟲
          for (const lv of this.larvae) lv.age += LIFECYCLE_CONFIG.nectarGrowthBoostSec * 0.4;
          continue;
        }

        // 隨機選擇：停在蜜源花蕊吸蜜（授粉！）、夜晚去月光夜來香吸蜜、水窪吸水、或葉背產卵！
        const roll = Math.random();
        if (roll < 0.34 && hab.flowers.length > 0 && !b.species.nocturnal) {
          const fi = Math.floor(Math.random() * hab.flowers.length);
          const fp = hab.getFlowerPos(fi, timeSec);
          if (Math.hypot(b.x - fp.x, b.y - fp.y) < 110) {
            b.mode = 'sip';
            b.flowerIdx = fi;
            b.stateTimer = 2.4 + Math.random() * 2.8;
            if (hab.pollinateFlower(fi)) {
              this.onBloom({ totalBlooms: hab.flowers.length });
            }
            continue;
          }
          b.targetX = fp.x;
          b.targetY = fp.y - 8;
        } else if (!hab.isDay && b.species.nocturnal && hab.nightFlowers.length > 0 && roll < 0.55) {
          const nfi = Math.floor(Math.random() * hab.nightFlowers.length);
          const nfp = hab.getNightFlowerPos(nfi, timeSec);
          if (Math.hypot(b.x - nfp.x, b.y - nfp.y) < 110) {
            b.mode = 'sip';
            b.flowerIdx = -1;
            b.x = nfp.x;
            b.y = nfp.y - 8;
            b.stateTimer = 2.6 + Math.random() * 2.4;
            hab.spawnScaleDust(nfp.x, nfp.y, '#9effd8', 5);
            continue;
          }
          b.targetX = nfp.x;
          b.targetY = nfp.y - 8;
        } else if (roll < 0.48 && hab.puddle.level > 0.35 && !b.species.nocturnal) {
          b.targetX = hab.puddle.x + (Math.random() - 0.5) * 44;
          b.targetY = hab.puddle.y - 4;
          if (Math.hypot(b.x - b.targetX, b.y - b.targetY) < 42) {
            b.mode = 'puddle';
            b.stateTimer = 2.8 + Math.random() * 2.5;
            continue;
          }
        } else if (roll < 0.56 && this.larvae.length < LIFECYCLE_CONFIG.maxLarvae) {
          const freeSlot = this._findFreeHostSlot();
          if (freeSlot >= 0) {
            const nextId = Math.random() < 0.55 ? b.species.id : null;
            this._spawnLarva(freeSlot, nextId, 0);
            const lv = this.larvae[this.larvae.length - 1];
            hab.spawnFloatingIcon(lv.x, lv.y - 14, '🥚', '#e8fff8');
          }
          b.targetX = 56 + Math.random() * (hab.w - 112);
          b.targetY = BUTTERFLY_CONFIG.roofY + 34 + Math.random() * (hab.groundY - 96);
        } else if (roll < 0.64 && b.species.leafCamo) {
          const lf = hab.leaves[Math.floor(Math.random() * hab.leaves.length)];
          b.mode = 'rest';
          b.x = lf.x; b.y = lf.y;
          b.perchAngle = lf.angle;
          b.stateTimer = 3.5 + Math.random() * 3.0;
          continue;
        } else {
          b.targetX = 56 + Math.random() * (hab.w - 112);
          b.targetY = BUTTERFLY_CONFIG.roofY + 34 + Math.random() * (hab.groundY - 96);
        }
      }

      const spd = (b.species.id === 'paper_kite' || b.species.id === 'birdwing') ? 74 : 96;
      const flutterY = Math.sin(timeSec * b.species.flapRate * 1.4 + b.phase) * 28;
      const nx = dist > 1 ? dx / dist : 0;
      const ny = dist > 1 ? dy / dist : 0;
      b.vx += (nx * spd + hab.breezePower * 55 - b.vx) * Math.min(1, dt * 3.8);
      b.vy += (ny * spd + flutterY - b.vy) * Math.min(1, dt * 3.8);
      b.x = Math.max(24, Math.min(hab.w - 24, b.x + b.vx * dt));
      b.y = Math.max(BUTTERFLY_CONFIG.roofY + 24, Math.min(hab.groundY - 4, b.y + b.vy * dt));
      if (Math.abs(b.vx) > 6) b.facing = b.vx > 0 ? 1 : -1;
      const dustRate = b.variant ? 4.2 : 1.1;
      const dustColor = b.variant === 'gold' ? '#ffe878' : (b.variant === 'stardust' ? '#9cf2ff' : b.species.palette.core);
      if (Math.random() < dt * dustRate) hab.spawnScaleDust(b.x, b.y, dustColor, 1);
    }
  }

  _updateLarvae(dt, timeSec) {
    const hab = this.habitat;
    const hosts = hab.leaves.filter((l) => l.hasHost);
    const eggEnd = LIFECYCLE_CONFIG.eggDurationSec || 12;
    const pupaStart = LIFECYCLE_CONFIG.larvaDurationSec;

    for (let i = this.larvae.length - 1; i >= 0; i--) {
      const lv = this.larvae[i];
      const host = hosts[lv.hostSlot % hosts.length] || hab.leaves[0];
      lv.age += dt;

      if (lv.stage === 'egg') {
        lv.x = host.x;
        lv.y = host.y - 3;
        lv.eggProgress = Math.min(1, lv.age / eggEnd);
        if (lv.age >= eggEnd) {
          lv.stage = 'larva';
          hab.spawnFloatingIcon(lv.x, lv.y - 14, '🐛', lv.species.palette.core);
        }
      } else if (lv.stage === 'larva') {
        lv.progress = Math.max(0, Math.min(1, (lv.age - eggEnd) / (pupaStart - eggEnd)));
        lv.x = host.x + Math.sin(timeSec * 0.45 + lv.phase) * 9;
        lv.y = host.y - 3;
        lv.dir = Math.cos(timeSec * 0.45 + lv.phase) >= 0 ? 1 : -1;
        if (Math.random() < dt * 0.75) hab.spawnLeafChip(lv.x, lv.y);

        if (lv.age >= pupaStart) {
          lv.stage = 'chrysalis';
          lv.x = host.x;
          lv.y = host.y + 4;
          hab.spawnFloatingIcon(lv.x, lv.y - 12, '✨', '#ffe87a');
          this.onMetamorphosis({ stage: 'chrysalis', species: lv.species.name });
        }
      } else {
        lv.x = host.x;
        lv.y = host.y + 4;
        lv.pupaProgress = Math.min(1, (lv.age - pupaStart) / LIFECYCLE_CONFIG.chrysalisDurationSec);

        if (lv.age >= LIFECYCLE_CONFIG.totalDurationSec) {
          // 破蛹羽化！留下半透明空蛹殼，噴灑鱗粉並有機率誕生稀有「金箔／星塵異色」成蟲！
          hab.spawnEmptyShell(lv.x, lv.y, lv.species);
          const sizeBonus = Math.min(LIFECYCLE_CONFIG.maxMistSizeBonus, (lv.mistCount || 0) * LIFECYCLE_CONFIG.mistSizeBonusPerSpray);
          const sizeMult = 1.0 + sizeBonus;
          const varChance = LIFECYCLE_CONFIG.variantBaseChance + (lv.mistCount || 0) * LIFECYCLE_CONFIG.variantMistBonus;
          const variant = Math.random() < varChance ? (Math.random() < 0.5 ? 'gold' : 'stardust') : null;

          if (this.butterflies.length >= this.maxButterflies) {
            this.butterflies.shift();
          }
          const nb = this._spawnById(lv.species.id, false, {
            x: lv.x,
            y: lv.y + 18,
            mode: 'drying',
            dryingTimer: 3.2,
            sizeMult,
            variant,
          });
          this.eclosedSpecies.add(nb.species.id);
          if (nb.wingspanMm > this.recordWingspanMm) {
            this.recordWingspanMm = nb.wingspanMm;
            this.recordSpeciesName = nb.species.name;
          }
          const dustCol = variant === 'gold' ? '#ffe878' : (variant === 'stardust' ? '#9cf2ff' : nb.species.palette.core);
          hab.spawnScaleDust(nb.x, nb.y, dustCol, 18);
          hab.spawnFloatingIcon(nb.x, nb.y - 26, variant ? '✨' : '🦋', dustCol);
          this.onMetamorphosis({ stage: 'adult', species: nb.species.name, wingspanMm: nb.wingspanMm, variant });

          const slot = lv.hostSlot;
          this.larvae.splice(i, 1);
          if (this.larvae.length < 3) {
            this._spawnLarva(slot, null, 0);
          }
        }
      }
    }
  }

  getStats() {
    return {
      butterflies: this.butterflies.length,
      larvae: this.larvae.length,
      nectarCount: this.nectar.items.length,
      danceCount: this.danceCount,
      totalSips: this.totalSips,
      eclosedCount: this.eclosedSpecies.size,
      recordWingspanMm: this.recordWingspanMm,
      pollinationCount: this.habitat.pollinationCount,
      tempC: this.habitat.tempC,
      humidity: this.habitat.humidity,
    };
  }

  draw(ctx, timeSec) {
    // 1. 先畫葉片上的珍珠蝶卵、毛毛蟲與倒掛翡翠金點垂蛹
    for (const lv of this.larvae) {
      if (lv.stage === 'chrysalis') drawChrysalis(ctx, lv, timeSec);
      else if (lv.stage === 'egg') drawEgg(ctx, lv, timeSec);
      else drawLarva(ctx, lv, timeSec);
    }
    // 2. 畫停棲／偽裝／睡覺中的蝴蝶
    for (const b of this.butterflies) {
      if (b.mode !== 'fly' && b.mode !== 'dance') drawButterfly(ctx, b, timeSec);
    }
    // 3. 最後畫空中飛舞與螺旋共舞的彩蝶
    for (const b of this.butterflies) {
      if (b.mode === 'fly' || b.mode === 'dance') drawButterfly(ctx, b, timeSec);
    }
  }
}
