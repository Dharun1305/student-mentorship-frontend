// add_attendance.js — Migration: create attendance table if not exists
const mysql = require("mysql2/promise");
require("dotenv").config();

async function run() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "mentoring_app",
    });

    console.log("Connected to database.");

    await connection.execute(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id INT NOT NULL,
      subject VARCHAR(100) NOT NULL,
      month INT NOT NULL,
      year INT NOT NULL,
      total_classes INT NOT NULL DEFAULT 0,
      classes_attended INT NOT NULL DEFAULT 0,
      note TEXT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      UNIQUE KEY unique_attendance (student_id, subject, month, year),
      INDEX idx_attendance_student (student_id)
    )
  `);

    console.log("✅ attendance table created (or already exists).");
    await connection.end();
}

run().catch((err) => {
    console.error("❌ Migration failed:", err.message);
    process.exit(1);
});
