// 互動蝴蝶籠主程式（12 種世界名蝶與夜蛾、陽光/月光花房日夜生態、2 分鐘毛毛蟲→翡翠金蛹羽化、
// 👆 指尖停棲、💃 群蝶螺旋共舞、🍃 微風花扇、💦 晨露水珠、5 款花蜜果香與礦物露水、中英雙語切換）

import { BUTTERFLY_CONFIG, NECTAR_TYPES, NECTAR_TYPE_ORDER } from '../shared/config.js';
import { initI18n } from '../shared/i18n.js';
import { ButterflyLink } from '../shared/link.js';
import { MSG_TYPE, generateRoomCode, getOrCreateRoomCode } from '../shared/protocol.js';
import { renderQRToCanvas } from '../shared/qrcode.js';
import { ButterflyAudio } from './audio.js';
import { ButterflyFlock } from './flock.js';
import { ButterflyHabitat } from './habitat.js';
import { NectarSystem } from './nectar.js';
import { BUTTERFLY_SPECIES } from './species.js';

const canvas = document.getElementById('butterfly-canvas');
const ctx = canvas.getContext('2d');
const stageWrap = document.getElementById('stage-wrap');
const connBadge = document.getElementById('conn-badge');
const roomPill = document.getElementById('room-pill');
const envBadge = document.getElementById('env-badge');
const statsLine = document.getElementById('stats-line');
const toastEl = document.getElementById('toast');
const infoCardEl = document.getElementById('butterfly-card');

const modeButtons = document.querySelectorAll('.seg-btn');
const btnTheme = document.getElementById('btn-theme');
const btnDay = document.getElementById('btn-day');
const btnDance = document.getElementById('btn-dance');
const btnBreeze = document.getElementById('btn-breeze');
const btnMist = document.getElementById('btn-mist');
const btnNectarType = document.getElementById('btn-nectar-type');
const btnSpecies = document.getElementById('btn-species');
const btnSound = document.getElementById('btn-sound');
const btnInlineJar = document.getElementById('btn-inline-jar');
const btnQr = document.getElementById('btn-qr');

const speciesPanel = document.getElementById('species-panel');
const speciesListEl = document.getElementById('species-list');
const collectionBadgeEl = document.getElementById('collection-badge');
const btnCloseSpecies = document.getElementById('btn-close-species');
const presetButtons = document.querySelectorAll('.preset-btn');

const inlineDrawer = document.getElementById('inline-jar-drawer');
const inlineIframe = document.getElementById('inline-jar-iframe');
const btnCloseDrawer = document.getElementById('btn-close-drawer');

const qrModal = document.getElementById('qr-modal');
const qrCanvas = document.getElementById('qr-canvas');
const qrUrlText = document.getElementById('qr-url-text');
const qrHint = document.getElementById('qr-hint');
const qrRoomCodeEl = document.getElementById('qr-room-code');
const qrModeToggle = document.getElementById('btn-qr-mode');
const linkOpenJar = document.getElementById('link-open-jar');
const btnCopyUrl = document.getElementById('btn-copy-url');
const btnNewRoom = document.getElementById('btn-new-room');
const btnCloseQr = document.getElementById('btn-close-qr');

let viewMode = 'wide';
let nectarIdx = 0;
let roomCode = getOrCreateRoomCode('tank');
let localServerInfo = null;
let qrUseHttps = true;
let currentShareUrl = '';
let toastTimer = null;

const audio = new ButterflyAudio();
const habitat = new ButterflyHabitat();
const nectar = new NectarSystem();

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
}

const link = new ButterflyLink('tank', { room: roomCode });

const flock = new ButterflyFlock(habitat, nectar, {
  onDance: (info) => {
    audio.playSparkle();
    showToast(`💃 ${info.dancers} 隻彩蝶展開螺旋求偶共舞！`);
    link.send(MSG_TYPE.DANCE, info, 'jar');
  },
  onSip: (info) => {
    link.send(MSG_TYPE.SIP, info, 'jar');
  },
  onLand: (info) => {
    audio.playLand();
    showToast(`👆 ${info.species}輕停在你的指尖上開合雙翅！`);
    link.send(MSG_TYPE.LAND, info, 'jar');
  },
  onMetamorphosis: (info) => {
    audio.playSparkle();
    if (info.stage === 'adult') {
      const varTag = info.variant === 'gold' ? ' ✨【稀有金箔閃光型】' : (info.variant === 'stardust' ? ' 🌌【稀有星塵異色型】' : '');
      showToast(`✨ ${info.species}${varTag}破蛹羽化（翼展 ${info.wingspanMm.toFixed(1)} mm）！`);
    } else {
      showToast(`💚 ${info.species}開始在枝條下結成翡翠金蛹！`);
    }
    link.send(MSG_TYPE.METAMORPHOSIS, info, 'jar');
  },
  onBloom: (info) => {
    audio.playLand();
    showToast(`🌸 授粉成功！花圃盛開了一朵新花（共 ${info.totalBlooms} 朵）！`);
  },
});

