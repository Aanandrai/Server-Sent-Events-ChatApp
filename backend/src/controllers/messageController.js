// controllers/messageController.js

let clients = [];

export const sendMessage = (req, res) => {
  const { message, senderId, avatar, color } = req.body;

  if (!message || !senderId) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const msgPayload = {
    message,
    senderId,
    avatar,
    color,
    timestamp: Date.now(),
  };

  
  clients.forEach(clientRes => {
    clientRes.write(`data: ${JSON.stringify({ message: msgPayload })}\n\n`);
  });

  res.status(200).json({ status: 'Message sent' });
};





export const streamMessages = (req, res) => {

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // for Nginx, optional

  res.flushHeaders();
  res.write(': connected\n\n');

  clients.push(res);

  req.on('close', () => {
    clients = clients.filter(client => client !== res);
    // console.log('Client disconnected, remaining:', clients.length);
  });
};
