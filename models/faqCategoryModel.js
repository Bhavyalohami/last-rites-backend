const db = require('../config/db');

const FaqCategory = {
    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM faq_categories WHERE is_active = TRUE ORDER BY display_order ASC');
        return rows;
    },

    async getAll() {
        const [rows] = await db.query('SELECT * FROM faq_categories ORDER BY display_order ASC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM faq_categories WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const { name, description, icon, display_order, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO faq_categories (name, description, icon, display_order, is_active) VALUES (?, ?, ?, ?, ?)',
            [name, description || null, icon || null, display_order || 0, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, description, icon, display_order, is_active } = data;
        await db.query(
            'UPDATE faq_categories SET name = ?, description = ?, icon = ?, display_order = ?, is_active = ? WHERE id = ?',
            [name, description || null, icon || null, display_order || 0, is_active !== false, id]
        );
    },

    async delete(id) {
        await db.query('DELETE FROM faq_categories WHERE id = ?', [id]);
    }
};

module.exports = FaqCategory;