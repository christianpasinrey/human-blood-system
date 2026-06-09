# HÆMA — Interactive Blood Atlas

A polished, real-time WebGL journey through the human circulatory system. Vanilla
HTML/CSS/JS + Three.js (loaded from CDN via import maps — no build step).

![heart-centred view of the circulatory system](.)

## Run it

It's all static files, but ES modules need to be served over HTTP (not `file://`).

```bash
cd human-blood-system
python -m http.server 8000
# then open http://localhost:8000
```

Or just drop the folder under Laragon and visit `http://human-blood-system.test`.

## What's inside

- **Beating heart** — a stylised 4-region heart that contracts on every cardiac
  cycle, with a synced glow flash and point light.
- **~2,100 blood cells in flow** — a particle river that streams along Catmull-Rom
  vessel curves: red along arteries, blue along veins, plus the occasional pale
  white cell. Speed scales with heart rate and the flow slider.
- **Vessel network** — aorta, vena cava, carotids/jugulars, subclavian (arms),
  iliac (legs), renal branch, and the pulmonary circuit (where the colours
  correctly invert).
- **Clickable organs** — heart, lungs, brain, kidneys, liver and aorta each open
  an info panel with real stats and "did you know" facts, and the camera flies in.
- **Live vitals HUD** — a hand-drawn PQRST ECG trace, BPM, cardiac output and live
  cell count, all synced to the simulation.
- **Procedural heartbeat audio** — a two-thud "lub-dub" generated with the Web
  Audio API (no audio assets). Toggle with the ♥ sound button.

## Controls

| Input | Action |
|-------|--------|
| Drag | orbit the camera |
| Scroll | zoom |
| Click an organ | open its info panel + fly to it |
| `1`–`6` | jump to full body / heart / lungs / head / abdomen / legs |
| `L` | toggle labels |
| `X` | toggle the body silhouette |
| `O` | toggle organs |
| `S` | toggle heartbeat sound |
| `Space` | pause / resume |
| `Esc` | close panel |

Sliders set heart rate (40–180 bpm) and flow speed; both feed the heart, the
particle river and the ECG simultaneously.

## Files

```
index.html      markup + HUD + import map
css/style.css   the whole look (dark void · arterial red · venous blue)
js/data.js      anatomy: camera framings, vessel paths, organ copy & stats
js/scene.js     Three.js world: body, vessels, organs, heart, blood particles
js/vitals.js    ECG waveform + numeric readouts (2D canvas)
js/audio.js     procedural lub-dub heartbeat (Web Audio)
js/main.js      controls, view tweening, labels, picking, render loop
```

## Note on accuracy

This is an *education-grade, stylised* model built to read clearly in 3D — the
geometry is anatomically suggestive, not surgically exact. Stats and facts in the
panels are real.
