// Centralized API service for frontend
const API_BASE_URL = "http://localhost:5000/api";

// Generic fetch wrapper
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "API request failed");
        }

        return await response.json();
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        throw error;
    }
}

// Student API
export const studentAPI = {
    getMarks: (studentId) => fetchAPI(`/student/${studentId}/marks`),
    getMeetings: (studentId) => fetchAPI(`/student/${studentId}/meetings`),
};

// Mentor API
export const mentorAPI = {
    getStudents: () => fetchAPI("/mentor/students"),
    getMeetings: () => fetchAPI("/mentor/meetings"),
    addMark: (data) =>
        fetchAPI("/mentor/marks", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    addMeeting: (data) =>
        fetchAPI("/mentor/meetings", {
            method: "POST",
            body: JSON.stringify(data),
        }),
};

// Tutor API
export const tutorAPI = {
    getMentors: () => fetchAPI("/tutor/mentors"),
    getStudents: () => fetchAPI("/tutor/students"),
    assignStudent: (data) =>
        fetchAPI("/tutor/assign", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    getAnalytics: () => fetchAPI("/tutor/analytics"),
};

export default {
    student: studentAPI,
    mentor: mentorAPI,
    tutor: tutorAPI,
};
