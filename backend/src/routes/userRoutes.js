import express from 'express';
import { heartbeat, streamOnlineUsers } from '../controllers/userController.js';

const router = express.Router();

router.post('/heartbeat', heartbeat);

// Change this to SSE streaming endpoint instead of polling
router.get('/stream', streamOnlineUsers);

export default router;
