// const db = require('../config/db');

// const Obituary = {
//     async getAll() {
//         const [rows] = await db.query('SELECT * FROM obituaries ORDER BY created_at DESC');
//         return rows;
//     },

//     async getAllActive() {
//         const [rows] = await db.query('SELECT * FROM obituaries WHERE is_active = TRUE ORDER BY created_at DESC');
//         return rows;
//     },

//     async getById(id) {
//         const [rows] = await db.query('SELECT * FROM obituaries WHERE id = ?', [id]);
//         return rows[0];
//     },

//     async create(data) {
//         const { name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_active } = data;
//         const [result] = await db.query(
//             'INSERT INTO obituaries (name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
//             [name, photo || null, birth_date || null, death_date || null, description || null, place_of_birth || null, place_of_death || null, funeral_date || null, funeral_venue || null, survived_by || null, achievements || null, is_active !== false]
//         );
//         return result.insertId;
//     },

//     async update(id, data) {
//         const { name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_active } = data;
//         const [result] = await db.query(
//             'UPDATE obituaries SET name = ?, photo = ?, birth_date = ?, death_date = ?, description = ?, place_of_birth = ?, place_of_death = ?, funeral_date = ?, funeral_venue = ?, survived_by = ?, achievements = ?, is_active = ? WHERE id = ?',
//             [name, photo || null, birth_date || null, death_date || null, description || null, place_of_birth || null, place_of_death || null, funeral_date || null, funeral_venue || null, survived_by || null, achievements || null, is_active !== false, id]
//         );
//         return result.affectedRows;
//     },

//     async delete(id) {
//         const [result] = await db.query('DELETE FROM obituaries WHERE id = ?', [id]);
//         return result.affectedRows;
//     }
// };

// module.exports = Obituary;

const db = require('../config/db');

const Obituary = {
    // Helper to convert any date input to YYYY-MM-DD
    _sanitizeDate(date) {
        if (!date) return null;
        // If it's already YYYY-MM-DD, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
        // Otherwise try to parse and format
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) return null;
            return d.toISOString().split('T')[0];
        } catch {
            return null;
        }
    },

    async getAll() {
        const [rows] = await db.query('SELECT * FROM obituaries ORDER BY created_at DESC');
        return rows;
    },

    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM obituaries WHERE is_active = TRUE AND is_published = TRUE ORDER BY created_at DESC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM obituaries WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const { name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_published, is_active } = data;
        
        // Sanitize dates
        const sanitizedBirth = this._sanitizeDate(birth_date);
        const sanitizedDeath = this._sanitizeDate(death_date);
        const sanitizedFuneral = this._sanitizeDate(funeral_date);

        const [result] = await db.query(
            'INSERT INTO obituaries (name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_published, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, photo || null, sanitizedBirth, sanitizedDeath, description || null, place_of_birth || null, place_of_death || null, sanitizedFuneral, funeral_venue || null, survived_by || null, achievements || null, is_published !== false, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_published, is_active } = data;
        
        // Sanitize dates
        const sanitizedBirth = this._sanitizeDate(birth_date);
        const sanitizedDeath = this._sanitizeDate(death_date);
        const sanitizedFuneral = this._sanitizeDate(funeral_date);

        const [result] = await db.query(
            'UPDATE obituaries SET name = ?, photo = ?, birth_date = ?, death_date = ?, description = ?, place_of_birth = ?, place_of_death = ?, funeral_date = ?, funeral_venue = ?, survived_by = ?, achievements = ?, is_published = ?, is_active = ? WHERE id = ?',
            [name, photo || null, sanitizedBirth, sanitizedDeath, description || null, place_of_birth || null, place_of_death || null, sanitizedFuneral, funeral_venue || null, survived_by || null, achievements || null, is_published !== false, is_active !== false, id]
        );
        return result.affectedRows;
    },

    async delete(id) {
        const [result] = await db.query('DELETE FROM obituaries WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Obituary;