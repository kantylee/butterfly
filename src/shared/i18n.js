// 中英文雙語切換引擎（Butterfly）— 含 takeRecords() + appliedTextMap 雙重防覆寫保護

const STORAGE_KEY = 'pet-ecosystem-lang';
const origTextMap = new WeakMap();
const origAttrMap = new WeakMap();
const appliedTextMap = new WeakMap();

const EXACT_MAP = {
  '互動蝴蝶籠 Butterfly · 跨屏陽光花房': 'Interactive Butterfly Conservatory',
  '3D 養蝶道具箱 · 3D Butterfly Toolbox': '3D Butterfly Toolbox',
  '單機模式': 'Solo Mode',
  '單機試玩中': 'Solo Mode',
  '內嵌 3D 道具箱已連動': 'Inline 3D Box Linked',
  '寬屏全景': 'Widescreen',
  '迷你畫框': 'Mini Frame',
  '全息鏡像': 'Holo Mirror',
  '🌸 陽光熱帶花房': '🌸 Sunlit Conservatory',
  '🌙 夢幻月光花谷': '🌙 Moonlit Glen',
  '☀️ 陽光白天': '☀️ Daytime',
  '🌙 月光深夜': '🌙 Night Mode',
  '💃 群蝶共舞': '💃 Spiral Dance',
  '🍃 吹起微風': '🍃 Gentle Breeze',
  '💦 晨露噴霧': '💦 Morning Mist',
  '🌺 扶桑花蜜': '🌺 Hibiscus Nectar',
  '🍊 甜橙果泥': '🍊 Sweet Orange',
  '🍉 西瓜甜汁': '🍉 Watermelon',
  '🍌 熟香蕉泥': '🍌 Ripe Banana',
  '💧 礦物露水': '💧 Mineral Dew',
  '🦋 蝴蝶圖鑑': '🦋 Species',
  '🔇 音效：關': '🔇 Sound: Off',
  '🔊 音效：開': '🔊 Sound: On',
  '🍯 內嵌 3D 道具箱': '🍯 3D Toolbox',
  '📱 手機配對': '📱 Phone QR',
  '全息倒像模式：放上透明壓克力三角錐即可看到懸浮彩蝶': 'Holo Mirror Mode: place a clear acrylic pyramid to view floating butterflies',
  '🦋 12 種世界名蝶與夜蛾圖鑑': '🦋 12 World Butterflies & Moths',
  '自由增減閃蝶、鳥翼鳳蝶、枯葉蝶與夢幻夜蛾（最多 12 隻）': 'Add or remove Morphos, Birdwings, Leafwings & Moths (max 12)',
  '✨ 藍光幻境': '✨ Morpho Realm',
  '🌿 雨林巨翼': '🌿 Giant Wings',
  '🌙 月光夜蛾': '🌙 Night Moths',
  '🌺 百花齊放': '🌺 Floral Mix',
  '🍯 3D 養蝶道具箱（即時連動）': '🍯 3D Butterfly Toolbox (Live)',
  '點花房滴花蜜／露水 · 停住滑鼠讓蝴蝶停在指尖 · 點 💃 號召群蝶螺旋共舞！': 'Click to drop nectar/dew · Hold cursor still for finger perch · Click 💃 for Spiral Dance!',
  '📱 手機掃碼開啟 3D 養蝶道具箱': '📱 Scan QR for 3D Butterfly Toolbox',
  '目前蝴蝶籠房號': 'Conservatory Room',
  '換新房號': 'New Room',
  '複製連結': 'Copy Link',
  '切換 HTTPS / HTTP': 'Switch HTTPS / HTTP',
  '切換 HTTPS': 'Switch HTTPS',
  '切換 HTTP': 'Switch HTTP',
  '新分頁開 3D 道具箱': 'Open 3D Box in Tab',
  '🧭 啟用陀螺儀': '🧭 Enable Gyro',
  '🧭 陀螺儀運作中': '🧭 Gyro Active',
  '輸入蝴蝶籠 4 碼房號': 'Enter 4-char Room Code',
  '連線': 'Join',
  '開蝴蝶籠 →': 'Open Cage →',
  '在此移動並停住手指，邀請蝴蝶輕停在你的指尖！': 'Slide & hold finger still to invite butterflies to perch!',
  '手指靜止 0.4 秒後，附近彩蝶會優雅飛來停駐開合雙翅': 'Hold still for 0.4s and nearby butterflies will softly land!',
  '按壓或搖晃手機吹起花瓣微風': 'Tap or Shake Phone for Petal Breeze',
  '瞬間吹飛全場停棲彩蝶，讓偽裝中的枯葉蝶展翅現形！': 'Lifts resting butterflies & reveals camouflaged Leafwings!',
  '按壓噴出晨露細霧花灑': 'Press for Morning Dew Mist',
  '凝結花瓣與玻璃露珠，加速毛毛蟲結蛹與增大羽化翼展！': 'Adds dew droplets & boosts chrysalis growth & wingspan!',
  '歪斜手機或左右拖曳瓶身倒花蜜（立起自動補滿）': 'Tilt phone or drag jar to pour nectar (upright to refill)',
  '◀ 左倒': '◀ Left',
  '右倒 ▶': 'Right ▶',
  '🌺 扶桑蜜': '🌺 Hibiscus',
  '🍊 甜橙泥': '🍊 Orange',
  '🍉 西瓜汁': '🍉 Melon',
  '🍌 香蕉泥': '🍌 Banana',
  '💧 礦物露': '💧 Mineral',
  '🍯 花蜜瓶': '🍯 Nectar',
  '👆 指尖停': '👆 Perch',
  '🍃 微風扇': '🍃 Breeze',
  '💦 晨露霧': '💦 Mist',
  '🍃 吹微風': '🍃 Breeze',
  '連線中…': 'Connecting…',
  '歪斜手機把花蜜倒進蝴蝶籠': 'Tilt phone to pour nectar',
  '拖曳或拉滑桿倒花蜜': 'Drag or slide to pour nectar',
  '歪手機把花蜜倒進去': 'Tilt phone to pour nectar',
  '歪斜或拖曳測試物理': 'Tilt or drag to test physics',
  '○ 尚未配對房號': '○ No Room Paired',
  '請在上方輸入 4 碼房號': 'Enter 4-char room code above',
  '○ 離線試玩': '○ Offline Demo',
  '請確認電腦已開蝴蝶籠': 'Make sure conservatory is open on PC',
  '請確認電腦已開啟同房號蝴蝶籠': 'Ensure PC conservatory uses same room code',
  '扶桑蜜': 'Hibiscus',
  '甜橙泥': 'Orange',
  '西瓜汁': 'Melon',
  '香蕉泥': 'Banana',
  '礦物露': 'Mineral Dew',
  '大藍閃蝶': 'Blue Morpho',
  '光明女神閃蝶': 'Helena Morpho',
  '亞歷山大鳥翼蝶': 'Queen Alexandra Birdwing',
  '琉璃翠鳳蝶': 'Emerald Swallowtail',
  '藍鳳蝶': 'Blue Swallowtail',
  '帝王蝶': 'Monarch Butterfly',
  '枯葉蝶': 'Indian Leafwing',
  '透翅蝶': 'Glasswing Butterfly',
  '大白斑蝶': 'Paper Kite',
  '日落太陽蛾': 'Madagascan Sunset Moth',
  '月亮蛾': 'Luna Moth',
  '皇蛾': 'Atlas Moth',
  '金屬閃藍': 'Metallic Blue',
  '星帶閃翼': 'Star Band',
  '世界巨蝶': 'Giant Wings',
  '翡翠尾突': 'Emerald Tails',
  '深海藍尾': 'Sapphire',
  '彩繪翅脈': 'Stained Glass',
  '枯葉偽裝': 'Leaf Camo',
  '透明水晶': 'Crystal Wing',
  '飄逸滑翔': 'Soft Glide',
  '虹彩鱗粉': 'Iridescent',
  '翡翠夜尾': 'Night Tails',
  '巨翼夜王': 'Night Giant',
  '關閉': 'Close',
  '點擊複製手機配對連結': 'Click to copy phone link',
  '號召全場蝴蝶圍繞中央花叢跳起螺旋求偶雙飛舞！': 'Call butterflies into a sparkling spiral courtship dance!',
  '花蜜存量': 'Nectar level',
  '傾斜角度': 'Tilt angle',
  '翩翩飛舞中': 'Fluttering Gracefully',
  '花蕊吸蜜中': 'Sipping Flower Nectar',
  '水窪吸礦物中': 'Puddling at Mineral Pool',
  '指尖溫柔停棲中': 'Perched on Fingertip',
  '螺旋求偶共舞中': 'Spiral Courtship Dance',
  '枯葉合翅偽裝中': 'Camouflaged as Dead Leaf',
  '葉背收翅安睡中': 'Resting on Leaf',
  '破蛹晾乾翅膀中': 'Drying Newly Emerged Wings',
  '葉片啃食成長中': 'Caterpillar Munching Leaf',
  '珍珠蝶卵孵化中': 'Pearl Egg Hatching',
  '倒掛翡翠金蛹變態中': 'Chrysalis Metamorphosis',
  '珍珠蝶卵': 'Pearl Egg',
  '翡翠金蛹': 'Chrysalis',
  '幼蟲': 'Larva',
  'Cloudflare Workers 全球即時連線': 'Cloudflare Workers Live Relay',
  'GitHub Pages 純靜態 P2P': 'GitHub Pages Static P2P',
  '本機區網 HTTPS': 'Local LAN HTTPS',
  '本機區網 HTTP': 'Local LAN HTTP',
  '：正式 HTTPS，手機掃碼就能歪瓶倒花蜜、邀蝶停指尖、吹微風與噴晨露！': ': Trusted HTTPS — scan to pour nectar, invite finger perches, breeze & mist!',
  '：正式 HTTPS，不同 Wi-Fi 的朋友也能掃碼一起賞蝶！': ': Trusted HTTPS — friends on any network can scan and enjoy together!',
  '：確保手機與電腦連同一 Wi-Fi；首次開啟點「進階 → 繼續前往」即可用陀螺儀。': ': Connect phone & PC to same Wi-Fi; tap Advanced → Proceed to enable gyro.',
  '：免憑證確認，支援手指拖曳傾斜倒花蜜。': ': No cert prompt; supports drag pouring.',
};

