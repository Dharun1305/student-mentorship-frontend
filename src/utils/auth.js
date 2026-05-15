// Auth utility functions

// Get logged-in user from localStorage
export function getUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    try {
        return JSON.parse(userStr);
    } catch (e) {
        console.error('Error parsing user data:', e);
        return null;
    }
}

// Check if user is logged in
export function isLoggedIn() {
    return getUser() !== null;
}

// Get user's role-specific ID (student_id, mentor_id, or tutor_id)
export function getRoleId() {
    const user = getUser();
    return user ? user.roleId : null;
}

// Get user's role (student, mentor, tutor)
export function getRole() {
    const user = getUser();
    return user ? user.role : null;
}

// Logout function
export function logout() {
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Redirect to login if not authenticated
export function requireAuth(role = null) {
    const user = getUser();

    if (!user) {
        window.location.href = '/';
        return false;
    }

    if (role && user.role !== role) {
        console.error(`Access denied. Required role: ${role}, User role: ${user.role}`);
        window.location.href = '/';
        return false;
    }

    return true;
}
