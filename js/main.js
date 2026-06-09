// ═══════════════════════════════════════════════════════════
//  HÆMA — application entry
//  Wires scene + vitals + audio + UI into one experience.
// ═══════════════════════════════════════════════════════════

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Scene } from "./scene.js";
import { Vitals } from "./vitals.js";
import { HeartAudio } from "./audio.js";
import { VIEWS, ORGANS } from "./data.js";

const canvas = document.getElementById("stage");
const scene = new Scene(canvas);
const vitals = new Vitals();
const audio = new HeartAudio();

// ───────── camera controls ─────────
const controls = new OrbitControls(scene.camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3;
controls.maxDistance = 34;
controls.target.set(0, 0.4, 0);
controls.autoRotate = true;
controls.autoRotateSpeed = 0.35;

// ───────── state ─────────
const state = {
  bpm: 72,
  flowMul: 1.0,
  paused: false,
  labels: true,
};

// ───────── view tweening ─────────
let tween = null;
function goToView(name, instant = false) {
  const v = VIEWS[name];
  if (!v) return;
  controls.autoRotate = name === "full";
  if (instant) {
    scene.camera.position.set(...v.pos);
    controls.target.set(...v.target);
    return;
  }
  tween = {
    t: 0, dur: 1.1,
    fromPos: scene.camera.position.clone(),
    toPos: new THREE.Vector3(...v.pos),
    fromTgt: controls.target.clone(),
    toTgt: new THREE.Vector3(...v.target),
  };
}
function easeInOut(x) { return x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x+2, 3)/2; }

document.querySelectorAll(".view-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    goToView(btn.dataset.view);
  });
});

// ───────── DOM labels for organs ─────────
const labelLayer = document.getElementById("labels");
const labelEls = new Map();
for (const o of ORGANS) {
  if (o.id === "aorta") continue;
  const el = document.createElement("div");
  el.className = "lbl";
  el.textContent = (o.label || o.title).replace(/^The /, "");
  labelLayer.appendChild(el);
  labelEls.set(o.id, el);
}
const _v = new THREE.Vector3();
function projectLabels() {
  if (!state.labels) { labelLayer.style.display = "none"; return; }
  labelLayer.style.display = "block";
  for (const o of ORGANS) {
    const el = labelEls.get(o.id);
    if (!el) continue;
    _v.set(...o.pos).project(scene.camera);
    const behind = _v.z > 1;
    if (behind) { el.style.opacity = "0"; continue; }
    const x = (_v.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-_v.y * 0.5 + 0.5) * window.innerHeight;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.opacity = "0.9";
  }
}

// ───────── info panel ─────────
const panel = document.getElementById("panel");
function openPanel(o) {
  document.getElementById("panel-kicker").textContent = o.kicker;
  document.getElementById("panel-title").textContent = o.title;
  document.getElementById("panel-latin").textContent = o.latin;
  const stats = document.getElementById("panel-stats");
  stats.innerHTML = o.stats.map(([b, s]) => `<div class="pstat"><b>${b}</b><span>${s}</span></div>`).join("");
  const body = document.getElementById("panel-body");
  body.innerHTML = o.body.map((blk) =>
    typeof blk === "string" ? `<p>${blk}</p>` : `<div class="fact">${blk.fact}</div>`
  ).join("");
  panel.classList.add("open");
  // frame the organ (explicit view override, else its own id)
  const view = o.view || o.id;
  if (VIEWS[view]) goToView(view);
}
document.getElementById("panel-close").addEventListener("click", () => panel.classList.remove("open"));

