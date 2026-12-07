// 手機 3D 養蝶道具箱控制器：
// 4 大養蝶道具：🍯 3D 花蜜與礦物露水瓶 / 👆 指尖停棲板 / 🍃 微風花扇（支援搖手機） / 💦 晨露細霧花灑

import { JAR_CONFIG, NECTAR_TYPES } from '../shared/config.js';
import { initI18n } from '../shared/i18n.js';
import { JarAudioEngine } from '../shared/jar-audio.js';
import { ButterflyLink } from '../shared/link.js';
import { MSG_TYPE, getOrCreateRoomCode, sanitizeRoomCode } from '../shared/protocol.js';
import { NectarJarPhysics } from './jar-physics.js';
import { NectarJarScene } from './jar-scene.js';
import { TiltInput } from './tilt-input.js';

const stageEl = document.getElementById('jar-stage');
const sensorBtn = document.getElementById('btn-sensor');
const sensorHint = document.getElementById('sensor-hint');
const fillBar = document.getElementById('fill-bar');
const angleReadout = document.getElementById('angle-readout');
const nectarButtons = document.querySelectorAll('[data-nectar]');
const toolButtons = document.querySelectorAll('[data-tool]');
const feedbackPill = document.getElementById('feedback-pill');
const tiltSlider = document.getElementById('tilt-slider');
const roomJoinBar = document.getElementById('room-join-bar');
const roomInput = document.getElementById('room-input');
const btnJoinRoom = document.getElementById('btn-join-room');

const perchOverlay = document.getElementById('perch-overlay');
const perchPad = document.getElementById('perch-pad');
const perchDot = document.getElementById('perch-dot');

const breezeOverlay = document.getElementById('breeze-overlay');
const bigBreezeBtn = document.getElementById('btn-big-breeze');
const quickBreezeBtn = document.getElementById('btn-breeze-quick');

const mistOverlay = document.getElementById('mist-overlay');
const mistBtn = document.getElementById('btn-big-mist');

const params = new URLSearchParams(window.location.search);
const isEmbedded = params.get('embedded') === '1';
if (isEmbedded) document.body.classList.add('embedded');

let roomCode = getOrCreateRoomCode('jar');
if (!isEmbedded && !roomCode) roomJoinBar.classList.add('visible');

const link = new ButterflyLink('jar', { room: roomCode, embedded: isEmbedded });
const physics = new NectarJarPhysics();

const jarAudio = new JarAudioEngine({
  enabled: !isEmbedded,
  defaultThrottleMs: 80,
  recipes: {
    breeze: {
      throttleMs: 60,
      layers: [
        { type: 'noise', filter: 'bandpass', freq: 1650, q: 1.4, duration: 0.24, gain: 0.08 },
        { type: 'tone', wave: 'triangle', freq: 1046.5, freqEnd: 1318.5, duration: 0.16, delay: 0.03, gain: 0.06, attack: 0.008 },
        { type: 'tone', wave: 'sine', freq: 1567.98, freqEnd: 1760, duration: 0.2, delay: 0.09, gain: 0.055, attack: 0.008 },
      ],
    },
    perch: (s) => ({
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'sine', freq: 680 + (s.xNorm ?? 0.5) * 320, freqEnd: 820 + (1 - (s.yNorm ?? 0.5)) * 240, duration: 0.055, gain: 0.04, attack: 0.008 },
      ],
    }),
    land: {
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'sine', freq: 880, freqEnd: 1174.66, duration: 0.16, gain: 0.08, attack: 0.006 },
      ],
    },
    sipFav: {
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'triangle', freq: 659.25, freqEnd: 880, duration: 0.1, gain: 0.08, attack: 0.006 },
        { type: 'tone', wave: 'sine', freq: 1046.5, freqEnd: 1318.5, duration: 0.15, delay: 0.055, gain: 0.085, attack: 0.006 },
      ],
    },
    chrysalis: {
      throttleMs: 80,
      layers: [
        { type: 'tone', wave: 'sine', freq: 523.25, freqEnd: 659.25, duration: 0.2, gain: 0.075, attack: 0.015 },
      ],
    },
  },
});
jarAudio.bindToggleButton(document.getElementById('btn-jar-sound'));

