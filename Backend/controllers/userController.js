import bcrypt from 'bcrypt';
import { getDB } from '../config/db.js';

export const getAllUsers = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(
            'SELECT id, nama, email, no_hp, alamat, rt, rw, role, is_active, created_at FROM users'
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getUserById = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(
            'SELECT id, nama, email, no_hp, alamat, rt, rw, role, is_active, created_at FROM users WHERE id = ?',
            [req.params.id]
        );
        if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createUser = async (req, res) => {
    try {
        const db = getDB();
        const { nama, email, password, no_hp, alamat, rt, rw, role } = req.body;

        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Email sudah terdaftar' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (nama, email, password, no_hp, alamat, rt, rw, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nama, email, hashedPassword, no_hp, alamat, rt, rw, role || 'user']
        );

        res.status(201).json({ message: 'User berhasil dibuat' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateUser = async (req, res) => {
    try {
        const db = getDB();
        const { nama, no_hp, alamat, rt, rw, role, is_active, password } = req.body;

        const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });

        // Jika ada password baru, hash dan update sekalian
        if (password && password.length >= 6) {
            const hashed = await bcrypt.hash(password, 10);
            await db.query(
                'UPDATE users SET nama = ?, no_hp = ?, alamat = ?, rt = ?, rw = ?, role = ?, is_active = ?, password = ? WHERE id = ?',
                [nama, no_hp, alamat, rt, rw, role, is_active, hashed, req.params.id]
            );
        } else {
            await db.query(
                'UPDATE users SET nama = ?, no_hp = ?, alamat = ?, rt = ?, rw = ?, role = ?, is_active = ? WHERE id = ?',
                [nama, no_hp, alamat, rt, rw, role, is_active, req.params.id]
            );
        }

        res.json({ message: 'User berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const db = getDB();
        const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
        if (existing.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });

        await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ message: 'User berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getWarga = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(
            "SELECT id, nama, email, no_hp, alamat, rt, rw, role, is_active, created_at FROM users WHERE role = 'user' ORDER BY created_at DESC"
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const toggleAktifWarga = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query('SELECT id, is_active FROM users WHERE id = ? AND role = ?', [req.params.id, 'user']);
        if (rows.length === 0) return res.status(404).json({ message: 'Warga tidak ditemukan' });

        const newStatus = rows[0].is_active ? 0 : 1;
        await db.query('UPDATE users SET is_active = ? WHERE id = ?', [newStatus, req.params.id]);
        res.json({ message: `Akun warga berhasil ${newStatus ? 'diaktifkan' : 'dinonaktifkan'}`, is_active: newStatus });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getProfile = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.query(
            'SELECT id, nama, email, no_hp, alamat, rt, rw, role, created_at FROM users WHERE id = ?',
            [req.user.id]
        );
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const db = getDB();
        const { nama, no_hp, alamat, rt, rw } = req.body;

        await db.query(
            'UPDATE users SET nama = ?, no_hp = ?, alamat = ?, rt = ?, rw = ? WHERE id = ?',
            [nama, no_hp, alamat, rt, rw, req.user.id]
        );

        res.json({ message: 'Profile berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const changePassword = async (req, res) => {
    try {
        const db = getDB();
        const { password_lama, password_baru } = req.body;

        if (!password_lama || !password_baru) {
            return res.status(400).json({ message: 'Password lama dan baru wajib diisi' });
        }
        if (password_baru.length < 6) {
            return res.status(400).json({ message: 'Password baru minimal 6 karakter' });
        }

        const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });

        const isMatch = await bcrypt.compare(password_lama, rows[0].password);
        if (!isMatch) return res.status(400).json({ message: 'Password lama tidak sesuai' });

        const hashed = await bcrypt.hash(password_baru, 10);
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);

        res.json({ message: 'Password berhasil diubah' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
