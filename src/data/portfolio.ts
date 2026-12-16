/**
 * Every piece of copy on the site lives here.
 * Edit this file to update the portfolio — components only read from it.
 */

export const profile = {
  name: 'MD Danish',
  firstName: 'MD',
  lastName: 'DANISH',
  title: 'Full-Stack Software Engineer',
  tagline: 'I build real-time, interactive systems people can touch.',
  location: 'India · Open to remote worldwide & relocation',
  timezone: 'Asia/Kolkata',
  email: 'danish1931khan@gmail.com',
  resume: '/MD-Danish-Resume.pdf',
  github: 'https://github.com/MDDANISH2001',
  linkedin: 'https://www.linkedin.com/in/md-danish-8366b4223/',
  recognition: 'ET Panache × EVENTFAQS Media — “35 Under 35”',
  rotatingWords: [
    'multi-touch WebGL walls',
    'real-time platforms',
    'real-time chat platforms',
    'live-event installations',
    'production APIs',
  ],
}

export type PageId = 'home' | 'about' | 'journey' | 'work' | 'skills' | 'contact'

/** Every top-level page. The orbit menu, the "next stop" links and the home map read from here. */
export const pages: {
  id: PageId
  path: string
  label: string
  /** browser tab title */
  title: string
  /** one line for the home page's destination map */
  blurb: string
}[] = [
  { id: 'home', path: '/', label: 'Home', title: 'MD Danish — Full-Stack Engineer · Real-time & WebGL', blurb: 'Back to launch.' },
  { id: 'about', path: '/about', label: 'About', title: 'About — MD Danish', blurb: 'Who I am, how I work, and four lenses on what I do.' },
  { id: 'journey', path: '/journey', label: 'Journey', title: 'Journey — MD Danish', blurb: 'Experience, recognition and where it all started.' },
  { id: 'work', path: '/work', label: 'Work', title: 'Work — MD Danish', blurb: 'Case studies: a LiDAR touch wall, real-time platforms, a 3D lab and an OS.' },
  { id: 'skills', path: '/skills', label: 'Skills', title: 'Skills — MD Danish', blurb: 'The toolkit, from GLSL shaders to production APIs.' },
  { id: 'contact', path: '/contact', label: 'Contact', title: 'Contact — MD Danish', blurb: 'Hiring, collaborating or just curious — say hi.' },
]

/** Which top-level page a path belongs to (case studies belong to Work). */
export function pageForPath(pathname: string) {
  return pages.find((p) => (p.path === '/' ? pathname === '/' : pathname === p.path || pathname.startsWith(p.path + '/')))
}

/** The roles shown in the secondary "orbit" (the old Details bubble). */
export type RoleId = 'fullstack' | 'frontend' | 'backend' | 'creative'

export const roles: {
  id: RoleId
  label: string
  short: string
  headline: string
  body: string
  tools: string[]
}[] = [
  {
    id: 'fullstack',
    label: 'Full-Stack Engineer',
    short: 'Full-Stack',
    headline: 'From architecture to live deployment.',
    body: 'I own features end-to-end — schema, API, UI, deployment and the on-call night after launch. Working across both ends means I know exactly what the interface needs and build the backend to serve it, not the other way round.',
    tools: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'AWS'],
  },
  {
    id: 'frontend',
    label: 'Frontend & WebGL',
    short: 'Frontend',
    headline: 'Interfaces that move at 60fps.',
    body: 'React and TypeScript for the product, Three.js, GLSL and Canvas when it needs to feel alive. I have written fluid simulations, particle systems and a gesture-driven 3D globe from scratch — and I care just as much about a clean, responsive component library.',
    tools: ['React', 'Three.js', 'GLSL', 'Canvas', 'Tailwind', 'Motion'],
  },
  {
    id: 'backend',
    label: 'Backend & Real-time',
    short: 'Backend',
    headline: 'Fast, secure, boring-in-a-good-way.',
    body: 'REST and WebSocket services in Node and Express, hardened with JWT, OAuth, rate limiting and OWASP-aligned practices. I have streamed LiDAR touch data to the browser in under 2ms and built libsodium-based key infrastructure for a chat platform.',
    tools: ['Node.js', 'WebSocket', 'Socket.io', 'libsodium', 'JWT', 'MongoDB'],
  },
  {
    id: 'creative',
    label: 'Creative Technologist',
    short: 'Creative Tech',
    headline: 'Code that leaves the screen.',
    body: 'At live events there is no “we’ll fix it next sprint”. I have shipped 25+ interactive installations — projection-mapped rooms, LiDAR touch walls, audio-reactive instruments — turning non-technical briefs into things thousands of people walk up to and play with.',
    tools: ['LiDAR', 'OpenCV', 'Python', 'Tone.js', 'Projection', 'C++'],
  },
]

