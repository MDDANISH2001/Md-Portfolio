/**
 * Long-form case studies, one page each at /work/:slug.
 * Every claim here was checked against the project's source code.
 */

import type { ProjectVisual } from './portfolio'

export type CaseStudy = {
  slug: string
  name: string
  kicker: string
  summary: string
  visual: ProjectVisual | 'lidar'
  meta: { label: string; value: string }[]
  links: { live?: string; github?: string; githubLabel?: string; extra?: { label: string; href: string }[] }
  /** why it exists */
  challenge: string[]
  /** the data flow, drawn as an animated pipeline */
  pipeline: { label: string; detail: string }[]
  /** what was built */
  features: { title: string; body: string }[]
  /** the interesting engineering */
  highlights: { title: string; body: string }[]
  metrics?: { value: string; label: string }[]
  /** honest status + what comes next */
  next: { heading: string; intro?: string; items: string[] }
  lesson?: string
  tech: string[]
}

export const caseStudies: CaseStudy[] = [
  {
    slug: 'lidar-wall',
    name: 'LiDAR Interactive Touch Wall',
    kicker: 'Real-time multi-touch WebGL platform',
    summary:
      'A spinning laser turns a 4.5-meter projection wall into a giant multi-touch surface. No touchscreen, no camera — a ~$400 LiDAR, some math and a lot of GPU particles.',
    visual: 'lidar',
    meta: [
      { label: 'Role', value: 'Engineer — sensor pipeline, calibration & effects' },
      { label: 'Where', value: 'Tagglabs · live-event installations' },
      { label: 'Hardware', value: 'SLAMTEC RPLiDAR S2E · any projector' },
      { label: 'Status', value: 'Running on-site' },
    ],
    links: {
      github: 'https://github.com/MDDANISH2001/lidar-interactive-wall',
      githubLabel: 'Showcase repo (source is client-private)',
    },
    challenge: [
      'Event clients want walls people can touch — but touch foils and IR frames get expensive and fragile at 4.5 meters, and cameras struggle in a dark room full of projector light.',
      'A 2D LiDAR sweeping a laser plane a few millimeters in front of the wall sees every hand that breaks it. The hard part is everything after: turning noisy polar echoes into calibrated, tracked touches fast enough that a 10 Hz sensor still feels like a 60 fps touchscreen.',
    ],
    pipeline: [
      { label: 'RPLiDAR S2E', detail: '360° scan · 10–15 Hz · UDP' },
      { label: 'Detector', detail: 'polar → mm · quality + polygon filter' },
      { label: 'Tracker', detail: 'clustering · touch IDs · tap / drag / long-press' },
      { label: 'Calibration', detail: '4-corner homography (OpenCV)' },
      { label: 'WebSocket', detail: 'normalised touches · ~1.5 ms' },
      { label: 'React + three.js', detail: 'effect gallery · WebGL2 · 60 fps' },
    ],
    features: [
      { title: 'Silk Logo', body: 'A company logo woven from tens of thousands of glowing strands. Hands blast them into silk streaks; two hands charge an energy ball that detonates on release. Upload any SVG and the swarm re-forms into it.' },
      { title: 'Crystal Water Playground', body: 'Two waterfalls feed a real particle fluid. Draw hard-light lines that block, redirect and pool the water — enclosed shapes fill up and overflow, and toys float with genuine buoyancy.' },
      { title: 'Bubble Ocean', body: 'A 30-second score game: glassy bubbles burst into splashes, glass fragments and shockwaves, with a persistent high-score board.' },
      { title: 'Neon Jellyfish', body: 'A bioluminescent jellyfish swims to your touch — propulsion pulses, verlet-rope tentacles, wake trails and god rays.' },
      { title: 'Water Ripples & more', body: 'A GPU wave-equation sim, light-painting ribbons, plasma orbs and particle fields — every effect with a live control panel of 30–40 tunables, tuned standing at the wall.' },
      { title: 'Effect engine', body: 'A new effect is one class implementing setTouch / removeTouch / pulse / start / stop plus a registry entry. Gallery, routing, WebSocket handling and the control panel come for free.' },
    ],
    highlights: [
      { title: 'Touch from a 2D laser', body: 'A fingertip on the wall returns 1–3 tightly packed echoes; a hovering hand returns a wide smear. A shape filter tells them apart.' },
      { title: 'Calibrate once, map forever', body: 'Tap four crosshairs and cv2.findHomography maps every future echo to an exact pixel — even with the sensor mounted at a skewed angle.' },
      { title: '10 Hz in, 60 fps out', body: 'Each rendered touch carries a slightly under-damped spring plus a low-passed velocity estimate, so motion has weight and effects can react to speed.' },
      { title: 'A million particles on the GPU', body: 'Ping-pong float textures with position and velocity updated in fragment shaders. The CPU uploads a handful of touch uniforms per frame — particle data never crosses the bus.' },
      { title: 'Real fluid on the CPU', body: 'Double-density-relaxation SPH (Clavet 2005) over structure-of-arrays typed arrays and a spatial hash: water has pressure and momentum.' },
      { title: 'Never stutter', body: 'Adaptive quality loops measure frame time and shed particles before the wall ever drops a frame.' },
    ],
    metrics: [
      { value: '4.5 × 2.4 m', label: 'touch surface' },
      { value: '~1.5 ms', label: 'pipeline → browser' },
      { value: '10–15 Hz', label: 'laser scan rate' },
      { value: '1M', label: 'GPU particles, max' },
      { value: '60 fps', label: 'render target' },
      { value: '10+', label: 'effects' },
    ],
    next: {
      heading: 'What I learned',
      items: [
        'The millimeter between the laser plane and the wall defines how the whole thing feels — it decides how far before contact a finger registers.',
        'Smoothing belongs on the render side: keep the sensor pipeline raw and fast, and let per-touch springs make 10 Hz feel continuous.',
        'Anything that runs in front of a crowd needs graceful degradation built in, not bolted on.',
      ],
    },
    tech: ['Python 3.11', 'NumPy', 'OpenCV', 'asyncio WebSocket', 'React 19', 'TypeScript', 'three.js', 'GLSL', 'Vite'],
  },
  {
    slug: 'codex',
    name: 'Codex',
    kicker: 'Real-time chat · Security groundwork',
    summary:
      'A real-time messenger with 1:1 and group chat, built on Socket.IO rooms — and the key infrastructure for end-to-end encryption, which is the milestone I am working on now.',
    visual: 'cipher',
    meta: [
      { label: 'Role', value: 'Solo — client, server, data model' },
      { label: 'Stack', value: 'React · Express · Socket.IO · MongoDB' },
      { label: 'Crypto', value: 'libsodium (server-side keys today)' },
      { label: 'Status', value: 'Chat live · E2E in progress' },
    ],
    links: {
      live: 'https://codexchat.netlify.app/',
      github: 'https://github.com/MDDANISH2001/CodexClient',
      githubLabel: 'Client',
      extra: [{ label: 'Server', href: 'https://github.com/MDDANISH2001/CodexServer' }],
    },
    challenge: [
      'I wanted to understand messaging systems end to end: real-time delivery, group membership, persistence — and what it really takes to make a chat end-to-end encrypted rather than just saying so.',
    ],
    pipeline: [
      { label: 'React client', detail: 'Zustand stores · React Query' },
      { label: 'Socket.IO', detail: 'per-chat and per-group rooms' },
      { label: 'Express API', detail: 'JWT auth · chats · groups' },
      { label: 'Key service', detail: 'libsodium keypairs · AES-256-GCM wrap' },
      { label: 'MongoDB', detail: 'users · chats · messages' },
    ],
    features: [
      { title: 'Accounts', body: 'Registration and login with bcrypt-hashed passwords and short-lived JWTs; an unauthorised handler logs the user out cleanly when a token expires.' },
      { title: 'Direct & group chat', body: 'Messages are saved, then broadcast to the chat’s Socket.IO room, so every open tab of every participant updates instantly.' },
      { title: 'Groups', body: 'Create groups and chat in them; each group gets its own key material at creation. Rename and member-access endpoints exist on the server, with the admin UI next.' },
      { title: 'Key infrastructure', body: 'Every user and group gets a libsodium key-exchange keypair (crypto_kx) and a secretstream root key, stored wrapped with AES-256-GCM.' },
      { title: 'Calls UI', body: 'Call history and call screens are designed and built against mock data, ready for a WebRTC backend.' },
    ],
    highlights: [
      { title: 'Room-per-conversation', body: 'Socket.IO rooms map one-to-one onto conversations, keeping fan-out simple and making it easy to scale horizontally with an adapter later.' },
      { title: 'Typed end to end', body: 'Shared shapes for chats, groups and messages on both sides keep the socket payloads and REST responses honest.' },
      { title: 'A security review of my own work', body: 'Auditing the code showed the keys are generated and wrapped on the server and messages are stored in plaintext — so the roadmap below is the real path to E2E, not a claim.' },
    ],
    next: {
      heading: 'Honest status & roadmap',
      intro: 'Chat works today. End-to-end encryption does not exist yet — this is the plan to get there:',
      items: [
        'Generate keypairs in the browser; private keys never leave the device (wrapped with a passphrase-derived key for multi-device).',
        'Encrypt every message client-side with crypto_box / secretstream so the server only ever stores ciphertext.',
        'Authenticate the Socket.IO handshake with the JWT and check membership before joining rooms or reading history.',
        'Add membership checks to every REST route and stop returning other users’ wrapped keys.',
        'Replace the mocked calls with WebRTC, using the same keys for signalling.',
      ],
    },
    tech: ['TypeScript', 'React 18', 'Vite', 'Zustand', 'TanStack Query', 'Socket.IO', 'Express', 'MongoDB', 'libsodium', 'bcrypt', 'JWT'],
  },
  {
    slug: 'dev-palace',
    name: 'Dev Palace',
    kicker: 'Developer marketplace · Real-time',
    summary:
      'A two-sided marketplace where clients post software projects and get matched in real time with developers whose skills fit.',
    visual: 'graph',
    meta: [
      { label: 'Role', value: 'Solo — product, client and server' },
      { label: 'Stack', value: 'React 19 · Express 5 · MongoDB · Socket.IO' },
      { label: 'Users', value: 'Clients & developers' },
      { label: 'Status', value: 'In development' },
    ],
    links: {
      github: 'https://github.com/MDDANISH2001/dev-palace-client',
      githubLabel: 'Client',
      extra: [{ label: 'Server', href: 'https://github.com/MDDANISH2001/dev-palace-server' }],
    },
    challenge: [
      'Freelance platforms make clients wait for bids and developers trawl listings. I wanted matching to work the other way round: describe the project once, and the right developers hear about it immediately.',
    ],
    pipeline: [
      { label: 'Project wizard', detail: '6 steps · 3 hiring modes' },
      { label: 'Express 5 API', detail: 'Zod validation · role guards' },
      { label: 'Matching', detail: 'skill overlap · availability · experience' },
      { label: 'Socket.IO', detail: 'notifications + messaging namespaces' },
      { label: 'Developer', detail: 'real-time match alert' },
    ],
    features: [
      { title: 'Six-step project wizard', body: 'Type, description, details, media, developer selection and review — with three hiring modes (public listing, instant match, direct hire). Drafts survive a page refresh.' },
      { title: 'Real-time matching', body: 'MongoDB finds developers with overlapping skills who opted into instant matches, ranks them by availability and experience, and notifies them over Socket.IO.' },
      { title: 'Two roles, one app', body: 'Separate client and developer accounts, dashboards, landing pages and route guards on a shared codebase.' },
      { title: 'Secure auth', body: 'JWT in an httpOnly cookie, email verification with Nodemailer, Zod-validated input and centralised error handling.' },
      { title: 'Socket architecture', body: 'Notification and messaging handlers built on a shared base class with socket-level auth middleware — documented in the repo.' },
      { title: 'Polished UI', body: 'Tailwind 4, shadcn/Radix primitives, Motion animations, dark and light themes, TanStack Query and Zustand for state.' },
    ],
    highlights: [
      { title: 'Matching in the database', body: 'Skill overlap, opt-in and ranking run as a MongoDB query rather than in application code, so it stays fast as developers grow.' },
      { title: 'Socket handlers as classes', body: 'A BaseSocketHandler gives every namespace the same auth and room conventions; adding a feature means adding a handler.' },
      { title: 'Groundwork for private chat', body: 'Each account gets encryption keys at signup, ready for end-to-end encrypted project threads.' },
    ],
    next: {
      heading: 'Roadmap',
      intro: 'The core flow works; these pieces are next:',
      items: [
        'Persist chat messages and build the full chat view (messages are relayed live today but not stored).',
        'Turn match requests from a data model into an accept / decline flow.',
        'Replace placeholder dashboard stats with real aggregates.',
        'Ship developer search, profiles and the AI-assisted project brief (the UI exists; the endpoints are next).',
      ],
    },
    tech: ['React 19', 'TypeScript', 'rolldown-vite', 'Tailwind 4', 'shadcn/ui', 'TanStack Query', 'Zustand', 'Express 5', 'MongoDB', 'Socket.IO', 'Zod', 'Nodemailer'],
  },
  {
    slug: 'threejs-lab',
    name: 'Three.js Lab — 3D Periodic Table',
    kicker: 'WebGL experiments',
    summary:
      'A 3D periodic table in React and raw three.js: click a tile and the camera flies to a live, animated atom of that element.',
    visual: 'atom',
    meta: [
      { label: 'Role', value: 'Solo' },
      { label: 'Stack', value: 'React · TypeScript · three.js (no R3F)' },
      { label: 'Scene', value: '60 elements · ~7,900 meshes' },
      { label: 'Status', value: 'Experiment' },
    ],
    links: { github: 'https://github.com/MDDANISH2001/Periodic-Table-3JS' },
    challenge: [
      'I wanted to learn three.js properly — without React Three Fiber hiding the scene graph — by building something with real data, real interaction and a lot of objects on screen.',
    ],
    pipeline: [
      { label: 'Element data', detail: '60 elements · 9 families' },
      { label: 'Tile factory', detail: 'canvas-painted labels' },
      { label: 'Shared scene', detail: 'one renderer · one loop' },
      { label: 'Raycaster', detail: 'click → element' },
      { label: 'Camera tween', detail: '1.5 s fly-to · live atom' },
    ],
    features: [
      { title: 'A living table', body: 'Hydrogen to neodymium as 3D tiles, colour-coded by nine element families, each with a tiny atom orbiting on its face.' },
      { title: 'Fly to any atom', body: 'Click a tile: a raycaster picks it and the camera tweens in over 1.5 s to a full-size model of that atom.' },
      { title: 'Atomic model', body: 'Protons and neutrons spread over a sphere with the golden-angle pattern; electrons fill shells of 2, 8, 18 and 32 on individually tilted orbits.' },
      { title: 'React as the conductor', body: 'React only adds and removes objects from one shared three.js scene and render loop, so components never fight over the canvas.' },
    ],
    highlights: [
      { title: 'Golden-angle nucleus', body: 'A Fibonacci sphere distributes any number of nucleons evenly without clumping, so heavy nuclei still look right.' },
      { title: 'Thousands of meshes', body: 'Around 7,900 meshes animate at once — the project that taught me exactly where draw calls start to hurt.' },
    ],
    next: {
      heading: 'Next',
      items: [
        'All 118 elements in the standard 18-column layout.',
        'Real electron configurations (aufbau order with its exceptions) instead of simple shell filling.',
        'InstancedMesh for tiles and electrons to cut thousands of draw calls to a handful.',
      ],
    },
    tech: ['three.js', 'TypeScript', 'React', 'Vite', 'WebGL', 'tween.js'],
  },
  {
    slug: 'linows',
    name: 'Linows',
    kicker: 'Security-first desktop OS',
    summary:
      'A general-purpose x86_64 desktop operating system designed architecture-first: every major decision is written up and reviewed as an ADR before product code lands.',
    visual: 'kernel',
    meta: [
      { label: 'Role', value: 'Architect & sole developer' },
      { label: 'Target', value: 'x86_64 desktops (Intel / AMD)' },
      { label: 'Decisions', value: '7 ADRs · 4 accepted' },
      { label: 'Status', value: 'Architecture phase (M0)' },
    ],
    links: { github: 'https://github.com/MDDANISH2001/linows' },
    challenge: [
      'Desktop operating systems increasingly assume a vendor account, cloud services and telemetry. Linows explores the opposite: local-first operation, strong app isolation, and updates, encryption and recovery controlled by the owner.',
      'An OS is the kind of project that dies from early wrong decisions, so it starts as architecture: options compared, risks named, decisions recorded.',
    ],
    pipeline: [
      { label: 'Vision', detail: 'local-first · isolation · owner control' },
      { label: 'Threat model', detail: 'trust boundaries · attacker classes' },
      { label: 'ADRs', detail: 'options → decision → conditions' },
      { label: 'Track A', detail: 'hardened Linux · production' },
      { label: 'Track B', detail: 'seL4-style microkernel · research' },
    ],
    features: [
      { title: 'Architecture set', body: 'Overview, kernel-approach comparison, component inventory, system architecture, threat model, Windows-compatibility feasibility, roadmap and risk register.' },
      { title: 'Two-track kernel strategy', body: 'Ship on a hardened Linux base (Track A) while a seL4-derived microkernel is researched in its own repository (Track B), with written criteria for ever switching.' },
      { title: 'Platform abstraction boundary', body: 'An explicit boundary so the desktop and services do not depend on which kernel track is underneath.' },
      { title: 'Supply chain from day one', body: 'A Rust workspace with an xtask runner, toolchain checks, cargo-deny licence and advisory scanning, CycloneDX SBOMs and CI.' },
    ],
    highlights: [
      { title: 'Decisions with conditions', body: 'Accepted ADRs carry the owner’s conditions and review triggers, so a decision can be revisited deliberately instead of drifting.' },
      { title: 'Scoped ambition', body: 'Windows app and game compatibility is treated as a feasibility question with its own ADR, not a promise.' },
    ],
    next: {
      heading: 'Where it stands',
      intro: 'No kernel or desktop code exists yet — by design. To close milestone M0:',
      items: [
        'Choose a licence and accept ADR-0002 (primary systems language — Rust is proposed) and ADR-0004 (graphics and display stack).',
        'Set up reference test hardware and see CI green on GitHub.',
        'Then M1: a bootable Track A image with the first isolated services.',
      ],
    },
    tech: ['Systems architecture', 'x86_64', 'Linux', 'seL4 (research)', 'Rust (proposed)', 'cargo-deny', 'CycloneDX', 'GitHub Actions'],
  },
]

export const caseStudyBySlug = (slug: string | undefined) => caseStudies.find((c) => c.slug === slug)