const PHRASE_RULES = [
  [/^房號\s+(.+)$/, 'Room $1'],
  [/^● 已連線\s+房號\s+(.+)$/, '● Connected Room $1'],
  [/^● 已連線\s+(.+)$/, '● Connected $1'],
  [/^○ 尋找\s+房號\s+(.+)…$/, '○ Finding Room $1…'],
  [/^○ 連線房號\s+(.+)…$/, '○ Joining Room $1…'],
  [/已連線 (\d+) 台手機 \((.+)\)/, 'Connected $1 Phone ($2)'],
  [/待命 (.+) · 房號 (.+)/, 'Ready $1 · Room $2'],
  [/CF 全球即時/, 'CF Live'],
  [/區網/, 'LAN'],
  [/彩蝶 (\d+) · 幼蛹 (\d+) · 花蜜 (\d+) · 共舞 (\d+)/, 'Butterflies $1 · Larvae $2 · Nectar $3 · Dances $4'],
  [/已羽化圖鑑 (\d+) \/ 12 · 最大翼展 ([\d.]+) mm/, 'Eclosed $1 / 12 · Max Wingspan $2 mm'],
  [/授粉成功！花圃盛開了一朵新花（共 (\d+) 朵）！/, 'Pollinated! A new flower bloomed ($1 total)!'],
  [/【稀有金箔閃光型】/, ' ✨[Gold Foil Variant]'],
  [/【稀有星塵異色型】/, ' 🌌[Stardust Variant]'],
  [/✨金箔異色/, ' ✨Gold Variant'],
  [/🌌星塵異色/, ' 🌌Stardust Variant'],
  [/破蛹羽化（翼展 ([\d.]+) mm）！/, ' emerged ($1 mm wingspan)!'],
  [/已切換花蜜：/, 'Nectar: '],
  [/放入了一隻 (.+) 毛毛蟲，準備啃葉結蛹！/, 'Added $1 caterpillar to munch & pupate!'],
  [/放入了一隻 (.+)！/, 'Released $1!'],
  [/已切換：陽光熱帶花房/, 'Theme: Sunlit Conservatory'],
  [/已切換：夢幻月光花谷/, 'Theme: Moonlit Glen'],
  [/陽光灑落！日行彩蝶展翅吸蜜，夜蛾歸蔭休息/, 'Sunlight! Day butterflies flutter & sip; moths rest'],
  [/月光降臨！日行蝶收翅安睡，月亮蛾與皇蛾優雅夜飛/, 'Moonlight! Day butterflies rest; Luna & Atlas moths take flight'],
  [/吹起花瓣微風！枯葉蝶瞬間展翅現形/, 'Petal breeze! Resting butterflies & Leafwings take flight'],
  [/晨露細霧滋潤花叢！毛毛蟲與金蛹加速成長/, 'Morning mist! Dew refreshes blooms & boosts chrysalis growth'],
  [/隻彩蝶展開螺旋求偶共舞！/, ' butterflies entered a spiral dance!'],
  [/輕停在你的指尖上開合雙翅！/, ' softly landed on your fingertip!'],
  [/超愛(.+)！/, ' loves $1!'],
  [/開始在枝條下結成翡翠金蛹！/, ' spun a golden-flecked chrysalis!'],
  [/破蛹羽化晾乾翅膀/, ' emerged from its chrysalis'],
  [/已切換到新房間：/, 'Switched to room: '],
  [/已複製手機連結！/, 'Phone link copied!'],
  [/已複製房號 (\S+) 手機連結！/, 'Room $1 link copied!'],
  [/翼展/, 'Wingspan'],
  [/大藍閃蝶/g, 'Blue Morpho'],
  [/光明女神閃蝶/g, 'Helena Morpho'],
  [/亞歷山大鳥翼蝶/g, 'Queen Alexandra Birdwing'],
  [/琉璃翠鳳蝶/g, 'Emerald Swallowtail'],
  [/藍鳳蝶/g, 'Blue Swallowtail'],
  [/帝王蝶/g, 'Monarch Butterfly'],
  [/枯葉蝶/g, 'Indian Leafwing'],
  [/透翅蝶/g, 'Glasswing Butterfly'],
  [/大白斑蝶/g, 'Paper Kite'],
  [/日落太陽蛾/g, 'Madagascan Sunset Moth'],
  [/月亮蛾/g, 'Luna Moth'],
  [/皇蛾/g, 'Atlas Moth'],
  [/扶桑花蜜/g, 'Hibiscus Nectar'],
  [/甜橙果泥/g, 'Sweet Orange'],
  [/西瓜甜汁/g, 'Watermelon'],
  [/熟香蕉泥/g, 'Ripe Banana'],
  [/礦物露水/g, 'Mineral Dew'],
];

