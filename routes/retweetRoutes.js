import express from 'express';
import { retweetTweet, getRetweetCount } from '../controllers/retweetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:tweetId', protect, retweetTweet);
router.get('/:tweetId/count', protect, getRetweetCount);

export default router;
