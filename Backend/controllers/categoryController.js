import { getDB } from '../config/db.js';

export const getAllCategories = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query('SELECT * FROM categories');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCategoryById = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCategory = async (req, res) => {
    try {
        const db = getDB();
        const { nama_kategori, deskripsi } = req.body;

        const [existing] = await db.query('SELECT id FROM categories WHERE nama_kategori = ?', [nama_kategori]);
        if (existing.length > 0) return res.status(400).json({ message: 'Kategori sudah ada' });

        await db.query('INSERT INTO categories (nama_kategori, deskripsi) VALUES (?, ?)', [nama_kategori, deskripsi]);
        res.status(201).json({ message: 'Kategori berhasil dibuat' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const db = getDB();
        const { nama_kategori, deskripsi } = req.body;

        const [existing] = await db.query('SELECT id FROM categories WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Kategori tidak ditemukan' });

        await db.query('UPDATE categories SET nama_kategori = ?, deskripsi = ? WHERE id = ?', [nama_kategori, deskripsi, req.params.id]);
        res.json({ message: 'Kategori berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCategory = async (req, res) => {
    try {
        const db = getDB();
        const [existing] = await db.query('SELECT id FROM categories WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Kategori tidak ditemukan' });

        await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
        res.json({ message: 'Kategori berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
