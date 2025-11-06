import express from 'express';
import { postMessage } from '../controllers/chat.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// We only have the one, non-streaming route
router.post('/', protect, postMessage);

export default router;