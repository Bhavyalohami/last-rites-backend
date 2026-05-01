const db = require('../config/db');

const Contact = {
    async create(data) {
        const { name, email, phone, subject, message } = data;
        const [result] = await db.query(
            'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone || null, subject || null, message]
        );
        return result.insertId;
    },
    async getAll() {
        const [rows] = await db.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
        return rows;
    },
    async delete(id) {
        const [result] = await db.query('DELETE FROM contact_messages WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Contact;