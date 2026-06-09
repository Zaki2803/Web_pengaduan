import express from 'express';
import { getAllLaporan, getMyLaporan, getLaporanById, createLaporan, updateStatusLaporan, addCatatan, deleteLaporan } from '../controllers/laporanController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdmin, isSuperAdmin } from '../middleware/role.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', verifyToken, isAdmin, getAllLaporan);
router.get('/my', verifyToken, getMyLaporan);
router.get('/:id', verifyToken, getLaporanById);
router.post('/', verifyToken, upload.single('foto'), createLaporan);
router.put('/:id/status', verifyToken, isAdmin, updateStatusLaporan);
router.put('/:id/catatan', verifyToken, isAdmin, addCatatan);
router.delete('/:id', verifyToken, isSuperAdmin, deleteLaporan);

export default router;