function createFallbackJarScene(container) {
  const cvs = document.createElement('canvas');
  cvs.style.cssText = 'width:100%;height:100%;display:block;';
  container.appendChild(cvs);
  const ctx = cvs.getContext('2d');
  let curNectar = NECTAR_TYPES.hibiscus;
  let statusText = '連線中…';
  let subText = '歪斜手機或拖曳瓶身倒花蜜';
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = Math.max(200, Math.round((container.clientWidth || window.innerWidth) * dpr));
    cvs.height = Math.max(200, Math.round((container.clientHeight || window.innerHeight) * dpr));
  };
  resize();
  window.addEventListener('resize', resize);
  return {
    setNectarType(spec) { curNectar = spec; },
    setLabelInfo(s, sub) { if (s != null) statusText = s; if (sub != null) subText = sub; },
    render(phys, tiltDeg) {
      const w = cvs.width, h = cvs.height;
      ctx.fillStyle = '#07101c';
      ctx.fillRect(0, 0, w, h);
      const scale = Math.min(w, h) * 0.28;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.45);
      ctx.rotate((tiltDeg * Math.PI) / 180);
      ctx.strokeStyle = curNectar.core;
      ctx.lineWidth = 3;
      ctx.strokeRect(-scale * 0.82, -scale * 0.9, scale * 1.64, scale * 1.9);
      ctx.fillStyle = curNectar.core;
      for (const p of phys.particles) {
        ctx.beginPath();
        ctx.arc(p.x * scale, -p.y * scale, Math.max(3, p.r * scale), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = '#e8f8ff';
      ctx.font = `600 ${Math.max(13, Math.round(w * 0.032))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${curNectar.icon} ${curNectar.shortName} · ${statusText}`, w * 0.5, h * 0.14);
      ctx.fillStyle = 'rgba(210,238,250,0.75)';
      ctx.font = `500 ${Math.max(11, Math.round(w * 0.026))}px sans-serif`;
      ctx.fillText(subText, w * 0.5, h * 0.18);
    },
  };
}

let scene;
try {
  scene = new NectarJarScene(stageEl);
} catch (err) {
  console.warn('[NectarJarScene] WebGL unavailable, using 2D fallback:', err);
  scene = createFallbackJarScene(stageEl);
}

let currentNectarId = 'hibiscus';
let currentTool = 'jar';
let pendingPourCount = 0;
let lastSendTime = 0;
let feedbackTimer = null;

function joinEnteredRoom() {
  const code = sanitizeRoomCode(roomInput.value);
  if (!code) return;
  roomCode = code;
  roomJoinBar.classList.remove('visible');
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    window.history.replaceState({}, '', url.toString());
  } catch {}
  link.setRoom(code);
  scene.setLabelInfo(`○ 連線房號 ${code}…`, '請確認電腦已開蝴蝶籠');
}
btnJoinRoom.addEventListener('click', joinEnteredRoom);
roomInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') joinEnteredRoom(); });

function triggerBreeze(strength = 1.0) {
  link.send(MSG_TYPE.BREEZE, { strength }, 'tank');
  for (const el of [quickBreezeBtn, bigBreezeBtn]) {
    if (el) {
      el.classList.add('pulse');
      setTimeout(() => el.classList.remove('pulse'), 180);
    }
  }
  if (navigator.vibrate) navigator.vibrate([12, 20, 12]);
  jarAudio.play('breeze');
  showFeedback('🍃 吹起花瓣微風！枯葉蝶瞬間展翅現形');
}
if (quickBreezeBtn) quickBreezeBtn.addEventListener('click', () => triggerBreeze(1.0));
if (bigBreezeBtn) bigBreezeBtn.addEventListener('pointerdown', () => triggerBreeze(1.2));

