// Role-Based Authorization Guard
// Factory function that returns middleware checking if user's role is in the allowed list

/**
 * Returns middleware that checks if req.user.role is one of the allowed roles.
 * Must be used AFTER authMiddleware so that req.user is populated.
 *
 * Usage: router.get('/endpoint', authMiddleware, requireRole('tutor', 'mentor'), handler)
 *
 * @param  {...string} allowedRoles - Roles allowed to access the route
 */
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}.`
            });
        }

        next();
    };
}

module.exports = requireRole;
