// JWT Authentication Middleware
// Verifies Bearer token from Authorization header and attaches user info to req.user

const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'mentorship_secret_key_2024';

/**
 * Middleware: Verify JWT token
 * Extracts token from "Authorization: Bearer <token>" header
 * Attaches decoded payload { userId, role, roleId } to req.user
 */
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = {
            userId: decoded.userId,
            role: decoded.role,
            roleId: decoded.roleId
        };
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired. Please login again.'
            });
        }
        return res.status(401).json({
            success: false,
            message: 'Invalid token.'
        });
    }
}

module.exports = authMiddleware;
