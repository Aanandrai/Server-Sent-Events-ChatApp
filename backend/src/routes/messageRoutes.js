
import express from 'express';
import { sendMessage, streamMessages } from '../controllers/messageController.js';

const router = express.Router();

// POST /messages - Send a new message
router.post('/', sendMessage);

// GET /messages/stream - Open SSE connection
router.get('/stream', streamMessages);

export default router;
