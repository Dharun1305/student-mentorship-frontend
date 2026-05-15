const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function rebuild() {
    // Connect without specifying a database (so we can DROP/CREATE it)
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        multipleStatements: true
    });

    console.log('Connected to MySQL');

    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

    console.log('Running schema.sql...');
    await conn.query(schema);
    console.log('Schema created successfully');

    console.log('Running seed.sql...');
    await conn.query(seed);
    console.log('Seed data inserted successfully');

    await conn.end();
    console.log('Done! Database rebuilt.');
    process.exit(0);
}

rebuild().catch(err => {
    console.error('ERROR:', err.message);
    process.exit(1);
});
