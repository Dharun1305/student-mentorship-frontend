// backend/src/studentRoutes.js
const express = require("express");
const pool = require("./db");

const router = express.Router();

// GET /api/student/:id/profile
router.get("/:id/profile", async (req, res) => {
  try {
    const studentId = req.params.id;
    const [rows] = await pool.query(
      `SELECT s.id, s.reg_no, s.section, s.batch, s.semester, s.mentor_id,
              u.name, u.email, u.role
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`,
      [studentId]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Student not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching student profile:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/student/:id/marks
router.get("/:id/marks", async (req, res) => {
  try {
    const studentId = req.params.id;
    const [rows] = await pool.query(
      `SELECT subject, score, ia_number, semester_mark
       FROM marks
       WHERE student_id = ?
       ORDER BY subject ASC, ia_number ASC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching student marks:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/student/:id/meetings
router.get("/:id/meetings", async (req, res) => {
  try {
    const studentId = req.params.id;
    const [rows] = await pool.query(
      `SELECT m.id, m.note, m.topic, m.date, m.time, m.mode, m.venue, m.status, m.feedback,
              u.name AS mentorName
       FROM meetings m
       JOIN mentors mt ON m.mentor_id = mt.id
       JOIN users u ON mt.user_id = u.id
       WHERE m.student_id = ?
       ORDER BY m.date DESC, m.time DESC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching student meetings:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/student/:id/attendance — Read-only attendance for the logged-in student
router.get("/:id/attendance", async (req, res) => {
  try {
    const studentId = req.params.id;
    const [rows] = await pool.query(
      `SELECT id, subject, month, year, total_classes, classes_attended, note
       FROM attendance
       WHERE student_id = ?
       ORDER BY year DESC, month DESC, subject ASC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching student attendance:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
