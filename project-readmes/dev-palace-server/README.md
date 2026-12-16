<div align="center">

# Dev Palace: Server

**REST and real-time backend for Dev Palace, a two-sided marketplace where clients post software projects and get matched with developers.**

Express 5 · TypeScript · MongoDB · Socket.IO namespaces · JWT in HTTP-only cookies · email verification · skill-based developer matching

<br/>

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.1-000000?logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208.19-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socketdotio&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4.1-3E67B1?logo=zod&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%209-000000?logo=jsonwebtokens&logoColor=white)
![libsodium](https://img.shields.io/badge/Crypto-libsodium-4B32C3)
![Nodemailer](https://img.shields.io/badge/Email-Nodemailer%207-22B573)
![License](https://img.shields.io/badge/License-MIT-blue)

**Frontend:** [MDDANISH2001/dev-palace-client](https://github.com/MDDANISH2001/dev-palace-client)

<!-- Live demo: add the deployed API base URL here once available, e.g.
**API:** https://api.your-domain.com/ping
-->

</div>

---

## Table of contents

- [What it is](#what-it-is)
- [Features](#features)
- [Architecture](#architecture)
- [Key flow: posting a project and notifying developers](#key-flow-posting-a-project-and-notifying-developers)
- [REST API](#rest-api)
- [Socket.IO API](#socketio-api)
- [Data model](#data-model)
- [Authentication and email verification](#authentication-and-email-verification)
- [Key management (libsodium + AES-256-GCM)](#key-management-libsodium--aes-256-gcm)
- [Validation and error handling](#validation-and-error-handling)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Screenshots](#screenshots)
- [Roadmap and known limitations](#roadmap-and-known-limitations)
- [Design notes](#design-notes)
- [Author](#author)

---

## What it is

Dev Palace connects **clients** who need software built with **developers** who build it. A client posts a project through a multi-step form, choosing one of three engagement types: **listed** (public, collect proposals), **instant** (match available developers now), or **direct** (assign developers they already work with). The server stores the project, runs a MongoDB aggregation to find developers with overlapping skills, and pushes real-time notifications to them over Socket.IO.

This repository is the backend: a TypeScript Express 5 API, a Socket.IO server split into `/notifications` and `/messaging` namespaces, and the MongoDB schemas for users, projects, match requests, chats and project threads. It is built for the [Dev Palace React client](https://github.com/MDDANISH2001/dev-palace-client).

> **Status:** active development. Authentication, email verification, project creation, developer matching, project listing and connected-developer lookup work end to end. Messaging, match requests and notification persistence are scaffolded and marked **in progress** below.

---

## Features

### Shared (both roles)

| Feature | Status |
|---|---|
| Separate registration and login for clients and developers (bcrypt-hashed passwords, Zod-validated input) | Done |
| JWT session in an HTTP-only, `SameSite=Lax` cookie, with an `Authorization: Bearer` fallback | Done |
| Session check (`GET /auth/verify`) that confirms the user still exists in the database | Done |
| Email verification via a signed, expiring link sent with Nodemailer | Done |
| Paginated project feed with status filter and single-project lookup, built on one `$facet` aggregation | Done |
| Per-user key material created at signup (X25519 key pair + XChaCha20 root key, wrapped with AES-256-GCM) | Done (groundwork for encrypted chat) |
| Authenticated Socket.IO connections (JWT from cookie or handshake `auth.token`) | Done |
| Real-time chat: join/leave rooms, send, typing indicators, read receipts, edit, delete, reactions, presence | In progress: events are relayed live but not yet saved to MongoDB |

### Client

| Feature | Status |
|---|---|
| Post a project (`listed` / `instant` / `direct`) with skills, budget range, duration, urgency, media and SOW link | Done |
| Automatic developer matching and real-time notifications on project creation | Done |
| List "connected developers" (anyone the client has a chat with), paginated, sensitive fields stripped | Done |
| Update a project and notify re-matched or assigned developers (`putProject` controller) | In progress: controller written, route not mounted yet |
| Client profile endpoint | In progress: stub response |

### Developer

| Feature | Status |
|---|---|
| Receive `notification:new` events for projects matching their skills | Done |
| Subscribe to notification channels by project type or urgency (`notification:subscribe`) | Done |
| `instantProjectsEnabled` and `availibility` flags that affect matching and ranking | Done (schema + matching), no update endpoint yet |
| Accept or reject match requests (`MatchRequest` model) | In progress: model only |
| Developer-only routes (`authenticateDeveloper` middleware exists) | In progress: router commented out |

---

## Architecture

```mermaid
flowchart LR
  subgraph FE["dev-palace-client (React SPA)"]
    AX["axios + TanStack Query"]
    SIO["socket.io-client"]
  end

  subgraph BE["dev-palace-server (Express 5 + Socket.IO 4)"]
    direction TB
    MW["cookie-parser, CORS, JSON body"]
    AUTH["authenticate / authenticateClient"]
    RT["Routers: /auth, /clients, /common"]
    CTRL["Controllers"]
    MATCH["findMatchingDevelopers (aggregation)"]
    SM["SocketManager (singleton)"]
    SAUTH["socketAuthMiddleware (JWT)"]
    NH["NotificationHandler: /notifications"]
    MH["MessagingHandler: /messaging"]
    ERR["Global errorHandler"]
  end

  DB[("MongoDB")]
  SMTP["SMTP server (Nodemailer)"]

  AX -->|"HTTP /dev-palace/* with token cookie"| MW --> AUTH --> RT --> CTRL
  CTRL --> DB
  CTRL --> MATCH --> DB
  CTRL -->|"verification email"| SMTP
  CTRL -->|"push to matched developers"| SM
  SM --> NH
  SM --> MH
  SIO -->|"WebSocket with token cookie"| SAUTH
  SAUTH --> NH
  SAUTH --> MH
  CTRL -.->|"thrown errors"| ERR
```

**How the pieces fit**

- **One HTTP server, two protocols.** `src/index.ts` creates a Node `http` server, hands it to `SocketManager.initialize()`, then mounts Express on the same port. REST lives under `/dev-palace`. Socket.IO serves `/notifications` and `/messaging`.
- **`SocketManager`** is a singleton, so any controller can call `SocketManager.getInstance().getNotificationHandler()` to push events without passing `io` around.
- **`BaseSocketHandler`** is an abstract class (template-method pattern). It handles namespace auth, the `userId -> socket` map, connect/disconnect bookkeeping and emit helpers (`emitToUser`, `emitToRoom`, `emitToAll`). `NotificationHandler` and `MessagingHandler` only implement their own events and lifecycle hooks.
- **Matching runs inside MongoDB.** `findMatchingDevelopers` builds an aggregation pipeline instead of filtering in Node (see [Matching algorithm](#matching-algorithm)).
- **Graceful shutdown.** On `SIGTERM` the Socket.IO server closes before the HTTP server.

---

## Key flow: posting a project and notifying developers

```mermaid
sequenceDiagram
  autonumber
  actor C as Client
  participant API as Express API
  participant DB as MongoDB
  participant NH as NotificationHandler
  actor D as Developer

  D->>NH: Connect to /notifications with JWT cookie
  NH-->>D: notification:connected, socket joins room user:devId
  C->>API: POST /dev-palace/clients/post-project
  API->>API: authenticateClient checks JWT, user exists, role is client
  API->>DB: Project.create(payload with clientId)
  API->>DB: Developer.aggregate(skill overlap, instant flag, availability sort, limit 50)
  DB-->>API: Matched developer ids
  API->>NH: sendNotificationToType(projectType) and urgency level
  API->>NH: sendNotificationToUser(devId) for each match
  NH-->>D: notification:new with type project_posted
  API-->>C: 201 Created with project and matchedDeveloperCount
  Note over C,D: Planned next: MatchRequest accept and assign, then a Chats document keyed clientId_._devId with ProjectThreads
```

If notification delivery fails, the error is logged and the API still returns `201`. The project is never rolled back because of a socket problem.

---

## REST API

Base URL: `http://localhost:8800/dev-palace` (health and socket-status endpoints sit at the root).

Every response uses the same shape from `utils/apiResponse.ts`:

```jsonc
{ "success": true,  "message": "…", "data": { /* optional */ } }
{ "success": false, "message": "…", "error": "…only when NODE_ENV=development" }
```

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/ping` | Public | Health check, returns `{ message: "pong" }` |
| `GET` | `/socket-status` | Public | Connected socket counts per namespace |
| `POST` | `/dev-palace/auth/client-register` | Public | Create a client account, set the session cookie, send the verification email |
| `POST` | `/dev-palace/auth/client-login` | Public | Client login, set the session cookie |
| `POST` | `/dev-palace/auth/dev-register` | Public | Create a developer account, set the session cookie, send the verification email |
| `POST` | `/dev-palace/auth/dev-login` | Public | Developer login, set the session cookie |
| `GET` | `/dev-palace/auth/verify` | Any signed-in user | Return `{ isAuthenticated, user }` from the cookie |
| `POST` | `/dev-palace/auth/logout` | Any signed-in user | Clear the session cookie |
| `PUT` | `/dev-palace/common/verify-email?token=` | Public (signed token) | Mark the account verified and reissue the session cookie with `isVerified: true` |
| `GET` | `/dev-palace/common/get-projects` | Any signed-in user | Paginated project feed. Query: `page`, `limit` (default 20), `status`, `myProjects=true`, `projectId` |
| `POST` | `/dev-palace/clients/post-project` | Client only | Create a project, match developers, send real-time notifications |
| `GET` | `/dev-palace/clients/connected-devs` | Client only | Developers the client has a conversation with. Query: `page`, `limit` |
| `GET` | `/dev-palace/clients/get-profile` | Client only | **Stub:** returns an "under construction" message |

<details>
<summary><b>Example: create a project</b></summary>

```http
POST /dev-palace/clients/post-project
Cookie: token=<jwt>
Content-Type: application/json

{
  "title": "Build a React Native fitness tracker",
  "description": "Cross-platform app with workout logging and charts…",
  "projectType": "instant",
  "skillsRequired": ["React Native", "TypeScript", "Firebase"],
  "budget": { "min": 1500, "max": 3000 },
  "durationEstimate": "4-6 weeks",
  "urgencyLevel": "high",
  "media": [{ "mediaUrl": "https://…", "mediaName": "wireframes.pdf" }]
}
```

```jsonc
// 201 Created
{
  "success": true,
  "data": { "_id": "…", "status": "pending", "clientId": "…", /* … */ },
  "matchedDeveloperCount": 7
}
```

</details>

<details>
<summary><b>Example: paginated project feed</b></summary>

```http
GET /dev-palace/common/get-projects?page=2&limit=10&status=pending&myProjects=true
```

```jsonc
{
  "success": true,
  "message": "Projects fetched successfully",
  "data": {
    "projects": [ /* newest first */ ],
    "pagination": {
      "currentPage": 2, "totalPages": 5, "totalCount": 47,
      "limit": 10, "hasNextPage": true, "hasPrevPage": true
    }
  }
}
```

</details>

### Matching algorithm

`controllers/clients/utils/projectController.util.ts → findMatchingDevelopers(project)` builds this pipeline:

1. **`$match` on skills:** `$setIntersection` of `developer.skills` and `project.skillsRequired` must be non-empty (skipped when no skills are given).
2. **`$match` on instant opt-in:** for `projectType: "instant"`, only developers with `instantProjectsEnabled: true`.
3. **`$addFields` availability score:** `available = 2`, `busy = 1`, anything else `0`.
4. **`$sort`:** `urgencyLevel: "high"` sorts by availability score and then experience. Otherwise it sorts by experience only.
5. **`$limit 50`, `$project _id`:** returns at most 50 developer ids.

---

## Socket.IO API

Both namespaces run `socketAuthMiddleware`. It reads the JWT from `socket.handshake.auth.token` or from the `token` cookie, and rejects the connection with `Authentication error: …` if the token is missing or invalid. On connect, each socket joins a private room `user:<userId>`.

Connect from a browser with `io("http://localhost:8800/notifications", { withCredentials: true })`.

### `/notifications`

| Event | Direction | Payload | Room / target |
|---|---|---|---|
| `notification:connected` | server → client | `{ message, userId, userType, timestamp }` | Connecting socket |
| `notification:unreadCount` | server → client | `{ count, timestamp }` | Connecting socket (count is a placeholder `0` for now) |
| `notification:new` | server → client | `{ id, type, title, message, data: { projectId, projectType, urgencyLevel }, timestamp }` | One user (`emitToUser`), `notification:<type>` rooms, or `userType:<role>` room |
| `notification:read` | client → server | `{ notificationId }` | Replies `notification:readSuccess`, then `notification:unreadCount` |
| `notification:readAll` | client → server | none | Replies `notification:readAllSuccess` |
| `notification:delete` | client → server | `{ notificationId }` | Replies `notification:deleteSuccess` |
| `notification:getUnreadCount` | client → server | none | Replies `notification:unreadCount` |
| `notification:subscribe` | client → server | `{ types: string[] }` e.g. `["instant", "urgency:high"]` | Socket joins `notification:<type>` rooms, replies `notification:subscribeSuccess` |
| `notification:unsubscribe` | client → server | `{ types: string[] }` | Socket leaves those rooms, replies `notification:unsubscribeSuccess` |

### `/messaging`

| Event | Direction | Payload | Room / target |
|---|---|---|---|
| `message:connected` | server → client | `{ message, userId, userType, timestamp }` | Connecting socket (also joins `user:<userId>`) |
| `message:userStatusChanged` | server → client | `{ userId, status: "online" \| "offline", timestamp }` | Whole namespace |
| `message:joinConversation` | client → server | `{ conversationId }` | Joins `conversation:<id>`, replies `message:joinedConversation`, broadcasts `message:userJoined` |
| `message:leaveConversation` | client → server | `{ conversationId }` | Leaves the room, replies `message:leftConversation`, broadcasts `message:userLeft` |
| `message:send` | client → server | `{ conversationId, message, attachments? }` | Broadcasts `message:new` to `conversation:<id>`, replies `message:sendSuccess` |
| `message:new` | server → client | `{ messageId, conversationId, senderId, senderName, message, attachments, timestamp, isRead }` | `conversation:<id>` |
| `message:typing` / `message:stopTyping` | client → server | `{ conversationId }` | Others in the room get `message:userTyping` / `message:userStoppedTyping` |
| `message:markAsRead` | client → server | `{ conversationId, messageId }` | Broadcasts `message:read` |
| `message:edit` | client → server | `{ conversationId, messageId, newMessage }` | Broadcasts `message:edited` |
| `message:delete` | client → server | `{ conversationId, messageId }` | Broadcasts `message:deleted` |
| `message:react` | client → server | `{ conversationId, messageId, reaction }` | Broadcasts `message:reaction` |
| `message:getMessages` | client → server | `{ conversationId, page?, limit? }` | Replies `message:messagesList` (empty until persistence lands) |
| `message:direct` / `message:newConversation` | server → client | message / conversation data | One user (server-side API for future use) |

---

## Data model

```mermaid
erDiagram
  CLIENT ||--o{ PROJECT : "posts (clientId)"
  PROJECT }o--o{ DEVELOPER : "assigned (developerId[])"
  PROJECT ||--o| MATCH_REQUEST : "matching state"
  MATCH_REQUEST }o--o{ DEVELOPER : "notified / accepted"
  CHATS ||--o{ MESSAGES : "messages[]"
  CHATS ||--o{ PROJECT_THREAD : "projectThreads[]"
  PROJECT ||--o{ PROJECT_THREAD : "discussed in"
```

| Model | Collection purpose | Notable fields |
|---|---|---|
| `Client` | Client accounts | `name`, unique lowercase `email`, bcrypt `password`, company profile (`company`, `companySize`, `industry`, `companyWebsite`, `address`), `projectsPosted[]`, `developersHired[]`, embedded `reviews[]`, `isVerified`, `keys` |
| `Developer` | Developer accounts | `skills[]`, `experience` (years), `hourlyRate`, `availibility` (`available` \| `busy` \| `offline`), `instantProjectsEnabled`, `portfolioUrl` / `githubUrl` / `linkedinUrl`, `projectsCompleted[]`, `reviews[]`, `isVerified`, `keys` |
| `Project` | Posted work | `title`, `description`, `clientId`, `projectType` (`direct` \| `listed` \| `instant`), `skillsRequired[]`, `budget {min,max}`, `durationEstimate`, `urgencyLevel` (`low` \| `medium` \| `high`), `status` (`pending` \| `in-progress` \| `completed` \| `on-hold`), `sowUrl`, `developerId[]`, `media[]` |
| `MatchRequest` | Matching workflow for a project *(model only, not used yet)* | `projectId`, `notifiedDevelopers[]`, `acceptedDevelopers[]`, `assignedDeveloper`, `status` (`pending` \| `in-review` \| `assigned` \| `expired`), `expiresAt`, indexes on `projectId`, `status` and `expiresAt` |
| `Chats` | One conversation per client/developer pair | `conversationId` in the form `<clientId>_._<devId>`, `messages[]`, `projectThreads[]` |
| `Messages` | Chat messages *(schema ready, not written yet)* | `message`, `senderId`, `taggedMessageId` (replies), `attachments[]` |
| `ProjectThread` | Per-project sub-thread inside a chat | `projectId`, `projectTitle`, `status` (`pending` \| `active` \| `completed`), `lastMessageId` |

Shared sub-schemas (`models/shared.model.ts`): `mediaSchema`, `reviewSchema` (rating 1–5), `keysSchema`, `attachment`.

`GET /clients/connected-devs` finds the client's chats with a regex on `conversationId` (`^<clientId>_._` or `_._<clientId>$`), pulls out the other party's id, and returns those developers paginated, without `password`, `keys`, `isVerified` or `instantProjectsEnabled`.

---

## Authentication and email verification

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant FE as React client
  participant API as Express API
  participant DB as MongoDB
  participant M as SMTP

  U->>FE: Sign up as client or developer
  FE->>API: POST /auth/client-register or /auth/dev-register
  API->>API: Zod registerSchema, bcrypt hash, generate keys
  API->>DB: Create user with isVerified false
  API-->>FE: 201 Created and Set-Cookie token (httpOnly, 7 days)
  API-)M: Verification email with FRONTEND_URL/verify-email/signed-token
  U->>FE: Opens link from inbox
  FE->>API: PUT /common/verify-email?token=signed-token
  API->>API: jwt.verify then read userType
  API->>DB: Set isVerified true
  API-->>FE: 200 OK and new token cookie with isVerified true
  FE->>API: GET /auth/verify on every protected route
  API-->>FE: isAuthenticated and user
```

- **Token:** `jsonwebtoken` signed with `JWT_SECRET`. Payload `{ id, email, userType, isVerified }`. Lifetime comes from `JWT_EXPIRES_IN` (default `7d`).
- **Cookie:** `token`, `httpOnly`, `secure` when `NODE_ENV=production`, `sameSite: "lax"`, `path: "/"`, `maxAge` 7 days.
- **Middleware:** `authenticate` reads the token from the cookie (or `Bearer` header as a fallback), verifies it, checks the user still exists in the right collection, and sets `req.user`. `authenticateClient` and `authenticateDeveloper` add a role check and return `403` for the wrong role.
- **Verification links** are JWTs too: 24 h for clients, 15 min for developers (the email template says 24 h in both cases, see limitations).
- **Login errors are generic** ("Invalid email or password"), so the API does not reveal which emails are registered.

---

## Key management (libsodium + AES-256-GCM)

`utils/generateKeys.ts` and `utils/encryptMessage.ts` prepare for **end-to-end encrypted messaging**. At registration each user gets:

| Key | Generated with | Stored as |
|---|---|---|
| Public key | `sodium.crypto_kx_keypair()` (X25519 key exchange) | Hex string |
| Private key | Same key pair | AES-256-GCM ciphertext `{ iv, encryptedMessage, tag }` |
| Root key | `crypto_secretstream_xchacha20poly1305_keygen()` (symmetric) | AES-256-GCM ciphertext `{ iv, encryptedMessage, tag }` |

The wrapping key for the private and root keys is built from the server-side `CREDENTIALS` secret spliced with the user's email, then sliced to 32 bytes. The keys are not used by the messaging handler yet. The roadmap covers wiring them into message encryption and replacing the string splice with a real KDF (HKDF / scrypt).

---

## Validation and error handling

**Validation:** `utils/validation.schemas.ts` (Zod 4)

| Schema | Rules |
|---|---|
| `emailSchema` | Valid email, lowercased, trimmed |
| `passwordSchema` | 8+ chars, at least one uppercase, lowercase, digit, and special character from `@$!%*?&#` |
| `nameSchema` | 2–100 chars, trimmed |
| `registerSchema` / `loginSchema` | `{ name, email, password }` / `{ email, password }` |

`postProject` checks that `title`, `description` and `projectType` are present, and Mongoose enforces the enums and required fields.

**Errors:** `middlewares/errorHandler.ts`

Controllers wrapped in `asyncHandler` forward rejected promises to one global handler. It maps errors to safe, generic messages:

| Error | HTTP | Message |
|---|---|---|
| `ZodError` | 400 | Invalid input data |
| Mongo duplicate key (`11000`) | 409 | This email is already registered |
| `JsonWebTokenError` / `TokenExpiredError` | 401 | Invalid / expired authentication token |
| Mongoose `ValidationError` | 400 | Invalid data provided |
| Mongoose `CastError` | 400 | Invalid data format |
| Anything else | `err.statusCode` or 500 | Generic message. The stack is attached only in development |

---

## Project structure

```text
dev-palace-server/
├── src/
│   ├── index.ts                         # HTTP server, Express middleware, Socket.IO bootstrap, graceful shutdown
│   ├── config/
│   │   ├── env.config.ts                # Typed env access (port, Mongo URI, JWT secret/expiry)
│   │   └── socket.config.ts             # Socket.IO CORS, ping and transport options, namespace constants
│   ├── db/db.ts                         # Mongoose connection
│   ├── routes/
│   │   ├── index.ts                     # Mounts /auth, /clients, /common under /dev-palace
│   │   ├── authRoutes.ts                # Register / login / verify / logout
│   │   ├── clients/                     # Client-only GET + POST routers
│   │   └── shared/                      # Routes for both roles (projects feed, email verification)
│   ├── controllers/
│   │   ├── userAuth.ts                  # Register, login, session check, logout for both roles
│   │   ├── clients/
│   │   │   ├── get/                     # getConnectedDevs, getProfile (stub)
│   │   │   ├── post/postProject.ts      # Create project + match + notify
│   │   │   ├── put/putProject.ts        # Update project + re-match + notify (not routed yet)
│   │   │   └── utils/projectController.util.ts  # Matching pipeline + notification builder
│   │   └── shared/
│   │       ├── get/getProjects.ts       # $facet-paginated project feed
│   │       └── put/verifyEmail.ts       # Email verification + cookie refresh
│   ├── middlewares/
│   │   ├── auth.middleware.ts           # authenticate, authenticateClient, authenticateDeveloper
│   │   └── errorHandler.ts              # Global error mapper + asyncHandler
│   ├── models/                          # Mongoose schemas (client, developer, project, matchRequest, chats, messages, projectThreads, shared)
│   ├── socket/
│   │   ├── SocketManager.ts             # Singleton owning the io server and namespace handlers
│   │   ├── base/BaseSocketHandler.ts    # Abstract handler: auth, user map, emit helpers
│   │   ├── handlers/
│   │   │   ├── NotificationHandler.ts   # /notifications namespace
│   │   │   └── MessagingHandler.ts      # /messaging namespace
│   │   └── middlewares/socketAuth.middleware.ts  # JWT auth for sockets (+ optional guest mode)
│   ├── types/                           # Shared TypeScript interfaces
│   └── utils/
│       ├── apiResponse.ts               # Consistent JSON response helpers
│       ├── jwt.util.ts                  # Sign / verify tokens, cookie helpers
│       ├── email.util.ts                # Nodemailer transport + HTML verification template
│       ├── sendVerificationEmail.ts     # Token + email helper used by both signups
│       ├── generateKeys.ts              # libsodium key pair + root key
│       ├── encryptMessage.ts            # AES-256-GCM wrapper
│       ├── chat.util.ts                 # conversationId parsing helpers
│       └── validation.schemas.ts        # Zod schemas
├── MANAGE_DEVS_IMPLEMENTATION.md        # API contract for the client's "Manage Developers" feature
├── .env.example
├── package.json
└── tsconfig.json
```

---

## Getting started

### Prerequisites

- **Node.js 18+** (Express 5 minimum, Node 20 LTS recommended)
- **MongoDB** 6+ running locally, or a MongoDB Atlas connection string
- An **SMTP account** for verification emails (for example a Gmail app password, Mailtrap or Ethereal)

### Environment variables

Copy the template and fill it in:

```bash
cp .env.example .env
```

| Variable | In `.env.example` | Required | Description |
|---|:---:|:---:|---|
| `PORT` | yes | no | HTTP + Socket.IO port (default `8800`) |
| `DEV_PALACE_MONGO_URL` | yes | yes | MongoDB connection string |
| `JWT_SECRET` | yes | yes | Secret for session and verification tokens. Falls back to an insecure default if unset |
| `JWT_EXPIRES_IN` | yes | no | Session token lifetime, e.g. `7d` |
| `CREDENTIALS` | yes | yes | Server-side secret used to wrap each user's private and root keys. Use a long random string (at least 40 characters) |
| `NODE_ENV` | no | no | `production` turns on `secure` cookies. `development` includes error details in responses |
| `FRONTEND_URL` | no | yes | Base URL used in verification links. Set it to `http://localhost:5173` for the Vite dev server (the code defaults to port 3000) |
| `EMAIL_HOST` | no | no | SMTP host (default `smtp.gmail.com`) |
| `EMAIL_PORT` | no | no | SMTP port (default `587`, STARTTLS) |
| `EMAIL_USER` | no | yes | SMTP username, also used as the sender address |
| `EMAIL_PASSWORD` | no | yes | SMTP password or app password |
| `EMAIL_FROM_NAME` | no | no | Sender display name (default `Dev Palace`) |

### Install and run

Lockfiles are gitignored, so use either npm or Yarn.

```bash
git clone https://github.com/MDDANISH2001/dev-palace-server.git
cd dev-palace-server
npm install          # or: yarn

npm run dev          # nodemon + ts-node, reloads on change → http://localhost:8800
```

```bash
npm run build        # tsc → ./dist
npm start            # node dist/index.js
```

Check that it is running:

```bash
curl http://localhost:8800/ping           # {"message":"pong"}
curl http://localhost:8800/socket-status  # connected socket counts
```

Then start the [client](https://github.com/MDDANISH2001/dev-palace-client) with `VITE_API_BASE_URL=http://localhost:8800/dev-palace` and `VITE_SOCKET_URL=http://localhost:8800`.

| Script | Command | What it does |
|---|---|---|
| `dev` | `nodemon --exec ts-node ./src/index.ts` | Development server with auto-reload |
| `build` | `tsc` | Compile TypeScript to `dist/` |
| `start` | `node dist/index.js` | Run the compiled build |
| `lint` | `eslint . --ext .ts` | Lint (needs an ESLint flat config, see roadmap) |

---

## Screenshots

<!--
  The backend has no UI. Capture and save these into docs/:
  1. docs/api-post-project.png – Postman/Insomnia showing POST /clients/post-project returning 201 with matchedDeveloperCount
  2. docs/socket-notification.png – the client's notification bell (or a socket.io admin/devtools view) receiving notification:new
  3. docs/verification-email.png – the "Welcome to Dev Palace" verification email in an inbox
  Note: docs/ is currently in .gitignore. Remove that line (or use another folder such as assets/) before committing images.
-->

| Create project (REST) | Real-time notification | Verification email |
|---|---|---|
| ![POST /clients/post-project response](docs/api-post-project.png) | ![notification:new received by a developer](docs/socket-notification.png) | ![Verification email](docs/verification-email.png) |

---

## Roadmap and known limitations

These are taken from the current code (TODO comments, stubs and unmounted routes).

**Features in progress**
- [ ] **Persist chat:** `MessagingHandler` relays events live, but every write (`Messages`, read receipts, edits, deletes, reactions, history) is a `TODO`. `message:getMessages` returns an empty list.
- [ ] **Notification storage:** there is no `Notification` model yet, so unread counts are always `0` and read/delete only acknowledge.
- [ ] **Match requests:** use the `MatchRequest` model for accept/reject/assign with `expiresAt`, and open a `Chats` + `ProjectThread` when a developer is assigned.
- [ ] Mount `PUT /clients/project/:id` for the existing `putProject` controller, with an ownership check.
- [ ] Implement `GET /clients/get-profile` (currently a stub).
- [ ] Endpoints the client already calls: `GET /clients/search-dev`, public `GET /common/profile/:devId` (contract in [MANAGE_DEVS_IMPLEMENTATION.md](MANAGE_DEVS_IMPLEMENTATION.md)), `POST /projects/analyze-skills`, `POST /projects/estimate-budget`, `POST /projects/generate-sow`, `GET /clients/stats`.
- [ ] Enable the developer router (`authenticateDeveloper` is ready): profile updates, availability, `instantProjectsEnabled`.
- [ ] Encrypt chat messages with the per-user X25519 / XChaCha20 keys.

**Known issues**
- `sendNotificationToUserType("developer", …)` emits to the `userType:developer` room, but sockets never join that room. Only direct (`user:<id>`) and subscribed (`notification:<type>`) deliveries reach anyone. Fix: join `userType:<role>` in `NotificationHandler.onConnectionSuccess`.
- `BaseSocketHandler` keeps one socket per user (`Map<userId, Socket>`), so the most recent tab wins. `emitToUser` should target the `user:<id>` room instead.
- `devLogin` leaves `isVerified` out of the JWT, so `/auth/verify` reports it as `undefined` for developers after login.
- The developer verification token lasts 15 min while the email says 24 h.
- `post-project` is mounted with `router.use`, so it answers any HTTP method. It should be `router.post`.
- The request body for `post-project` is passed straight to `Project.create`. It needs a Zod schema and a field whitelist (e.g. so `status` and `developerId` cannot be set freely).
- CORS reflects any origin with `credentials: true`. Restrict it to `FRONTEND_URL` before deploying.
- `helmet` and `compression` are installed but not registered. There is no rate limiting on the auth routes yet.
- The key-wrapping secret is a string splice of `CREDENTIALS` + email, not a KDF. Move to HKDF/scrypt with a per-user salt.
- The `lint` script uses `--ext`, which ESLint 9 flat config does not support, and the repo has no `eslint.config.js`.
- No automated tests yet (`npm test` is a placeholder). Next step: Jest/Vitest + Supertest + mongodb-memory-server.

---

## Design notes

- [MANAGE_DEVS_IMPLEMENTATION.md](MANAGE_DEVS_IMPLEMENTATION.md): API contract for connected developers, developer search and public developer profiles.
- Client-side design notes in the frontend repo: [SOCKET_ARCHITECTURE.md](https://github.com/MDDANISH2001/dev-palace-client/blob/main/SOCKET_ARCHITECTURE.md) (socket lifecycle, auth, reconnection) and [PROJECT_FORM_GUIDE.md](https://github.com/MDDANISH2001/dev-palace-client/blob/main/PROJECT_FORM_GUIDE.md) (multi-step project form and the AI endpoints it expects).

---

## Author

**MD Danish**: Full-stack developer

[![GitHub](https://img.shields.io/badge/GitHub-MDDANISH2001-181717?logo=github)](https://github.com/MDDANISH2001)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-MD%20Danish-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/md-danish-8366b4223/)

If this project is useful or interesting to you, a star on the repo is appreciated.
