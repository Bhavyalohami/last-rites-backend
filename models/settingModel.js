const db = require('../config/db');

const Setting = {
    async getAll() {
        const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
        return rows.reduce((acc, row) => {
            acc[row.setting_key] = row.setting_value;
            return acc;
        }, {});
    },
    async update(settingsObj) {
        for (const [key, value] of Object.entries(settingsObj)) {
            await db.query(
                'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
                [key, value, value]
            );
        }
        return true;
    }
};

module.exports = Setting;