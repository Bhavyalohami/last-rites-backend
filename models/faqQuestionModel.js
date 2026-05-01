const db = require('../config/db');

const FaqQuestion = {
    async getByCategory(categoryId) {
        const [rows] = await db.query(
            'SELECT * FROM faq_questions WHERE category_id = ? AND is_active = TRUE ORDER BY display_order ASC',
            [categoryId]
        );
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM faq_questions WHERE id = ?', [id]);
        return rows[0];
    },

    async getAll() {
        const [rows] = await db.query(`
            SELECT q.*, c.name as category_name 
            FROM faq_questions q
            JOIN faq_categories c ON q.category_id = c.id
            ORDER BY c.display_order, q.display_order
        `);
        return rows;
    },

    async create(data) {
        const { category_id, question, answer, display_order, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO faq_questions (category_id, question, answer, display_order, is_active) VALUES (?, ?, ?, ?, ?)',
            [category_id, question, answer, display_order || 0, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { category_id, question, answer, display_order, is_active } = data;
        await db.query(
            'UPDATE faq_questions SET category_id = ?, question = ?, answer = ?, display_order = ?, is_active = ? WHERE id = ?',
            [category_id, question, answer, display_order || 0, is_active !== false, id]
        );
    },

    async delete(id) {
        await db.query('DELETE FROM faq_questions WHERE id = ?', [id]);
    }
};

module.exports = FaqQuestion;