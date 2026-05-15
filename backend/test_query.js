const mysql = require('mysql2/promise');
require('dotenv').config();
(async () => {
    const c = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME
    });
    try {
        const [rows] = await c.query(`
      SELECT 
        u.id, u.name, u.email, u.role, u.created_at,
        COALESCE(s.id, m.id, t.id) AS role_id,
        s.reg_no, s.section, s.batch,
        m.department
      FROM users u
      LEFT JOIN students s ON u.id = s.user_id AND u.role = 'student'
      LEFT JOIN mentors  m ON u.id = m.user_id AND u.role = 'mentor'
      LEFT JOIN tutors   t ON u.id = t.user_id AND u.role = 'tutor'
      ORDER BY u.created_at DESC
    `);
        console.log('SUCCESS - rows:', rows.length);
        console.log(JSON.stringify(rows[0], null, 2));
    } catch (e) {
        console.error('SQL ERROR:', e.message, '| code:', e.code);
    }
    await c.end();
})();
