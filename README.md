# ChatFlow

A full-stack real-time chat application built with the MERN stack, Socket.IO, Redux Toolkit, and ImageKit.

## Features

- **Authentication**: Register, login, logout, and automatic JWT access token refresh (`7m` access token + `7d` `httpOnly` refresh cookie).
- **Real-time Chat**: Instant 1-to-1 messaging using Socket.IO with chat history loaded from MongoDB (latest 100 messages per room).
- **Online Status**: Live online/offline indicators for friends.
- **Unread Message Counts**: Persistent unseen message counter badges stored in MongoDB (`seen` flag) and cleared automatically when a chat is opened.
- **File & Image Sharing**: Upload and send images or files in chat via ImageKit (`/chat-files`), with inline image previews and download cards for other files.
- **Delete Messages**: Delete your own sent messages in real time for both users (updates unread count if unseen).
- **Friend Requests**: Search users by username or email, send requests, accept/reject/cancel requests, and remove existing friends.
- **Profile Editing**: Update username, bio, and profile picture (uploaded to ImageKit under `/profile`), view friend count, and log out.
- **Emoji Picker**: Quick emoji insertion inside the message composer.
- **Responsive UI**: Works on both desktop and mobile viewports.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Redux Toolkit, React Router DOM, Axios, Socket.IO Client, Lucide React
- **Backend**: Node.js, Express 5, MongoDB (Mongoose), Socket.IO, JWT, bcrypt, ImageKit, Redis
- **Infrastructure (optional)**: Docker Compose with 3 Node instances behind Nginx and Redis

## Project Structure

```text
chatsystem/
├── backend/
│   ├── config/
│   │   ├── imagekit.config.js
│   │   ├── Mongodb.config.js
│   │   └── Redis.config.js
│   ├── controller/
│   │   ├── AddFriend.controller.js
│   │   ├── Auth.controller.js
│   │   ├── GenrateToken.controller.js
│   │   ├── Profile.controller.js
│   │   ├── Searchuser.controller.js
│   │   └── showmyChat.controller.js
│   ├── middleware/
│   │   └── verify.middkeware.js
│   ├── model/
│   │   ├── Msg.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── Auth.route.js
│   │   ├── FriendRequest.route.js
│   │   ├── Search.route.js
│   │   └── Token.route.js
│   ├── utils/
│   │   └── TokenGeration.utils.js
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── nginx.conf
│   └── server.js
└── client/
    ├── services/
    │   ├── api.js
    │   └── userService.js
    └── src/
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   └── chat/
        │       ├── ChatHeader.jsx
        │       ├── ChatPage.jsx
        │       ├── ChatSidebar.jsx
        │       ├── FriendItem.jsx
        │       ├── MessageBubble.jsx
        │       ├── MessageComposer.jsx
        │       ├── MessageList.jsx
        │       ├── WelcomeScreen.jsx
        │       ├── chatUtils.js
        │       └── useChatSocket.js
        ├── page/
        │   ├── AddFriends.jsx
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Profile.jsx
        │   └── Register.jsx
        ├── store/
        │   ├── sclices/
        │   │   ├── chatSlice.js
        │   │   └── userSclice.js
        │   └── store.js
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=4000
MONGODBSTERING=your_mongodb_connection_string
REDIS_URL=redis://localhost:6379
ACCESSTOKENSECRATE=your_access_token_secret
REFRESHTOKENSECRATE=your_refresh_token_secret
IMAGEKITPUBLIC=your_imagekit_public_key
IMAGEKITPRUVATE=your_imagekit_private_key
IMAGEKITURLENDPOINT=your_imagekit_url_endpoint
```

### Frontend (`client/.env`)

```env
VITE_BACKEND_URL=http://localhost:4000
# Optional if Socket.IO runs on a different URL
# VITE_SOCKET_URL=http://localhost:4000
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Jeet-827/wbsocketSystem.git
cd wbsocketSystem
```

### 2. Run the backend

```bash
cd backend
npm install
npm run dev
```

### 3. Run the frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` (CORS allows `5173` and `5174`).

### Optional: Run backend with Docker Compose

From `backend/` (with `backend/.env` configured):

```bash
docker compose up --build
```

This starts Redis (`6379`), three app instances (`4000`, `4001`, `4002`), and Nginx (`8000`).

## REST API Endpoints

### Auth (`/api/v1/auth`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/signup` | No | Create account and set refresh cookie |
| `POST` | `/signin` | No | Sign in and set refresh cookie |
| `POST` | `/logout` | No | Clear refresh cookie |

### Token (`/api/v1/token`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/access-token` | Cookie | Generate a new access token from refresh cookie |
| `POST` | `/refresh-token` | Cookie | Rotate refresh cookie |

### User (`/api/v1/user`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/search?search=<query>` | Bearer | Search users by username or email |
| `GET` | `/getmyfriend` | Bearer | Fetch friends, sent requests, and received requests |
| `PUT` | `/update-profile` | Bearer | Update username, bio, and optional profile image |

### Friend Requests (`/api/v1/friendreq`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/sendreq` | Bearer | Send a friend request (`{ receiverId }`) |
| `POST` | `/acceptreq` | Bearer | Accept a pending request (`{ senderId }`) |
| `POST` | `/rejectreq` | Bearer | Reject or cancel a pending request (`{ targetUserId }`) |
| `POST` | `/removefriend` | Bearer | Remove an existing friend (`{ friendId }`) |

### Upload
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/upload` | Bearer | Upload base64 file/image to ImageKit (`chat-files` folder) |

## Socket.IO Events

| Direction | Event | Description |
| --- | --- | --- |
| Client → Server | `setup` | Join user room, broadcast online users, receive unread counts |
| Server → Client | `getOnlineUsers` | List of currently online user IDs |
| Server → Client | `unreadCounts` | Object mapping sender ID to unseen message count |
| Client → Server | `oldemessage` | Request message history for a `roomId` |
| Server → Client | `getOldMessage` | Receive `{ roomId, messages }` |
| Client → Server | `sendMessage` | Save and send text and/or file message |
| Server → Client | `recivemessage` | Receive a newly sent message |
| Client → Server | `markSeen` | Mark messages from a friend in a room as seen |
| Client → Server | `deleteMessage` | Delete a message sent by the current user |
| Server → Client | `messageDeleted` | Remove a deleted message for both users |
| Server → Client | `messageError` | Error payload if a message action fails |

## Scripts

### Frontend (`client/`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

### Backend (`backend/`)
- `npm run dev` — Start server with nodemon
