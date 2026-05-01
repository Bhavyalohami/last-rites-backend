// const db = require('../config/db');

// const Testimonial = {
//     async getAll() {
//         const [rows] = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
//         return rows;
//     },

//     async getAllActive() {
//         const [rows] = await db.query('SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY created_at DESC');
//         return rows;
//     },

//     async getById(id) {
//         const [rows] = await db.query('SELECT * FROM testimonials WHERE id = ?', [id]);
//         return rows[0];
//     },

//     async create(data) {
//         const { name, message, rating, relation, is_featured, is_active } = data;
//         const [result] = await db.query(
//             'INSERT INTO testimonials (name, message, rating, relation, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?)',
//             [name, message, rating || null, relation || null, is_featured || false, is_active !== false]
//         );
//         return result.insertId;
//     },

//     async update(id, data) {
//         const { name, message, rating, relation, is_featured, is_active } = data;
//         const [result] = await db.query(
//             'UPDATE testimonials SET name = ?, message = ?, rating = ?, relation = ?, is_featured = ?, is_active = ? WHERE id = ?',
//             [name, message, rating || null, relation || null, is_featured || false, is_active !== false, id]
//         );
//         return result.affectedRows;
//     },

//     async delete(id) {
//         const [result] = await db.query('DELETE FROM testimonials WHERE id = ?', [id]);
//         return result.affectedRows;
//     }
// };

// module.exports = Testimonial;

const db = require('../config/db');

const Testimonial = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
        return rows;
    },

        async getAllActive() {
        const [rows] = await db.query('SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY created_at DESC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM testimonials WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const { name, message, rating, relation, is_featured, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO testimonials (name, message, rating, relation, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?)',
            [name, message, rating || null, relation || null, is_featured || false, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, message, rating, relation, is_featured, is_active } = data;
        const [result] = await db.query(
            'UPDATE testimonials SET name = ?, message = ?, rating = ?, relation = ?, is_featured = ?, is_active = ? WHERE id = ?',
            [name, message, rating || null, relation || null, is_featured || false, is_active !== false, id]
        );
        return result.affectedRows;
    },

    async delete(id) {
        const [result] = await db.query('DELETE FROM testimonials WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Testimonial;