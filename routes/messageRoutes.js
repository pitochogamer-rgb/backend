import express from 'express';
import { 
    getConversations, 
    getMessages, 
    sendMessage, 
    markAsRead 
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/conversations', protect, getConversations);
router.get('/:userId', protect, getMessages);
router.post('/send', protect, sendMessage);
router.put('/:messageId/read', protect, markAsRead);

export default router;
