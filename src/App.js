import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Student Pages
import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import StudentProfile from "./pages/StudentProfile";
import StudentMarks from "./pages/StudentMarks";
import StudentMeetings from "./pages/StudentMeetings";
import StudentAnalytics from "./pages/StudentAnalytics";
import StudentAttendance from "./pages/StudentAttendance";

// Mentor Pages
import MentorDashboard from "./pages/MentorDashboard";
import MentorStudents from "./pages/MentorStudents";
import MentorStudentDetails from "./pages/MentorStudentDetails";
import MentorMarks from "./pages/MentorMarks";
import MentorMeetings from "./pages/MentorMeetings";
import MentorScheduleMeeting from "./pages/MentorScheduleMeeting";
import MentorFeedback from "./pages/MentorFeedback";
import MentorAnalytics from "./pages/MentorAnalytics";
import MentorProfile from "./pages/MentorProfile";
import MentorAttendance from "./pages/MentorAttendance";

// Tutor Pages
import TutorDashboard from "./pages/TutorDashboard";
import TutorMentors from "./pages/TutorMentors";
import TutorStudents from "./pages/TutorStudents";
import TutorAssignments from "./pages/TutorAssignments";
import TutorAttendance from "./pages/TutorAttendance";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminCreateUser from "./pages/AdminCreateUser";
import AdminManageUsers from "./pages/AdminManageUsers";
import AdminBulkImport from "./pages/AdminBulkImport";

function App() {
  return (
    <Router>
      <Routes>
        {/* Login */}
        <Route path="/" element={<Login />} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/student/marks" element={<StudentMarks />} />
        <Route path="/student/meetings" element={<StudentMeetings />} />
        <Route path="/student/analytics" element={<StudentAnalytics />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />

        {/* Mentor Routes */}
        <Route path="/mentor/dashboard" element={<MentorDashboard />} />
        <Route path="/mentor/students" element={<MentorStudents />} />
        <Route path="/mentor/student/:id" element={<MentorStudentDetails />} />
        <Route path="/mentor/marks" element={<MentorMarks />} />
        <Route path="/mentor/meetings" element={<MentorMeetings />} />
        <Route path="/mentor/schedule-meeting" element={<MentorScheduleMeeting />} />
        <Route path="/mentor/feedback" element={<MentorFeedback />} />
        <Route path="/mentor/analytics" element={<MentorAnalytics />} />
        <Route path="/mentor/profile" element={<MentorProfile />} />
        <Route path="/mentor/attendance" element={<MentorAttendance />} />

        {/* Tutor Routes */}
        <Route path="/tutor/dashboard" element={<TutorDashboard />} />
        <Route path="/tutor/mentors" element={<TutorMentors />} />
        <Route path="/tutor/students" element={<TutorStudents />} />
        <Route path="/tutor/assignments" element={<TutorAssignments />} />
        <Route path="/tutor/attendance" element={<TutorAttendance />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/create-user" element={<AdminCreateUser />} />
        <Route path="/admin/users" element={<AdminManageUsers />} />
        <Route path="/admin/bulk-import" element={<AdminBulkImport />} />
      </Routes>
    </Router>
  );
}

export default App;
