import { getDB } from '../config/db.js';

export const getAllLaporan = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(`
            SELECT l.*, u.nama as nama_user, c.nama_kategori 
            FROM laporan l
            JOIN users u ON l.user_id = u.id
            JOIN categories c ON l.category_id = c.id
            ORDER BY l.created_at DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyLaporan = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(`
            SELECT l.*, c.nama_kategori 
            FROM laporan l
            JOIN categories c ON l.category_id = c.id
            WHERE l.user_id = ?
            ORDER BY l.created_at DESC
        `, [req.user.id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getLaporanById = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(`
            SELECT l.*, u.nama as nama_user, c.nama_kategori 
            FROM laporan l
            JOIN users u ON l.user_id = u.id
            JOIN categories c ON l.category_id = c.id
            WHERE l.id = ?
        `, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createLaporan = async (req, res) => {
    try {
        const db = getDB();
        const { category_id, judul, deskripsi, prioritas, rt, rw } = req.body;
        const foto = req.file ? req.file.filename : null;

        await db.query(
            'INSERT INTO laporan (user_id, category_id, judul, deskripsi, prioritas, rt, rw, foto) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, category_id, judul, deskripsi, prioritas || 'sedang', rt, rw, foto]
        );

        res.status(201).json({ message: 'Laporan berhasil dibuat' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateStatusLaporan = async (req, res) => {
    try {
        const db = getDB();
        const { status, prioritas } = req.body;

        const [existing] = await db.query(
            'SELECT l.id, l.judul, l.user_id FROM laporan l WHERE l.id = ?',
            [req.params.id]
        );
        if (existing.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });

        await db.query('UPDATE laporan SET status = ?, prioritas = ? WHERE id = ?', [status, prioritas, req.params.id]);

        // Kirim notifikasi ke pelapor
        const laporan = existing[0];
        const statusLabel = {
            diproses: 'sedang diproses',
            selesai:  'telah selesai ditangani',
            ditolak:  'ditolak oleh petugas',
            menunggu: 'kembali ke status menunggu',
        };
        const label = statusLabel[status] ?? status;

        await db.query(
            'INSERT INTO notifikasi (user_id, laporan_id, judul, pesan, tipe) VALUES (?, ?, ?, ?, ?)',
            [
                laporan.user_id,
                laporan.id,
                'Status Laporan Diperbarui',
                `Laporan Anda "${laporan.judul}" ${label}.`,
                'status',
            ]
        );

        res.json({ message: 'Status laporan berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addCatatan = async (req, res) => {
    try {
        const db = getDB();
        const { catatan } = req.body;

        const [existing] = await db.query('SELECT id FROM laporan WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });

        await db.query('UPDATE laporan SET catatan_admin = ? WHERE id = ?', [catatan, req.params.id]);
        res.json({ message: 'Catatan berhasil disimpan' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteLaporan = async (req, res) => {
    try {
        const db = getDB();
        const [existing] = await db.query('SELECT id FROM laporan WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });

        await db.query('DELETE FROM laporan WHERE id = ?', [req.params.id]);
        res.json({ message: 'Laporan berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
