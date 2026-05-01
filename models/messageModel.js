const db = require('../config/db');

const Message = {
    async create(conversationId, senderId, message) {
        const [result] = await db.query(
            'INSERT INTO messages (conversation_id, sender_id, message) VALUES (?, ?, ?)',
            [conversationId, senderId, message]
        );
        return result.insertId;
    },

    async findByConversationId(conversationId) {
        const [rows] = await db.query(`
            SELECT m.*, u.name as sender_name, u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = ?
            ORDER BY m.created_at ASC
        `, [conversationId]);
        return rows;
    },

    async markAsRead(conversationId, userId) {
        await db.query(
            'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE',
            [conversationId, userId]
        );
    },

    async countUnreadForUser(userId) {
        const [rows] = await db.query(`
            SELECT COUNT(*) as count
            FROM messages m
            JOIN conversations c ON m.conversation_id = c.id
            WHERE c.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE
        `, [userId, userId]);
        return rows[0].count;
    }
};

module.exports = Message;