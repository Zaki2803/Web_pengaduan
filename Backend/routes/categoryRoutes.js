import express from 'express';
import { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdmin, isSuperAdmin } from '../middleware/role.js';

const router = express.Router();

router.get('/', verifyToken, getAllCategories);
router.get('/:id', verifyToken, getCategoryById);
router.post('/', verifyToken, isAdmin, createCategory);
router.put('/:id', verifyToken, isAdmin, updateCategory);
router.delete('/:id', verifyToken, isSuperAdmin, deleteCategory);

export default router;
