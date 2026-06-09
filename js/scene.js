// ═══════════════════════════════════════════════════════════
//  HÆMA — WebGL scene
//  Builds: body silhouette · vessel tubes · organs · beating heart
//          · GPU blood-cell particle river flowing along the vessels.
// ═══════════════════════════════════════════════════════════

import * as THREE from "three";
import { VESSELS, ORGANS, LUNG_LOBES } from "./data.js";

export class Scene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: false, powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x050608, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050608, 0.022);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    this.camera.position.set(0, 1, 17);

    this.clock = new THREE.Clock();
    this.beatPhase = 0;        // 0..1 cardiac cycle
    this.heartScale = 1;
    this.curves = [];          // {curve,type,len,w}
    this.organMeshes = [];     // for raycasting + pulsing
    this.groups = {};

    this._lights();
    this._buildBody();
    this._buildVessels();
    this._buildLungs();
    this._buildOrgans();
    this._buildHeart();
    this._buildBlood();
    this._buildAmbientField();

    this._raycaster = new THREE.Raycaster();
    this._resize();
    window.addEventListener("resize", () => this._resize());
  }

  // ───────── lighting ─────────
  _lights() {
    this.scene.add(new THREE.AmbientLight(0x33405a, 1.1));
    const key = new THREE.DirectionalLight(0xfff2f0, 1.4);
    key.position.set(4, 8, 9); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x4d7bff, 0.9);
    rim.position.set(-7, 2, -6); this.scene.add(rim);
    const under = new THREE.PointLight(0xff3347, 0.7, 30);
    under.position.set(0, -3, 4); this.scene.add(under);
    // pulsing core glow at the heart
    this.heartGlow = new THREE.PointLight(0xff3347, 2.2, 12, 2);
    this.heartGlow.position.set(-0.3, 2.8, 0.6);
    this.scene.add(this.heartGlow);
  }

  // ───────── translucent body silhouette ─────────
  _buildBody() {
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x9fb4d6, transparent: true, opacity: 0.05,
      roughness: 0.4, metalness: 0, transmission: 0.6,
      side: THREE.DoubleSide, depthWrite: false,
    });
    const wire = new THREE.MeshBasicMaterial({
      color: 0x4a6488, transparent: true, opacity: 0.08, wireframe: true,
    });

    const add = (geo, y, sx = 1, sy = 1, sz = 1) => {
      geo.scale(sx, sy, sz);
      const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m);
      const w = new THREE.Mesh(geo, wire); w.position.y = y; g.add(w);
    };
    // head
    add(new THREE.SphereGeometry(1.05, 24, 20), 6.7, 1, 1.15, 1);
    // neck
    add(new THREE.CylinderGeometry(0.42, 0.55, 1.0, 16), 5.4);
    // torso (tapered)
    add(new THREE.CylinderGeometry(1.7, 1.25, 5.6, 24, 1, true), 2.0, 1, 1, 0.62);
    // hips
    add(new THREE.SphereGeometry(1.35, 20, 16), -2.6, 1, 0.75, 0.7);
    // shoulders
    add(new THREE.SphereGeometry(0.7, 16, 14), 3.1, 1, 0.7, 0.8);
    // arms
    const arm = (sx) => {
      const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 4.4, 6, 12), mat);
      a.position.set(sx * 3.15, 0.9, 0); a.rotation.z = sx * 0.06; g.add(a);
      const aw = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 4.4, 6, 12), wire);
      aw.position.copy(a.position); aw.rotation.copy(a.rotation); g.add(aw);
    };
    arm(1); arm(-1);
    // legs
    const leg = (sx) => {
      const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 5.6, 6, 12), mat);
      l.position.set(sx * 0.85, -6.1, 0); g.add(l);
      const lw = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 5.6, 6, 12), wire);
      lw.position.copy(l.position); g.add(lw);
    };
    leg(1); leg(-1);

    this.groups.body = g;
    this.scene.add(g);
  }

  // ───────── vessels as glowing tubes ─────────
  _buildVessels() {
    const g = new THREE.Group();
    for (const v of VESSELS) {
      const pts = v.pts.map((p) => new THREE.Vector3(...p));
      const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
      const len = curve.getLength();
      this.curves.push({ curve, type: v.type, len, id: v.id });

      const col = v.type === "art" ? 0xff3347 : 0x3d7bff;
      const tube = new THREE.TubeGeometry(curve, Math.ceil(len * 8), v.w, 12, false);
      const mat = new THREE.MeshStandardMaterial({
        color: col, roughness: 0.35, metalness: 0.1,
        emissive: col, emissiveIntensity: 0.25,
        transparent: true, opacity: 0.55,
      });
      g.add(new THREE.Mesh(tube, mat));
    }
    this.groups.vessels = g;
    this.scene.add(g);
  }

  // ───────── lung capillary haze ─────────
  _buildLungs() {
    const g = new THREE.Group();
    for (const sign of [0]) { /* right lung only is modelled near heart */ }
    for (const lobe of LUNG_LOBES) {
      const geo = new THREE.SphereGeometry(1, 16, 14);
      geo.scale(lobe.rx, lobe.ry, lobe.rz);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x6f8bd0, transparent: true, opacity: 0.10,
        roughness: 0.6, emissive: 0x24407a, emissiveIntensity: 0.4,
        side: THREE.DoubleSide, depthWrite: false,
      });
      const m = new THREE.Mesh(geo, mat); m.position.set(...lobe.c); g.add(m);
    }
    // capillary sparkle inside the lung
    const N = 600, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const lobe = LUNG_LOBES[i % LUNG_LOBES.length];
      const u = Math.random(), v = Math.random(), th = u * Math.PI * 2, ph = Math.acos(2 * v - 1);
      const r = Math.cbrt(Math.random());
      pos[i*3]   = lobe.c[0] + Math.sin(ph)*Math.cos(th)*lobe.rx*r;
      pos[i*3+1] = lobe.c[1] + Math.sin(ph)*Math.sin(th)*lobe.ry*r;
      pos[i*3+2] = lobe.c[2] + Math.cos(ph)*lobe.rz*r;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({
      color: 0x9fd0ff, size: 0.05, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.lungDust = new THREE.Points(pg, pm);
    g.add(this.lungDust);

    this.groups.organs = this.groups.organs || new THREE.Group();
    this.groups.lungs = g;
    this.scene.add(g);
  }

  // ───────── clickable organs ─────────
  _buildOrgans() {
    const g = new THREE.Group();
    for (const o of ORGANS) {
      if (o.id === "aorta") continue; // aorta picked via its tube region; skip blob
      const geo = new THREE.IcosahedronGeometry(o.r * 0.62, 2);
      // gently deform for an organic look
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const n = 1 + (Math.sin(i * 12.9) * 0.5 + 0.5) * 0.12;
        p.setXYZ(i, p.getX(i)*n, p.getY(i)*n*0.9, p.getZ(i)*n);
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        color: o.color, roughness: 0.5, metalness: 0.05,
        emissive: o.color, emissiveIntensity: 0.18,
        transparent: true, opacity: 0.42,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...o.pos);
      mesh.userData = { organ: o, baseEmissive: 0.18, baseScale: 1 };
      g.add(mesh);
      this.organMeshes.push(mesh);
    }
    this.groups.organs = g;
    this.scene.add(g);
  }

  // ───────── beating heart ─────────
  _buildHeart() {
    const g = new THREE.Group();
    g.position.set(-0.3, 2.8, 0.35);

    // stylised heart from two lobes + a cone tip
    const mat = new THREE.MeshStandardMaterial({
      color: 0xc8202f, roughness: 0.35, metalness: 0.1,
      emissive: 0xff2030, emissiveIntensity: 0.5,
    });
    const lobe = (sx) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), mat);
      m.position.set(sx * 0.42, 0.42, 0); m.scale.set(1, 1.05, 0.92); g.add(m);
    };
    lobe(1); lobe(-1);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 24), mat);
    body.scale.set(1.05, 1.1, 0.95); g.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.25, 24), mat);
    tip.position.set(0, -1.0, 0); tip.rotation.z = Math.PI; tip.scale.set(1, 1, 0.9); g.add(tip);

    // great-vessel stubs on top
    const stubMat = new THREE.MeshStandardMaterial({ color: 0xff5566, roughness: 0.4, emissive: 0x551015 });
    const aortaStub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 14), stubMat);
    aortaStub.position.set(0.18, 0.95, 0); aortaStub.rotation.z = -0.25; g.add(aortaStub);

    // translucent overshell that flashes with each beat
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 24, 20),
      new THREE.MeshBasicMaterial({ color: 0xff3347, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    shell.scale.set(1, 1.15, 0.95);
    g.add(shell);
    this.heartShell = shell;

    this.heart = g;
    this.scene.add(g);
  }

  // ───────── GPU blood-cell river ─────────
  _buildBlood() {
    // distribute cells across all curves, weighted by length
    const total = this.curves.reduce((s, c) => s + c.len, 0);
    const COUNT = Math.min(3000, Math.floor(total * 26));
    this.cellCount = COUNT;

    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);      // 0..1 progress along curve
    const speeds = new Float32Array(COUNT);
    const wobble = new Float32Array(COUNT * 3);

    this.cellCurve = new Int16Array(COUNT);
    const cA = new THREE.Color(0xff4357), cV = new THREE.Color(0x4f86ff);
    const white = new THREE.Color(0xdfe8ff);

    let idx = 0;
    for (let ci = 0; ci < this.curves.length; ci++) {
      const c = this.curves[ci];
      const n = Math.max(2, Math.round(COUNT * (c.len / total)));
      for (let k = 0; k < n && idx < COUNT; k++, idx++) {
        this.cellCurve[idx] = ci;
        seeds[idx] = Math.random();
        speeds[idx] = 0.85 + Math.random() * 0.4;
        // ~1 in 18 is a pale white cell, rest tinted by vessel type
        const isWhite = Math.random() < 0.055;
        const col = isWhite ? white : (c.type === "art" ? cA : cV);
        colors[idx*3] = col.r; colors[idx*3+1] = col.g; colors[idx*3+2] = col.b;
        wobble[idx*3] = (Math.random()-0.5);
        wobble[idx*3+1] = (Math.random()-0.5);
        wobble[idx*3+2] = (Math.random()-0.5);
      }
    }
    this.cellCount = idx;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    this.cellGeo = geo;
    this.cellSeeds = seeds; this.cellSpeeds = speeds; this.cellWobble = wobble;

    // round soft sprite
    const tex = this._discTexture();
    const mat = new THREE.PointsMaterial({
      size: 0.12, map: tex, vertexColors: true, transparent: true,
      opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
      sizeAttenuation: true,
    });
    this.bloodPoints = new THREE.Points(geo, mat);
    this.scene.add(this.bloodPoints);

    this._tmp = new THREE.Vector3();
    this._tmp2 = new THREE.Vector3();
  }

  _discTexture() {
    const s = 64, cv = document.createElement("canvas"); cv.width = cv.height = s;
    const ctx = cv.getContext("2d");
    const g = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s/2, s/2, s/2, 0, Math.PI*2); ctx.fill();
    const t = new THREE.CanvasTexture(cv); t.needsUpdate = true; return t;
  }

  // ───────── faint floating plasma motes for depth ─────────
  _buildAmbientField() {
    const N = 400, pos = new Float32Array(N*3);
    for (let i = 0; i < N; i++) {
      pos[i*3]   = (Math.random()-0.5) * 22;
      pos[i*3+1] = (Math.random()-0.5) * 24;
      pos[i*3+2] = (Math.random()-0.5) * 22;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({
      color: 0x35507a, size: 0.04, transparent: true, opacity: 0.4,
      depthWrite: false,
    });
    this.motes = new THREE.Points(g, m);
    this.scene.add(this.motes);
  }

  // ───────── per-frame update ─────────
  // bpm drives heart; flowMul scales cell speed; paused freezes motion
  update(dt, bpm, flowMul, paused) {
    const eff = paused ? 0 : dt;
    const beatsPerSec = bpm / 60;

    // cardiac phase
    const prev = this.beatPhase;
    this.beatPhase = (this.beatPhase + eff * beatsPerSec) % 1;
    const fired = this.beatPhase < prev;

    // squeeze curve: sharp contraction then ease back
    const p = this.beatPhase;
    let squeeze;
    if (p < 0.13) squeeze = 1 - Math.sin((p / 0.13) * Math.PI) * 0.16;
    else if (p < 0.30) squeeze = 1 - Math.sin(((0.30 - p) / 0.17) * Math.PI) * 0.05;
    else squeeze = 1;
    this.heart.scale.setScalar(squeeze);
    this.heartShell.material.opacity = Math.max(0, (1 - p * 6)) * 0.28;
    this.heartGlow.intensity = 1.4 + Math.max(0, (1 - p * 5)) * 2.4;

    // organ pulse + breathing motion of lungs
    const t = this.clock.elapsedTime;
    for (const m of this.organMeshes) {
      const ph = (this.beatPhase + (m.position.x + m.position.y) * 0.05) % 1;
      const s = 1 + Math.max(0, 1 - ph * 7) * 0.04;
      m.scale.setScalar(s * m.userData.baseScale);
    }
    if (this.groups.lungs) {
      const breath = 1 + Math.sin(t * 0.6) * 0.04;
      this.groups.lungs.scale.set(breath, breath, breath);
    }

    // drift ambient motes & lung dust
    this.motes.rotation.y += eff * 0.02;
    if (this.lungDust) this.lungDust.material.opacity = 0.35 + Math.sin(t * 3) * 0.15;

    // ── advance blood cells along their curves ──
    if (eff > 0) this._advanceBlood(eff * flowMul * beatsPerSec);

    return fired;
  }

  _advanceBlood(advance) {
    const pos = this.cellGeo.attributes.position.array;
    const tmp = this._tmp, tmp2 = this._tmp2;
    const t = this.clock.elapsedTime;
    for (let i = 0; i < this.cellCount; i++) {
      const c = this.curves[this.cellCurve[i]];
      // normalise speed by curve length so cells move at ~constant world speed
      let s = this.cellSeeds[i] + (advance * this.cellSpeeds[i]) / c.len;
      s %= 1; if (s < 0) s += 1;
      this.cellSeeds[i] = s;
      c.curve.getPointAt(s, tmp);
      // small lateral wobble so the stream has body
      const w = 0.04;
      tmp2.set(
        this.cellWobble[i*3]   * w * Math.sin(t * 2 + i),
        this.cellWobble[i*3+1] * w * Math.cos(t * 1.7 + i),
        this.cellWobble[i*3+2] * w
      );
      pos[i*3]   = tmp.x + tmp2.x;
      pos[i*3+1] = tmp.y + tmp2.y;
      pos[i*3+2] = tmp.z + tmp2.z;
    }
    this.cellGeo.attributes.position.needsUpdate = true;
  }

  render() { this.renderer.render(this.scene, this.camera); }

  _resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // raycast organs from normalised device coords
  pick(ndc) {
    this._raycaster.setFromCamera(ndc, this.camera);
    const hits = this._raycaster.intersectObjects(this.organMeshes, false);
    return hits.length ? hits[0].object.userData.organ : null;
  }

  setVisible(group, on) { if (this.groups[group]) this.groups[group].visible = on; }
}