let currentLang = detectInitialLang();
let isApplying = false;
let observer = null;

function detectInitialLang() {
  try {
    const p = new URLSearchParams(window.location.search).get('lang');
    if (p === 'en' || p === 'zh') {
      localStorage.setItem(STORAGE_KEY, p);
      return p;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  return 'zh';
}

export function getLang() {
  return currentLang;
}

export function translateText(raw) {
  if (currentLang === 'zh' || !raw) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  if (EXACT_MAP[trimmed]) return raw.replace(trimmed, EXACT_MAP[trimmed]);
  let out = raw;
  for (const [re, rep] of PHRASE_RULES) {
    out = out.replace(re, rep);
  }
  return out;
}

function isInsideSkipped(node) {
  let el = node.nodeType === 1 ? node : node.parentElement;
  while (el) {
    if (el.dataset?.noI18n === '1' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return true;
    el = el.parentElement;
  }
  return false;
}

function applyNode(node) {
  if (isInsideSkipped(node)) return;
  if (node.nodeType === 3) {
    const val = node.nodeValue;
    if (!val || !val.trim()) return;
    if (!origTextMap.has(node)) origTextMap.set(node, val);
    const base = origTextMap.get(node);
    const target = currentLang === 'en' ? translateText(base) : base;
    if (node.nodeValue !== target) {
      node.nodeValue = target;
      appliedTextMap.set(node, target);
    }
  } else if (node.nodeType === 1) {
    for (const attr of ['placeholder', 'title']) {
      if (node.hasAttribute(attr)) {
        let store = origAttrMap.get(node);
        if (!store) { store = {}; origAttrMap.set(node, store); }
        if (!(attr in store)) store[attr] = node.getAttribute(attr);
        const base = store[attr];
        const target = currentLang === 'en' ? translateText(base) : base;
        if (node.getAttribute(attr) !== target) node.setAttribute(attr, target);
      }
    }
    for (const child of node.childNodes) applyNode(child);
  }
}

let origDocTitle = '';
function applyAll() {
  isApplying = true;
  try {
    if (!origDocTitle) origDocTitle = document.title;
    document.title = currentLang === 'en' ? translateText(origDocTitle) : origDocTitle;
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-Hant';
    if (document.body) applyNode(document.body);
    const btn = document.getElementById('btn-lang');
    if (btn) btn.textContent = currentLang === 'zh' ? '🌐 EN' : '🌐 中文';
  } finally {
    if (observer) observer.takeRecords();
    isApplying = false;
  }
}

export function setLang(lang, broadcast = true) {
  const next = lang === 'en' ? 'en' : 'zh';
  currentLang = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch {}
  applyAll();
  window.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: next } }));
  if (broadcast) {
    document.querySelectorAll('iframe').forEach((f) => {
      try { f.contentWindow?.postMessage({ type: 'set-lang', lang: next }, '*'); } catch {}
    });
  }
}

