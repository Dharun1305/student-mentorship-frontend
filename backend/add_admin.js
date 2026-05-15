/**
 * add_admin.js  
 * Creates the default admin user: admin@sms.com / password123
 * Also alters the users table to support the 'admin' role ENUM value.
 * Run once: node add_admin.js
 */
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

(async () => {
    console.log('🔐 Setting up admin user...\n');
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || '127.0.0.1',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'mentoring_app',
        });

        console.log('✅ Connected to database.');

        // 1. Alter ENUM to add 'admin' (safe if already exists — will just note it)
        try {
            await connection.query(`
                ALTER TABLE users 
                MODIFY COLUMN role ENUM('student','mentor','tutor','admin') NOT NULL
            `);
            console.log("✅ users.role ENUM updated to include 'admin'.");
        } catch (e) {
            if (e.code === 'ER_NO_CHANGE') {
                console.log("ℹ️  ENUM already includes 'admin' — no change needed.");
            } else {
                throw e;
            }
        }

        // 2. Check if admin user already exists
        const [existing] = await connection.query(
            "SELECT id, email FROM users WHERE email = 'admin@sms.com'"
        );
        if (existing.length > 0) {
            console.log(`ℹ️  Admin user already exists (ID: ${existing[0].id}). Skipping creation.`);
        } else {
            // 3. Create admin user
            const hash = await bcrypt.hash('password123', 10);
            const [result] = await connection.query(
                `INSERT INTO users (name, email, password, role)
                 VALUES (?, ?, ?, 'admin')`,
                ['System Admin', 'admin@sms.com', hash]
            );
            console.log(`✅ Admin user created! ID: ${result.insertId}`);
        }

        console.log('\n🎉 Done! Admin login credentials:');
        console.log('   Email:    admin@sms.com');
        console.log('   Password: password123');
        console.log('   Role:     Admin\n');

    } catch (err) {
        console.error('\n❌ Error:', err.message);
    } finally {
        if (connection) await connection.end();
    }
})();
