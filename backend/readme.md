# 📡 Server-Sent Events Chat App Backend

This backend implements a **real-time chat system** using **Server-Sent Events (SSE)** with Node.js and Express (ES module syntax). It is designed for HTTP-only environments, providing instant message delivery without WebSockets.

---

## 📂 Project Structure

```
backend/
├── src/
│   ├── controllers/
│   │   ├── messageController.js   # Handles SSE and message dispatch
│   │   └── userController.js      # (User logic, optional)
│   ├── routes/
│   │   ├── messageRoutes.js       # Message API endpoints
│   │   └── userRoutes.js          # (User endpoints, optional)
│   └── app.js                     # Express app setup and middleware
├── index.js                       # App entry point
├── package.json                   # Project metadata and dependencies
├── .gitignore
└── readme.md                      # This file
```

---

## 🧠 How Each Component Works

### 1. `index.js` (Entry Point)
- Starts the Express server by importing and running the app from `src/app.js`.

### 2. `src/app.js` (Express App Setup)
- Configures Express, middleware (like `express.json()`), and mounts all routes.
- Imports and uses message and user routes.

### 3. `src/routes/messageRoutes.js`
- Defines endpoints for:
  - `GET /api/messages/stream` — for clients to receive new messages via SSE.
  - `POST /api/messages` — for sending a new message to all connected clients.

### 4. `src/controllers/messageController.js`
- **SSE Logic:**
  - Maintains an in-memory array (`clients[]`) of connected client responses.
  - `streamMessages(req, res)`:
    - Sets appropriate SSE headers and adds the client's response object to `clients[]`.
    - Sets up a `close` event to remove disconnected clients (avoids memory leaks).
    - Keeps the connection open to push new messages.
  - `sendMessage(req, res)`:
    - Validates and extracts the message from `req.body`.
    - Sends the message to all connected clients by writing to each stored response.
    - Responds to the sender with success.

### 5. `src/controllers/userController.js` & `src/routes/userRoutes.js`
- (Optional) For user management if needed in the future.

---

## 📝 Server-Sent Events (SSE) Theory

- **SSE** is a technique for real-time updates over HTTP.
- The client opens a persistent connection and the server pushes new data as events.
- When a message is available, the server sends it instantly to all connected clients.

**Why use SSE?**
- Works everywhere HTTP works (no WebSockets needed).
- Simple to implement and deploy.
- Efficient for one-way real-time updates from server to client.

---

## ✅ Workflow

1. **Client connects for messages:**
   - `GET /api/messages/stream`
   - Server keeps the connection open and pushes new messages as they arrive.

2. **Client sends a message:**
   - `POST /api/messages` with `{ message: "..." }`
   - Server broadcasts the message to all connected clients.

3. **Connection Handling:**
   - If a client disconnects, the server removes it from the list of connected clients.

---

## ⏱ SSE Best Practices

- Always remove disconnected clients to prevent memory leaks.
- Use appropriate headers:
  - `Content-Type: text/event-stream`
  - `Cache-Control: no-cache`
  - `Connection: keep-alive`
- Send a comment (`: keep-alive\n\n`) or heartbeat periodically to keep connections alive.

---

## 🌐 Frontend Considerations

### ❓ Does SSE Block Other Frontend Requests?

✅ **No**, SSE **does not block** other requests by default.

### ✅ Why Not?

- **Modern browsers** can handle multiple concurrent HTTP requests:
  - Typically **6–10 per domain**.
- An SSE connection just uses **one slot**.
- Other API calls (`POST`, `GET`, etc.) can happen **in parallel**.
- JavaScript event loop and `fetch`/`XMLHttpRequest` are **non-blocking**.

> ✔️ SSE **does not** block the event loop  
> ✔️ But **bad design** or hitting browser connection limits **can** cause issues  
> ✔️ Solution: Use efficient SSE strategies

---

## 💬 API Endpoints

```http
GET  /api/messages/stream      # Open SSE connection (receive new messages)
POST /api/messages             # Send a message to all connected clients
POST /api/users/heartbeat      # Notify server user is online
GET  /api/users/online         # Get list of online users
```

---

## 🚩 Revision Notes

- **SSE** is a modern, efficient way to push real-time updates from server to client.
- **Always clean up** disconnected clients to avoid memory leaks.
- **Stateless:** Each message is pushed to all connected clients.

---

## 🚀 Getting Started

1. Install dependencies:
   ```sh
   npm install
   ```
2. Start the server:
   ```sh
   npm start
   ```
3. Use the API endpoints as described