function syncRoomUI() {
  roomPill.textContent = `房號 ${roomCode}`;
  qrRoomCodeEl.textContent = roomCode;
  linkOpenJar.href = `./jar.html?room=${encodeURIComponent(roomCode)}`;
}
syncRoomUI();

// ---------- 遠端手機道具箱訊號 ----------
link.on(MSG_TYPE.FEED, (data) => {
  const count = Math.max(1, Math.min(6, Number(data?.count) || 1));
  const angle = Number(data?.angleDeg) || 0;
  const nId = data?.nectarType || NECTAR_TYPE_ORDER[nectarIdx];
  const dropX = habitat.w * 0.5 + Math.max(-1, Math.min(1, angle / 75)) * (habitat.w * 0.34);
  nectar.spawn(dropX, count, nId, habitat);
  audio.playDrop();
});

link.on(MSG_TYPE.PERCH, (data) => {
  const active = Boolean(data?.active);
  const x = Math.max(0, Math.min(1, Number(data?.xNorm ?? 0.5))) * habitat.w;
  const y = Math.max(0, Math.min(1, Number(data?.yNorm ?? 0.5))) * habitat.h;
  habitat.setFinger(x, y, active);
});

link.on(MSG_TYPE.BREEZE, (data) => {
  const str = Number(data?.strength ?? 1.0);
  habitat.triggerBreeze(str);
  flock.onBreeze(str);
  audio.playBreeze();
  showToast('🍃 吹起花瓣微風！枯葉蝶瞬間展翅現形');
});

link.on(MSG_TYPE.MIST, (data) => {
  habitat.sprayMist(Number(data?.xNorm ?? 0.5), Number(data?.strength ?? 1.0));
  flock.onMistBoost();
  audio.playMist();
  showToast('💦 晨露細霧滋潤花叢！毛毛蟲與金蛹加速成長');
});

link.on('presence', (p) => {
  const viaTag = p.transport === 'cf-ws' ? 'CF 全球即時' : (p.transport === 'sse' ? '區網' : 'P2P');
  if (p.remoteCount > 0) {
    connBadge.textContent = `已連線 ${p.remoteCount} 台手機 (${viaTag})`;
    connBadge.classList.add('online');
  } else if (p.hasLocalPeer) {
    connBadge.textContent = '內嵌 3D 道具箱已連動';
    connBadge.classList.add('online');
  } else if (p.wsConnected || p.p2pReady) {
    connBadge.textContent = `待命 ${viaTag} · 房號 ${p.room}`;
    connBadge.classList.remove('online');
  } else {
    connBadge.textContent = '單機試玩中';
    connBadge.classList.remove('online');
  }
});

// ---------- 頂部控制列 ----------
modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    viewMode = btn.dataset.mode;
    modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
    stageWrap.classList.remove('mode-wide', 'mode-mini', 'mode-holo');
    stageWrap.classList.add(`mode-${viewMode}`);
    resizeCanvas();
  });
});

btnTheme.addEventListener('click', () => {
  const next = habitat.theme === 'greenhouse' ? 'moonlight' : 'greenhouse';
  habitat.setTheme(next);
  btnTheme.textContent = next === 'greenhouse' ? '🌸 陽光熱帶花房' : '🌙 夢幻月光花谷';
  showToast(next === 'greenhouse' ? '🌸 已切換：陽光熱帶花房' : '🌙 已切換：夢幻月光花谷');
});

btnDay.addEventListener('click', () => {
  habitat.setDay(!habitat.isDay);
  flock.onDayNightChange(habitat.isDay);
  btnDay.textContent = habitat.isDay ? '☀️ 陽光白天' : '🌙 月光深夜';
  btnDay.classList.toggle('active', habitat.isDay);
  if (habitat.isDay) {
    showToast('☀️ 陽光灑落！日行彩蝶展翅吸蜜，夜蛾歸蔭休息');
  } else {
    showToast('🌙 月光降臨！日行蝶收翅安睡，月亮蛾與皇蛾優雅夜飛');
  }
});

