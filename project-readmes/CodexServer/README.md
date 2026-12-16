<div align="center">

# Codex Server

**The real-time backend for Codex Chat: REST auth and chat history, Socket.IO message delivery, and per-user key provisioning with libsodium.**

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socketdotio&logoColor=white)](https://socket.io/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8.9-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![libsodium](https://img.shields.io/badge/libsodium--wrappers-0.7.15-5A2D82)](https://github.com/jedisct1/libsodium.js)
[![JWT](https://img.shields.io/badge/JWT-jsonwebtoken_9-000000?logo=jsonwebtokens&logoColor=white)](https://github.com/auth0/node-jsonwebtoken)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](#license)

[Live app](https://codexchat.netlify.app/) · [Client repo (CodexClient)](https://github.com/MDDANISH2001/CodexClient) · [API reference](#rest-api) · [Socket events](#socket-events)

</div>

---

## Overview

Codex Server is the Node.js/Express backend behind **Codex Chat**, a WhatsApp-style messenger with one-to-one chats and group chats. It handles registration and login (bcrypt + JWT), keeps conversation history in MongoDB, and relays messages in real time over Socket.IO rooms. Every message sent over the socket is saved before it is broadcast, so history and live delivery always match.

When a user registers or a group is created, the server generates a libsodium key pair and a symmetric root key and stores them wrapped with AES-256-GCM. This key material lays the groundwork for end-to-end encryption. **Message payloads themselves are not encrypted yet.** See [Security notes](#security-notes-and-threat-model) for the exact current state.

## Features

- **Account system**: registration with duplicate-email check, bcrypt password hashing (cost 10), and login that returns a 1-hour JWT carrying `userId`, `email`, `userName` and `profilePic`.
- **JWT-protected REST API**: an `authMiddleware` checks the `Authorization: Bearer <token>` header and loads the user from MongoDB on every protected call.
- **Direct (1:1) chats**: conversations are keyed by a deterministic id, the two user ids sorted and joined with `_._`. Both sides compute the same room id without asking the server.
- **Group chats**: create groups with admin and member roles, list the groups a user belongs to (including groups they left but haven't deleted), and fetch group history with sender profiles attached.
- **Real-time delivery**: Socket.IO rooms (`join_room` / `leave_room`). `send_message` writes the message to MongoDB first, then broadcasts `receive_message` to the room, so the sender's own copy comes back as the delivery confirmation.
- **One persistence path**: socket messages and the REST fallback (`PUT /manageDirectChats`, `PUT /manageGroupChats`) both go through the same `messagePersistence` helpers.
- **Per-user and per-group key provisioning**: a `crypto_kx_keypair()` key pair and a `crypto_secretstream_xchacha20poly1305_keygen()` root key, generated with libsodium and stored AES-256-GCM-wrapped.
- **CORS allow-list**: only the configured client origin (`BASE_URL`) is accepted for HTTP and WebSocket traffic. The socket runs on the `websocket` transport only.

## Architecture

```mermaid
flowchart LR
    subgraph Client["CodexClient (React SPA)"]
        UI["UI + Zustand stores"]
        RQ["React Query + Axios"]
        SIO_C["socket.io-client"]
    end

    subgraph Server["CodexServer (Node.js)"]
        CORS["CORS allow-list (BASE_URL)"]
        ROUTER["Express router /codexServer"]
        AUTH["authMiddleware (JWT)"]
        CTRL["Controllers"]
        SIO_S["Socket.IO server"]
        PERSIST["messagePersistence"]
        KEYS["generateKeys (libsodium) + encryptMessage (AES-256-GCM)"]
    end

    DB[("MongoDB")]

    RQ -- "HTTPS + Bearer JWT" --> CORS --> ROUTER
    ROUTER -- "/login, /register" --> CTRL
    ROUTER -- "protected routes" --> AUTH --> CTRL
    CTRL -- "register / create group" --> KEYS
    CTRL --> PERSIST
    SIO_C -- "join_room, leave_room, send_message" --> SIO_S
    SIO_S --> PERSIST
    SIO_S -- "receive_message (room broadcast)" --> SIO_C
    PERSIST --> DB
    CTRL --> DB
```

### Message lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant A as Alice (client)
    participant S as Codex Server
    participant DB as MongoDB
    participant B as Bob (client)

    A->>S: emit join_room(conversationId)
    B->>S: emit join_room(conversationId)
    A->>S: emit send_message { roomId, chatType, message, senderId }
    S->>DB: Messages.create({ message, userId })
    S->>DB: push message _id into DirectChats.sharedInfo or GroupChat.messages
    S-->>A: receive_message(savedMessage)
    S-->>B: receive_message(savedMessage)
    Note over S,DB: On failure, only the sender gets message_error
```

## How the cryptography works today

All key handling happens **on the server** in this version. The flow at registration (group creation is the same, with the group `_id` in place of the email):

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant S as Codex Server
    participant L as libsodium-wrappers
    participant N as Node crypto
    participant DB as MongoDB

    C->>S: POST /register { username, email, password, phone? }
    S->>S: bcrypt.hashSync(password, 10)
    S->>L: crypto_kx_keypair()
    L-->>S: { publicKey, privateKey } (X25519)
    S->>L: crypto_secretstream_xchacha20poly1305_keygen()
    L-->>S: 32-byte root key (hex)
    S->>S: derive wrapping key = slices of CREDENTIALS + email
    S->>N: createCipheriv("aes-256-gcm") on privateKey and rootKey
    N-->>S: { iv, encryptedMessage, tag } x2
    S->>DB: User { ..., keys: { publicKey, privateKey: wrapped, rootKey: wrapped } }
    Note over S,DB: The server can rebuild the wrapping key from env + email,<br/>so it can unwrap these keys at any time
```

What each piece does:

| Primitive | Where | Purpose |
| --- | --- | --- |
| `crypto_kx_keypair()` | `src/utils/generateKeys.ts` | X25519 key-exchange key pair per user and per group. The public key is stored as hex. |
| `crypto_secretstream_xchacha20poly1305_keygen()` | `src/utils/generateKeys.ts` | 256-bit symmetric "root key" per user and per group, meant for future message encryption. |
| `aes-256-gcm` (Node `crypto`) | `src/utils/encryptMessage.ts` | Wraps the private key and root key at rest. It stores a random 16-byte IV, the ciphertext and the GCM auth tag. |
| `bcryptjs` (cost 10) | `src/utils/hashPswd.ts` | Password hashing and verification. |

What it does **not** do yet:

- No libsodium call encrypts or decrypts a message. `crypto_kx_client_session_keys`, `crypto_box_*` and `crypto_secretstream_*_push/pull` are never called. `send_message` stores and broadcasts the `message` field exactly as the client sent it.
- Private keys are generated on the server and never reach a client in a usable form. The client has no code that unwraps or uses them.

## REST API

Base path: **`/codexServer`**. Protected routes need `Authorization: Bearer <JWT>`.

| Method | Path | Auth | Request | Purpose |
| --- | --- | :---: | --- | --- |
| `POST` | `/login` | No | body `{ email, password }` | Checks the password with bcrypt and returns `{ authToken, message }`. The JWT expires in 1h. |
| `POST` | `/register` | No | body `{ username, email, password, phone? }` | Creates the user, hashes the password and provisions keys (see above). |
| `GET` | `/usersDetails` | Yes | query `emails` or `userId` (single value or array) | Looks users up by email or id and returns `_id, username, profilePic`. A single-item lookup also returns `keys`. |
| `GET` | `/fetchDirectChatLists` | Yes | query `userId` | Lists the user's 1:1 conversations, with the other participant's profile, `keys` and `conversationId`. |
| `GET` | `/fetchDirectMessages` | Yes | query `conversationId` | Returns every message in a direct conversation. |
| `GET` | `/fetchGroupChatLists` | Yes | query `userId` | Returns the groups where the user is active, or inactive without having deleted the group (`groupName, keys, groupProfile, _id`). |
| `GET` | `/fetchGroupMessages` | Yes | query `groupId` | Returns `{ messages: [{ _id, text, userId, createdAt }], users: { [id]: { username, keys, profilePic } } }`. |
| `PUT` | `/manageDirectChats` | Yes | query `convoId`, body `{ messageObj }` | REST fallback that saves a direct message and creates the conversation if it doesn't exist. |
| `PUT` | `/manageGroupChats` | Yes | body `{ groupDetails }` **or** query `groupId` + body `{ messageObj }` | Creates a group (with provisioned keys), or saves a group message. |

## Socket events

The Socket.IO server shares the HTTP server and port, accepts only the `websocket` transport, and only allows the `BASE_URL` origin.

| Event | Direction | Payload | Behaviour |
| --- | --- | --- | --- |
| `join_room` | client to server | `roomId: string`, optional ack callback | Joins the room (a direct `conversationId` or a group `_id`). Calls `ack(true)` if the client passed a callback. |
| `leave_room` | client to server | `roomId: string` | Leaves the room. |
| `send_message` | client to server | `{ roomId, chatType: "direct" \| "group", message, senderId }` | Saves the message, then broadcasts it to the room. |
| `receive_message` | server to room | Saved `Messages` document: `{ _id, message, userId, taggedMessage, attachments, createdAt, updatedAt }` | Sent to every socket in the room, including the sender. |
| `message_error` | server to sender | `{ message: "Could not send message" }` | Sent when saving fails, for example because the group doesn't exist. |

## Data model

```mermaid
erDiagram
    USER ||--o{ MESSAGES : "authors (userId)"
    DIRECTCHATS ||--o{ MESSAGES : "sharedInfo[] = message ids"
    GROUPCHAT ||--o{ MESSAGES : "messages[] = message ids"
    GROUPCHAT ||--o{ GROUP_USER : "activeUsers[]"
    GROUPCHAT ||--o{ LEFT_USER : "inactiveUsers[]"
    USER ||--|| KEYS : "keys"
    GROUPCHAT ||--|| KEYS : "keys"

    USER {
        string username
        string email "unique"
        string password "bcrypt hash"
        number phone "optional"
        string profilePic
        array attachments
    }
    KEYS {
        string publicKey "hex, unique"
        object privateKey "iv, encryptedMessage, tag"
        object rootKey "iv, encryptedMessage, tag"
    }
    DIRECTCHATS {
        string conversationId "idA_._idB (sorted)"
        array sharedInfo "message ids"
    }
    GROUPCHAT {
        string groupName
        string groupProfile
        array messages "message ids"
    }
    GROUP_USER {
        string userId
        boolean isAdmin
    }
    LEFT_USER {
        string userId
        boolean groupDeleted
    }
    MESSAGES {
        string message "stored as sent"
        string userId
        string taggedMessage
        array attachments "title, docUrl"
    }
```

Every schema has `timestamps: true` (`createdAt` / `updatedAt`). There is also a `Calls` model (`callerId`, `recipientId`, `callStatus`, `mediaType`, `callTime`, `startTime`, `endTime`, `roomId`), but no routes use it yet.

## Project structure

```text
CodexServer/
├── src/
│   ├── index.ts                 # Express app, CORS, Socket.IO server and event handlers, bootstrap
│   ├── config/
│   │   └── db.ts                # Mongoose connection (exits the process on failure)
│   ├── routes/
│   │   └── chatRoutes.ts        # All REST routes under /codexServer
│   ├── middleware/
│   │   └── authMiddleware.ts    # Bearer JWT check, attaches req.user
│   ├── controllers/
│   │   ├── userRegister.ts      # Sign-up, bcrypt hashing, key provisioning
│   │   ├── userLogin.ts         # Password check, JWT issue
│   │   ├── getUser.ts           # Look up users by email or id
│   │   ├── directChatControllers/   # 1:1 chat list, history, REST send
│   │   └── groupChatControllers/    # Group create, list, history, REST send (+ stubs for admin actions)
│   ├── models/                  # Mongoose schemas: User, DirectChats, GroupChat, Messages, Calls, shared Keys/Attachment
│   ├── types/                   # TypeScript interfaces mirroring the models
│   └── utils/
│       ├── generateKeys.ts      # libsodium: crypto_kx_keypair, secretstream keygen
│       ├── encryptMessage.ts    # AES-256-GCM key wrapping (Node crypto)
│       ├── hashPswd.ts          # bcryptjs hash / compare
│       └── messagePersistence.ts# Shared "save message + link to conversation" logic
├── .env.example
├── tsconfig.json
└── package.json
```

## Getting started

### Prerequisites

- **Node.js 18+** (types target Node 22)
- **Yarn** (the repo ships a `yarn.lock`)
- A **MongoDB** instance, local or MongoDB Atlas

### Environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | Required | Description |
| --- | :---: | --- |
| `BASE_URL` | Yes | Origin of the client app, e.g. `http://localhost:5173`. This is the only origin allowed by CORS and by the Socket.IO server. |
| `PORT` | No | Port for the HTTP and WebSocket server. Defaults to `5000`. It must match `VITE_API_URL` in the client. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify auth tokens. Use a long random value. |
| `CREDENTIALS` | Yes | Server-side secret used to derive the AES-256-GCM wrapping keys for stored private keys and root keys. Use **at least 37 ASCII characters**, because the code slices fixed offsets from it. Changing it later makes existing wrapped keys unrecoverable. |

### Install and run

```bash
git clone https://github.com/MDDANISH2001/CodexServer.git
cd CodexServer
yarn install

# development (tsx watch, hot reload)
yarn dev

# production build (outputs to ./dist)
yarn build
node dist/index.js
```

Then point the [client](https://github.com/MDDANISH2001/CodexClient) at it with `VITE_API_URL=http://localhost:<PORT>`.

## Security notes and threat model

Codex is a learning project working toward end-to-end encryption. This section describes the **current code** as it is.

**What is protected today**

- Passwords are stored only as bcrypt hashes (cost 10) and never returned by the API.
- Protected REST routes need a valid, unexpired JWT, and the token's user must still exist.
- Stored private keys and root keys are encrypted at rest with AES-256-GCM and a random IV, so the GCM tag catches tampering.
- CORS and Socket.IO both allow only the configured client origin.

**Current limitations, stated plainly**

1. **Messages are not end-to-end encrypted.** Message text travels over the socket (TLS only, in production) and is stored in MongoDB exactly as sent. Anyone with database or server access can read it.
2. **The server generates and can recover every private key.** The wrapping key comes from `CREDENTIALS` plus the user's email (or group id). Whoever controls the server environment can unwrap any key, and one leaked `CREDENTIALS` value exposes all of them.
3. **Key derivation is weak.** The wrapping key is a raw 32-character slice of a string, not the output of a KDF such as Argon2 or HKDF, and it is mostly predictable apart from the secret.
4. **Wrapped keys are sent to other users.** `/usersDetails`, `/fetchDirectChatLists`, `/fetchGroupChatLists` and `/fetchGroupMessages` return the full `keys` object, encrypted private and root keys included, not just the public key.
5. **The socket is unauthenticated.** Any client can `join_room` any room id and `send_message` with any `senderId`, so it can impersonate users and read rooms it isn't part of.
6. **Authorization is missing on REST.** Routes trust the `userId`, `conversationId` and `groupId` sent in the request instead of the JWT identity, and there are no membership checks on group or direct history (IDOR). `fetchDirectChatLists` also passes `userId` straight into a `$regex`.
7. **User enumeration.** Login responds differently for "User not found" and a wrong password.
8. **Sessions** are a single 1-hour JWT with no refresh or revocation. The client stores it in `localStorage`.
9. **No rate limiting, input validation or request size limits.**

## Roadmap

- [ ] **Real E2EE**: generate key pairs **on the client** with libsodium, upload only public keys, and encrypt messages with `crypto_box_easy` (1:1) or a per-group key distributed with `crypto_box_seal`, so the server only stores ciphertext.
- [ ] Stop sending wrapped private and root keys to other users. Expose public keys only.
- [ ] Authenticate Socket.IO connections with the JWT, take `senderId` from the token, and check room membership on `join_room`.
- [ ] Take identity from `req.user` on every route and add conversation and group membership checks.
- [ ] Group admin actions: rename or update the group, add or remove members, promote admins (the `changeGroupDetails.ts` and `changeUserAccess.ts` stubs).
- [ ] Calls: REST and signalling on top of the existing `Calls` model (WebRTC).
- [ ] Attachments (the schema already supports `{ title, docUrl }`).
- [ ] Message pagination, read receipts (`messageSeen`) and typing indicators.
- [ ] Input validation (e.g. zod), rate limiting, helmet, refresh tokens.
- [ ] A `start` script, Dockerfile, tests and CI.
- [ ] Clean up unused dependencies (`axios`, `crypto-ts`, `prop-types`, and the `http` placeholder package).

## Screenshots

<!-- Capture these from the live app (https://codexchat.netlify.app/) and save them under docs/ in this repo. -->

<!-- Screenshot: browser DevTools > Network > WS tab showing join_room / send_message / receive_message frames -->
![Socket.IO frames in DevTools](docs/screenshot-socket-frames.png)

<!-- Screenshot: MongoDB Compass (or Atlas) showing a users document with the keys object (blur the email) -->
![User document with provisioned keys](docs/screenshot-user-keys.png)

## Author

**MD Danish**: full-stack developer

- GitHub: [@MDDANISH2001](https://github.com/MDDANISH2001)
- LinkedIn: [md-danish-8366b4223](https://www.linkedin.com/in/md-danish-8366b4223/)

## License

Released under the MIT License (as declared in `package.json`).
