import express from 'express';
import { getMyNotifikasi, markAsRead, markAllAsRead, countUnread } from '../controllers/notifikasiController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/',           verifyToken, getMyNotifikasi);
router.get('/unread',     verifyToken, countUnread);
router.patch('/read-all', verifyToken, markAllAsRead);
router.patch('/:id/read', verifyToken, markAsRead);

export default router;
