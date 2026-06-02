import express from 'express';
import { getUsers, deleteUser, followUser, banUser } from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getUsers);
router.delete('/:id', protect, admin, deleteUser);
router.post('/:id/ban', protect, admin, banUser);
router.post('/:id/follow', protect, followUser);

export default router;
