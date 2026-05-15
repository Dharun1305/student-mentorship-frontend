const express = require("express");
const pool = require("./db");

const router = express.Router();

// GET /api/tutor/mentors - List all mentors
router.get("/mentors", async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT m.id, u.name, u.email, m.department
       FROM mentors m
       JOIN users u ON m.user_id = u.id
       ORDER BY u.name`
        );
        res.json(rows);
    } catch (err) {
        console.error("Error fetching mentors:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /api/tutor/students - List all students
router.get("/students", async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT s.id, s.reg_no, u.name, u.email, s.section, s.batch, 
              s.mentor_id, mu.name AS mentorName
       FROM students s
       JOIN users u ON s.user_id = u.id
       LEFT JOIN mentors m ON s.mentor_id = m.id
       LEFT JOIN users mu ON m.user_id = mu.id
       ORDER BY s.reg_no`
        );
        res.json(rows);
    } catch (err) {
        console.error("Error fetching students:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// POST /api/tutor/assign - Assign student to mentor
router.post("/assign", async (req, res) => {
    try {
        const { studentId, mentorId } = req.body;

        if (!studentId || !mentorId) {
            return res
                .status(400)
                .json({ message: "studentId and mentorId are required" });
        }

        await pool.query(`UPDATE students SET mentor_id = ? WHERE id = ?`, [
            mentorId,
            studentId,
        ]);

        res.json({
            message: "Student assigned to mentor successfully",
            studentId: Number(studentId),
            mentorId: Number(mentorId),
        });
    } catch (err) {
        console.error("Error assigning student:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /api/tutor/analytics - Get system-wide analytics
router.get("/analytics", async (req, res) => {
    try {
        // Get total counts
        const [studentCount] = await pool.query(
            `SELECT COUNT(*) as total FROM students`
        );
        const [mentorCount] = await pool.query(
            `SELECT COUNT(*) as total FROM mentors`
        );
        const [meetingCount] = await pool.query(
            `SELECT COUNT(*) as total FROM meetings`
        );

        // Get mentor load (students per mentor)
        const [mentorLoad] = await pool.query(
            `SELECT m.id, u.name, COUNT(s.id) as studentCount
       FROM mentors m
       JOIN users u ON m.user_id = u.id
       LEFT JOIN students s ON s.mentor_id = m.id
       GROUP BY m.id, u.name
       ORDER BY studentCount DESC`
        );

        // Get unassigned students
        const [unassigned] = await pool.query(
            `SELECT COUNT(*) as total FROM students WHERE mentor_id IS NULL`
        );

        res.json({
            totalStudents: studentCount[0].total,
            totalMentors: mentorCount[0].total,
            totalMeetings: meetingCount[0].total,
            unassignedStudents: unassigned[0].total,
            mentorLoad,
        });
    } catch (err) {
        console.error("Error fetching analytics:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// POST /api/tutor/attendance — UPSERT monthly attendance record
router.post("/attendance", async (req, res) => {
    try {
        const { studentId, subject, month, year, totalClasses, classesAttended, note } = req.body;
        if (!studentId || !subject || !month || !year) {
            return res.status(400).json({ message: "studentId, subject, month, and year are required" });
        }
        const total = Number(totalClasses) || 0;
        const attended = Number(classesAttended) || 0;
        if (attended > total) {
            return res.status(400).json({ message: "Classes attended cannot exceed total classes" });
        }

        const [existing] = await pool.query(
            `SELECT id FROM attendance WHERE student_id = ? AND subject = ? AND month = ? AND year = ?`,
            [studentId, subject, month, year]
        );

        let id;
        if (existing.length > 0) {
            await pool.query(
                `UPDATE attendance SET total_classes = ?, classes_attended = ?, note = ?, updated_at = NOW() WHERE id = ?`,
                [total, attended, note || null, existing[0].id]
            );
            id = existing[0].id;
        } else {
            const [result] = await pool.query(
                `INSERT INTO attendance (student_id, subject, month, year, total_classes, classes_attended, note)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [studentId, subject, month, year, total, attended, note || null]
            );
            id = result.insertId;
        }

        res.status(200).json({ id, studentId: Number(studentId), subject, month, year, totalClasses: total, classesAttended: attended, updated: existing.length > 0 });
    } catch (err) {
        console.error("Error saving attendance:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /api/tutor/attendance — All attendance records with student names
router.get("/attendance", async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT a.id, a.subject, a.month, a.year, a.total_classes, a.classes_attended, a.note,
                    s.id AS studentId, s.reg_no, u.name AS studentName
             FROM attendance a
             JOIN students s ON a.student_id = s.id
             JOIN users u ON s.user_id = u.id
             ORDER BY a.year DESC, a.month DESC, u.name ASC`
        );
        res.json(rows);
    } catch (err) {
        console.error("Error fetching attendance:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// PUT /api/tutor/attendance/:id — Update a single attendance record by ID
router.put("/attendance/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { totalClasses, classesAttended, note } = req.body;
        const total = Number(totalClasses) || 0;
        const attended = Number(classesAttended) || 0;
        if (attended > total) {
            return res.status(400).json({ message: "Classes attended cannot exceed total classes" });
        }
        const [result] = await pool.query(
            `UPDATE attendance SET total_classes = ?, classes_attended = ?, note = ?, updated_at = NOW() WHERE id = ?`,
            [total, attended, note || null, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Record not found" });
        }
        res.json({ id: Number(id), totalClasses: total, classesAttended: attended, note: note || null, updated: true });
    } catch (err) {
        console.error("Error updating attendance:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE /api/tutor/attendance/:id — Delete a record
router.delete("/attendance/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM attendance WHERE id = ?", [req.params.id]);
        res.json({ message: "Attendance record deleted", id: Number(req.params.id) });
    } catch (err) {
        console.error("Error deleting attendance:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

