import { getDB } from '../config/db.js';

export const getCommentsByLaporan = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(`
            SELECT cm.*, u.nama as nama_user, u.role
            FROM comments cm
            JOIN users u ON cm.user_id = u.id
            WHERE cm.laporan_id = ?
            ORDER BY cm.created_at ASC
        `, [req.params.laporan_id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createComment = async (req, res) => {
    try {
        const db = getDB();
        const { laporan_id, isi_komentar } = req.body;

        const [laporan] = await db.query('SELECT id FROM laporan WHERE id = ?', [laporan_id]);
        if (laporan.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });

        await db.query(
            'INSERT INTO comments (laporan_id, user_id, isi_komentar) VALUES (?, ?, ?)',
            [laporan_id, req.user.id, isi_komentar]
        );

        res.status(201).json({ message: 'Komentar berhasil ditambahkan' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteComment = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query('SELECT * FROM comments WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Komentar tidak ditemukan' });

        const comment = rows[0];
        if (req.user.role !== 'superadmin' && comment.user_id !== Number(req.user.id)) {
            return res.status(403).json({ message: 'Akses ditolak' });
        }

        await db.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
        res.json({ message: 'Komentar berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
