<div align="center">

# ⚛️ Periodic Table 3D

**A 3D periodic table you can fly around. Click any element and the camera glides in to a live, animated model of its atom.**

Built with React 19, TypeScript and raw three.js (no react-three-fiber). Every tile and every atom is a real WebGL mesh, not a DOM overlay.

[![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![three.js](https://img.shields.io/badge/three.js-r175-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![tween.js](https://img.shields.io/badge/tween.js-23.1-FF6F00)](https://github.com/tweenjs/tween.js)
[![Yarn](https://img.shields.io/badge/Yarn-classic-2C8EBE?logo=yarn&logoColor=white)](https://classic.yarnpkg.com/)

</div>

---

## 🎬 Demo

<!--
  TODO (author): record a 10–15 second GIF and save it as docs/demo.gif, then uncomment the <img> below.
  Suggested shot list:
    1. Start on the grid view and slowly orbit with the mouse so the mini atoms on each tile are visible.
    2. Hover a few tiles to show the scale-up and pointer cursor.
    3. Click a heavier element (e.g. Iron, Fe) so the camera transition and the large atom model are clearly visible.
    4. Let the electrons orbit for a second or two, then click the red 3D close button to fly back to the grid.
  A static screenshot of the grid (docs/screenshot-grid.png) and of a single atom (docs/screenshot-atom.png) also work well.
-->

<!-- <p align="center"><img src="docs/demo.gif" alt="Orbiting the 3D periodic table and opening the Iron atom model" width="85%"/></p> -->

> A demo GIF is coming soon. Run it locally in under a minute with the steps in [Getting started](#-getting-started).

---

## 📖 What it does

The app renders the first **60 elements (Hydrogen to Neodymium)** as glossy 3D tiles in a dark scene. Each tile is a thin box whose front and back faces are painted with the element's data, and each tile has a tiny animated atom floating at its corner. You can orbit, pan and zoom the whole table.

Clicking a tile hides every other atom, scales the chosen one up 20x, and tweens the camera back so the full atom fills the view. A red 3D close button floats beside it; clicking it flies the camera back to the table and brings all the mini atoms back.

### Features

| | Feature | Details |
| --- | --- | --- |
| 🧱 | **3D element tiles** | 60 tiles (`BoxGeometry` 5 x 5 x 0.3) in a 15-column grid. Front and back faces show atomic number, atomic mass, symbol and name, drawn at runtime onto a 256 x 256 canvas and used as a `CanvasTexture`. |
| 🎨 | **Category colours** | Tiles are coloured by element family: non-metal, noble gas, alkali metal, alkaline earth metal, metalloid, halogen, transition metal, post-transition metal and lanthanide (9 categories). |
| ⚛️ | **Live atom on every tile** | Each tile carries its own animated Bohr-style atom at 0.15x scale, so the grid view shows all 60 atoms moving at once. |
| 🖱️ | **Hover and click via raycasting** | Hovering a tile scales it to 1.1x and switches to a pointer cursor; clicking opens that element's atom. |
| 🎥 | **Smooth camera transitions** | Camera position and orbit target are tweened together over 1.5 s with cubic in-out easing. Orbit controls are disabled during the move so the user can't fight the animation. |
| ❌ | **3D close button** | A real mesh (red box with a white X), with its own hover state and raycast click handling. |
| 🌀 | **Orbit controls** | Damped `OrbitControls` with zoom limited to a distance of 5 to 100 units. |
| 📐 | **Responsive canvas** | The renderer, camera aspect and projection matrix update on window resize; pixel ratio follows the device. |

### The atom model

Each atom is built from the element's proton, neutron and electron counts in [`src/data/atoms.ts`](src/data/atoms.ts):

- **Nucleus.** Protons (red, slightly emissive) and neutrons (white) are spread over a sphere using a **Fibonacci / golden-angle distribution**, with a little random jitter so it doesn't look machine-perfect. The nucleus radius grows with the cube root of the nucleon count, so heavier atoms really are bigger. The nucleus slowly tumbles.
- **Electron shells.** Electrons fill up to four shells with capacities **2, 8, 18 and 32** (enough for exactly 60 electrons, which matches the dataset). Each shell has its own radius, colour (cyan to deep blue) and speed: inner shells orbit faster than outer ones.
- **Individual orbits.** Every electron gets its own translucent orbit ring with a randomised tilt, so the atom reads as a 3D cloud of orbits rather than flat concentric circles. Each shell group is also tilted by its index.

---

## 🧠 How it works

This project does **not** use react-three-fiber. It uses a small pattern of its own: **React manages the lifecycle, three.js owns the scene.**

1. **One shared three.js context.** [`src/config/three.ts`](src/config/three.ts) is a singleton (`ThreeConfig`) that creates the `Scene`, a `PerspectiveCamera` (75° FOV), an antialiased `WebGLRenderer` and `OrbitControls`. It runs a single `requestAnimationFrame` loop.
2. **An animation registry.** Instead of every component running its own loop, components call `addToAnimationLoop(fn)` and get back an id. The main loop runs every registered callback each frame, then updates controls and renders once. Components unregister on unmount.
3. **Headless React components.** `ElementBox`, `Atom` and `CloseButton3D` all `return null`. Their `useEffect` builds meshes, adds them to the scene, attaches listeners and registers animations. The cleanup function removes them and disposes geometries, materials and canvas textures. Rendering a component means "this object exists in the scene"; unmounting it removes it.
4. **State drives the scene.** `PeriodicTable` keeps one piece of React state, `selectedAtom`. Changing it re-renders the component tree: unselected atoms unmount (and leave the scene), the selected atom re-mounts at the centre at 3x scale, and the close button mounts.
5. **Picking.** Each interactive mesh owns a `Raycaster`. On `mousemove` and `click`, the pointer is converted to normalised device coordinates and cast against that mesh.
6. **Tweening.** Camera moves use `@tweenjs/tween.js`. `TWEEN.update()` is registered in the shared animation loop, so the tween advances in sync with rendering.

```mermaid
flowchart TD
    main["main.tsx"] --> App["App.tsx<br/>mounts canvas container, adds lights"]
    App --> Three["ThreeConfig singleton<br/>Scene, Camera, WebGLRenderer,<br/>OrbitControls, rAF loop"]
    App --> PT["PeriodicTable.tsx<br/>state: selectedAtom"]
    Data[("data/atoms.ts<br/>60 elements")] --> PT
    PT -->|"one per element"| EB["ElementBox<br/>canvas-textured tile + raycast"]
    PT -->|"all atoms, or only the selected one"| AT["Atom.tsx<br/>nucleus + electron shells"]
    PT -->|"only when an element is selected"| CB["CloseButton3D.tsx"]
    EB -->|"onElementClick(atom)"| PT
    CB -->|"onClose()"| PT
    PT -->|"TWEEN camera position + target"| Three
    EB -->|"add / remove meshes"| Three
    AT -->|"add meshes + register animation"| Three
    CB -->|"add / remove meshes"| Three
```

### Click-to-atom sequence

```mermaid
sequenceDiagram
    actor User
    participant Tile as ElementBox
    participant Table as PeriodicTable
    participant Atom as Atom
    participant Cam as Camera + OrbitControls
    User->>Tile: click (raycast hit)
    Tile->>Table: onElementClick(atom)
    Table->>Table: setSelectedAtom(atom)
    Table->>Atom: unmount other 59 atoms, remount selected at (0, 0, 20), scale 3
    Table->>Cam: tween to (0, 0, 80) over 1.5 s, controls disabled
    User->>Table: click 3D close button
    Table->>Table: setSelectedAtom(null)
    Table->>Cam: tween back to grid view (5, 5, 15)
    Table->>Atom: remount all 60 mini atoms
```

### By the numbers

| Metric | Value |
| --- | --- |
| Elements | 60 (Z = 1 to 60, H to Nd) |
| Element categories | 9 |
| Electrons rendered in grid view | 1,830 |
| Nucleons rendered in grid view | 4,193 (1,830 protons + 2,363 neutrons) |
| Meshes in grid view | about 7,900 (tiles, nucleons, electrons and orbit rings) |
| Camera transition | 1,500 ms, cubic in-out |

---

## 📁 Project structure

```text
Periodic-Table-3JS/
├── index.html                  # Vite entry HTML
├── package.json                # scripts and dependencies
├── vite.config.ts              # Vite + @vitejs/plugin-react
├── eslint.config.js            # ESLint 9 flat config (typescript-eslint, react-hooks, react-refresh)
├── tsconfig*.json              # TypeScript project references (app + node)
└── src/
    ├── main.tsx                # React root (StrictMode)
    ├── App.tsx                 # mounts the full-screen canvas, adds lights, renders <PeriodicTable/>
    ├── config/
    │   └── three.ts            # ThreeConfig singleton: scene, camera, renderer, controls, animation registry
    ├── components/
    │   ├── PeriodicTable.tsx   # grid layout, ElementBox tiles, selection state, camera tweening
    │   ├── Atom.tsx            # procedural atom: Fibonacci-sphere nucleus + shell-based electron orbits
    │   └── CloseButton3D.tsx   # clickable 3D close button with hover state
    └── data/
        └── atoms.ts            # Atom interface + dataset (name, symbol, p/n/e counts, mass, category colour)
```

---

## 🚀 Getting started

**Prerequisites:** Node.js 18 or newer (required by Vite 6) and Yarn (the repo ships a `yarn.lock`).

```bash
git clone https://github.com/MDDANISH2001/Periodic-Table-3JS.git
cd Periodic-Table-3JS
yarn install
yarn dev            # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `yarn dev` | Start the Vite dev server with HMR |
| `yarn build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `yarn preview` | Serve the production build locally |
| `yarn lint` | Run ESLint over the project |

### Controls

| Input | Action |
| --- | --- |
| Left-drag | Orbit the camera |
| Right-drag | Pan |
| Scroll | Zoom (distance 5 to 100) |
| Hover a tile | Highlight it |
| Click a tile | Open that element's atom model |
| Click the red X | Return to the table |

---

## 🧭 Roadmap and known limitations

This is an honest list of what the code does today and what would come next.

**Known limitations**

- **Partial dataset.** Only elements 1 to 60 are included. The four-shell model (2/8/18/32) also tops out at 60 electrons, so extending the table means extending the shell model too.
- **Simplified grid layout.** Elements are placed left to right in rows of 15, not in the standard 18-group periodic layout, so groups and periods don't line up.
- **Simplified electron configuration.** Shells are filled strictly in order (2, 8, 18, 32). Real configurations follow the Aufbau principle, so, for example, potassium and calcium are drawn with electrons in the third shell instead of the fourth.
- **`@tweenjs/tween.js` is not a direct dependency.** It is imported in `PeriodicTable.tsx` but only installed transitively through `@types/three`. It should be added explicitly with `yarn add @tweenjs/tween.js`.
- **Case-sensitive import.** `config/three.ts` imports `three/addons/controls/orbitControls.js` (lowercase "o"), while the file in three.js is `OrbitControls.js`. This works on Windows and default macOS file systems but is likely to fail on Linux builds and CI. Changing it to `OrbitControls.js` fixes it.
- **Mouse-first interaction.** Hover and click are wired to `mousemove` and `click` on `window`; there is no dedicated touch handling.
- **Draw-call heavy grid.** The grid view creates about 7,900 separate meshes, and each tile runs its own raycast on every mouse move. This is fine on a desktop GPU but is the main thing to optimise.
- **Small leftovers.** The page title is still the Vite default, and lights are added both in `App.tsx` and `PeriodicTable.tsx`.

**Possible next steps**

- [ ] Complete the table to all 118 elements in the standard 18-column layout, with lanthanide and actinide rows
- [ ] Real electron configurations (subshells s, p, d, f) and an info panel per element
- [ ] `InstancedMesh` for nucleons and electrons, plus a single shared raycaster, to cut draw calls and listeners
- [ ] Touch and pointer-event support for phones and tablets
- [ ] Search and category filter
- [ ] Deploy a live demo (Vercel or GitHub Pages)

---

## 👤 Author

**MD Danish**

[![GitHub](https://img.shields.io/badge/GitHub-MDDANISH2001-181717?logo=github)](https://github.com/MDDANISH2001)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-MD_Danish-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/md-danish-8366b4223/)

If you found this interesting, a star on the repo is appreciated.

<!-- License: no LICENSE file exists in this repo yet. Add one (for example MIT) if you want others to reuse the code. -->
