import React from "react";
import "./StudentDashboard.css";
import Sidebar from "../components/Sidebar";
import { getRoleId, requireAuth } from "../utils/auth";

export default function StudentDashboard() {
  const [stats, setStats] = React.useState({
    marks: [],
    meetings: [],
    loading: true
  });

  // Get logged-in student ID
  const studentId = getRoleId();

  // Check auth
  React.useEffect(() => {
    requireAuth('student');
  }, []);

  React.useEffect(() => {
    if (!studentId) {
      setStats({ marks: [], meetings: [], loading: false });
      return;
    }
    // Fetch both marks and meetings
    Promise.all([
      fetch(`http://localhost:5000/api/student/${studentId}/marks`).then(res => res.json()),
      fetch(`http://localhost:5000/api/student/${studentId}/meetings`).then(res => res.json())
    ])
      .then(([marksData, meetingsData]) => {
        setStats({
          marks: Array.isArray(marksData) ? marksData : [],
          meetings: Array.isArray(meetingsData) ? meetingsData : [],
          loading: false
        });
      })
      .catch(err => {
        console.error("Error loading dashboard data:", err);
        setStats({ marks: [], meetings: [], loading: false });
      });
  }, [studentId]);

  // Calculate average score
  const averageScore = stats.marks.length > 0
    ? (stats.marks.reduce((sum, m) => sum + parseFloat(m.score || 0), 0) / stats.marks.length).toFixed(1)
    : 0;

  // Count unique subjects
  const totalSubjects = new Set(stats.marks.map(m => m.subject)).size;

  return (
    <div className="student-dashboard-layout">
      <Sidebar role="student" />

      <main className="student-dashboard-content">
        {/* Header */}
        <div className="sd-header">
          <div>
            <h2 className="sd-title">Welcome, Student</h2>
            <p className="sd-subtitle">
              Quick view of your current semester performance and mentoring activity.
            </p>
          </div>
          <div className="sd-semester-tag">Academic Year: 2024</div>
        </div>

        {stats.loading && <div className="sd-status">Loading dashboard...</div>}

        {!stats.loading && (
          <>
            {/* KPI Cards */}
            <div className="sd-kpi-row">
              <div className="sd-kpi-card">
                <span className="sd-kpi-label">Total Subjects</span>
                <span className="sd-kpi-value">{totalSubjects}</span>
              </div>
              <div className="sd-kpi-card">
                <span className="sd-kpi-label">Average Score</span>
                <span className="sd-kpi-value sd-good">{averageScore}%</span>
              </div>
              <div className="sd-kpi-card">
                <span className="sd-kpi-label">Total Marks</span>
                <span className="sd-kpi-value">{stats.marks.length}</span>
              </div>
              <div className="sd-kpi-card">
                <span className="sd-kpi-label">Meetings Attended</span>
                <span className="sd-kpi-value">{stats.meetings.length}</span>
              </div>
            </div>

            {/* Two-column area */}
            <div className="sd-grid">
              {/* Left: Recent meetings */}
              <div className="sd-column">
                <div className="sd-card">
                  <h3>Recent Mentoring Meetings</h3>
                  <p className="sd-muted">
                    Latest meetings with your mentor.
                  </p>
                  {stats.meetings.slice(0, 3).map((meeting, idx) => (
                    <div key={idx} className="sd-upcoming">
                      <div>
                        <div className="sd-up-label">Date</div>
                        <div className="sd-up-value">
                          {new Date(meeting.date).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <div className="sd-up-label">Mentor</div>
                        <div className="sd-up-value">{meeting.mentorName}</div>
                      </div>
                    </div>
                  ))}
                  {stats.meetings.length === 0 && (
                    <p className="sd-muted">No meetings recorded yet.</p>
                  )}
                </div>
              </div>

              {/* Right: Recent marks */}
              <div className="sd-column">
                <div className="sd-card">
                  <h3>Recent Marks</h3>
                  <table className="sd-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Score</th>
                        <th>IA</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.marks.slice(0, 5).map((mark, idx) => (
                        <tr key={idx}>
                          <td>{mark.subject}</td>
                          <td>{mark.score}</td>
                          <td>{mark.ia_number || "N/A"}</td>
                          <td className={`sd-status ${mark.score >= 50 ? 'sd-status-good' : 'sd-status-watch'}`}>
                            {mark.score >= 50 ? 'Pass' : 'Fail'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {stats.marks.length === 0 && (
                    <p className="sd-muted">No marks recorded yet.</p>
                  )}
                  <p className="sd-muted sd-note">
                    Detailed charts are available under the Marks section.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
