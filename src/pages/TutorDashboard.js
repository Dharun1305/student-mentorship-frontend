import React from "react";
import TutorLayout from "./TutorLayout";
import "./TutorDashboard.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function TutorDashboard() {
  const [analytics, setAnalytics] = React.useState({
    totalStudents: 0,
    totalMentors: 0,
    totalMeetings: 0,
    unassignedStudents: 0,
    mentorLoad: [],
    loading: true
  });

  // Get logged-in tutor ID
  const tutorId = getRoleId();

  // Check auth
  React.useEffect(() => {
    requireAuth('tutor');
  }, []);

  React.useEffect(() => {
    if (!tutorId) return;

    fetch("http://localhost:5000/api/tutor/analytics")
      .then(res => res.json())
      .then(data => {
        setAnalytics({ ...data, loading: false });
      })
      .catch(err => {
        console.error("Error loading analytics:", err);
        setAnalytics(prev => ({ ...prev, loading: false }));
      });
  }, [tutorId]);

  return (
    <TutorLayout>
      <div className="tutor-page">
        {/* Header */}
        <div className="tutor-header">
          <div>
            <h2 className="tutor-title">Tutor Dashboard</h2>
            <p className="tutor-subtitle">
              Overview of mentors, students, and system analytics.
            </p>
          </div>
          <span className="tutor-pill">Academic Year: 2024–25</span>
        </div>

        {analytics.loading && <div className="t-status">Loading analytics...</div>}

        {!analytics.loading && (
          <>
            {/* KPI row */}
            <div className="tutor-grid">
              <div className="t-card">
                <span className="t-label">Total Mentors</span>
                <span className="t-value">{analytics.totalMentors}</span>
                <span className="t-foot">Across all departments</span>
              </div>
              <div className="t-card">
                <span className="t-label">Total Students</span>
                <span className="t-value">{analytics.totalStudents}</span>
                <span className="t-foot">Under mentoring</span>
              </div>
              <div className="t-card">
                <span className="t-label">Unassigned Students</span>
                <span className="t-value t-danger">{analytics.unassignedStudents}</span>
                <span className="t-foot">Need mentor assignment</span>
              </div>
              <div className="t-card">
                <span className="t-label">Total Meetings</span>
                <span className="t-value">{analytics.totalMeetings}</span>
                <span className="t-foot">Logged by mentors</span>
              </div>
            </div>

            {/* Mentor Load Distribution */}
            <div className="tutor-secondary">
              <div className="t-panel">
                <h3>Mentor Load Distribution</h3>
                <ul>
                  {analytics.mentorLoad.map((mentor, idx) => (
                    <li key={idx}>
                      {mentor.name}: {mentor.studentCount} students
                    </li>
                  ))}
                </ul>
                {analytics.mentorLoad.length === 0 && (
                  <p className="t-muted">No mentor data available.</p>
                )}
              </div>

              <div className="t-panel">
                <h3>Quick Actions</h3>
                <ul>
                  <li>Review unassigned students and assign mentors.</li>
                  <li>Check mentor workload balance.</li>
                  <li>Monitor meeting frequency and engagement.</li>
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </TutorLayout>
  );
}
