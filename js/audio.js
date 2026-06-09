// ═══════════════════════════════════════════════════════════
//  HÆMA — procedural heartbeat (Web Audio, no assets)
//  Two low thuds per beat: "lub" (S1) then softer "dub" (S2).
// ═══════════════════════════════════════════════════════════

export class HeartAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
  }

  _ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(this.ctx.destination);
  }

  toggle() {
    this._ensure();
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.enabled = !this.enabled;
    // smooth fade so toggling isn't a click
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.linearRampToValueAtTime(this.enabled ? 0.9 : 0.0, t + 0.25);
    return this.enabled;
  }

  // one heart sound: a pitched, fast-decaying thud
  _thud(when, freq, gain, dur) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 320;

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.6, when);
    osc.frequency.exponentialRampToValueAtTime(freq, when + 0.06);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    osc.connect(f); f.connect(g); g.connect(this.master);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  // call exactly once per cardiac cycle
  beat() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    this._thud(t,        58, 0.9, 0.18);   // S1 "lub"
    this._thud(t + 0.16, 46, 0.5, 0.16);   // S2 "dub"
  }
}
