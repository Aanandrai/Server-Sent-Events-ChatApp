const onlineUsers = new Map(); // userId => { avatar, color, lastActive }
let clients = []; // SSE clients for online user updates

const ONLINE_TIMEOUT = 30 * 1000; // 30 seconds

// Send updated online users to all connected SSE clients
function broadcastOnlineUsers() {
  // console.log("📣 Broadcasting online users...");
  const now = Date.now();

  const users = Array.from(onlineUsers.entries())
    .filter(([_, info]) => now - info.lastActive <= ONLINE_TIMEOUT)
    .map(([id, info]) => ({
      id,
      avatar: info.avatar,
      color: info.color,
    }));

  const payload = `data: ${JSON.stringify({ onlineUsers: users })}\n\n`;

  // console.log(`👥 Connected clients: ${clients.length}`);
  clients.forEach((res, i) => {
    // console.log(`📤 Sending to client #${i + 1}`);
    res.write(payload);
  });
}


// Cleanup inactive users every 10 seconds
setInterval(() => {
  const now = Date.now();
  let changed = false;

  for (const [userId, data] of onlineUsers.entries()) {
    if (now - data.lastActive > ONLINE_TIMEOUT) {
      onlineUsers.delete(userId);
      changed = true;
    }
  }

  if (changed) {
    broadcastOnlineUsers();
  }
}, 10 * 1000);

// Client pings this to show they're online
export const heartbeat = (req, res) => {
  const { senderId, avatar, color } = req.body;

  if (!senderId) {
    return res.status(400).json({ error: 'Missing senderId' });
  }

  const wasNewUser = !onlineUsers.has(senderId);

  onlineUsers.set(senderId, {
    avatar,
    color,
    lastActive: Date.now(),
  });

  if (wasNewUser) {
    broadcastOnlineUsers(); // Notify others of new online user
  }

  res.json({ status: 'OK' });
};

// SSE endpoint to stream online user updates
export const streamOnlineUsers = (req, res) => {
  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // For Nginx disabling buffering
  res.flushHeaders();
  res.write(': connected\n\n');

  // ➕ Send current online users to this client only
  const now = Date.now();
  const users = Array.from(onlineUsers.entries())
    .filter(([_, info]) => now - info.lastActive <= ONLINE_TIMEOUT)
    .map(([id, info]) => ({
      id,
      avatar: info.avatar,
      color: info.color,
    }));

  const payload = `data: ${JSON.stringify({ onlineUsers: users })}\n\n`;
  res.write(payload); // 👈 Only this client gets it

  // ➕ Add this response to the clients list
  clients.push(res);

  // 🔌 Cleanup on disconnect
  req.on('close', () => {
    clients = clients.filter((client) => client !== res);
  });
};
