// Butterfly Conservatory 跨裝置通訊協議與房號工具

export const MSG_TYPE = {
  FEED: 'feed',                   // 投入花蜜／果泥／礦物露水 ({ count, angleDeg, nectarType })
  PERCH: 'perch',                 // 👆 指尖停棲游標 ({ xNorm, yNorm, active })
  BREEZE: 'breeze',               // 🍃 微風花扇／搖手機起風 ({ strength })
  MIST: 'mist',                   // 💦 晨露細霧花灑 ({ xNorm, strength })
  DANCE: 'dance',                 // 缸內回饋：觸發群蝶螺旋共舞 ({ dancers })
  SIP: 'sip',                     // 缸內回饋：蝴蝶停駐吸蜜／吸水 ({ species, food, isFavorite })
  LAND: 'land',                   // 缸內回饋：蝴蝶輕停在指尖上 ({ species })
  METAMORPHOSIS: 'metamorphosis', // 缸內回饋：毛毛蟲結蛹／破蛹羽化 ({ stage, species, wingspanMm })
};

const ROOM_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function sanitizeRoomCode(raw) {
  if (!raw) return '';
  return String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

export function generateRoomCode(len = 4) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
  }
  return out;
}

export function getOrCreateRoomCode(role) {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = sanitizeRoomCode(params.get('room'));
  if (fromUrl) {
    try { sessionStorage.setItem('butterfly-room', fromUrl); } catch {}
    return fromUrl;
  }

  if (role === 'tank') {
    let saved = '';
    try { saved = sanitizeRoomCode(sessionStorage.getItem('butterfly-room')); } catch {}
    const code = saved || generateRoomCode(4);
    try {
      sessionStorage.setItem('butterfly-room', code);
      const url = new URL(window.location.href);
      url.searchParams.set('room', code);
      window.history.replaceState({}, '', url.toString());
    } catch {}
    return code;
  }

  return '';
}

export function tankPeerId(room) {
  return `butterfly-v1-${sanitizeRoomCode(room)}`;
}
