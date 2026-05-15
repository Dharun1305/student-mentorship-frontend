import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./MentorDashboard.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function MentorDashboard() {
  const [data, setData] = useState({
    students: [],
    meetings: [],
    loading: true
  });

  // Get logged-in mentor ID
  const mentorId = getRoleId();

  // Check auth
  useEffect(() => {
    requireAuth('mentor');
  }, []);

  useEffect(() => {
    if (!mentorId) return;

    Promise.all([
      fetch(`http://localhost:5000/api/mentor/${mentorId}/students`).then(res => res.json()),
      fetch(`http://localhost:5000/api/mentor/${mentorId}/meetings`).then(res => res.json())
    ])
      .then(([studentsData, meetingsData]) => {
        setData({
          students: Array.isArray(studentsData) ? studentsData : [],
          meetings: Array.isArray(meetingsData) ? meetingsData : [],
          loading: false
        });
      })
      .catch(err => {
        console.error("Error loading dashboard data:", err);
        setData({ students: [], meetings: [], loading: false });
      });
  }, [mentorId]);

  // Get all marks for students to calculate at-risk
  const [allMarks, setAllMarks] = useState([]);

  useEffect(() => {
    if (data.students.length > 0) {
      // Fetch marks for first student to get an idea (can be expanded)
      Promise.all(
        data.students.slice(0, 5).map(s =>
          fetch(`http://localhost:5000/api/student/${s.id}/marks`)
            .then(res => res.json())
            .catch(() => [])
        )
      ).then(marksArrays => {
        setAllMarks(marksArrays.flat());
      });
    }
  }, [data.students]);

  // Calculate stats
  const totalMentees = data.students.length;
  const totalMeetings = data.meetings.length;

  // Estimate at-risk based on marks (score < 50)
  const lowScores = allMarks.filter(m => m.score < 50).length;
  const atRiskStudents = lowScores > 0 ? Math.min(lowScores, totalMentees) : 0;

  // Recent meetings (last 3)
  const recentMeetings = data.meetings.slice(0, 3);

  // Performance categories
  const goodStanding = totalMentees - atRiskStudents;
  const needsAttention = atRiskStudents;

  return (
    <div className="mentor-dashboard-layout">
      <Sidebar role="mentor" />

      <main className="mentor-dashboard-content">
        {/* Header */}
        <div className="md-header">
          <div>
            <h2 className="md-title">Welcome, Mentor</h2>
            <p className="md-subtitle">
              Quick view of your mentees, meetings, and activity summary.
            </p>
          </div>
          <div className="md-tag">Academic Year: 2024</div>
        </div>

        {data.loading && <div className="md-status">Loading dashboard...</div>}

        {!data.loading && (
          <>
            {/* KPI cards */}
            <div className="md-kpi-row">
              <div className="md-kpi-card">
                <span className="md-kpi-label">Total Mentees</span>
                <span className="md-kpi-value">{totalMentees}</span>
              </div>
              <div className="md-kpi-card">
                <span className="md-kpi-label">Meetings Conducted</span>
                <span className="md-kpi-value">{totalMeetings}</span>
              </div>
              <div className="md-kpi-card">
                <span className="md-kpi-label">Total Marks Recorded</span>
                <span className="md-kpi-value">{allMarks.length}</span>
              </div>
              <div className="md-kpi-card">
                <span className="md-kpi-label">At-Risk Students</span>
                <span className={`md-kpi-value ${atRiskStudents > 0 ? 'md-danger' : ''}`}>
                  {atRiskStudents}
                </span>
              </div>
            </div>

            {/* Two-column area */}
            <div className="md-grid">
              <div className="md-column">
                <div className="md-card md-highlight">
                  <h3>Your Students</h3>
                  <p className="md-muted">
                    Complete list of students under your mentorship.
                  </p>
                  <ul className="md-list">
                    {data.students.slice(0, 5).map((student) => (
                      <li key={student.id}>
                        {student.name} ({student.reg_no}) - Section {student.section}
                      </li>
                    ))}
                  </ul>
                  {data.students.length > 5 && (
                    <p className="md-muted">...and {data.students.length - 5} more</p>
                  )}
                  {data.students.length === 0 && (
                    <p className="md-muted">No students assigned yet.</p>
                  )}
                </div>

                <div className="md-card">
                  <h3>Recent Meetings</h3>
                  <p className="md-muted">Latest mentoring sessions conducted.</p>
                  <ul className="md-list">
                    {recentMeetings.map((meeting) => (
                      <li key={meeting.id}>
                        {new Date(meeting.date).toLocaleDateString()} – {meeting.studentName} - {meeting.note?.substring(0, 50)}...
                      </li>
                    ))}
                  </ul>
                  {data.meetings.length === 0 && (
                    <p className="md-muted">No meetings recorded yet.</p>
                  )}
                </div>
              </div>

              <div className="md-column">
                <div className="md-card">
                  <h3>Mentee Summary</h3>
                  <table className="md-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Good Standing</td>
                        <td>{goodStanding}</td>
                      </tr>
                      <tr>
                        <td>Needs Attention</td>
                        <td>{needsAttention}</td>
                      </tr>
                      <tr>
                        <td>Total Students</td>
                        <td><strong>{totalMentees}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="md-muted md-note">
                    Detailed analytics are available under the Analytics section.
                  </p>
                </div>

                <div className="md-card">
                  <h3>Quick Stats</h3>
                  <ul className="md-list">
                    <li>Total meetings this academic year: <strong>{totalMeetings}</strong></li>
                    <li>Students assigned: <strong>{totalMentees}</strong></li>
                    <li>Marks entries recorded: <strong>{allMarks.length}</strong></li>
                    <li>Average marks: <strong>{allMarks.length > 0 ? (allMarks.reduce((sum, m) => sum + m.score, 0) / allMarks.length).toFixed(1) : 'N/A'}</strong></li>
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
