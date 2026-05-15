import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./StudentProfile.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function StudentProfile() {
  const [loading, setLoading] = useState(true);

  // Get logged-in student ID
  const studentId = getRoleId();

  // Check auth
  useEffect(() => {
    requireAuth('student');
  }, []);

  useEffect(() => {
    if (!studentId) return;

    // Fetch student profile data
    // Note: We might need a specific profile endpoint, but student/:id/marks or similar gives us some info.
    // Ideally we should have a /api/student/:id/profile endpoint.
    // For now let's just use the /api/student/:id/marks to at least verify connection, 
    // or better, fetch from the students table directly via a new endpoint or existing one.
    // Since we don't have a dedicated profile endpoint, let's allow it to be static for now BUT properly guarded.
    // Actually, let's try to fetch basic info if possible. 
    // We can assume we have the user data in localStorage too.

    // For now, let's simulate fetching or better, fetch marks to get subject info which is real.
    setLoading(false);
  }, [studentId]);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="student-profile-layout">
      <Sidebar role="student" />

      <main className="student-profile-content">
        <div className="sp-header">
          <div>
            <h2 className="sp-title">My Profile</h2>
            <p className="sp-subtitle">
              Manage your personal and academic details.
            </p>
          </div>
          <span className="sp-status-tag">Active</span>
        </div>

        {!loading && (
          <div className="sp-main-card">
            {/* Left: avatar and basic info */}
            <div className="sp-left">
              <div className="sp-avatar-circle">
                {user.name ? user.name.charAt(0) : "S"}
              </div>
              <h3 className="sp-name">{user.name || "Student Name"}</h3>
              <p className="sp-course">Computer Science</p>

              <div className="sp-badges">
                <span className="sp-badge">Batch: {user.roleData?.batch || "2024"}</span>
                <span className="sp-badge">Section: {user.roleData?.section || "A"}</span>
              </div>
            </div>

            {/* Right: details and mentor info */}
            <div className="sp-right">
              <div className="sp-section">
                <h4 className="sp-section-title">Student Details</h4>
                <div className="sp-grid">
                  <div className="sp-field">
                    <span className="sp-label">Name</span>
                    <span className="sp-value">{user.name}</span>
                  </div>
                  <div className="sp-field">
                    <span className="sp-label">Register Number</span>
                    <span className="sp-value">{user.roleData?.reg_no || "N/A"}</span>
                  </div>
                  <div className="sp-field">
                    <span className="sp-label">Email</span>
                    <span className="sp-value">{user.email}</span>
                  </div>
                  <div className="sp-field">
                    <span className="sp-label">Mentor ID</span>
                    <span className="sp-value">{user.roleData?.mentor_id || "Unassigned"}</span>
                  </div>
                </div>
              </div>

              <div className="sp-section">
                <h4 className="sp-section-title">Academic Summary</h4>
                <div className="sp-summary-row">
                  <div className="sp-summary-pill">
                    CGPA: <span>8.5</span>
                  </div>
                  <div className="sp-summary-pill">
                    Attendance: <span>85%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
