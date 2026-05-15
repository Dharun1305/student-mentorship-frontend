// backend/src/mentorRoutes.js
const express = require("express");
const pool = require("./db");

const router = express.Router();

// GET /api/mentor/:id/profile
router.get("/:id/profile", async (req, res) => {
  try {
    const mentorId = req.params.id;
    const [rows] = await pool.query(
      `SELECT m.id, m.department, u.name, u.email, u.role
         FROM mentors m
         JOIN users u ON m.user_id = u.id
         WHERE m.id = ?`,
      [mentorId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Mentor not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching mentor profile:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/mentor/:id/students
router.get("/:id/students", async (req, res) => {
  try {
    const mentorId = req.params.id;
    const [rows] = await pool.query(
      `SELECT s.id, s.reg_no, u.name, s.section, s.batch, s.semester
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.mentor_id = ?`,
      [mentorId]
    );

    res.json(rows);
  } catch (err) {
    console.error("Error fetching mentor students:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/mentor/students (Fallback/Generic - for testing or if no ID provided)
// Ideally this should use session or return error, but for backward compatibility/debugging:
router.get("/students", async (req, res) => {
  // Return empty or documented error, or default to 1 for testing if really needed.
  // Better to error or require ID.
  // Let's forward to the ID based one if we can, or just query for id=1 for now to match previous state but valid.
  // Actually, let's keep it simple: generic route returns error or limited info?
  // Let's implement it to generic return all students? No, privacy.
  // Let's defaults to Mentor ID 1 for backward compatibility with the 'Quick Start' manual test flows if checking raw API
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.reg_no, u.name, s.section, s.batch, s.semester
           FROM students s
           JOIN users u ON s.user_id = u.id
           WHERE s.mentor_id = ?`,
      [1]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/mentor/subjects/all — All 36 predefined subjects
router.get("/subjects/all", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, code, semester FROM subjects ORDER BY semester ASC, code ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching all subjects:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/mentor/subjects/:semester — Predefined subjects for a semester
router.get("/subjects/:semester", async (req, res) => {
  try {
    const semester = req.params.semester;
    const [rows] = await pool.query(
      `SELECT id, name, code, semester FROM subjects WHERE semester = ? ORDER BY code`,
      [semester]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching subjects:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// GET /api/mentor/student-marks/:studentId — All marks for a student
router.get("/student-marks/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const [rows] = await pool.query(
      `SELECT id, subject, score, ia_number, semester_mark
       FROM marks
       WHERE student_id = ?
       ORDER BY subject ASC, COALESCE(ia_number, 99) ASC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching student marks:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/mentor/marks — Save or update CIA mark OR Semester Mark (UPSERT)
router.post("/marks", async (req, res) => {
  try {
    const { studentId, subject, score, iaNumber, semesterMark } = req.body;

    if (!studentId || !subject) {
      return res.status(400).json({ message: "studentId and subject are required" });
    }

    // ── Handle Semester Mark update ──────────────────────────
    if (semesterMark !== undefined && semesterMark !== "") {
      const semNum = Number(semesterMark);
      if (isNaN(semNum) || semNum < 0 || semNum > 100) {
        return res.status(400).json({ message: "Semester mark must be between 0 and 100" });
      }
      // Find a row for this subject (any ia_number) to store semester_mark
      // or create a dedicated row with ia_number = NULL if none exist
      const [existing] = await pool.query(
        `SELECT id FROM marks WHERE student_id = ? AND subject = ? LIMIT 1`,
        [studentId, subject]
      );
      let markId;
      if (existing.length > 0) {
        await pool.query(`UPDATE marks SET semester_mark = ? WHERE id = ?`, [semNum, existing[0].id]);
        markId = existing[0].id;
      } else {
        const [r] = await pool.query(
          `INSERT INTO marks (student_id, subject, score, ia_number, semester_mark) VALUES (?, ?, NULL, NULL, ?)`,
          [studentId, subject, semNum]
        );
        markId = r.insertId;
      }
      return res.status(200).json({ id: markId, student_id: Number(studentId), subject, semester_mark: semNum, updated: existing.length > 0 });
    }

    // ── Handle CIA Mark ─────────────────────────────────────
    if (score === undefined || score === "") {
      return res.status(400).json({ message: "score is required" });
    }
    const numScore = Number(score);
    if (isNaN(numScore) || numScore < 0 || numScore > 100) {
      return res.status(400).json({ message: "Score must be between 0 and 100" });
    }

    const [existing] = await pool.query(
      `SELECT id FROM marks WHERE student_id = ? AND subject = ? AND ia_number <=> ?`,
      [studentId, subject, iaNumber || null]
    );

    let markId;
    if (existing.length > 0) {
      await pool.query(`UPDATE marks SET score = ? WHERE id = ?`, [numScore, existing[0].id]);
      markId = existing[0].id;
    } else {
      const [result] = await pool.query(
        `INSERT INTO marks (student_id, subject, score, ia_number) VALUES (?, ?, ?, ?)`,
        [studentId, subject, numScore, iaNumber || null]
      );
      markId = result.insertId;
    }

    res.status(200).json({
      id: markId,
      student_id: Number(studentId),
      subject,
      score: numScore,
      ia_number: iaNumber,
      updated: existing.length > 0,
    });
  } catch (err) {
    console.error("Error saving mark:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/mentor/marks/:id — Delete a single mark entry
router.delete("/marks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM marks WHERE id = ?`, [id]);
    res.json({ message: "Mark deleted", id: Number(id) });
  } catch (err) {
    console.error("Error deleting mark:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/mentor/:id/meetings
router.get("/:id/meetings", async (req, res) => {
  try {
    const mentorId = req.params.id;
    const [rows] = await pool.query(
      `SELECT m.id, m.title, m.note, m.topic, m.date, m.time, m.mode, m.venue, m.status, m.feedback,
              s.id AS studentId, s.reg_no,
              u.name AS studentName
       FROM meetings m
       JOIN students s ON m.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE m.mentor_id = ?
       ORDER BY m.date DESC, m.time DESC`,
      [mentorId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching meetings:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/mentor/meetings/schedule — Schedule a new meeting
router.post("/meetings/schedule", async (req, res) => {
  try {
    const { studentId, mentorId, topic, date, time, mode, venue, note } = req.body;
    if (!studentId || !date) {
      return res.status(400).json({ message: "studentId and date are required" });
    }
    const mId = mentorId || 1;
    const [result] = await pool.query(
      `INSERT INTO meetings (mentor_id, student_id, title, topic, date, time, mode, venue, note, status, requested_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', 'mentor')`,
      [mId, studentId, topic || "Mentoring Session", topic || "Mentoring Session", date, time || null, mode || "Offline", venue || null, note || null]
    );
    res.status(201).json({
      id: result.insertId, mentorId: mId, studentId: Number(studentId),
      topic, date, time, mode, venue, note, status: "Scheduled"
    });
  } catch (err) {
    console.error("Error scheduling meeting:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/mentor/meetings/:id/feedback — Submit feedback for a meeting
router.post("/meetings/:id/feedback", async (req, res) => {
  try {
    const meetingId = req.params.id;
    const { feedback, status } = req.body;
    if (!feedback) {
      return res.status(400).json({ message: "feedback is required" });
    }
    await pool.query(
      `UPDATE meetings SET feedback = ?, status = ? WHERE id = ?`,
      [feedback, status || "Completed", meetingId]
    );
    res.json({ id: Number(meetingId), feedback, status: status || "Completed" });
  } catch (err) {
    console.error("Error saving feedback:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/mentor/meetings/:id
router.delete("/meetings/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM meetings WHERE id = ?", [req.params.id]);
    res.json({ message: "Meeting deleted", id: Number(req.params.id) });
  } catch (err) {
    console.error("Error deleting meeting:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/mentor/meetings (kept for backward compat)
router.post("/meetings", async (req, res) => {
  try {
    const { studentId, mentorId, note, date } = req.body;
    if (!studentId || !note || !date) {
      return res.status(400).json({ message: "studentId, note, date required" });
    }
    const mId = mentorId || 1;
    const [result] = await pool.query(
      `INSERT INTO meetings (mentor_id, student_id, note, date, status) VALUES (?, ?, ?, ?, 'Completed')`,
      [mId, studentId, note, date]
    );
    res.status(201).json({ id: result.insertId, mentorId: mId, studentId: Number(studentId), note, date });
  } catch (err) {
    console.error("Error saving meeting:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/mentor/:id/attendance — Read-only view of attendance for mentor's students
router.get("/:id/attendance", async (req, res) => {
  try {
    const mentorId = req.params.id;
    const [rows] = await pool.query(
      `SELECT a.id, a.subject, a.month, a.year, a.total_classes, a.classes_attended, a.note,
              s.id AS studentId, s.reg_no, u.name AS studentName
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE s.mentor_id = ?
       ORDER BY a.year DESC, a.month DESC, u.name ASC`,
      [mentorId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching mentor attendance:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