btnDance.addEventListener('click', () => {
  flock.triggerSpiralDance();
});

btnBreeze.addEventListener('click', () => {
  habitat.triggerBreeze(1.1);
  flock.onBreeze(1.1);
  audio.playBreeze();
  showToast('🍃 吹起花瓣微風！枯葉蝶瞬間展翅現形');
});

btnMist.addEventListener('click', () => {
  habitat.sprayMist(0.25 + Math.random() * 0.5, 1.0);
  flock.onMistBoost();
  audio.playMist();
  showToast('💦 晨露細霧滋潤花叢！毛毛蟲與金蛹加速成長');
});

btnNectarType.addEventListener('click', () => {
  nectarIdx = (nectarIdx + 1) % NECTAR_TYPE_ORDER.length;
  const n = NECTAR_TYPES[NECTAR_TYPE_ORDER[nectarIdx]];
  btnNectarType.textContent = `${n.icon} ${n.name}`;
  showToast(`已切換花蜜：${n.icon} ${n.name}`);
});

btnSound.addEventListener('click', () => {
  const on = audio.toggle();
  btnSound.textContent = on ? '🔊 音效：開' : '🔇 音效：關';
  btnSound.classList.toggle('active', on);
});

let drawerOpen = false;
function toggleInlineDrawer(force) {
  drawerOpen = force !== undefined ? force : !drawerOpen;
  inlineDrawer.classList.toggle('open', drawerOpen);
  btnInlineJar.classList.toggle('active', drawerOpen);
  if (drawerOpen) {
    const targetSrc = `./jar.html?embedded=1&room=${encodeURIComponent(roomCode)}`;
    if (!inlineIframe.src || !inlineIframe.src.includes(`room=${roomCode}`)) {
      inlineIframe.src = targetSrc;
    }
  }
}
btnInlineJar.addEventListener('click', () => toggleInlineDrawer());
btnCloseDrawer.addEventListener('click', () => toggleInlineDrawer(false));

// ---------- 🦋 12 種世界名蝶圖鑑面板 ----------
const PRESETS = {
  morphos: {
    label: '✨ 藍光幻境（大藍閃蝶×2＋光明女神×2＋琉璃翠鳳蝶＋藍鳳蝶＋透翅蝶）',
    theme: 'greenhouse',
    ids: ['morpho', 'morpho', 'helena', 'helena', 'emerald', 'blue_swallow', 'glasswing'],
  },
  giants: {
    label: '🌿 雨林巨翼（鳥翼蝶×2＋皇蛾×2＋大白斑蝶＋大藍閃蝶＋枯葉蝶）',
    theme: 'greenhouse',
    ids: ['birdwing', 'birdwing', 'atlas_moth', 'atlas_moth', 'paper_kite', 'morpho', 'dead_leaf'],
  },
  moths: {
    label: '🌙 月光夜蛾（月亮蛾×3＋皇蛾×2＋日落太陽蛾×2＋透翅蝶）',
    theme: 'moonlight',
    ids: ['luna_moth', 'luna_moth', 'luna_moth', 'atlas_moth', 'atlas_moth', 'sunset_moth', 'sunset_moth', 'glasswing'],
  },
  floral: {
    label: '🌺 百花齊放（帝王蝶＋鳥翼蝶＋大藍閃蝶＋枯葉蝶＋太陽蛾＋大白斑＋月亮蛾）',
    theme: 'greenhouse',
    ids: ['monarch', 'birdwing', 'morpho', 'dead_leaf', 'sunset_moth', 'paper_kite', 'luna_moth', 'helena'],
  },
};

const speciesRowRefs = new Map();
let speciesPanelOpen = false;