const tiltInput = new TiltInput(
  (msg) => { sensorHint.textContent = msg; },
  (strength) => { triggerBreeze(strength); }
);
tiltInput.attachDragElement(stageEl);

tiltSlider.addEventListener('input', () => {
  tiltInput.isDragging = true;
  tiltInput.setManualAngle(Number(tiltSlider.value));
});
tiltSlider.addEventListener('change', () => {
  tiltInput.isDragging = false;
  tiltSlider.value = '0';
});

sensorBtn.addEventListener('click', async () => {
  const ok = await tiltInput.enableSensor();
  if (ok) {
    sensorBtn.textContent = '🧭 陀螺儀運作中';
    sensorBtn.classList.add('active');
  }
});

if (!isEmbedded && window.isSecureContext && !tiltInput.needsIosPermission) {
  tiltInput.enableSensor().then((ok) => {
    if (ok) {
      sensorBtn.textContent = '🧭 陀螺儀運作中';
      sensorBtn.classList.add('active');
    }
  });
}

nectarButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.nectar;
    const spec = NECTAR_TYPES[id];
    if (!spec) return;
    currentNectarId = id;
    nectarButtons.forEach((b) => b.classList.toggle('active', b.dataset.nectar === id));
    scene.setNectarType(spec);
    physics.setGrainScale(spec.isMineral ? 0.85 : 1.05);
    physics.resetFull();
    jarAudio.play('uiTap');
  });
});

function setTool(tool) {
  currentTool = tool;
  toolButtons.forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
  perchOverlay.classList.toggle('active', tool === 'perch');
  breezeOverlay.classList.toggle('active', tool === 'breeze');
  mistOverlay.classList.toggle('active', tool === 'mist');
  jarAudio.play('uiTap');
}
toolButtons.forEach((btn) => btn.addEventListener('click', () => setTool(btn.dataset.tool)));

// 👆 指尖停棲板
let perching = false;
let lastPerchSent = 0;
function sendPerch(ev, active, force = false) {
  const rect = perchPad.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const xNorm = Math.max(0.05, Math.min(0.95, (ev.clientX - rect.left) / rect.width));
  const yNorm = Math.max(0.08, Math.min(0.90, (ev.clientY - rect.top) / rect.height));
  perchDot.style.left = `${xNorm * 100}%`;
  perchDot.style.top = `${yNorm * 100}%`;
  perchDot.classList.toggle('active', active);
  const now = performance.now();
  if (force || !active || now - lastPerchSent > 40) {
    lastPerchSent = now;
    link.send(MSG_TYPE.PERCH, { xNorm, yNorm, active }, 'tank');
    if (active) jarAudio.play('perch', { xNorm, yNorm });
  }
}
perchPad.addEventListener('pointerdown', (ev) => { perching = true; perchPad.setPointerCapture?.(ev.pointerId); sendPerch(ev, true, true); });
perchPad.addEventListener('pointermove', (ev) => { if (perching) sendPerch(ev, true); });
perchPad.addEventListener('pointerup', (ev) => { perching = false; sendPerch(ev, false, true); });
perchPad.addEventListener('pointercancel', (ev) => { perching = false; sendPerch(ev, false, true); });

// 💦 晨露細霧花灑
mistBtn.addEventListener('pointerdown', () => {
  link.send(MSG_TYPE.MIST, { xNorm: 0.25 + Math.random() * 0.5, strength: 1.0 }, 'tank');
  mistBtn.classList.add('pulse');
  setTimeout(() => mistBtn.classList.remove('pulse'), 180);
  if (navigator.vibrate) navigator.vibrate([12, 20, 12]);
  jarAudio.play('mist');
  showFeedback('💦 晨露細霧滋潤花叢！毛毛蟲與金蛹加速成長');
});

function showFeedback(text) {
  feedbackPill.textContent = text;
  feedbackPill.classList.add('show');
  scene.setLabelInfo(null, text);
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedbackPill.classList.remove('show'), 2100);
}

