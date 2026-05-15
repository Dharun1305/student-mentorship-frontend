// backend/src/adminRoutes.js
const express = require("express");
const pool = require("./db");
const bcrypt = require("bcryptjs");

const router = express.Router();

// ─────────────────────────────────────────────
// GET /api/admin/users — List all users
// ─────────────────────────────────────────────
router.get("/users", async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT 
         u.id,
         u.name,
         u.email,
         u.role,
         u.created_at,
         COALESCE(s.id, m.id, t.id) AS role_id,
         s.reg_no,
         s.section,
         s.batch,
         m.department
       FROM users u
       LEFT JOIN students s ON u.id = s.user_id AND u.role = 'student'
       LEFT JOIN mentors  m ON u.id = m.user_id AND u.role = 'mentor'
       LEFT JOIN tutors   t ON u.id = t.user_id AND u.role = 'tutor'
       ORDER BY u.created_at DESC`
        );
        res.json(rows);
    } catch (err) {
        console.error("Admin — Error fetching users:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ─────────────────────────────────────────────
// GET /api/admin/stats — Quick KPI counts
// ─────────────────────────────────────────────
router.get("/stats", async (req, res) => {
    try {
        const [[{ total }]] = await pool.query("SELECT COUNT(*) as total FROM users");
        const [[{ students }]] = await pool.query("SELECT COUNT(*) as students FROM students");
        const [[{ mentors }]] = await pool.query("SELECT COUNT(*) as mentors FROM mentors");
        const [[{ tutors }]] = await pool.query("SELECT COUNT(*) as tutors FROM tutors");
        const [[{ meetings }]] = await pool.query("SELECT COUNT(*) as meetings FROM meetings");
        const [[{ unassigned }]] = await pool.query("SELECT COUNT(*) as unassigned FROM students WHERE mentor_id IS NULL");

        res.json({ total, students, mentors, tutors, meetings, unassigned });
    } catch (err) {
        console.error("Admin — Error fetching stats:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ─────────────────────────────────────────────
// POST /api/admin/users — Create a new user
// ─────────────────────────────────────────────
router.post("/users", async (req, res) => {
    const {
        name, email, password, role, phone,
        // Student-specific
        reg_no, section, batch, semester,
        // Mentor/Tutor specific
        department, designation, cabin,
    } = req.body;

    if (!name || !email || !password || !role) {
        return res.status(400).json({ message: "name, email, password, role are required" });
    }

    const validRoles = ["student", "mentor", "tutor"];
    if (!validRoles.includes(role)) {
        return res.status(400).json({ message: "role must be student, mentor, or tutor" });
    }

    // Validate role-specific required fields
    if (role === "student" && !reg_no) {
        return res.status(400).json({ message: "reg_no is required for students" });
    }

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // 1. Check email uniqueness
        const [existing] = await connection.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );
        if (existing.length > 0) {
            await connection.rollback();
            return res.status(409).json({ message: "A user with this email already exists" });
        }

        // 2. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Insert into users table
        const [userResult] = await connection.query(
            `INSERT INTO users (name, email, password, role)
       VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, role]
        );
        const userId = userResult.insertId;

        // 4. Insert into role-specific table
        let roleId = null;
        if (role === "student") {
            const [r] = await connection.query(
                `INSERT INTO students (user_id, reg_no, section, batch, mentor_id)
         VALUES (?, ?, ?, ?, NULL)`,
                [userId, reg_no, section || 'A', batch || '2024']
            );
            roleId = r.insertId;
        } else if (role === "mentor") {
            const [r] = await connection.query(
                `INSERT INTO mentors (user_id, department)
         VALUES (?, ?)`,
                [userId, department || 'Computer Science']
            );
            roleId = r.insertId;
        } else if (role === "tutor") {
            const [r] = await connection.query(
                `INSERT INTO tutors (user_id, department)
         VALUES (?, ?)`,
                [userId, department || "Computer Science"]
            );
            roleId = r.insertId;
        }

        await connection.commit();

        res.status(201).json({
            message: "User created successfully",
            userId,
            roleId,
            name,
            email,
            role,
        });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error("Admin — Error creating user:", err);
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "Email or Reg No already exists" });
        }
        res.status(500).json({ message: "Server error" });
    } finally {
        if (connection) connection.release();
    }
});

// ─────────────────────────────────────────────
// DELETE /api/admin/users/:id — Delete a user
// ─────────────────────────────────────────────
router.delete("/users/:id", async (req, res) => {
    try {
        const userId = req.params.id;

        // Prevent deleting admin users via API (safety)
        const [rows] = await pool.query("SELECT role FROM users WHERE id = ?", [userId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        if (rows[0].role === "admin") {
            return res.status(403).json({ message: "Cannot delete admin users via this API" });
        }

        await pool.query("DELETE FROM users WHERE id = ?", [userId]);

        res.json({ message: "User deleted successfully", userId: Number(userId) });
    } catch (err) {
        console.error("Admin — Error deleting user:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