function buildSpeciesPanel() {
  speciesListEl.innerHTML = '';
  speciesRowRefs.clear();

  for (const s of BUTTERFLY_SPECIES) {
    const row = document.createElement('div');
    row.className = 'species-row';

    const meta = document.createElement('div');
    meta.className = 'species-meta';

    const swatch = document.createElement('span');
    swatch.className = 'species-swatch';
    swatch.style.background = s.palette.core;
    swatch.style.boxShadow = `0 0 8px ${s.palette.core}`;

    const name = document.createElement('span');
    name.className = 'species-name';
    name.textContent = s.name;

    if (s.tag) {
      const tag = document.createElement('span');
      tag.className = 'species-tag';
      tag.textContent = s.tag;
      name.appendChild(tag);
    }
    meta.append(swatch, name);

    const stepper = document.createElement('div');
    stepper.className = 'species-stepper';

    const btnMinus = document.createElement('button');
    btnMinus.className = 'step-btn';
    btnMinus.textContent = '−';

    const countEl = document.createElement('span');
    countEl.className = 'step-count';
    countEl.textContent = '0';

    const btnPlus = document.createElement('button');
    btnPlus.className = 'step-btn';
    btnPlus.textContent = '+';

    btnMinus.addEventListener('click', () => {
      if (flock.removeSpecies(s.id)) refreshSpeciesCounts();
    });

    btnPlus.addEventListener('click', () => {
      const res = flock.addSpecies(s.id);
      if (!res.ok) { showToast(`⚠️ ${res.reason}`); return; }
      if (res.isLarva) {
        showToast(`🐛 放入了一隻 ${s.name} 毛毛蟲，準備啃葉結蛹！`);
      } else {
        showToast(`🦋 放入了一隻 ${s.name}！`);
      }
      refreshSpeciesCounts();
    });

    stepper.append(btnMinus, countEl, btnPlus);
    row.append(meta, stepper);
    speciesListEl.appendChild(row);
    speciesRowRefs.set(s.id, { row, countEl, btnMinus });
  }
  refreshSpeciesCounts();
}

function refreshSpeciesCounts() {
  const counts = flock.getSpeciesCounts();
  for (const [id, ref] of speciesRowRefs.entries()) {
    const n = counts[id] || 0;
    ref.countEl.textContent = String(n);
    ref.row.classList.toggle('present', n > 0);
    ref.btnMinus.disabled = n === 0;
  }
  if (collectionBadgeEl) {
    const st = flock.getStats();
    collectionBadgeEl.textContent = `✨ 已羽化圖鑑 ${st.eclosedCount} / 12 · 最大翼展 ${st.recordWingspanMm.toFixed(1)} mm`;
  }
}

function toggleSpeciesPanel(force) {
  speciesPanelOpen = force !== undefined ? force : !speciesPanelOpen;
  speciesPanel.classList.toggle('open', speciesPanelOpen);
  btnSpecies.classList.toggle('active', speciesPanelOpen);
  if (speciesPanelOpen) refreshSpeciesCounts();
}

btnSpecies.addEventListener('click', () => toggleSpeciesPanel());
btnCloseSpecies.addEventListener('click', () => toggleSpeciesPanel(false));

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    habitat.setTheme(p.theme);
    btnTheme.textContent = p.theme === 'greenhouse' ? '🌸 陽光熱帶花房' : '🌙 夢幻月光花谷';
    if (p.theme === 'moonlight' && habitat.isDay) {
      habitat.setDay(false);
      btnDay.textContent = '🌙 月光深夜';
      btnDay.classList.remove('active');
    }
    flock.applyPreset(p.ids);
    refreshSpeciesCounts();
    showToast(p.label);
  });
});

buildSpeciesPanel();

// ---------- QR Code 手機配對 ----------
function isLocalHostname(host) {
  return host === 'localhost' || host === '127.0.0.1';
}

async function probeLocalServerInfo() {
  if (!isLocalHostname(window.location.hostname)) return null;
  try {
    const res = await fetch('/api/info', { cache: 'no-store' });
    if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
      return await res.json();
    }
  } catch {}
  return null;
}

function buildJarShareUrl() {
  if (localServerInfo && localServerInfo.lanIp && isLocalHostname(window.location.hostname)) {
    const useHttps = qrUseHttps && localServerInfo.httpsEnabled && localServerInfo.httpsPort;
    const proto = useHttps ? 'https' : 'http';
    const port = useHttps ? localServerInfo.httpsPort : localServerInfo.httpPort;
    return `${proto}://${localServerInfo.lanIp}:${port}/jar.html?room=${encodeURIComponent(roomCode)}`;
  }
  const url = new URL('./jar.html', window.location.href);
  url.search = `?room=${encodeURIComponent(roomCode)}`;
  return url.href;
}