export const stats: { value: number; prefix?: string; suffix: string; label: string }[] = [
  { value: 25, suffix: '+', label: 'interactive systems shipped to live clients' },
  { value: 90, suffix: '%', label: 'faster delivery — 3 days vs a 1-month estimate' },
  { value: 2, prefix: '<', suffix: 'ms', label: 'touch-pipeline → browser latency on the LiDAR wall' },
  { value: 15, suffix: '+', label: 'live events running on my deployment tooling' },
]

export const journey: {
  kind: 'work' | 'award' | 'education'
  title: string
  org: string
  period: string
  points: string[]
  tech?: string[]
}[] = [
  {
    kind: 'work',
    title: 'Software Engineer — Product & Operations',
    org: 'Tagglabs Experiential Pvt. Ltd.',
    period: 'Jan 2025 — Present',
    points: [
      'Directed end-to-end delivery of 25+ client-facing interactive systems and live-event deployments — frontend, backend, ops tooling and on-site support.',
      'Engineered a 4-wall-plus-floor projection installation in 3 days against a 1-month estimate.',
      'Sole technical liaison for international clients, designers and ops teams — turning non-technical briefs into shippable specs.',
      'Automated deployment tooling for non-technical staff, removing manual setup and cutting on-site errors across 15+ events.',
      'Handled overnight production incidents and last-minute change requests during live events, protecting client SLAs.',
    ],
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind', 'AWS S3', 'AWS EC2'],
  },
  {
    kind: 'award',
    title: '“35 Under 35”',
    org: 'ET Panache × EVENTFAQS Media',
    period: 'Recognition',
    points: ['Recognised among the young professionals shaping India’s experiential and events industry.'],
  },
  {
    kind: 'education',
    title: 'B.Tech — Computer Science & Engineering',
    org: 'Raj Kumar Goel Institute of Technology · AKTU',
    period: '2020 — 2024',
    points: ['CGPA 7.7 / 10. Where the curiosity started — DSA in C++, first Python GUIs, first React app.'],
  },
]

export type ProjectVisual = 'cipher' | 'graph' | 'globe' | 'atom' | 'kernel'

export const featuredProject = {
  slug: 'lidar-wall',
  name: 'LiDAR Interactive Touch Wall',
  kicker: 'Real-time multi-touch WebGL platform',
  description:
    'A spinning laser turns a 4.5-meter projection wall into a giant multi-touch surface. A custom UDP LiDAR driver and OpenCV homography calibration map laser hits to screen space, streamed over WebSocket into 10+ WebGL experiences built from scratch.',
  highlights: [
    '2D SPH fluid-dynamics simulation',
    'GLSL particle systems',
    'Audio-reactive instruments',
    '3D globe · 240+ countries · gesture navigation',
  ],
  metrics: [
    { value: '4.5m', label: 'touch surface' },
    { value: '10–15Hz', label: 'laser scan' },
    { value: '~1.5ms', label: 'pipeline → browser' },
    { value: '10+', label: 'experiences' },
  ],
  tech: ['React', 'TypeScript', 'Three.js', 'WebGL', 'Python', 'WebSocket', 'OpenCV', 'D3-geo', 'Tone.js'],
  links: { github: 'https://github.com/MDDANISH2001/lidar-interactive-wall' },
}

