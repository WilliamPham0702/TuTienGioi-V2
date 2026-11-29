/**
 * Âm thanh tạo bằng code (WebAudio), không cần file. Trình duyệt chỉ cho phát sau khi người xem chạm màn hình một lần.
 * Mỗi Đại Cảnh một âm sắc chiêu; sét, đột phá, cổng dịch chuyển có tiếng riêng. Có giới hạn số tiếng cùng lúc để không ồn khi đông người.
 */
const BASE = [440, 330, 523, 392, 220, 110, 294, 880, 82, 659]; // tần số gốc theo Đại Cảnh (Hz)

class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  muted = false;
  private recent: number[] = [];

  constructor() {
    try { this.muted = localStorage.getItem('ttg_muted') === '1'; } catch { /* không có localStorage thì thôi */ }
    const unlock = () => { this.init(); };
    for (const ev of ['pointerdown', 'touchstart', 'keydown']) window.addEventListener(ev, unlock, { once: false, passive: true });
  }

  private init() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.28; this.master.connect(this.ctx.destination);
      const n = this.ctx.sampleRate * 1.2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.noise = b;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  /**
   * Nhạc nền tự sinh kiểu tiên hiệp: gam ngũ cung Rê, nốt gảy kiểu đàn tranh có vang, nền ngân dài, nhịp chậm.
   * Đại Cảnh chỉ đổi nhẹ độ trầm/sáng của nền, giai điệu vẫn êm. (AI không nghe được nên chưa kiểm chứng bằng tai.)
   */
  private musicRealm = -1; private musicTimer = 0; private step = 0; private pos = 4;
  private drone: { o: OscillatorNode[]; g: GainNode } | null = null; private echo: GainNode | null = null;
  music(realm: number) {
    if (realm === this.musicRealm) return;
    this.musicRealm = realm;
    if (!this.musicTimer) this.musicTimer = window.setInterval(() => this.musicTick(), 1100);
    this.setDrone(realm);
  }

  private setDrone(realm: number) {
    if (!this.ctx || !this.master) return;
    const c = this.ctx, t = c.currentTime, root = realm >= 8 ? 73.42 : realm >= 5 ? 98 : 110; // Rê hoặc Sol, trầm dần theo Đại Cảnh
    if (this.drone) { const d = this.drone; d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0.0001, t, 1.5); d.o.forEach((o) => o.stop(t + 6)); }
    const g = c.createGain(); g.gain.value = 0.0001; g.connect(this.master);
    const o = [root, root * 1.5, root * 2].map((fr, i) => { const x = c.createOscillator(); x.type = 'sine'; x.frequency.value = fr; x.detune.value = i * 3; x.connect(g); x.start(t); return x; });
    g.gain.setTargetAtTime(this.muted ? 0.0001 : 0.05, t, 2);
    this.drone = { o, g };
    if (!this.echo) { // vang: trễ 0,5 giây lặp lại nhỏ dần
      const d = c.createDelay(1); d.delayTime.value = 0.5; const fb = c.createGain(); fb.gain.value = 0.4; const out = c.createGain(); out.gain.value = 0.5;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
      d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(out); out.connect(this.master); this.echo = d as unknown as GainNode;
    }
  }

  private pluck(f: number, vol: number) {
    const c = this.ctx!, t = c.currentTime, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(g); o2.connect(g); g.connect(this.master!); if (this.echo) g.connect(this.echo as unknown as AudioNode);
    o.start(t); o2.start(t); o.stop(t + 2.5); o2.stop(t + 2.5);
  }

  private musicTick() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running' || this.musicRealm < 0) return;
    if (this.drone) this.drone.g.gain.setTargetAtTime(0.05, this.ctx.currentTime, 0.8);
    const sc = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880]; // Rê Mi Fa# La Si (hai quãng tám)
    if (Math.random() < 0.3) { this.step++; return; } // chừa khoảng lặng
    this.pos = Math.max(0, Math.min(sc.length - 1, this.pos + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]!));
    this.pluck(sc[this.pos]!, 0.045);
    if (this.step % 4 === 0) this.pluck(sc[Math.max(0, this.pos - 3)]!, 0.025); // nốt đệm
    this.step++;
  }

  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem('ttg_muted', this.muted ? '1' : '0'); } catch { /* bỏ qua */ }
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.28;
    this.init();
    if (!this.muted && this.musicRealm >= 0) { const r = this.musicRealm; this.musicRealm = -1; this.music(r); }
    return this.muted;
  }

  /** true nếu được phát (chưa quá 14 tiếng trong 250ms). */
  private ok() {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return false;
    const now = performance.now();
    this.recent = this.recent.filter((t) => now - t < 250);
    if (this.recent.length >= 14) return false;
    this.recent.push(now);
    return true;
  }

  private tone(f0: number, f1: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0) {
    const c = this.ctx!, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master!); o.start(t); o.stop(t + dur + 0.02);
  }

  private hiss(dur: number, vol: number, f: number, q = 1, type: BiquadFilterType = 'bandpass', delay = 0) {
    const c = this.ctx!, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master!); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  /** Người ra chiêu (nhỏ, ngắn). */
  cast(realm: number) {
    if (!this.ok()) return;
    const f = BASE[realm]!;
    this.tone(f * 1.6, f * 0.8, 0.16, 0.09, realm % 2 ? 'triangle' : 'sine');
    this.hiss(0.12, 0.05, 1800 + realm * 300, 2);
  }

  /** Chiêu trúng đích: âm sắc theo Đại Cảnh. */
  hit(realm: number) {
    if (!this.ok()) return;
    const f = BASE[realm]!;
    switch (realm) {
      case 1: this.hiss(0.22, 0.25, 300, 0.8, 'lowpass'); this.tone(f * 0.5, f * 0.2, 0.2, 0.2, 'square'); break; // đá vỡ
      case 4: this.thunder(0.5); break;
      case 5: this.tone(f * 3, f * 0.4, 0.45, 0.12, 'sawtooth'); break; // xoáy hút
      case 6: this.hiss(0.5, 0.12, 900, 0.7, 'bandpass'); break; // gió
      case 7: for (let i = 0; i < 5; i++) { this.tone(1500 + i * 220, 900, 0.12, 0.05, 'triangle', i * 0.05); this.hiss(0.05, 0.08, 5000, 3, 'highpass', i * 0.05); } break; // kiếm
      case 8: this.thunder(1.2); break;
      case 9: for (let i = 0; i < 4; i++) this.tone(f * (1 + i * 0.25), f * (1 + i * 0.25), 0.5, 0.05, 'sine', i * 0.06); break; // chuông sen
      default: this.tone(f, f * 0.6, 0.22, 0.12, 'sine'); this.hiss(0.1, 0.05, 2500, 1);
    }
  }

  private lastThunder = 0;
  thunder(len = 0.8) {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    const now = performance.now(); if (now - this.lastThunder < 140) return; this.lastThunder = now;
    this.hiss(0.08, 0.35, 4000, 0.5, 'highpass'); // tiếng nứt
    this.hiss(len, 0.45, 220, 0.5, 'lowpass', 0.05); // rền
    this.tone(70, 35, len, 0.25, 'sine', 0.05);
  }

  /** Đột phá: Đại Cảnh càng cao càng hoành tráng. */
  breakthrough(major: boolean, realm: number) {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    const f = BASE[realm]!;
    if (!major) { this.tone(f, f * 2, 0.5, 0.1, 'sine'); this.tone(f * 1.5, f * 3, 0.5, 0.06, 'triangle', 0.08); return; }
    for (let i = 0; i < 4; i++) this.tone(f * 0.5 * (1 + i * 0.5), f * 0.5 * (1 + i * 0.5) * 2, 1.4 + realm * 0.1, 0.1, 'sine', i * 0.12);
    this.hiss(1.2, 0.12, 2500, 0.6, 'bandpass', 0.1);
    this.tone(f * 0.25, f * 0.25, 1.8, 0.12, 'triangle');
  }

  /** Cổng dịch chuyển: hút xuống. */
  portal() {
    if (!this.ok()) return;
    this.tone(900, 120, 0.9, 0.12, 'sine', 0.1);
    this.tone(300, 60, 0.9, 0.1, 'sawtooth', 0.1);
    this.hiss(0.6, 0.06, 600, 1.2, 'bandpass', 0.2);
  }

  /** Tiên Nhân ban phúc: chuông vàng dịu. */
  bless() {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.9, 0.07, 'sine', i * 0.13));
  }

  /** Mưa Linh Khí: chuông nhẹ đi lên. */
  rain() {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    for (let i = 0; i < 5; i++) this.tone(880 * (1 + i * 0.25), 880 * (1 + i * 0.25), 0.6, 0.05, 'sine', i * 0.09);
    this.hiss(1.5, 0.05, 3500, 0.8, 'highpass', 0.1);
  }

  /** Boss/Ma Vực xuất hiện: tiếng trầm. */
  boss() {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    this.tone(80, 40, 1.6, 0.3, 'sawtooth'); this.tone(120, 50, 1.6, 0.15, 'square', 0.1); this.hiss(1.2, 0.15, 150, 0.6, 'lowpass');
  }
}

export const sfx = new Sfx();