function updateQrModal() {
  currentShareUrl = buildJarShareUrl();
  qrUrlText.textContent = currentShareUrl;

  if (localServerInfo && isLocalHostname(window.location.hostname)) {
    const useHttps = qrUseHttps && localServerInfo.httpsEnabled && localServerInfo.httpsPort;
    qrHint.innerHTML = useHttps
      ? '🏠 <strong>本機區網 HTTPS</strong>：確保手機與電腦連同一 Wi-Fi；首次開啟點「進階 → 繼續前往」即可用陀螺儀。'
      : '⚡ <strong>本機區網 HTTP</strong>：免憑證確認，支援手指拖曳傾斜倒花蜜。';
    qrModeToggle.textContent = useHttps ? '切換 HTTP' : '切換 HTTPS';
    qrModeToggle.style.display = localServerInfo.httpsEnabled ? '' : 'none';
  } else if (link.transport === 'cf-ws') {
    qrHint.innerHTML = '⚡ <strong>Cloudflare Workers 全球即時連線</strong>：正式 HTTPS，手機掃碼就能歪瓶倒花蜜、邀蝶停指尖、吹微風與噴晨露！';
    qrModeToggle.style.display = 'none';
  } else {
    qrHint.innerHTML = '🌐 <strong>GitHub Pages 純靜態 P2P</strong>：正式 HTTPS，不同 Wi-Fi 的朋友也能掃碼一起賞蝶！';
    qrModeToggle.style.display = 'none';
  }

  try {
    renderQRToCanvas(qrCanvas, currentShareUrl, { dark: '#070e18', light: '#f4fbff', pixelSize: 210 });
  } catch (err) {
    console.error('QR render failed:', err);
  }
}

async function openQrModal() {
  localServerInfo = await probeLocalServerInfo();
  qrUseHttps = Boolean(localServerInfo?.httpsEnabled);
  updateQrModal();
  qrModal.classList.add('open');
}

btnQr.addEventListener('click', openQrModal);
roomPill.addEventListener('click', async () => {
  localServerInfo = await probeLocalServerInfo();
  const url = buildJarShareUrl();
  try {
    await navigator.clipboard.writeText(url);
    showToast(`📋 已複製房號 ${roomCode} 手機連結！`);
  } catch { openQrModal(); }
});
btnCopyUrl.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(currentShareUrl); showToast('📋 已複製手機連結！'); }
  catch { showToast('請手動複製上方網址'); }
});
btnNewRoom.addEventListener('click', () => {
  roomCode = generateRoomCode(4);
  try {
    sessionStorage.setItem('butterfly-room', roomCode);
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomCode);
    window.history.replaceState({}, '', url.toString());
  } catch {}
  syncRoomUI();
  link.setRoom(roomCode);
  if (drawerOpen) inlineIframe.src = `./jar.html?embedded=1&room=${encodeURIComponent(roomCode)}`;
  updateQrModal();
  showToast(`🎲 已切換到新房間：${roomCode}`);
});
qrModeToggle.addEventListener('click', () => { qrUseHttps = !qrUseHttps; updateQrModal(); });
btnCloseQr.addEventListener('click', () => qrModal.classList.remove('open'));
qrModal.addEventListener('click', (e) => { if (e.target === qrModal) qrModal.classList.remove('open'); });

// ---------- 畫布互動：點花房滴花蜜／游標靜止邀蝶停指尖／懸停標本卡 ----------
function getWorldCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  let nx = (ev.clientX - rect.left) / rect.width;
  const ny = (ev.clientY - rect.top) / rect.height;
  if (viewMode === 'holo') nx = 1 - nx;
  return { x: nx * habitat.w, y: ny * habitat.h, nx, ny };
}

let inspected = null;
let cardHideTimer = null;

