import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool;

export const connectDB = async () => {
    pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME?.trim(),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
    });

    // Test koneksi
    const conn = await pool.getConnection();
    console.log('Database connected');
    conn.release();
};

export const getDB = () => pool;