export const projects: {
  /** case study url: /work/:slug (omit for projects without one) */
  slug?: string
  name: string
  kicker: string
  period?: string
  description: string
  tech: string[]
  visual: ProjectVisual
  status?: string
  links: { live?: string; github?: string }
}[] = [
  {
    slug: 'codex',
    name: 'Codex — Real-time Chat',
    kicker: 'Real-time · Security groundwork',
    description:
      '1:1 and group chat over Socket.IO rooms with JWT auth and bcrypt-hashed accounts, plus libsodium key infrastructure generated per user and per group — the foundation for end-to-end encryption, which is the next milestone.',
    tech: ['TypeScript', 'React', 'Socket.IO', 'Express', 'libsodium', 'MongoDB'],
    visual: 'cipher',
    status: 'E2E in progress',
    links: { live: 'https://codexchat.netlify.app/', github: 'https://github.com/MDDANISH2001/CodexClient' },
  },
  {
    slug: 'dev-palace',
    name: 'Dev Palace',
    kicker: 'Developer marketplace',
    description:
      'A two-sided marketplace: clients post software projects through a six-step wizard and get matched in real time with developers whose skills fit — skill-overlap matching in MongoDB, live Socket.IO notifications, role-based auth with email verification.',
    tech: ['React 19', 'TypeScript', 'Express 5', 'MongoDB', 'Socket.IO', 'Zod'],
    visual: 'graph',
    status: 'In development',
    links: { github: 'https://github.com/MDDANISH2001/dev-palace-client' },
  },
  {
    name: 'Tagglabs Website',
    kicker: 'Company site · end-to-end',
    description:
      'Architected and shipped the public website — build, deployment pipeline, SEO and cross-device performance — on top of a reusable, responsive component library.',
    tech: ['React', 'TypeScript', 'Tailwind CSS'],
    visual: 'globe',
    links: { live: 'https://tagglabs.in/' },
  },
  {
    slug: 'threejs-lab',
    name: 'Three.js Lab',
    kicker: 'WebGL experiments',
    description:
      'An interactive 3D periodic table in React and raw three.js: click a tile and the camera flies to a live atom of that element — nucleons on a golden-angle sphere, electrons on tilted shells. Where the WebGL instincts behind the touch wall were formed.',
    tech: ['Three.js', 'TypeScript', 'React', 'WebGL'],
    visual: 'atom',
    links: { github: 'https://github.com/MDDANISH2001/Periodic-Table-3JS' },
  },
  {
    slug: 'linows',
    name: 'Linows',
    kicker: 'Security-first desktop OS',
    description:
      'An x86_64 desktop OS designed architecture-first: a hardened-Linux production track plus a microkernel research track, threat model and seven ADRs written before product code — with a Rust build pipeline, licence scanning and SBOMs already in CI.',
    tech: ['Systems design', 'x86_64', 'Rust', 'Linux', 'seL4 (research)'],
    visual: 'kernel',
    status: 'Architecture phase',
    links: { github: 'https://github.com/MDDANISH2001/linows' },
  },
]

export const skillGroups: { name: string; color: 'aqua' | 'nova' | 'nebula' | 'flare'; skills: string[] }[] = [
  {
    name: 'Frontend',
    color: 'aqua',
    skills: ['React', 'TypeScript', 'Three.js', 'WebGL', 'GLSL', 'Canvas API', 'D3-geo', 'Tailwind CSS', 'Motion', 'ShadCN UI'],
  },
  {
    name: 'Backend',
    color: 'nova',
    skills: ['Node.js', 'Express', 'REST APIs', 'WebSocket', 'Socket.io', 'MongoDB'],
  },
  {
    name: 'Security & Cloud',
    color: 'nebula',
    skills: ['JWT', 'OAuth', 'libsodium', 'Rate limiting', 'OWASP', 'AWS EC2', 'AWS S3', 'CI/CD', 'Linux / WSL'],
  },
  {
    name: 'Languages & AI',
    color: 'flare',
    skills: ['JavaScript', 'TypeScript', 'Python', 'C++', 'OpenCV', 'HuggingFace', 'Agentic LLM workflows'],
  },
]

/** Skills that orbit the core in the Skills section (keep it short — it is decorative). */
export const orbitSkills = {
  inner: ['React', 'TypeScript', 'Node.js', 'Three.js'],
  middle: ['WebGL', 'Express', 'MongoDB', 'WebSocket', 'Tailwind', 'Python'],
  outer: ['GLSL', 'AWS', 'libsodium', 'OpenCV', 'Socket.io', 'C++', 'Motion', 'D3'],
}
