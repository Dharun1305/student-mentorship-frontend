/**
 * setup_subjects.js
 * Creates the subjects table and seeds 36 predefined subjects
 * across 6 semesters (6 subjects each).
 * Also adds semester_mark column to marks table.
 * Run once: node setup_subjects.js
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const SUBJECTS = [
    // Semester 1
    { code: 'MA101', name: 'Engineering Mathematics I', semester: 1 },
    { code: 'PH101', name: 'Engineering Physics', semester: 1 },
    { code: 'CH101', name: 'Engineering Chemistry', semester: 1 },
    { code: 'CS101', name: 'Problem Solving & C Programming', semester: 1 },
    { code: 'ME101', name: 'Engineering Graphics', semester: 1 },
    { code: 'EN101', name: 'Technical English', semester: 1 },

    // Semester 2
    { code: 'MA201', name: 'Engineering Mathematics II', semester: 2 },
    { code: 'CS201', name: 'Data Structures', semester: 2 },
    { code: 'CS202', name: 'Digital Principles & System Design', semester: 2 },
    { code: 'CS203', name: 'Object Oriented Programming', semester: 2 },
    { code: 'EC201', name: 'Electronic Devices & Circuits', semester: 2 },
    { code: 'EN201', name: 'Professional Communication', semester: 2 },

    // Semester 3
    { code: 'MA301', name: 'Discrete Mathematics', semester: 3 },
    { code: 'CS301', name: 'Design & Analysis of Algorithms', semester: 3 },
    { code: 'CS302', name: 'Computer Organisation & Architecture', semester: 3 },
    { code: 'CS303', name: 'Database Management Systems', semester: 3 },
    { code: 'CS304', name: 'Operating Systems', semester: 3 },
    { code: 'CS305', name: 'Software Engineering', semester: 3 },

    // Semester 4
    { code: 'CS401', name: 'Theory of Computation', semester: 4 },
    { code: 'CS402', name: 'Computer Networks', semester: 4 },
    { code: 'CS403', name: 'Compiler Design', semester: 4 },
    { code: 'CS404', name: 'Microprocessors & Microcontrollers', semester: 4 },
    { code: 'CS405', name: 'Web Technologies', semester: 4 },
    { code: 'MA401', name: 'Probability & Statistics', semester: 4 },

    // Semester 5
    { code: 'CS501', name: 'Artificial Intelligence', semester: 5 },
    { code: 'CS502', name: 'Machine Learning', semester: 5 },
    { code: 'CS503', name: 'Information Security', semester: 5 },
    { code: 'CS504', name: 'Cloud Computing', semester: 5 },
    { code: 'CS505', name: 'Mobile Application Development', semester: 5 },
    { code: 'CS506', name: 'Big Data Analytics', semester: 5 },

    // Semester 6
    { code: 'CS601', name: 'Deep Learning', semester: 6 },
    { code: 'CS602', name: 'Internet of Things', semester: 6 },
    { code: 'CS603', name: 'Distributed Systems', semester: 6 },
    { code: 'CS604', name: 'Natural Language Processing', semester: 6 },
    { code: 'CS605', name: 'Software Testing & QA', semester: 6 },
    { code: 'CS606', name: 'Project Work', semester: 6 },
];

(async () => {
    const c = await mysql.createConnection({
        host: process.env.DB_HOST, user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME,
    });

    // 1. Create subjects table
    await c.query(`
    CREATE TABLE IF NOT EXISTS subjects (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      code       VARCHAR(20)  NOT NULL UNIQUE,
      name       VARCHAR(150) NOT NULL,
      semester   INT          NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
    console.log('✅ subjects table ready');

    // 2. Truncate + re-seed (clean state)
    const [existing] = await c.query('SELECT COUNT(*) as n FROM subjects');
    if (existing[0].n > 0) {
        await c.query('DELETE FROM subjects');
        console.log('ℹ️  Cleared old subjects');
    }
    for (const s of SUBJECTS) {
        await c.query(
            'INSERT INTO subjects (code, name, semester) VALUES (?, ?, ?)',
            [s.code, s.name, s.semester]
        );
    }
    console.log(`✅ Seeded ${SUBJECTS.length} subjects across 6 semesters`);

    // 3. Add semester_mark column to marks (if not already there)
    try {
        await c.query('ALTER TABLE marks ADD COLUMN semester_mark DECIMAL(5,2) DEFAULT NULL');
        console.log('✅ semester_mark column added to marks');
    } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') console.log('ℹ️  semester_mark already exists');
        else throw e;
    }

    const [allSubs] = await c.query('SELECT semester, COUNT(*) as n FROM subjects GROUP BY semester ORDER BY semester');
    console.log('\nSubjects per semester:');
    console.table(allSubs);
    await c.end();
})();
