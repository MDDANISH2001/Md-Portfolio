<div align="center">

# Codex Chat: Client

**A real-time messenger UI for 1:1 and group chats, built with React, TypeScript, Socket.IO, React Query and Zustand.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.66-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![Zustand](https://img.shields.io/badge/Zustand-5.0-443E38)](https://zustand.docs.pmnd.rs/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO_client-4.8-010101?logo=socketdotio&logoColor=white)](https://socket.io/)
[![React Router](https://img.shields.io/badge/React_Router-7.1-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Netlify](https://img.shields.io/badge/Deployed_on-Netlify-00C7B7?logo=netlify&logoColor=white)](https://codexchat.netlify.app/)

### [Live demo: codexchat.netlify.app](https://codexchat.netlify.app/)

[Server repo (CodexServer)](https://github.com/MDDANISH2001/CodexServer) · [Architecture](#architecture) · [Socket events](#socket-events) · [Getting started](#getting-started)

</div>

---

## Overview

Codex Chat is a WhatsApp-style web messenger. You sign up, find people by email, and chat with them one-to-one or in groups, with messages showing up instantly over WebSockets. This repo is the single-page React client. It talks to [CodexServer](https://github.com/MDDANISH2001/CodexServer) over a JWT-authenticated REST API for history and over Socket.IO for live delivery.

The backend provisions a libsodium key pair for every user and group as groundwork for end-to-end encryption. **Messages are not yet encrypted on the client.** The [Security notes](#security-notes) explain exactly where things stand.

## Screenshots

<!-- Capture from https://codexchat.netlify.app/ at ~1440px wide and save under docs/ in this repo. -->

<!-- Screenshot: Landing page with Login + Register panels side by side -->
![Landing page](docs/screenshot-landing.png)

<!-- Screenshot: Chats section with a conversation open, a few messages from both sides and a date separator visible -->
![Chat view](docs/screenshot-chat.png)

<!-- Screenshot: Groups section with the "Create a New Group" dialog open and two users added -->
![Create group](docs/screenshot-create-group.png)

<!-- Screenshot: Mobile width (~390px) showing the list -> conversation flow with the back chevron -->
![Mobile layout](docs/screenshot-mobile.png)

## Features

- **Authentication**: register (name, email, optional phone, password) and log in. The JWT is decoded with `jwt-decode` to get the current user, and both are kept in `localStorage`.
- **Automatic sign-out on 401**: one `UnauthorizedHandler` singleton, triggered by the Axios error handler, clears the session and returns you to the landing page.
- **Start a chat by email**: look a user up and open a conversation. The conversation id is built on the client (`[a, b].sort().join("_._")`), so both participants land in the same room.
- **Real-time messaging**: messages go out over Socket.IO, and the server's `receive_message` broadcast (including your own echo) is what adds them to the open thread, so the UI only shows messages the server has saved.
- **Group chats**: create a group with a name, avatar and members (the creator becomes admin), browse your groups and chat in them live.
- **Conversation history** loads through React Query when you open a thread, grouped by day ("Today", "Yesterday", dates).
- **Responsive layout**: a sidebar with Chats / Calls / Groups / Profile / Settings. On mobile, the list and the thread are separate screens with a back button.
- **Profile and Settings**: view your profile. Log out disconnects the socket, clears the session and resets every store.
- **Calls UI preview**: a call-history list and call detail view that run on **mock data** (`src/utils/callsMock.ts`). Call buttons are visibly disabled ("Calling isn't available yet").

## Architecture

```mermaid
flowchart TB
    subgraph Browser["Browser (React 18 SPA)"]
        direction TB
        APP["App.tsx: token gate, LandingPage or Home"]
        subgraph UI["Pages and components"]
            SIDEBAR["SideBar"]
            LIST["ChatList / CallList"]
            DISPLAY["Display: header, bubbles, footer"]
        end
        subgraph State["Client state (Zustand)"]
            GS["useGlobalStore"]
            DCS["useDirectChatStore"]
            GCS["useGroupChatStore"]
            CS["useCallStore"]
        end
        subgraph Data["Server state (React Query)"]
            HOOKS["apis/hooks/*"]
            SVC["Axios services (BaseApiService)"]
        end
        SOCK["utils/socket.ts (singleton)"]
        LS[("localStorage: JWT + user")]
    end

    SERVER["CodexServer: Express REST + Socket.IO"]

    APP --> UI
    UI <--> State
    UI --> HOOKS --> SVC
    SVC -- "REST /codexServer/* + Bearer JWT" --> SERVER
    SVC -. "reads token" .-> LS
    DISPLAY -- "join_room / leave_room / send_message" --> SOCK
    SOCK <-->|"WebSocket"| SERVER
    SOCK -- "receive_message" --> DCS
    SOCK -- "receive_message" --> GCS
```

### Sending and receiving a message

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant D as Display / DisplayFooter
    participant S as socket.ts
    participant API as CodexServer
    participant H as Home (listener)
    participant Z as Zustand store

    U->>D: Open a conversation
    D->>API: GET /fetchDirectMessages (React Query)
    API-->>D: message history
    D->>Z: setDirectMessages(history)
    D->>S: joinRoom(conversationId)
    U->>D: Type and press Enter
    D->>S: emit send_message { roomId, chatType, message, senderId }
    S->>API: send_message
    API-->>S: receive_message(savedMessage) to everyone in the room
    S->>H: onReceiveMessage handler
    H->>Z: append to directMessages or groupMessages
    Z-->>U: Bubble renders, list auto-scrolls
```

## How encryption works today

The client does **not** perform any cryptography right now:

```mermaid
sequenceDiagram
    autonumber
    participant C as Client (this repo)
    participant S as CodexServer
    participant DB as MongoDB

    C->>S: POST /register { username, email, password }
    Note over S: libsodium crypto_kx_keypair() and<br/>crypto_secretstream_xchacha20poly1305_keygen()<br/>run on the server. The private key and root key are<br/>AES-256-GCM-wrapped with a server-held secret
    S->>DB: store publicKey + wrapped privateKey + wrapped rootKey
    C->>S: GET /fetchDirectChatLists
    S-->>C: contacts incl. their keys object (unused by the client)
    C->>S: emit send_message { message: plaintext }
    S->>DB: store message as sent
    S-->>C: receive_message { message: plaintext }
```

- `libsodium-wrappers` and `crypto-ts` are in `package.json` but **no source file imports them**.
- `keys` objects returned by the API are typed (`Ikey`) and kept in the chat list, but never used.
- Transport security comes from HTTPS/WSS in production.

The intended direction is in the [Roadmap](#roadmap).

## Socket events

All socket code lives in `src/utils/socket.ts`: one lazily created `socket.io-client` instance (`transports: ["websocket"]`, `withCredentials: true`) with typed helpers.

| Event | Direction | Payload | Used in |
| --- | --- | --- | --- |
| `join_room` | emit | `roomId` (direct `conversationId` or group `_id`) | `Display.tsx`, when a thread is opened |
| `leave_room` | emit | `roomId` | `Display.tsx`, effect cleanup when switching threads |
| `send_message` | emit | `{ roomId, chatType: "direct" \| "group", message, senderId }` | `DisplayFooter.tsx` |
| `receive_message` | listen | Saved message `{ _id, message, userId, attachments, createdAt, ... }` | `Home.tsx`, appended to the active store |

The server also emits `message_error` when saving fails. The client doesn't handle it yet.

## State management

Zustand handles **client/UI state**. React Query handles **server state**.

| Store | File | Holds |
| --- | --- | --- |
| `useGlobalStore` | `src/utils/GlobalStore.ts` | `isLoginSuccess` (re-runs the auth gate) and the `isLoggedInUser(id)` helper |
| `useDirectChatStore` | `src/utils/chatStore.ts` | Active sidebar section, chat list, selected user, open thread's messages, user-search result, users picked for a new group |
| `useGroupChatStore` | `src/utils/groupChatStore.ts` | Group list, selected group, open group's messages |
| `useCallStore` | `src/utils/callsStore.ts` | Call list and selected call (mock data) |

The socket listener reads and writes stores through `useXStore.getState()`, outside React, so one listener registered for the app's lifetime always sees the current section and thread.

## API layer

`BaseApiService` wraps one Axios instance per service. It adds the Bearer token from `localStorage` to every request, normalises errors into a `CustomError { message, status, data }`, and triggers a global logout on `401`. Base URL: `${VITE_API_URL}/codexServer`.

| Hook | Kind | Endpoint |
| --- | --- | --- |
| `useUserRegister` | mutation | `POST /register` |
| `useUserLogin` | mutation | `POST /login` |
| `useFetchChatList` | query | `GET /fetchDirectChatLists?userId=` |
| `useFetchMessages` | query | `GET /fetchDirectMessages?conversationId=` |
| `useGetUserDetails` | query (on demand) | `GET /usersDetails?emails=` |
| `useSendDirectMessage` | mutation | `PUT /manageDirectChats?convoId=` (REST fallback, not used by the UI) |
| `useFetchGroupChatList` | query | `GET /fetchGroupChatLists?userId=` |
| `useFetchGroupMessages` | query | `GET /fetchGroupMessages?groupId=` |
| `useCreateGroup` | mutation | `PUT /manageGroupChats` (invalidates the group list) |

Queries turn off `refetchOnWindowFocus` and are switched on by `enabled` flags tied to the active section and selection.

## Project structure

```text
CodexClient/
├── src/
│   ├── main.tsx                 # React root + QueryClientProvider
│   ├── App.tsx                  # Router, token gate, global 401 handler wiring
│   ├── index.css                # Tailwind v4 import + brand colour tokens (@theme)
│   ├── apis/
│   │   ├── BaseService.ts       # Axios base class: auth header, error normalisation, 401 hook
│   │   ├── auth.service.ts      # register / login
│   │   ├── chat.services.ts     # direct chat list, history, user lookup, REST send
│   │   ├── group.services.ts    # group list, history, create, REST send
│   │   └── hooks/               # React Query hooks wrapping the services
│   ├── pages/
│   │   ├── AuthPage/            # LandingPage (Login + Registration)
│   │   ├── Home/                # Shell: sidebar + list + display, global socket listener
│   │   ├── ChatList/            # Chat/group list (ChatList) and call history (CallList)
│   │   ├── ChatDisplay/         # Thread view (Chats/) and call details (Calls/)
│   │   ├── Profile/             # Current user profile
│   │   └── Settings/            # Logout
│   ├── components/              # Avatar, ChatBubble, DialogBox, SearchUser, CreateGroup, SideBar, CallType, Login, Registration
│   ├── utils/
│   │   ├── socket.ts            # Socket.IO singleton + emit/listen helpers
│   │   ├── *Store.ts            # Zustand stores (global, direct, group, calls)
│   │   ├── currentUser.ts       # localStorage session helpers
│   │   ├── conversation.ts      # Deterministic direct-conversation id
│   │   ├── groupMessages.ts     # Group-by-day + date labels
│   │   ├── unauthorizedHandler.ts # Singleton 401 -> logout bridge
│   │   └── callsMock.ts         # Mock call history for the Calls UI
│   ├── types/                   # Shared TS interfaces (auth, direct, group, calls)
│   └── assets/                  # Logo, backgrounds, default group avatar
├── .env.example
├── vite.config.ts               # React + @tailwindcss/vite plugins
└── package.json
```

## Getting started

### Prerequisites

- **Node.js 18+**
- **Yarn** (the repo ships a `yarn.lock`)
- A running [CodexServer](https://github.com/MDDANISH2001/CodexServer) instance whose `BASE_URL` matches this app's origin (Vite dev default: `http://localhost:5173`)

### Environment variables

Copy `.env.example` to `.env`:

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Origin of CodexServer, with no trailing slash and no path, e.g. `http://localhost:8800`. Used for REST (`/codexServer` is appended) and for the Socket.IO connection. It must match the server's `PORT`. |

### Scripts

```bash
git clone https://github.com/MDDANISH2001/CodexClient.git
cd CodexClient
yarn install

yarn dev       # start the Vite dev server
yarn build     # type-check (tsc -b) and build to ./dist
yarn preview   # serve the production build locally
yarn lint      # ESLint (typescript-eslint, react-hooks, TanStack Query plugin)
```

### Deploying

The live demo runs on Netlify. Build command `yarn build`, publish directory `dist`, and set `VITE_API_URL` in the site's environment variables. The app has a single route (`/`), so it needs no SPA redirect rules.

## Security notes

This section describes the code as it is, so nobody gets a wrong idea of what the app protects.

- **No end-to-end encryption yet.** Message text is sent and received in the clear at the application layer. The server and database can read it.
- **Key material is server-generated.** The client never creates, holds or uses a private key. The API also returns other users' wrapped `keys` objects, which the client doesn't need.
- **Tokens live in `localStorage`**, so any XSS on the origin could read them. The JWT expires after 1 hour and there's no refresh flow.
- **Identity on the socket is self-asserted.** The client sends `senderId` itself, and the server doesn't yet check it against the JWT (see the server README).
- Group avatars picked during creation are stored as `blob:` object URLs, which only work in the creator's browser session.

## Roadmap

- [ ] **Client-side E2EE with libsodium**: generate the key pair in the browser, keep the private key on-device (IndexedDB, wrapped with a key derived from the password via `crypto_pwhash`), upload only the public key, and encrypt 1:1 messages with `crypto_box_easy`. For groups, use a symmetric group key distributed with `crypto_box_seal`.
- [ ] Handle `message_error` and show failed or pending states on bubbles.
- [ ] Authenticated socket handshake (send the JWT in `auth`) and reconnect handling.
- [ ] Real calls (WebRTC) to replace `callsMock.ts`, plus call history from the server's `Calls` model.
- [ ] Attachments (the footer icon is currently disabled).
- [ ] Working search boxes in the chat, group and call lists.
- [ ] Upload group and profile images to object storage instead of blob URLs.
- [ ] Read receipts (`messageSeen`), typing indicators, unread counts, last-message previews.
- [ ] Message pagination and virtualised lists for long threads.
- [ ] Group management (rename, add or remove members, admins).
- [ ] Tests (Vitest + React Testing Library) and CI.
- [ ] Housekeeping: drop unused deps (`libsodium-wrappers` until it's used, `crypto-ts`, `uuid`, `dotenv`), remove the unused `directChatMock.ts` and the dead `getUserData` call, and set a real `<title>` in `index.html`.

## Author

**MD Danish**: full-stack developer

- GitHub: [@MDDANISH2001](https://github.com/MDDANISH2001)
- LinkedIn: [md-danish-8366b4223](https://www.linkedin.com/in/md-danish-8366b4223/)

If you found this useful, a star on the repo is appreciated.
