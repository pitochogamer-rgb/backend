import express from 'express';
import { createTweet, getFeed, deleteTweet, likeTweet } from '../controllers/tweetController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', protect, upload.single('image'), createTweet);
router.get('/feed', protect, getFeed);
router.delete('/:id', protect, deleteTweet);
router.post('/:id/like', protect, likeTweet);

export default router;
