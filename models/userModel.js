const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
    async findByEmail(email) {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    async findById(id) {
        const [rows] = await db.query('SELECT id, name, email, role, phone, profile_pic, is_active, created_at FROM users WHERE id = ?', [id]);
        return rows[0];
    },

    async create(userData) {
        const { name, email, password, phone } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, "user")',
            [name, email, hashedPassword, phone || null]
        );
        return result.insertId;
    },

    async updateLastLogin(id) {
        await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [id]);
    },

    // For admin: get all users
    async getAllUsers() {
        const [rows] = await db.query('SELECT id, name, email, role, phone, is_active, created_at FROM users ORDER BY created_at DESC');
        return rows;
    }
};

module.exports = User;