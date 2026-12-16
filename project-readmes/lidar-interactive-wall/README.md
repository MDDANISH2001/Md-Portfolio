<div align="center">

<img src="docs/banner.svg" alt="LiDAR Interactive Wall" width="100%"/>

<br/><br/>

![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-React_19-3178C6?logo=typescript&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-WebGL2-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![LiDAR](https://img.shields.io/badge/SLAMTEC-RPLiDAR_S2E-e11d48)
![60 FPS](https://img.shields.io/badge/target-60_fps-22c55e)
![Source](https://img.shields.io/badge/source-private_%28client_work%29-6b7280)

**A spinning laser turns a 4.5-meter projection wall into a giant multi-touch surface.**
<br/>No touchscreen. No camera. Just a ~$400 LiDAR, some math, and a lot of GPU particles.

</div>

> [!NOTE]
> **This is a showcase repository.** The installation was built as client work, so the source code is private. This repo documents what was built and how it works, with recordings from the real wall. Happy to walk through the architecture in more detail on request.

**🎥 Watch it in action:** _video coming soon_
<!-- TODO (author): replace "_video coming soon_" above with a link to the full walkthrough video,
     e.g. [Full demo on YouTube](https://youtu.be/XXXXXXXX) or a LinkedIn post URL.
     A 60–90 s cut showing a real person at the wall (Silk Logo → Water Playground → Bubble game) works best. -->

---

## ✨ What it looks like

<table>
<tr>
<td width="50%">
<img src="docs/demo-silk.gif" alt="Silk logo scattering under a hand sweep" width="100%"/>
<p align="center"><b>Silk Logo</b>: 100k GPU strands scatter under your hand, then re-form the logo</p>
</td>
<td width="50%">
<img src="docs/demo-water.gif" alt="Drawing a barrier that catches falling water" width="100%"/>
<p align="center"><b>Crystal Water Playground</b>: draw a line and it catches a real 2D fluid</p>
</td>
</tr>
</table>

---

## 📈 Results and numbers

| Metric | Value |
| --- | --- |
| Interactive surface | 4.5 m × 2.4 m projection wall at 1920×1080 |
| Sensor | 1 × SLAMTEC RPLiDAR S2E (~$400), spinning 2D laser over Ethernet/UDP |
| Scan rate | 360° at 10–15 Hz |
| Pipeline → browser latency | ~1.5 ms (Python pipeline to WebSocket client) |
| Laser plane offset from wall | < 5 mm |
| Render target | 60 fps, WebGL2 |
| GPU particles (Silk Logo) | 65k base strands, up to 1,000,000 with fingertip spawning |
| Live tunables per effect | 30–40, persisted per effect |
| Effects in the gallery | 9 (Silk Logo, Crystal Water, Bubble Ocean, Neon Jellyfish, Water Ripples, Rainbow Ribbon, Energy Orb, Particles, Trails) |

The ~1.5 ms figure is the software pipeline's streaming latency. A touch can only be seen as often as the laser sweeps (10–15 times per second), and each rendered touch is smoothed by a spring simulation to cover that gap (see below).

---

## 🧠 How it works

A **SLAMTEC RPLiDAR S2E** sweeps a laser plane a few millimeters in front of the wall.
When a hand breaks the plane, the Python pipeline turns polar echoes into calibrated
multi-touch events and streams them to the browser over WebSocket at ~1.5 ms latency.

```mermaid
flowchart LR
    A["🌀 RPLiDAR S2E<br/>360° scan @ 10–15 Hz<br/>(UDP :8089)"] --> B["📐 Detector<br/>polar → mm<br/>quality + polygon filter"]
    B --> C["🎯 Tracker<br/>clustering · multi-touch IDs<br/>TAP / DRAG / LONG-PRESS"]
    C --> D["🗺️ Calibration<br/>4-corner homography<br/>(OpenCV)"]
    D --> E["📡 WebSocket<br/>normalized touches<br/>(ws :8765)"]
    E --> F["🎨 React + three.js<br/>effect gallery<br/>WebGL2 · 60 fps"]
```

<details>
<summary><b>🔬 The interesting engineering bits (click to expand)</b></summary>
<br/>

- **Touch from a 2D laser.** A fingertip pressed against the wall returns 1–3 tightly
  packed echoes; a hovering hand returns a wide smear. A shape filter tells them apart.
- **4-corner calibration.** Tap four crosshairs once; `cv2.findHomography` maps every
  future laser echo to an exact screen pixel, even with the LiDAR mounted at a skewed angle.
- **10 Hz in, 60 fps out.** The sensor only reports ~10 times a second. Every rendered
  touch carries its own **spring simulation** (slightly under-damped, so motion has weight)
  plus a low-passed velocity estimate the effects use for speed-reactive visuals.
- **GPU particle simulation.** The Silk effect holds up to **1,000,000 particles** in
  ping-pong float textures; position/velocity updates run entirely in fragment shaders.
  The CPU uploads a handful of touch uniforms per frame, so particle data never crosses the bus.
- **Real 2D fluid on the CPU.** The water effect runs *double density relaxation*
  (Clavet 2005) SPH over structure-of-arrays typed arrays with a spatial hash.
  Water has pressure and momentum, fills any enclosed shape you draw, and overflows the rim.
- **Everything degrades gracefully.** Adaptive quality loops measure frame time and shed
  particles before the wall ever stutters.

</details>

<details>
<summary><b>🛠️ Hardware setup (click to expand)</b></summary>
<br/>

| Piece | Detail |
| --- | --- |
| Sensor | SLAMTEC RPLiDAR S2E: spinning 2D laser, UDP over Ethernet |
| Mounting | At a corner of the wall, scan plane **parallel** to the surface, &lt; 5 mm out |
| Display | Any projector / LED wall / big TV; the software is display-agnostic |
| Tested on | 4.5 m × 2.4 m projection wall, 1920×1080 |

The closer the laser plane hugs the wall, the smaller the "hover zone" where a finger
registers before physically touching. That single millimeter decision defines the feel.

</details>

---

## 🎮 The effects

| | Effect | What happens |
| --- | --- | --- |
| 🦋 | **Silk Logo** | The company logo woven from 65k glowing strands. Hands blast them into silk streaks; extra particles spawn from fingertips (up to 1M, GPU ring buffer); two hands charge a swirling energy ball that detonates on release. Upload **any SVG** and the swarm re-forms into it. |
| 🚿 | **Crystal Water Playground** | Two waterfalls feed a real particle fluid. Draw hard-light lines that block, redirect and pool water; enclosed shapes fill and overflow. Koi, jellyfish, rubber ducks and pool balls float with genuine buoyancy. Lines wipe away in a shatter of crystal shards after 30 s. |
| 🫧 | **Bubble Ocean: the game** | Glassy bubbles rise; popping one bursts into splashes, glass fragments and shockwaves. First pop starts a 30-second score round with a persistent high-score board. |
| 🪼 | **Neon Jellyfish** | A bioluminescent jellyfish *swims* to your touch: propulsion pulses, verlet-rope tentacles, wake trails, god rays. |
| 💧 | **Water Ripples** | GPU wave-equation simulation: splashes, wakes, interference patterns. |
| 🌈 | **Rainbow Ribbon / Energy Orb / Particles / Trails** | Light-painting ribbons, plasma orbs that grow while held, and classic particle fields. |

<table>
<tr>
<td width="25%"><img src="docs/shot-gallery.png" alt="Effect gallery" width="100%"/></td>
<td width="25%"><img src="docs/shot-silk.png" alt="Silk logo idle" width="100%"/></td>
<td width="25%"><img src="docs/shot-jellyfish.png" alt="Neon jellyfish" width="100%"/></td>
<td width="25%"><img src="docs/shot-bubbles.png" alt="Bubble ocean game" width="100%"/></td>
</tr>
<tr>
<td align="center"><sub>the gallery</sub></td>
<td align="center"><sub>silk logo, idle</sub></td>
<td align="center"><sub>jellyfish</sub></td>
<td align="center"><sub>bubble game</sub></td>
</tr>
</table>

<p align="center"><img src="docs/shot-waterwall.png" alt="Crystal Water Playground: a drawn line catching fluid, with a rubber duck and pool balls floating" width="85%"/></p>

Every effect has a live ⚙ control panel (30–40 tunables: particle budgets, physics, colors,
lifetimes) that persists per effect, so it was tuned on the wall, not in the code.

---

## 🚀 How it runs

> The commands below describe how the private codebase is started. They are here to show the developer workflow; this showcase repo does not contain the code.

```bash
# 1 · backend: guided setup (device ping → 4-corner calibration → touch streaming)
python run.py

# 2 · frontend: the wall UI
cd frontend && npm install && npm run dev     # http://localhost:5173

# no LiDAR handy? fake the touch stream:
python simulate_touches.py
```

On Windows it's one double-click: **`start_wall.bat`** does all of the above.
Mouse / touchscreen input works as a stand-in everywhere, so the whole gallery
is playable on a laptop.

<details>
<summary><b>📡 The touch protocol (click to expand)</b></summary>
<br/>

The Python pipeline broadcasts JSON over `ws://<host>:8765` with normalized coordinates,
so the frontend never needs to know the wall's size:

```jsonc
{"type": "hello",   "screen": {"width_px": 1920, "height_px": 1080}}
{"type": "touches", "events": [{"id": 3, "phase": "move", "x": 0.51, "y": 0.33}], "ts": 1760000000000}
{"type": "tap",     "x": 0.51, "y": 0.33}
```

Adding a new effect = one class implementing `EffectEngine` (`setTouch` / `removeTouch` /
`pulse` / `start` / `stop`) + one registry entry. The gallery, routing, websocket handling
and control panel come for free.

</details>

---

## 🧩 Stack

**Backend** · Python 3.11 · NumPy · OpenCV (homography) · One-Euro filtering · raw UDP driver for the S2E · asyncio WebSocket broadcast

**Frontend** · React 19 · TypeScript · Vite 8 · three.js, with custom GLSL throughout: ping-pong FBO particle sims, metaball fluid compositing, SPH physics, procedural creatures

---

## 👤 Author

**MD Danish**

[![GitHub](https://img.shields.io/badge/GitHub-MDDANISH2001-181717?logo=github)](https://github.com/MDDANISH2001)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-MD_Danish-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/md-danish-8366b4223/)

Interested in an interactive installation like this? Reach out on LinkedIn.

---

<div align="center">
<sub>Built as a physical installation. Every effect was tuned standing in front of a 4.5-meter wall, not a monitor.</sub>
</div>
