import express from 'express';
import { getCommentsByLaporan, createComment, deleteComment } from '../controllers/commentController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/:laporan_id', verifyToken, getCommentsByLaporan);
router.post('/', verifyToken, createComment);
router.delete('/:id', verifyToken, deleteComment);

export default router;
