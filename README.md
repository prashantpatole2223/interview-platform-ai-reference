# InterviewHub — Real-Time Interview Platform

A full-stack, production-quality real-time interview platform built with **React (JavaScript)** on the frontend and **Node.js / Express / MongoDB / Socket.IO / WebRTC** on the backend.

Interviewers can create a room, share a code or link, and hold a live video interview with real-time chat — all in the browser, with no plugins or installs.

---

## Tech Stack

**Frontend:** React, JavaScript, Tailwind CSS, React Router, Axios, React Hooks, Context API, Vite
**Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.IO, WebRTC (signaling), JWT (access + refresh tokens), RBAC

No TypeScript, no Next.js, no Redux, no Docker, no microservices — a deliberately simple, understandable stack.

---

## Project Structure

```
interview-platform/
├── backend/
│   ├── config/          # DB connection
│   ├── models/          # Mongoose schemas: User, Room, Message, RefreshToken
│   ├── middleware/       # auth (protect/authorize), error handling, validation
│   ├── controllers/      # request handlers
│   ├── routes/           # Express routers
│   ├── services/         # token generation/verification, room code generation
│   ├── sockets/          # Socket.IO: chat + WebRTC signaling
│   ├── validators/       # plain-function input validation
│   ├── utils/             # ApiError, asyncHandler, generateRoomCode
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/    # Navbar, VideoTile, ChatPanel, ControlsBar, ParticipantsList, RoomCard, LoadingSpinner, ErrorMessage
    │   ├── pages/          # Home, Login, Signup, Dashboard, CreateRoom, JoinRoom, YourRooms, InterviewRoom, Profile, NotFound
    │   ├── layouts/         # MainLayout (with navbar), AuthLayout
    │   ├── context/         # AuthContext, SocketContext
    │   ├── hooks/            # useAuth, useSocket, useWebRTC, useChat
    │   ├── services/         # api.js (Axios instance), authService, roomService
    │   ├── routes/            # AppRoutes, ProtectedRoute
    │   └── utils/             # constants
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── .env.example
```

---

## Features

- **Authentication:** signup, login, logout, JWT access tokens + httpOnly-cookie refresh tokens with rotation, protected routes, RBAC (`candidate` / `interviewer` / `admin`)
- **Dashboard:** stats, quick actions, recent rooms
- **Rooms:** create room (auto-generated unique code), join by code/link, "Your Rooms" with filters, invalid/ended-room handling
- **Real-time chat:** Socket.IO, persisted to MongoDB, typing indicators
- **Video calling:** WebRTC peer-to-peer video/audio, Socket.IO signaling (offer/answer/ICE), camera/mic toggles, leave call, camera/mic permission error handling, peer connect/disconnect handling
- **Robust UX states:** loading, API errors, invalid room, unauthorized, empty states, failed permissions, socket disconnection

---

## 1. Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

---

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set real values, especially `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (use long random strings), and `MONGO_URI` if not using the local default.

Start MongoDB locally (if not already running), e.g.:

```bash
mongod --dbpath /path/to/your/data/db
```

Run the backend:

```bash
npm run dev     # development, with nodemon
# or
npm start       # production
```

The API will run on `http://localhost:5000` by default.

---

## 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

`.env` already points to `http://localhost:5000/api` and `http://localhost:5000` for the API and Socket.IO server — adjust if your backend runs elsewhere.

Run the frontend:

```bash
npm run dev
```

The app will run on `http://localhost:5173` by default.

Build for production:

```bash
npm run build
npm run preview   # serve the production build locally to verify
```

---

## 4. Using the App

1. Open `http://localhost:5173`, sign up for an account (choose "interviewer" or "candidate").
2. From the Dashboard, click **Create room** (as an interviewer) to get a unique room code and shareable link.
3. Share the code/link with a candidate — they sign up/log in and use **Join with code** (or open the link directly).
4. Both users land on the Interview Room page: allow camera/microphone access, and you'll see each other's video, can chat in real time, and use the mic/camera/leave controls.
5. The host can **End room** to mark it as ended for everyone.

---

## 5. Environment Variables Reference

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Frontend origin, used for CORS and Socket.IO CORS |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Secret used to sign short-lived access tokens |
| `JWT_REFRESH_SECRET` | Secret reserved for future use / defense-in-depth (refresh tokens themselves are opaque random strings stored in MongoDB, not JWTs) |
| `JWT_ACCESS_EXPIRES_IN` | e.g. `15m` |
| `JWT_REFRESH_EXPIRES_IN` | e.g. `7d` |
| `REFRESH_TOKEN_COOKIE_NAME` | Name of the httpOnly cookie storing the refresh token |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL for REST API calls |
| `VITE_SOCKET_URL` | Base URL for the Socket.IO connection |

---

## 6. How Authentication Works

- On signup/login, the backend returns a short-lived **access token** (JWT) in the JSON response, and sets a long-lived **refresh token** as an httpOnly cookie (scoped to `/api/auth`).
- The frontend stores the access token in `localStorage` and attaches it as a `Bearer` token on every request via an Axios request interceptor.
- If a request fails with `401`, an Axios response interceptor automatically calls `POST /api/auth/refresh` (which reads the httpOnly cookie), obtains a new access token, and retries the original request — so the user is only logged out if the refresh token itself is invalid or expired.
- Refresh tokens are stored server-side (MongoDB, with a TTL index) so they can be revoked on logout ("logout" = revoke the current refresh token) rather than trusted indefinitely.
- `middleware/auth.js` exposes `protect` (require a valid access token) and `authorize(...roles)` (RBAC) for use on any route.

---

## 7. How Real-Time Chat & WebRTC Work

- `backend/sockets/index.js` authenticates every socket connection using the same access token from the REST API (`socket.handshake.auth.token`).
- `sockets/chatSocket.js` handles room presence (`room:join` / `room:leave`), persists messages to MongoDB, and broadcasts them (`chat:message`), plus typing indicators (`chat:typing`).
- `sockets/webrtcSocket.js` is pure signaling: it never sees actual audio/video, only forwards SDP offers/answers and ICE candidates between two specific socket IDs so the browsers can establish a direct peer-to-peer `RTCPeerConnection`.
- On the frontend, `hooks/useWebRTC.js` owns `getUserMedia`, creates one `RTCPeerConnection` per remote participant, and wires up all signaling events; `hooks/useChat.js` owns chat history loading + real-time messages/typing.

---

## 8. Notes & Limitations

- WebRTC uses public STUN servers only. For interviews across restrictive corporate networks/NATs, you would add a TURN server (e.g. coturn) to `ICE_SERVERS` in `frontend/src/hooks/useWebRTC.js`.
- This is a mesh-based (peer-to-peer) video call design, well-suited for 1:1 or small-group interviews. For very large rooms, an SFU (e.g. mediasoup) would be needed — intentionally out of scope here to keep the stack simple.
- Passwords are hashed with bcrypt; refresh tokens are rotated on every use and can be revoked.
