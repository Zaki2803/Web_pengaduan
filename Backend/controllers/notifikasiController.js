import { getDB } from '../config/db.js';

// Ambil semua notifikasi milik user yang login
export const getMyNotifikasi = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(
            'SELECT * FROM notifikasi WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Tandai satu notifikasi sebagai sudah dibaca
export const markAsRead = async (req, res) => {
    try {
        const db = getDB();
        await db.query(
            'UPDATE notifikasi SET is_read = 1 WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Notifikasi ditandai dibaca' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Tandai semua notifikasi sebagai sudah dibaca
export const markAllAsRead = async (req, res) => {
    try {
        const db = getDB();
        await db.query(
            'UPDATE notifikasi SET is_read = 1 WHERE user_id = ?',
            [req.user.id]
        );
        res.json({ message: 'Semua notifikasi ditandai dibaca' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Hitung notifikasi yang belum dibaca
export const countUnread = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(
            'SELECT COUNT(*) as total FROM notifikasi WHERE user_id = ? AND is_read = 0',
            [req.user.id]
        );
        res.json({ total: rows[0].total });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
