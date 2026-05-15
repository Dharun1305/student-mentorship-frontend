const fs = require('fs');
const path = require('path');
const http = require('http');

console.log('🔍 Starting Backend Diagnostic Tool...');

// 1. Check .env
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    console.log('✅ .env file found.');
    require('dotenv').config();
} else {
    console.error('❌ .env file MISSING!');
}

// 2. Check Dependencies
try {
    require('express');
    require('mysql2');
    require('cors');
    require('dotenv');
    console.log('✅ Node modules found.');
} catch (e) {
    console.error('❌ Missing dependencies! Run "npm install"');
    console.error(e.message);
}

// 3. Check Database Connection
(async () => {
    try {
        console.log('⏳ Testing Database Connection...');
        const mysql = require('mysql2/promise');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'mentoring_app'
        });
        console.log('✅ Database Connection SUCCESSFUL!');
        await connection.end();
    } catch (e) {
        console.error('❌ Database Connection FAILED:', e.message);
        console.log('   - Ensure XAMPP MySQL is running.');
        console.log('   - Ensure database "mentoring_app" exists.');
    }

    // 4. Test Port 5000
    console.log('⏳ Testing Port 5000...');
    const server = http.createServer((req, res) => {
        res.writeHead(200);
        res.end('ok');
    });

    server.on('error', (e) => {
        if (e.code === 'EADDRINUSE') {
            console.error('❌ Port 5000 is ALREADY IN USE!');
            console.log('   - A previous server might still be running.');
            console.log('   - Use Task Manager to kill "node.exe" processes.');
        } else {
            console.error('❌ Failed to bind port 5000:', e.message);
        }
        process.exit(1);
    });

    server.listen(5000, () => {
        console.log('✅ Port 5000 is AVAILABLE (Server started successfully during test).');
        server.close(() => {
            console.log('✅ Diagnostic check COMPLETE. You are good to go!');
            console.log('\n👉 NOW RUN: npm run dev');
            process.exit(0);
        });
    });
})();
