const db = require('../config/db');

const Service = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM services ORDER BY created_at DESC');
        return rows;
    },

    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM services WHERE is_active = TRUE ORDER BY created_at DESC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM services WHERE id = ?', [id]);
        return rows[0];
    },

    async create(serviceData) {
        const { title, description, price, image, category, duration, is_featured, is_active } = serviceData;
        const [result] = await db.query(
            'INSERT INTO services (title, description, price, image, category, duration, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, price || null, image || null, category || null, duration || null, is_featured || false, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, serviceData) {
        const { title, description, price, image, category, duration, is_featured, is_active } = serviceData;
        const [result] = await db.query(
            'UPDATE services SET title = ?, description = ?, price = ?, image = ?, category = ?, duration = ?, is_featured = ?, is_active = ? WHERE id = ?',
            [title, description, price || null, image || null, category || null, duration || null, is_featured || false, is_active !== false, id]
        );
        return result.affectedRows;
    },

    async delete(id) {
        const [result] = await db.query('DELETE FROM services WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Service;