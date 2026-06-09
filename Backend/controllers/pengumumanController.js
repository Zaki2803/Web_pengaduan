import { getDB } from '../config/db.js';

export const getAllPengumuman = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(`
            SELECT p.*, u.nama as nama_admin
            FROM pengumuman p
            JOIN users u ON p.admin_id = u.id
            ORDER BY p.created_at DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPengumumanById = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(`
            SELECT p.*, u.nama as nama_admin
            FROM pengumuman p
            JOIN users u ON p.admin_id = u.id
            WHERE p.id = ?
        `, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Pengumuman tidak ditemukan' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createPengumuman = async (req, res) => {
    try {
        const db = getDB();
        const { judul, isi, kategori } = req.body;

        await db.query(
            'INSERT INTO pengumuman (admin_id, judul, isi, kategori) VALUES (?, ?, ?, ?)',
            [req.user.id, judul, isi, kategori || 'umum']
        );

        res.status(201).json({ message: 'Pengumuman berhasil dibuat' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updatePengumuman = async (req, res) => {
    try {
        const db = getDB();
        const { judul, isi, kategori } = req.body;

        const [existing] = await db.query('SELECT id FROM pengumuman WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Pengumuman tidak ditemukan' });

        await db.query(
            'UPDATE pengumuman SET judul = ?, isi = ?, kategori = ? WHERE id = ?',
            [judul, isi, kategori, req.params.id]
        );

        res.json({ message: 'Pengumuman berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deletePengumuman = async (req, res) => {
    try {
        const db = getDB();
        const [existing] = await db.query('SELECT id FROM pengumuman WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Pengumuman tidak ditemukan' });

        await db.query('DELETE FROM pengumuman WHERE id = ?', [req.params.id]);
        res.json({ message: 'Pengumuman berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
