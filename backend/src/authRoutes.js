const express = require('express');
const router = express.Router();
const pool = require('./db');
const bcrypt = require('bcryptjs');

// Login endpoint
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Find user by email
        const [users] = await pool.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = users[0];

        // Compare password with bcrypt hash stored in the database
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Get role-specific ID
        let roleId = null;
        let roleData = null;

        if (user.role === 'student') {
            const [students] = await pool.query(
                'SELECT * FROM students WHERE user_id = ?',
                [user.id]
            );
            if (students.length > 0) {
                roleId = students[0].id;
                roleData = students[0];
            }
        } else if (user.role === 'mentor') {
            const [mentors] = await pool.query(
                'SELECT * FROM mentors WHERE user_id = ?',
                [user.id]
            );
            if (mentors.length > 0) {
                roleId = mentors[0].id;
                roleData = mentors[0];
            }
        } else if (user.role === 'tutor') {
            const [tutors] = await pool.query(
                'SELECT * FROM tutors WHERE user_id = ?',
                [user.id]
            );
            if (tutors.length > 0) {
                roleId = tutors[0].id;
                roleData = tutors[0];
            }
        } else if (user.role === 'admin') {
            // Admin has no separate role table — use user id as roleId
            roleId = user.id;
            roleData = { department: 'Administration' };
        }

        // Return user data (without password)
        res.json({
            userId: user.id,
            roleId: roleId,
            email: user.email,
            name: user.name,
            role: user.role,
            roleData: roleData
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
});

module.exports = router;