link.on(MSG_TYPE.DANCE, (data) => {
  if (navigator.vibrate) navigator.vibrate([16, 26, 16]);
  jarAudio.play('celebrate');
  showFeedback(`💃 ${data.dancers} 隻彩蝶展開螺旋求偶共舞！`);
});

link.on(MSG_TYPE.SIP, (data) => {
  if (navigator.vibrate) navigator.vibrate(data.isFavorite ? [12, 20, 12] : 10);
  jarAudio.play(data.isFavorite ? 'sipFav' : 'eat');
  showFeedback(data.isFavorite ? `💛 ${data.species} 超愛${data.food}！` : `🌺 ${data.species} · ${data.food}`);
});

link.on(MSG_TYPE.LAND, (data) => {
  if (navigator.vibrate) navigator.vibrate(14);
  jarAudio.play('land');
  showFeedback(`👆 ${data.species}輕停在你的指尖上開合雙翅！`);
});

link.on(MSG_TYPE.METAMORPHOSIS, (data) => {
  if (data?.stage === 'adult') {
    if (navigator.vibrate) navigator.vibrate([15, 25, 15, 25, 30]);
    jarAudio.play('celebrate');
    const mmText = data.lengthMm ? `（翼展 ${Number(data.lengthMm).toFixed(1)} mm）` : (data.wingspanMm ? `（翼展 ${Number(data.wingspanMm).toFixed(1)} mm）` : '');
    const varTag = data.variant === 'gold' ? ' ✨金箔異色' : (data.variant === 'stardust' ? ' 🌌星塵異色' : '');
    showFeedback(`✨ ${data.species}${varTag}破蛹羽化${mmText}！`);
  } else {
    if (navigator.vibrate) navigator.vibrate([12, 22, 12]);
    jarAudio.play('chrysalis');
    showFeedback(`💚 ${data.species}開始在枝條下結成翡翠金蛹！`);
  }
});

link.on('presence', (p) => {
  const tag = p.room ? `房號 ${p.room}` : '蝴蝶籠';
  if (p.hasRemotePeer) {
    scene.setLabelInfo(`● 已連線 ${tag}`, isEmbedded ? '拖曳或拉滑桿倒花蜜' : '歪手機把花蜜倒進去');
  } else if (p.room && (p.wsConnected || p.p2pState === 'connecting' || p.p2pReady)) {
    scene.setLabelInfo(`○ 尋找 ${tag}…`, '請確認電腦已開啟同房號蝴蝶籠');
  } else if (!p.room && !isEmbedded) {
    scene.setLabelInfo('○ 尚未配對房號', '請在上方輸入 4 碼房號');
  } else {
    scene.setLabelInfo('○ 離線試玩', '歪斜或拖曳測試物理');
  }
});

let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const timeSec = now / 1000;

  const tiltDeg = currentTool === 'jar' ? tiltInput.update(dt) : 0;
  const poured = physics.step(dt, tiltDeg);
  if (poured > 0) {
    pendingPourCount += poured;
    jarAudio.play('pour', {
      tiltDeg,
      fillRatio: physics.fillRatio,
      pitchScale: NECTAR_TYPES[currentNectarId]?.isMineral ? 1.2 : 1.0,
    });
  }

  if (pendingPourCount > 0 && now - lastSendTime >= JAR_CONFIG.sendIntervalMs) {
    const batch = Math.min(4, pendingPourCount);
    pendingPourCount = 0;
    lastSendTime = now;
    link.send(MSG_TYPE.FEED, { count: batch, angleDeg: Math.round(tiltDeg), nectarType: currentNectarId }, 'tank');
  }

  fillBar.style.width = `${Math.round(physics.fillRatio * 100)}%`;
  angleReadout.textContent = `${Math.round(tiltDeg)}°`;

  scene.render(physics, tiltDeg, timeSec);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
initI18n();
