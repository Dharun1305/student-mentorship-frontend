const express = require("express");
const pool = require("./db");

const router = express.Router();

// GET /api/student/:id/marks
router.get("/:id/marks", async (req, res) => {
  try {
    const studentId = req.params.id;
    const [rows] = await pool.query(
      `SELECT subject, score, ia_number
       FROM marks
       WHERE student_id = ?
       ORDER BY id DESC`,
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
      `SELECT m.id,
              m.note,
              m.date,
              u.name AS mentorName
       FROM meetings m
       JOIN mentors mt ON m.mentor_id = mt.id
       JOIN users u ON mt.user_id = u.id
       WHERE m.student_id = ?
       ORDER BY m.date DESC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching student meetings:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
