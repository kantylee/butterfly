// 零外部音檔的蝴蝶籠溫室合成音效器：
// 輕柔花瓣微風風鈴、花蜜露珠滴落、晨露細霧、指尖停棲豎琴音、螺旋共舞星光和弦、破蛹羽化祝福音

export class ButterflyAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this._lastDrop = 0;
    this._lastChime = 0;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this._ensureCtx();
      this.playLand();
    }
    return this.enabled;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // 蝴蝶輕停指尖／吸蜜柔和風鈴音
  playLand() {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this._lastChime < 160) return;
    this._lastChime = now;
    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const notes = [880, 1174.66];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + idx * 0.055);
      g.gain.setValueAtTime(0.0001, t + idx * 0.055);
      g.gain.linearRampToValueAtTime(0.055, t + idx * 0.055 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.055 + 0.24);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t + idx * 0.055);
      osc.stop(t + idx * 0.055 + 0.25);
    });
  }

  // 微風吹起花瓣與玻璃風鈴
  playBreeze() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const dur = 0.42;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.6;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2200, t + dur);
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start(t);

    // 輕盈風鈴三連音
    [1046.5, 1318.5, 1567.98].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + idx * 0.06);
      og.gain.setValueAtTime(0.0001, t + idx * 0.06);
      og.gain.linearRampToValueAtTime(0.04, t + idx * 0.06 + 0.01);
      og.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.06 + 0.28);
      osc.connect(og);
      og.connect(this.ctx.destination);
      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.3);
    });
  }

  // 群蝶螺旋共舞／破蛹羽化夢幻豎琴琶音
  playSparkle() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + idx * 0.055);
      g.gain.setValueAtTime(0.0001, t + idx * 0.055);
      g.gain.linearRampToValueAtTime(0.05, t + idx * 0.055 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.055 + 0.32);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t + idx * 0.055);
      osc.stop(t + idx * 0.055 + 0.34);
    });
  }

  // 滴花蜜／露水清脆水滴聲
  playDrop() {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this._lastDrop < 80) return;
    this._lastDrop = now;
    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.07);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  // 晨露細霧花灑
  playMist() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const dur = 0.28;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3600;
    bp.Q.value = 0.85;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.075, this.ctx.currentTime);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start();
  }
}
