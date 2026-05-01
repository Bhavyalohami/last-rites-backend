const db = require('../config/db');

const Conversation = {
    async create(userId, subject = null) {
        const [result] = await db.query(
            'INSERT INTO conversations (user_id, subject, status, last_message_at) VALUES (?, ?, "open", NOW())',
            [userId, subject]
        );
        return result.insertId;
    },

    async findByUserId(userId) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   u.name as user_name, 
                   u.email as user_email,
                   a.name as admin_name
            FROM conversations c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN users a ON c.admin_id = a.id
            WHERE c.user_id = ?
            ORDER BY c.last_message_at DESC
        `, [userId]);
        return rows;
    },

    async findById(id) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   u.name as user_name, 
                   u.email as user_email,
                   a.name as admin_name
            FROM conversations c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN users a ON c.admin_id = a.id
            WHERE c.id = ?
        `, [id]);
        return rows[0];
    },

    async getAllForAdmin() {
        const [rows] = await db.query(`
            SELECT c.*, 
                   u.name as user_name, 
                   u.email as user_email,
                   a.name as admin_name
            FROM conversations c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN users a ON c.admin_id = a.id
            ORDER BY c.last_message_at DESC
        `);
        return rows;
    },

    async updateStatus(id, status, adminId = null) {
        await db.query(
            'UPDATE conversations SET status = ?, admin_id = COALESCE(?, admin_id) WHERE id = ?',
            [status, adminId, id]
        );
    },

    async updateLastMessageTime(id) {
        await db.query('UPDATE conversations SET last_message_at = NOW() WHERE id = ?', [id]);
    }
};

module.exports = Conversation;