function updateInfoCard(pick) {
  if (!infoCardEl) return;
  if (!pick) {
    infoCardEl.classList.remove('show');
    return;
  }
  const { kind, entity } = pick;
  if (kind === 'larva') {
    const isEgg = entity.stage === 'egg';
    const isPupa = entity.stage === 'chrysalis';
    const pct = Math.round((isEgg ? entity.eggProgress : (isPupa ? entity.pupaProgress : entity.progress)) * 100);
    const icon = isEgg ? '🥚' : (isPupa ? '💚' : '🐛');
    const stageName = isEgg ? '珍珠蝶卵' : (isPupa ? '翡翠金蛹' : '幼蟲');
    infoCardEl.innerHTML =
      `<div class="bc-head"><span>${icon} ${entity.species.name}</span></div>` +
      `<div class="bc-meta"><span>${stageName} ${pct}%</span></div>` +
      `<div class="bc-status">${flock.getStatusText(entity, 'larva')}</div>`;
  } else {
    const varBadge = entity.variant === 'gold' ? ' ✨金箔異色' : (entity.variant === 'stardust' ? ' 🌌星塵異色' : '');
    infoCardEl.innerHTML =
      `<div class="bc-head"><span>🦋 ${entity.species.name}${varBadge}</span></div>` +
      `<div class="bc-meta"><span>📏 翼展 ${entity.wingspanMm.toFixed(1)} mm</span><span>${entity.species.nocturnal ? '🌙 夜行' : '☀️ 日行'}</span></div>` +
      `<div class="bc-status">${flock.getStatusText(entity, 'butterfly')}</div>`;
  }
  infoCardEl.classList.add('show');
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = getWorldCoords(ev);
  const picked = flock.pickInspectableAt(x, y, 42);
  if (picked) {
    inspected = picked;
    updateInfoCard(picked);
    clearTimeout(cardHideTimer);
    cardHideTimer = setTimeout(() => { inspected = null; updateInfoCard(null); }, 4200);
  }
  nectar.spawn(x, 2, NECTAR_TYPE_ORDER[nectarIdx], habitat);
  audio.playDrop();
});

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = getWorldCoords(ev);
  habitat.setFinger(x, y, true);
  const hovered = flock.pickInspectableAt(x, y, 36);
  if (hovered) {
    inspected = hovered;
    updateInfoCard(hovered);
    clearTimeout(cardHideTimer);
  } else if (!cardHideTimer && inspected) {
    inspected = null;
    updateInfoCard(null);
  }
});

canvas.addEventListener('pointerleave', () => {
  habitat.setFinger(0, 0, false);
  inspected = null;
  updateInfoCard(null);
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

// 1:1 等比例縮放（寬屏自動展開全景花房，零拉伸！）
let renderScale = 1;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (viewMode === 'mini') {
    canvas.width = BUTTERFLY_CONFIG.miniWidth;
    canvas.height = BUTTERFLY_CONFIG.miniHeight;
    renderScale = BUTTERFLY_CONFIG.miniWidth / BUTTERFLY_CONFIG.refWidth;
    habitat.resize(BUTTERFLY_CONFIG.refWidth, BUTTERFLY_CONFIG.refHeight);
  } else {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width * dpr));
    const h = Math.max(240, Math.round(rect.height * dpr));
    canvas.width = w;
    canvas.height = h;
    renderScale = Math.min(h / BUTTERFLY_CONFIG.refHeight, w / 460);
    habitat.resize(w / renderScale, h / renderScale);
  }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let lastTime = performance.now();
let fpsAcc = 0;
let fpsFrames = 0;
let currentFps = 60;
let statTimer = 0;

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const timeSec = now / 1000;

  fpsAcc += dt;
  fpsFrames++;
  if (fpsAcc >= 0.5) {
    currentFps = Math.round(fpsFrames / fpsAcc);
    fpsAcc = 0;
    fpsFrames = 0;
  }

  habitat.update(dt, timeSec);
  nectar.update(dt, habitat, timeSec);
  flock.update(dt, timeSec);

  ctx.save();
  if (viewMode === 'holo') {
    ctx.translate(canvas.width, 0);
    ctx.scale(-renderScale, renderScale);
  } else {
    ctx.scale(renderScale, renderScale);
  }

  habitat.drawBack(ctx, timeSec, viewMode === 'holo');
  nectar.draw(ctx, timeSec);
  flock.draw(ctx, timeSec);
  habitat.drawFront(ctx, timeSec);
  ctx.restore();

  statTimer += dt;
  if (statTimer >= 0.4) {
    statTimer = 0;
    const st = flock.getStats();
    envBadge.textContent = `🌡️ ${st.tempC.toFixed(1)}°C · 💧 ${Math.round(st.humidity)}%`;
    statsLine.textContent = `${currentFps} FPS · 彩蝶 ${st.butterflies} · 幼蛹 ${st.larvae} · 花蜜 ${st.nectarCount} · 共舞 ${st.danceCount}`;
    if (speciesPanelOpen) refreshSpeciesCounts();
    if (inspected) updateInfoCard(inspected);
  }

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
initI18n();
