/**
 * fix_passwords.js
 * Fixes all user passwords in the DB to be a proper bcrypt hash of 'password123'.
 * Run once: node fix_passwords.js
 */
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

(async () => {
    console.log('🔐 Fixing user passwords...\n');
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || '127.0.0.1',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'mentoring_app',
        });

        console.log('✅ Connected to database.');

        // Generate correct bcrypt hash for 'password123'
        const correctHash = await bcrypt.hash('password123', 10);
        console.log(`🔑 New hash for 'password123': ${correctHash}\n`);

        // Verify the hash works
        const valid = await bcrypt.compare('password123', correctHash);
        if (!valid) throw new Error('Hash verification failed!');
        console.log('✅ Hash verification passed.\n');

        // Fetch all users
        const [users] = await connection.query('SELECT id, email, role FROM users');
        if (users.length === 0) {
            console.log('❌ No users found. Please seed the database first (run setup.js or apply schema.sql + seed.sql).');
            return;
        }

        console.log(`📋 Found ${users.length} user(s). Updating passwords...\n`);

        // Update all users with the correct hash
        await connection.query('UPDATE users SET password = ?', [correctHash]);

        console.log('✅ All passwords updated to: password123\n');
        console.log('--- Users in database ---');
        console.table(users.map(u => ({ id: u.id, email: u.email, role: u.role, password: 'password123' })));
        console.log('\n🎉 Done! You can now login with:');
        console.log('   Email:    student1@example.com  (or any user email)');
        console.log('   Password: password123');

    } catch (err) {
        console.error('\n❌ Error:', err.message);
        if (err.code === 'ECONNREFUSED') {
            console.error('   → MySQL server is not running. Start MySQL and try again.');
        } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('   → Wrong DB credentials. Check your backend/.env file.');
        } else if (err.code === 'ER_BAD_DB_ERROR') {
            console.error('   → Database "mentoring_app" does not exist. Run setup.js first.');
        }
    } finally {
        if (connection) await connection.end();
    }
})();
