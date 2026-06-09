import express from 'express';
import { getAllUsers, getUserById, createUser, updateUser, deleteUser, getProfile, updateProfile, changePassword, getWarga, toggleAktifWarga } from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdmin, isSuperAdmin } from '../middleware/role.js';

const router = express.Router();

router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);
router.put('/profile/change-password', verifyToken, changePassword);

// Admin: lihat & kelola warga
router.get('/warga', verifyToken, isAdmin, getWarga);
router.patch('/warga/:id/toggle-aktif', verifyToken, isAdmin, toggleAktifWarga);

// SuperAdmin only
router.get('/', verifyToken, isSuperAdmin, getAllUsers);
router.get('/:id', verifyToken, isSuperAdmin, getUserById);
router.post('/', verifyToken, isSuperAdmin, createUser);
router.put('/:id', verifyToken, isSuperAdmin, updateUser);
router.delete('/:id', verifyToken, isSuperAdmin, deleteUser);

export default router;