// ───────── picking ─────────
const ndc = new THREE.Vector2();
let downXY = null;
canvas.addEventListener("pointerdown", (e) => { downXY = [e.clientX, e.clientY]; });
canvas.addEventListener("pointerup", (e) => {
  if (!downXY) return;
  const moved = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]);
  downXY = null;
  if (moved > 6) return; // was a drag, not a click
  ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
  ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  const o = scene.pick(ndc);
  if (o) openPanel(o);
});
// hover cursor + label highlight
canvas.addEventListener("pointermove", (e) => {
  ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
  ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  const o = scene.pick(ndc);
  canvas.style.cursor = o ? "pointer" : "grab";
  labelEls.forEach((el) => el.classList.remove("hot"));
  if (o && labelEls.has(o.id)) labelEls.get(o.id).classList.add("hot");
});

// ───────── controls wiring ─────────
const bpmInput = document.getElementById("bpm");
const bpmVal = document.getElementById("bpm-val");
bpmInput.addEventListener("input", () => {
  state.bpm = +bpmInput.value;
  bpmVal.textContent = state.bpm + " bpm";
});
const flowInput = document.getElementById("flow");
const flowVal = document.getElementById("flow-val");
flowInput.addEventListener("input", () => {
  state.flowMul = +flowInput.value / 100;
  flowVal.textContent = state.flowMul.toFixed(1) + "×";
});

function toggleBtn(id, fn) {
  const b = document.getElementById(id);
  b.addEventListener("click", () => { const on = b.classList.toggle("on"); fn(on, b); });
}
toggleBtn("tgl-labels", (on) => { state.labels = on; });
toggleBtn("tgl-body",   (on) => { scene.setVisible("body", on); });
toggleBtn("tgl-organs", (on) => {
  scene.setVisible("organs", on);
  scene.setVisible("lungs", on);
  scene.heart.visible = on;
});
document.getElementById("tgl-sound").addEventListener("click", (e) => {
  const on = audio.toggle();
  e.currentTarget.classList.toggle("on", on);
});
document.getElementById("tgl-pause").addEventListener("click", (e) => {
  state.paused = !state.paused;
  e.currentTarget.classList.toggle("on", state.paused);
  e.currentTarget.textContent = state.paused ? "play" : "pause";
  controls.autoRotate = !state.paused && document.querySelector(".view-btn.active")?.dataset.view === "full";
});

// ───────── keyboard ─────────
const VIEW_KEYS = { "1": "full", "2": "heart", "3": "lungs", "4": "head", "5": "abdomen", "6": "legs" };
window.addEventListener("keydown", (e) => {
  if (VIEW_KEYS[e.key]) {
    const name = VIEW_KEYS[e.key];
    document.querySelectorAll(".view-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.view === name));
    goToView(name);
  }
  if (e.key === "l" || e.key === "L") document.getElementById("tgl-labels").click();
  if (e.key === "x" || e.key === "X") document.getElementById("tgl-body").click();
  if (e.key === "o" || e.key === "O") document.getElementById("tgl-organs").click();
  if (e.key === "s" || e.key === "S") document.getElementById("tgl-sound").click();
  if (e.code === "Space") { e.preventDefault(); document.getElementById("tgl-pause").click(); }
  if (e.key === "Escape") panel.classList.remove("open");
});

// ───────── render loop ─────────
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(scene.clock.getDelta(), 0.05);

  // view tween
  if (tween) {
    tween.t += dt / tween.dur;
    const k = easeInOut(Math.min(1, tween.t));
    scene.camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
    controls.target.lerpVectors(tween.fromTgt, tween.toTgt, k);
    if (tween.t >= 1) tween = null;
  }

  const fired = scene.update(dt, state.bpm, state.flowMul, state.paused);
  if (fired) audio.beat();

  const ecgBeat = vitals.update(state.bpm, scene.cellCount, state.paused);

  controls.update();
  projectLabels();
  scene.render();
}

// ───────── boot ─────────
goToView("full", true);
// nudge the camera in from afar for a cinematic intro
scene.camera.position.set(0, 2, 34);
goToView("full");
frame();

// hide loader once first frames are up
let warm = 0;
(function warmup() {
  warm++;
  if (warm > 6) {
    document.getElementById("loader").classList.add("done");
  } else requestAnimationFrame(warmup);
})();
