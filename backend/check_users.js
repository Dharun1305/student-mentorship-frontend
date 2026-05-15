const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
    try {
        console.log('🔍 Connecting to database...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'mentoring_app'
        });

        console.log('✅ Connected. Fetching users...');
        const [users] = await connection.query('SELECT id, email, password, role FROM users');

        console.log('\n--- USERS IN DATABASE ---');
        if (users.length === 0) {
            console.log('❌ NO USERS FOUND! The database is empty.');
            console.log('👉 Run "node setup.js" to seed the database.');
        } else {
            console.table(users);
        }
        console.log('-------------------------\n');

        await connection.end();
    } catch (e) {
        console.error('❌ Error:', e.message);
    }
})();
