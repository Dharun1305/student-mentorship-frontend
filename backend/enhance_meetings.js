/**
 * enhance_meetings.js
 * Adds new columns to meetings table: topic, time, mode, venue, status, feedback
 * Run once: node enhance_meetings.js
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const alterations = [
    "ALTER TABLE meetings ADD COLUMN topic       VARCHAR(255) DEFAULT NULL AFTER note",
    "ALTER TABLE meetings ADD COLUMN time        VARCHAR(20)  DEFAULT NULL AFTER date",
    "ALTER TABLE meetings ADD COLUMN mode        ENUM('Online','Offline','Hybrid') DEFAULT 'Offline' AFTER time",
    "ALTER TABLE meetings ADD COLUMN venue       VARCHAR(255) DEFAULT NULL AFTER mode",
    "ALTER TABLE meetings ADD COLUMN status      ENUM('Scheduled','Completed','Cancelled') DEFAULT 'Scheduled' AFTER venue",
    "ALTER TABLE meetings ADD COLUMN feedback    TEXT         DEFAULT NULL AFTER status",
];

(async () => {
    const c = await mysql.createConnection({
        host: process.env.DB_HOST, user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME,
    });
    for (const sql of alterations) {
        try {
            await c.query(sql);
            const col = sql.match(/ADD COLUMN (\w+)/)[1];
            console.log(`✅ Added column: ${col}`);
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                const col = sql.match(/ADD COLUMN (\w+)/)[1];
                console.log(`ℹ️  Column already exists: ${col}`);
            } else throw e;
        }
    }
    // Update existing meetings to Completed status
    await c.query(`UPDATE meetings SET status = 'Completed' WHERE status IS NULL OR status = 'Scheduled'`);
    console.log('✅ Existing meetings set to Completed');
    const [cols] = await c.query('SHOW COLUMNS FROM meetings');
    console.table(cols.map(x => ({ Field: x.Field, Type: x.Type })));
    await c.end();
})();
