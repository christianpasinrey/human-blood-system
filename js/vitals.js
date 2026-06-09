// ═══════════════════════════════════════════════════════════
//  HÆMA — ECG trace + numeric vitals readout
//  Draws a scrolling PQRST waveform synced to the heartbeat.
// ═══════════════════════════════════════════════════════════

export class Vitals {
  constructor() {
    this.canvas = document.getElementById("ecg");
    this.ctx = this.canvas.getContext("2d");
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._resize();

    this.points = [];          // ring buffer of y-values
    this.maxPts = 260;
    this.phaseAcc = 0;         // 0..1 within a beat
    this.lastT = performance.now();

    this.bpmEl = document.getElementById("bpm-read");
    this.coEl = document.getElementById("co-read");
    this.cellsEl = document.getElementById("cells-read");
  }

  _resize() {
    const c = this.canvas;
    c.width = 260 * this.dpr; c.height = 64 * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
  }

  // idealised ECG amplitude for a normalised beat phase p∈[0,1)
  _wave(p) {
    // baseline
    let y = 0;
    const g = (c, w, a) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
    y += g(0.16, 0.018, 0.13);   // P wave
    y -= g(0.235, 0.008, 0.10);  // Q
    y += g(0.255, 0.007, 1.00);  // R spike
    y -= g(0.275, 0.010, 0.28);  // S
    y += g(0.42, 0.035, 0.32);   // T wave
    return y;
  }

  // advance trace; returns true on the frame a new beat fires
  update(bpm, cells, paused) {
    const now = performance.now();
    let dt = (now - this.lastT) / 1000;
    this.lastT = now;
    if (paused) dt = 0;

    const beatsPerSec = bpm / 60;
    const prevPhase = this.phaseAcc;
    this.phaseAcc += dt * beatsPerSec;
    let beat = false;
    if (this.phaseAcc >= 1) { this.phaseAcc -= 1; beat = true; }

    // sample a few points per frame for a smooth line
    const steps = Math.max(1, Math.round(dt * beatsPerSec * this.maxPts));
    for (let i = 0; i < steps; i++) {
      const p = (prevPhase + (this.phaseAcc - prevPhase) * (i / steps)) % 1;
      this.points.push(this._wave(p));
      if (this.points.length > this.maxPts) this.points.shift();
    }
    if (steps === 0) { /* paused: hold trace */ }

    this._draw();

    // numeric readouts
    this.bpmEl.textContent = Math.round(bpm);
    const co = (bpm * 70 / 1000); // stroke vol ~70ml → cardiac output L/min
    this.coEl.textContent = co.toFixed(1);
    this.cellsEl.textContent = cells.toLocaleString();

    return beat;
  }

  _draw() {
    const ctx = this.ctx, W = 260, H = 64;
    ctx.clearRect(0, 0, W, H);

    // grid
    ctx.strokeStyle = "rgba(125,223,255,0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 13) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 13) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // trace
    const n = this.points.length;
    if (n < 2) return;
    const mid = H * 0.62, amp = H * 0.42;
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "#7ddfff";
    ctx.shadowColor = "rgba(125,223,255,0.8)";
    ctx.shadowBlur = 6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i / (this.maxPts - 1)) * W;
      const y = mid - this.points[i] * amp;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // leading dot
    const lx = ((n - 1) / (this.maxPts - 1)) * W;
    const ly = mid - this.points[n - 1] * amp;
    ctx.fillStyle = "#eaffff";
    ctx.beginPath(); ctx.arc(lx, ly, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}
