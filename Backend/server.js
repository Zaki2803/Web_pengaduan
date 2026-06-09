import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import laporanRoutes from './routes/laporanRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import pengumumanRoutes from './routes/pengumumanRoutes.js';

import notifikasiRoutes from './routes/notifikasiRoutes.js';

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:8081',   // Expo web
    'http://localhost:19006',  // Expo web (versi lama)
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('Uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/pengumuman', pengumumanRoutes);
app.use('/api/notifikasi', notifikasiRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
