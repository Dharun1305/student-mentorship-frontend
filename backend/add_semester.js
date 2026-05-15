const mysql = require('mysql2/promise');
require('dotenv').config();
(async () => {
    const c = await mysql.createConnection({
        host: process.env.DB_HOST, user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME
    });
    try {
        await c.query('ALTER TABLE students ADD COLUMN semester INT DEFAULT 3 AFTER batch');
        console.log('✅ semester column added');
    } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') console.log('ℹ️ semester column already exists');
        else throw e;
    }
    // Seed semester values matching original seed.sql data
    const data = [
        [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3],
        [7, 4], [8, 4], [9, 5], [10, 3], [11, 4], [12, 5]
    ];
    for (const [id, sem] of data) {
        await c.query('UPDATE students SET semester = ? WHERE id = ?', [sem, id]);
    }
    console.log('✅ Semester values seeded for all 12 students');
    const [rows] = await c.query('SELECT id, reg_no, semester FROM students ORDER BY id');
    console.table(rows);
    await c.end();
})();
