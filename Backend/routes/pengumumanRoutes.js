import express from 'express';
import {
    getAllPengumuman,
    getPengumumanById,
    createPengumuman,
    updatePengumuman,
    deletePengumuman,
} from '../controllers/pengumumanController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdmin } from '../middleware/role.js';

const router = express.Router();

// Public: semua user bisa lihat pengumuman
router.get('/', verifyToken, getAllPengumuman);
router.get('/:id', verifyToken, getPengumumanById);

// Admin only
router.post('/', verifyToken, isAdmin, createPengumuman);
router.put('/:id', verifyToken, isAdmin, updatePengumuman);
router.delete('/:id', verifyToken, isAdmin, deletePengumuman);

export default router;
