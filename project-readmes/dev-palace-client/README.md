<div align="center">

# Dev Palace: Client

**React 19 frontend for Dev Palace, a two-sided marketplace where clients post software projects and hire developers, with real-time notifications and chat.**

Role-based dashboards · six-step project wizard with AI-assist hooks · developer discovery · Socket.IO notifications · dark/light theming

<br/>

![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-rolldown--vite%207.1-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Radix-000000?logo=shadcnui&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack%20Query-5.90-FF4154?logo=reactquery&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5.0-443E38)
![React Router](https://img.shields.io/badge/React%20Router-7.9-CA4245?logo=reactrouter&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO%20client-4.8-010101?logo=socketdotio&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-12-FF0055?logo=framer&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.12-5A29E4?logo=axios&logoColor=white)

**Backend:** [MDDANISH2001/dev-palace-server](https://github.com/MDDANISH2001/dev-palace-server)

<!-- Live demo: add the deployed URL here once available, e.g.
**Live demo:** https://dev-palace.your-domain.com
-->

</div>

---

## Table of contents

- [What it is](#what-it-is)
- [Features](#features)
- [Architecture](#architecture)
- [Key flow: posting a project](#key-flow-posting-a-project)
- [Routes and pages](#routes-and-pages)
- [State and data layer](#state-and-data-layer)
- [Real-time layer (Socket.IO)](#real-time-layer-socketio)
- [UI system](#ui-system)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Screenshots](#screenshots)
- [Roadmap and known limitations](#roadmap-and-known-limitations)
- [Design notes](#design-notes)
- [Author](#author)

---

## What it is

Dev Palace is a freelance-style marketplace with two roles. **Clients** describe a project in a guided wizard and choose how to staff it: **post publicly** for proposals, **instant match** with available developers, or **hire directly** from developers they already work with. **Developers** get real-time notifications when a project matching their skills is posted, browse the project feed, and keep a public profile with skills, portfolio, rates and reviews.

This repository is the single-page app. It talks to the [Dev Palace server](https://github.com/MDDANISH2001/dev-palace-server) over REST (session stored in an HTTP-only cookie) and over two Socket.IO namespaces (`/notifications` and `/messaging`).

> **Status:** active development. Auth, email verification, the project wizard, project feed/details, connected developers and live notifications are wired to the backend. Dashboards show placeholder stats, chat is UI-less for now, and some screens call endpoints the server has not shipped yet (listed in the [roadmap](#roadmap-and-known-limitations)).

---

## Features

### Everyone

| Feature | Status |
|---|---|
| Marketing landing page (hero, how it works, popular gigs, testimonials, CTA, footer) | Done (gigs and testimonials use sample data) |
| Sign-up with a **Client / Developer** role toggle, inline validation, password strength rules | Done |
| Login per role, session restored from an HTTP-only cookie via `GET /auth/verify` | Done |
| Email verification page (`/verify-email/:token`) and a "not verified" gate on role areas | Done |
| `ProtectedRoute` with role-based redirects and automatic socket connect/disconnect | Done |
| Project feed with status filter, pagination and skeleton loading | Done |
| Project details: header, description, skills, media gallery, SOW, assigned developers, sidebars, similar projects | Done (UI), some action buttons not wired yet |
| Notification bell (Radix sheet) with unread badge, mark read / mark all / delete, plus native browser notifications | Done |
| Dark / light theme, persisted to `localStorage` | Done |

### Client

| Feature | Status |
|---|---|
| **Six-step project wizard**: type → description → details → developer selection (direct only) → media → review & submit | Done |
| Draft persistence: the whole wizard survives refresh (Zustand `persist`) | Done |
| AI assists: suggest skills and a budget range from the description and detected location, generate a SOW | In progress: UI and hooks ready, backend endpoints pending |
| Geolocation + OpenStreetMap Nominatim reverse geocoding to inform budget estimates | Done |
| **Manage Developers**: connected developers (paginated) and search with availability / experience filters | Connected: done. Search: backend pending |
| Client profile: basic info, image upload, projects posted, developers hired, reviews | In progress: UI built, backend profile endpoint is a stub |
| Client dashboard | Placeholder stats |

### Developer

| Feature | Status |
|---|---|
| Live `notification:new` events when a matching project is posted | Done |
| Public developer profile (`/dev-profile/:devId`): header, about, skills, portfolio, reviews, contact | In progress: UI built, backend endpoint pending |
| Accept / reject / apply / save actions on project details | In progress: buttons rendered, not wired |
| Developer dashboard | Placeholder stats |

---

## Architecture

```mermaid
flowchart LR
  subgraph SPA["dev-palace-client (React 19 + Vite)"]
    direction TB
    R["React Router 7 routes + ProtectedRoute"]
    P["Pages and components (Tailwind 4, shadcn/Radix, Motion)"]
    RQ["TanStack Query hooks"]
    SVC["Service layer (axios, withCredentials)"]
    ZS["Zustand stores: project form, notifications, messaging, client profile"]
    SP["SocketProvider: useNotifications + useMessaging"]
  end

  subgraph API["dev-palace-server"]
    REST["Express REST: /dev-palace/*"]
    NS1["Socket.IO /notifications"]
    NS2["Socket.IO /messaging"]
  end

  DB[("MongoDB")]
  OSM["OpenStreetMap Nominatim"]

  R --> P
  P --> RQ --> SVC -->|"HTTP + token cookie"| REST
  P <--> ZS
  SP <-->|"WebSocket + cookie"| NS1
  SP <-->|"WebSocket + cookie"| NS2
  SP --> ZS
  REST --> DB
  P -->|"reverse geocode"| OSM
```

**Layering**

1. **Pages** use **hooks** only (`useGetProjects`, `useCreateProject`, `useGetConnectedDevelopers`, …). They never call axios directly.
2. **Hooks** (`src/apis/hooks`) wrap **services** in TanStack Query. They own the query keys, cache invalidation and side effects such as toasts and `localStorage` sync.
3. **Services** (`src/apis/services`) are typed functions over one shared **axios instance**. Every failure is turned into an `ApiError(status, message, details)`.
4. **The axios instance** (`src/apis/axios.ts`) sends cookies on every request (`withCredentials: true`). Its global response interceptor clears the local user and redirects to `/login` on `401`.
5. **Endpoints** are declared once in `API_ENDPOINTS` (`src/apis/config.ts`).

---

## Key flow: posting a project

```mermaid
sequenceDiagram
  autonumber
  actor C as Client
  participant W as PostProjectForm
  participant S as useProjectFormStore
  participant Q as useCreateProject
  participant API as Dev Palace API
  participant NS as Socket /notifications
  actor D as Developer browser

  C->>W: Pick type listed, instant or direct
  W->>S: setFormField, nextStep (persisted to localStorage)
  C->>W: Write description, click Analyze
  W->>API: analyze-skills and estimate-budget in parallel (Promise.allSettled)
  API-->>W: Suggested skills and budget, or a graceful fallback toast
  C->>W: Skills, budget, urgency, developers (direct only), media
  C->>W: Submit on the final step
  W->>Q: useProjectFormSubmit validates then calls mutateAsync
  Q->>API: POST /clients/post-project
  API-->>Q: 201 Created with project and matchedDeveloperCount
  Q->>Q: Invalidate projects, seed project cache
  W->>S: resetForm
  API-)NS: Emit notification:new to matched developers
  NS-)D: useNotifications adds it to the store, bell badge and browser notification
```

---

## Routes and pages

Routing lives in `src/App.tsx` (top level) and the role "landing" components (`src/Pages/Landing/ClientLanding.tsx`, `DeveloperLanding.tsx`), which hold nested routes behind an email-verified check. Route changes are wrapped in Motion's `AnimatePresence`.

| Path | Page | Access |
|---|---|---|
| `/` | `Landing` | Public. Signed-in users are redirected to their dashboard |
| `/login` | `LoginPage` → `Login` | Public |
| `/signup` | `SignupPage` → `Signup` | Public |
| `/verify-email/:token` | `VerifyEmail` | Public (token from the email link) |
| `/client/dashboard` | `ClientDashboard` | `ProtectedRoute` (client) + email verified |
| `/client/post-project` | `PostProjectForm` | Client + verified |
| `/client/manage-devs` | `ManageDevs` | Client + verified |
| `/client/profile` | `ClientProfile` | Client + verified |
| `/developer/dashboard` | `DeveloperDashboard` | `ProtectedRoute` (developer) + verified |
| `/all-projects` | `ProjectList` | Client or developer |
| `/project-details/:projectId` | `ProjectDetails` | Client or developer |
| `/chats` | `ChatView` | Client or developer (placeholder) |
| `/dev-profile/:devId` | `DeveloperProfile` | Public |
| `/client-profile/:clientId` | `ClientProfile` | Public |

**How `ProtectedRoute` works:** it runs `useVerifyAuth()` (TanStack Query, 5 min stale time) and shows a spinner while waiting. Unauthenticated users go to `/login` with the original location in state. Users with the wrong role go to their own dashboard. Authenticated users get their profile mirrored to `localStorage` (for UI only, never for auth) and `connectSockets()` is called.

---

## State and data layer

### Server state: TanStack Query 5

The global `QueryClient` sets `refetchOnWindowFocus: false`, `retry: 1` and `staleTime: 5 min`. Mutations never retry.

| Hook | Kind | Endpoint | Notes |
|---|---|---|---|
| `useVerifyAuth` | query `["auth","verify"]` | `GET /auth/verify` | Drives `ProtectedRoute`. Errors resolve to `isAuthenticated: false` |
| `useClientRegister` / `useClientLogin` | mutation | `POST /auth/client-register` / `client-login` | Saves the user to `localStorage` on success |
| `useDeveloperRegister` / `useDeveloperLogin` | mutation | `POST /auth/dev-register` / `dev-login` | Same |
| `useVerifyEmail` | mutation | `PUT /common/verify-email?token=` | Success toast |
| `useLogout` | mutation | `POST /auth/logout` | Clears `localStorage` and the **entire** query cache |
| `useGetProjects` | query `["getProjects", params]` | `GET /common/get-projects` | Feed, filters and single-project lookup |
| `useCreateProject` | mutation | `POST /clients/post-project` | Invalidates `["projects"]`, seeds `["project", id]` |
| `useUpdateProject` | mutation | `PUT /projects/:id` | Updates the cache in place *(backend route pending)* |
| `useGetSelectableDevelopers` | query | `GET /clients/connected-devs` | Developers for direct hiring |
| `useGetConnectedDevelopers` | query `["connectedDevs", params]` | `GET /clients/connected-devs` | Paginated |
| `useSearchDevelopers` | query `["searchDevs", params]` | `GET /clients/search-dev` | *(backend pending)* |
| `useGetDeveloperProfile` | query `["developerProfile", id]` | `GET /common/profile/:devId` | `enabled: !!devId` *(backend pending)* |
| `useClientProfile` | query `["clientProfile"]` | `GET /clients/profile` | *(backend pending)* |
| `useAnalyzeSkills` / `useEstimateBudget` / `useGenerateSOW` | mutation | `POST /projects/*` | AI assists *(backend pending)* |

### Client state: Zustand 5

| Store | Middleware | Holds |
|---|---|---|
| `useProjectFormStore` | `persist` (`project-form-storage`) + `devtools` | Wizard data (type, title, description, skills, budget, duration, urgency, developer ids, media, SOW, location, AI suggestions), `currentStep`, and actions for skills, developers and media |
| `useNotificationStore` | `devtools` | `notifications[]`, `unreadCount`, `subscribedTypes`, connection flag |
| `useMessagingStore` | `devtools` | `conversations[]`, `messages` by conversation, `typingUsers`, `onlineUsers: Set`, `activeConversation` |
| `useClientProfileStore` | `persist` + `devtools` | Cached client profile |

---

## Real-time layer (Socket.IO)

```text
SocketProvider (context)
├── useNotifications ──► useSocket({ namespace: "/notifications" }) ──► useNotificationStore
└── useMessaging     ──► useSocket({ namespace: "/messaging" })     ──► useMessagingStore
```

- **`useSocket`** is a generic connection hook. It handles connect/disconnect, typed `ConnectionStatus`, error classification (`authentication` / `connection` / `server`), reconnection (5 attempts, 1 s delay, `websocket` then `polling`), and keeps callbacks in refs so inline handlers do not cause reconnects.
- **Auth:** sockets connect with `withCredentials: true`, so the server's socket middleware reads the same HTTP-only `token` cookie as REST. No token is ever exposed to JavaScript.
- **Lifecycle:** `ProtectedRoute` calls `connectSockets()` once the session is verified and `disconnectSockets()` when it is not. Browser notification permission is requested only after login.
- **Context API:** `useSocketContext()` exposes `notifications.{markAsRead, markAllAsRead, deleteNotification, getUnreadCount, subscribe, unsubscribe}` and `messaging.{joinConversation, leaveConversation, sendMessage, sendTypingIndicator, stopTypingIndicator, markAsRead, deleteMessage, editMessage, reactToMessage, getMessages}`.
- **Event names are typed** in `src/socket/types/socket.types.ts`. See the [server socket tables](https://github.com/MDDANISH2001/dev-palace-server#socketio-api) for payloads.

---

## UI system

- **Tailwind CSS 4** through `@tailwindcss/vite`, with no `tailwind.config`. Design tokens are CSS variables in `src/index.css` (`@theme inline`): `background`, `card`, `primary`, `accent`, `success`, `warning`, `destructive`, radius scale. The dark variant is `@custom-variant dark (&:is(.dark *))`.
- **shadcn/ui** ("new-york" style, neutral base, Lucide icons) on **Radix** primitives: `button`, `badge`, `input`, `dropdown-menu`, `sheet`. Custom components include `MultiSelect`, `CustomDropdown` and a drag-and-drop `FileUpload` (10 MB limit, images / PDF / DOC).
- **Motion 12** (`motion/react`) for route transitions (`AnimatePresence`) and animated auth screens. **tw-animate-css** for utility animations.
- **Theme:** `ThemeProvider` (dark by default) with a toggle in the navbar, saved under `vite-ui-theme`.
- **Feedback:** `react-toastify` for toasts, skeleton loaders for lists, spinner during auth checks.
- **Icons:** `lucide-react` and `react-icons`.
- **Path alias:** `@/` points to `src/` (Vite + TS config).

---

## Project structure

```text
dev-palace-client/
├── src/
│   ├── main.tsx                       # QueryClient, BrowserRouter, ThemeProvider, SocketProvider
│   ├── App.tsx                        # Top-level routes, navbar, toasts, AnimatePresence
│   ├── index.css                      # Tailwind 4 import, theme tokens, dark variant
│   ├── apis/
│   │   ├── axios.ts                   # Shared axios instance + 401 interceptor
│   │   ├── config.ts                  # API/socket base URLs, API_ENDPOINTS, ApiError
│   │   ├── services/                  # auth, auth-verify, project, developer, client-query, shared-query
│   │   ├── hooks/                     # TanStack Query hooks (useAuth, useProject, useDeveloper, …)
│   │   ├── types/                     # Request/response types
│   │   └── utils/error-handler.ts     # Normalise axios errors
│   ├── socket/
│   │   ├── SocketProvider.tsx         # Context provider for both namespaces
│   │   ├── hooks/                     # useSocket (generic), useNotifications, useMessaging, useSocketContext
│   │   ├── config/socket.config.ts    # Connection options + namespace URLs
│   │   └── types/socket.types.ts      # Typed client/server event maps
│   ├── store/                         # Zustand stores (project form, notifications, messaging, client profile)
│   ├── Pages/
│   │   ├── Landing/                   # Public landing + role-scoped nested routers
│   │   ├── Auth/                      # Login, Signup, VerifyEmail
│   │   ├── Clients/
│   │   │   ├── PostProjects/          # Six-step wizard (type, description, details, dev selection, media, submit)
│   │   │   ├── ManageDevs/            # Connected + search developers
│   │   │   ├── Profile/               # Client profile sections
│   │   │   └── Dashboard/
│   │   ├── Developer/                 # Dashboard, public DeveloperProfile
│   │   ├── Projects/                  # ProjectList, ProjectDetails
│   │   └── Chats/                     # ChatView (placeholder)
│   ├── components/
│   │   ├── ui/                        # shadcn/Radix primitives + custom inputs
│   │   ├── projects/                  # Project cards, header, sidebars, media gallery, SOW generator, pagination
│   │   ├── developers/                # Developer card, profile sections
│   │   ├── Notifications/             # NotificationBell (sheet)
│   │   ├── ProtectedRoute/            # Auth + role guard
│   │   ├── Navbar/, Hero/, HowItWorks/, PopularGigs/, Testimonials/, CTASection/, Footer/
│   │   └── theme/                     # ThemeProvider + useTheme
│   ├── hooks/                         # useLocationDetector, useProjectFormSubmit
│   ├── types/                         # Domain types (client, developer, shared)
│   └── utils/validation.ts            # Form validators (email, password, name, URL, required)
├── MANAGE_DEVS_IMPLEMENTATION.md      # Manage Developers feature + API contract
├── PROJECT_FORM_GUIDE.md              # Project wizard guide + AI endpoint contracts
├── SOCKET_ARCHITECTURE.md             # Socket connection, auth, reconnection and state flow diagrams
├── components.json                    # shadcn/ui config
├── vite.config.ts                     # React + Tailwind plugins, @ alias
└── .env.example
```

---

## Getting started

### Prerequisites

- **Node.js 20.19+ or 22.12+** (required by Vite 7 / rolldown-vite)
- The **[Dev Palace server](https://github.com/MDDANISH2001/dev-palace-server)** running locally (default `http://localhost:8800`) with MongoDB

### Environment variables

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | REST base URL including the `/dev-palace` prefix (e.g. `http://localhost:8800/dev-palace`) |
| `VITE_SOCKET_URL` | Socket.IO server origin without a namespace (e.g. `http://localhost:8800`) |
| `VITE_ENV` | `development`, `staging` or `production` |

> On the server, set `FRONTEND_URL=http://localhost:5173` so verification emails link back to this app.

### Install and run

Lockfiles are gitignored. `package.json` aliases `vite` to `rolldown-vite` in `devDependencies` and also declares a Yarn `resolutions` override, so npm and Yarn both work.

```bash
git clone https://github.com/MDDANISH2001/dev-palace-client.git
cd dev-palace-client
npm install            # or: yarn

npm run dev            # → http://localhost:5173
```

| Script | Command | What it does |
|---|---|---|
| `dev` | `vite` | Dev server with HMR |
| `build` | `tsc -b && vite build` | Type-check, then production build to `dist/` |
| `preview` | `vite preview` | Serve the production build locally |
| `lint` | `eslint .` | ESLint 9 flat config with react-hooks + react-refresh |

### Try it end to end

1. Sign up as a **client**, open the verification link (the server logs it to the console in development), then go to **Post Project**.
2. In a second browser profile, sign up as a **developer**. Matching needs `skills` on the developer document, and there is no edit screen yet, so set them in MongoDB for now.
3. Post a project with overlapping skills. The developer's notification bell updates in real time.

---

## Screenshots

<!--
  Capture these at 1440px wide (dark theme looks best), save them in docs/ and commit:
  1. docs/screenshot-landing.png        – landing page hero
  2. docs/screenshot-signup.png         – sign-up with the Client/Developer toggle
  3. docs/screenshot-post-project.png   – wizard step 1 (three project-type cards with the progress bar)
  4. docs/screenshot-ai-assist.png      – description step after "Analyze" (suggested skills + budget)
  5. docs/screenshot-projects.png       – /all-projects feed with filters and pagination
  6. docs/screenshot-project-details.png – project details with sidebars
  7. docs/screenshot-manage-devs.png    – Manage Developers (connected / search tabs)
  8. docs/screenshot-notifications.png  – notification bell sheet open with a live "New project" notification
  A short GIF of steps 3→8 (docs/demo.gif) makes a strong first impression at the top of this README.
-->

| Landing | Sign up |
|---|---|
| ![Landing page](docs/screenshot-landing.png) | ![Sign-up with role toggle](docs/screenshot-signup.png) |

| Project wizard | AI assist |
|---|---|
| ![Post project, step 1](docs/screenshot-post-project.png) | ![Suggested skills and budget](docs/screenshot-ai-assist.png) |

| Project feed | Project details |
|---|---|
| ![Project feed](docs/screenshot-projects.png) | ![Project details](docs/screenshot-project-details.png) |

| Manage developers | Live notifications |
|---|---|
| ![Manage developers](docs/screenshot-manage-devs.png) | ![Notification bell](docs/screenshot-notifications.png) |

---

## Roadmap and known limitations

These are taken from the current code.

**Backend endpoints this client already calls** (tracked in the [server roadmap](https://github.com/MDDANISH2001/dev-palace-server#roadmap-and-known-limitations)):
- [ ] `GET /clients/profile` (server currently exposes a stub at `/clients/get-profile`) and `GET /clients/stats`
- [ ] `GET /clients/search-dev` and public `GET /common/profile/:devId`
- [ ] `POST /projects/analyze-skills`, `/projects/estimate-budget`, `/projects/generate-sow`
- [ ] `PUT /projects/:id` (the controller exists server-side but is not routed)
- [ ] `POST /auth/refresh` (declared in `API_ENDPOINTS`, not used yet)

**Frontend work**
- [ ] Build the chat UI on top of `useMessaging` / `useMessagingStore`, and add the `/chat/:id` route that cards and sidebars already link to (only `/chats` exists).
- [ ] Rename the history listener: the client listens for `message:history` but the server emits `message:messagesList`.
- [ ] Wire Accept / Reject / Apply / Save / View Applicants / Edit on project details.
- [ ] Replace placeholder dashboard stats ("Welcome back, Sarah/John") with real data.
- [ ] Real file uploads: `FileUpload` simulates progress and stores `blob:` object URLs. Planned: S3/Cloudinary signed uploads.
- [ ] Developer profile editing (skills, availability, instant-match opt-in), which matching depends on.
- [ ] Use `ReviewStep.tsx` (currently unused) or remove it.

**Known issues**
- After submitting, the wizard navigates to `/client/project-details/:id`, but the route is `/project-details/:projectId`.
- The "My projects" toggle sends `clientId` and reads `user._id`, while the API expects `myProjects=true` and the stored user has `id`.
- `DeveloperCard` links to `/profile/:id`, but the route is `/dev-profile/:devId`.
- The verified gate reads a `localStorage` flag (`emailVerified`) that is only set on the device where the email link was opened. It should use `user.isVerified` from `/auth/verify`.
- `/client-profile/:clientId` renders the signed-in client's own profile and ignores the param.
- `App.tsx` reads the role from `localStorage` once per render for the navbar, and `<Routes location={location}>` uses the global `window.location` instead of `useLocation()`.
- `init` is listed as a runtime dependency but never imported, and some `console.log` debug calls remain in services.
- No tests yet. Planned: Vitest + React Testing Library + MSW for the hooks and the wizard.

---

## Design notes

Written alongside the code, these go deeper than this README:

- [SOCKET_ARCHITECTURE.md](SOCKET_ARCHITECTURE.md): system diagram, connection, notification, messaging, auth and reconnection flows, state management and component hierarchy.
- [PROJECT_FORM_GUIDE.md](PROJECT_FORM_GUIDE.md): the multi-step wizard, AI-assist endpoint contracts, persistence, customisation and testing checklist.
- [MANAGE_DEVS_IMPLEMENTATION.md](MANAGE_DEVS_IMPLEMENTATION.md): connected/search developers and public profile API contracts and UI behaviour.

---

## Author

**MD Danish**: Full-stack developer

[![GitHub](https://img.shields.io/badge/GitHub-MDDANISH2001-181717?logo=github)](https://github.com/MDDANISH2001)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-MD%20Danish-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/md-danish-8366b4223/)

If this project is useful or interesting to you, a star on the repo is appreciated.