export function toggleLang() {
  setLang(currentLang === 'zh' ? 'en' : 'zh');
}

export function initI18n() {
  const btn = document.getElementById('btn-lang');
  if (btn) {
    btn.dataset.noI18n = '1';
    btn.addEventListener('click', () => toggleLang());
  }

  applyAll();

  if (!observer && document.body) {
    observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      isApplying = true;
      try {
        for (const m of mutations) {
          if (m.type === 'characterData') {
            if (!isInsideSkipped(m.target)) {
              const cur = m.target.nodeValue;
              if (appliedTextMap.get(m.target) === cur) continue;
              origTextMap.set(m.target, cur);
              if (currentLang === 'en') applyNode(m.target);
            }
          } else if (m.type === 'childList') {
            for (const n of m.addedNodes) {
              if (!isInsideSkipped(n)) {
                if (n.nodeType === 3) {
                  if (appliedTextMap.get(n) !== n.nodeValue) origTextMap.set(n, n.nodeValue);
                }
                if (currentLang === 'en') applyNode(n);
              }
            }
          }
        }
      } finally {
        observer.takeRecords();
        isApplying = false;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.addEventListener('message', (ev) => {
    if (ev.data?.type === 'set-lang' && (ev.data.lang === 'en' || ev.data.lang === 'zh')) {
      if (ev.data.lang !== currentLang) setLang(ev.data.lang, false);
    }
  });

  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEY && (ev.newValue === 'en' || ev.newValue === 'zh')) {
      if (ev.newValue !== currentLang) setLang(ev.newValue, false);
    }
  });
}
