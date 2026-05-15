// src/pages/MentorAnalytics.js
import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { Bar, Pie, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import "./MentorAnalytics.css";
import { getRoleId, requireAuth } from "../utils/auth";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444",
  "#3b82f6", "#8b5cf6", "#14b8a6", "#f97316",
  "#ec4899", "#84cc16",
];

export default function MentorAnalytics() {
  const [students, setStudents] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [allMarks, setAllMarks] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const mentorId = getRoleId();

  useEffect(() => { requireAuth("mentor"); }, []);

  useEffect(() => {
    if (!mentorId) return;
    Promise.all([
      fetch(`http://localhost:5000/api/mentor/${mentorId}/students`).then(r => r.json()),
      fetch(`http://localhost:5000/api/mentor/${mentorId}/meetings`).then(r => r.json()),
      fetch(`http://localhost:5000/api/mentor/${mentorId}/attendance`).then(r => r.json()),
    ])
      .then(([studentsData, meetingsData, attendanceData]) => {
        setStudents(Array.isArray(studentsData) ? studentsData : []);
        setMeetings(Array.isArray(meetingsData) ? meetingsData : []);
        setAllAttendance(Array.isArray(attendanceData) ? attendanceData : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading analytics:", err);
        setLoading(false);
      });
  }, [mentorId]);

  useEffect(() => {
    if (students.length === 0) return;
    Promise.all(
      students.map(s =>
        fetch(`http://localhost:5000/api/student/${s.id}/marks`)
          .then(r => r.json()).catch(() => [])
      )
    ).then(marksArrays => {
      setAllMarks(marksArrays.flat().map((m, i) => ({
        ...m,
        studentName: students[marksArrays.findIndex((_, idx) =>
          marksArrays.slice(0, idx + 1).flat().length > i
        ) - 1]?.name || "",
      })));
    });
  }, [students]);

  /* ─── MARKS ANALYTICS ─── */
  // Average per subject
  const subjectAgg = allMarks.reduce((acc, m) => {
    if (!m.subject) return acc;
    if (!acc[m.subject]) acc[m.subject] = { total: 0, count: 0 };
    if (m.score !== null && m.score !== undefined) {
      acc[m.subject].total += parseFloat(m.score);
      acc[m.subject].count += 1;
    }
    return acc;
  }, {});

  const subjectLabels = Object.keys(subjectAgg);
  const subjectAvgs = subjectLabels.map(s =>
    subjectAgg[s].count > 0 ? (subjectAgg[s].total / subjectAgg[s].count).toFixed(1) : 0
  );

  const subjectBarData = {
    labels: subjectLabels,
    datasets: [{
      label: "Avg Score",
      data: subjectAvgs,
      backgroundColor: subjectLabels.map((_, i) => COLORS[i % COLORS.length] + "cc"),
      borderColor: subjectLabels.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 1.5,
      borderRadius: 6,
    }],
  };

  // IA-wise trend (avg across all students)
  const iaAgg = allMarks.filter(m => m.ia_number).reduce((acc, m) => {
    const key = `IA ${m.ia_number}`;
    if (!acc[key]) acc[key] = { total: 0, count: 0 };
    if (m.score !== null) { acc[key].total += parseFloat(m.score); acc[key].count += 1; }
    return acc;
  }, {});
  const iaLabels = Object.keys(iaAgg).sort();
  const iaAvgs = iaLabels.map(k => iaAgg[k].count > 0 ? (iaAgg[k].total / iaAgg[k].count).toFixed(1) : 0);

  const iaTrendData = {
    labels: iaLabels,
    datasets: [{
      label: "Avg Score across Students",
      data: iaAvgs,
      borderColor: "#6366f1",
      backgroundColor: "rgba(99,102,241,0.15)",
      tension: 0.4,
      fill: true,
      pointBackgroundColor: "#6366f1",
      pointRadius: 5,
    }],
  };

  // Performance distribution: below 40, 40-60, 60-80, 80+
  const scoredMarks = allMarks.filter(m => m.score !== null && m.score !== undefined);
  const perfCounts = [
    scoredMarks.filter(m => m.score < 40).length,
    scoredMarks.filter(m => m.score >= 40 && m.score < 60).length,
    scoredMarks.filter(m => m.score >= 60 && m.score < 80).length,
    scoredMarks.filter(m => m.score >= 80).length,
  ];
  const perfPieData = {
    labels: ["Below 40 (Failing)", "40–60 (Average)", "60–80 (Good)", "80+ (Excellent)"],
    datasets: [{
      data: perfCounts,
      backgroundColor: ["#ef4444cc", "#f59e0bcc", "#6366f1cc", "#10b981cc"],
      borderColor: ["#ef4444", "#f59e0b", "#6366f1", "#10b981"],
      borderWidth: 2,
    }],
  };



  /* ─── MEETINGS ANALYTICS ─── */
  // Meetings by month
  const meetingsByMonth = meetings.reduce((acc, m) => {
    if (!m.date) return acc;
    const d = new Date(m.date);
    const key = `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const meetingMonthLabels = Object.keys(meetingsByMonth).slice(-8);
  const meetingMonthBarData = {
    labels: meetingMonthLabels,
    datasets: [{
      label: "Meetings",
      data: meetingMonthLabels.map(k => meetingsByMonth[k]),
      backgroundColor: "#8b5cf6cc",
      borderColor: "#8b5cf6",
      borderWidth: 1.5,
      borderRadius: 6,
    }],
  };

  // Meetings by status
  const statusAgg = meetings.reduce((acc, m) => {
    const s = m.status || "Unknown";
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const statusPieData = {
    labels: Object.keys(statusAgg),
    datasets: [{
      data: Object.values(statusAgg),
      backgroundColor: ["#10b981cc", "#f59e0bcc", "#ef4444cc", "#6366f1cc", "#3b82f6cc"],
      borderColor: ["#10b981", "#f59e0b", "#ef4444", "#6366f1", "#3b82f6"],
      borderWidth: 2,
    }],
  };

  // Meetings by mode
  const modeAgg = meetings.reduce((acc, m) => {
    const mode = m.mode || "Unknown";
    acc[mode] = (acc[mode] || 0) + 1;
    return acc;
  }, {});
  const modeDoughnutData = {
    labels: Object.keys(modeAgg),
    datasets: [{
      data: Object.values(modeAgg),
      backgroundColor: ["#3b82f6cc", "#f59e0bcc", "#10b981cc"],
      borderColor: ["#3b82f6", "#f59e0b", "#10b981"],
      borderWidth: 2,
    }],
  };

  /* ─── ATTENDANCE ANALYTICS ─── */
  // Subject-wise avg attendance %
  const attSubjectAgg = allAttendance.reduce((acc, a) => {
    if (!a.subject) return acc;
    if (!acc[a.subject]) acc[a.subject] = { totalClasses: 0, totalAttended: 0 };
    acc[a.subject].totalClasses += parseFloat(a.total_classes || 0);
    acc[a.subject].totalAttended += parseFloat(a.classes_attended || 0);
    return acc;
  }, {});
  const attSubjectLabels = Object.keys(attSubjectAgg);
  const attSubjectPcts = attSubjectLabels.map(s => {
    const d = attSubjectAgg[s];
    return d.totalClasses > 0 ? ((d.totalAttended / d.totalClasses) * 100).toFixed(1) : 0;
  });
  const attSubjectBarData = {
    labels: attSubjectLabels,
    datasets: [{
      label: "Avg Attendance %",
      data: attSubjectPcts,
      backgroundColor: attSubjectLabels.map((_, i) => COLORS[i % COLORS.length] + "cc"),
      borderColor: attSubjectLabels.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 1.5,
      borderRadius: 6,
    }],
  };

  // Month-wise attendance trend (avg %)
  const attMonthAgg = allAttendance.reduce((acc, a) => {
    const key = `${MONTH_NAMES[(a.month || 1) - 1]} ${a.year || ""}`;
    if (!acc[key]) acc[key] = { totalClasses: 0, totalAttended: 0 };
    acc[key].totalClasses += parseFloat(a.total_classes || 0);
    acc[key].totalAttended += parseFloat(a.classes_attended || 0);
    return acc;
  }, {});
  const attMonthSorted = Object.entries(attMonthAgg)
    .sort(([a], [b]) => {
      const parseKey = k => {
        const [mon, yr] = k.split(" ");
        return new Date(`${mon} 1, ${yr}`);
      };
      return parseKey(a) - parseKey(b);
    })
    .slice(-8);
  const attMonthLabels = attMonthSorted.map(([k]) => k);
  const attMonthPcts = attMonthSorted.map(([, v]) =>
    v.totalClasses > 0 ? ((v.totalAttended / v.totalClasses) * 100).toFixed(1) : 0
  );
  const attMonthLineData = {
    labels: attMonthLabels,
    datasets: [{
      label: "Avg Attendance %",
      data: attMonthPcts,
      borderColor: "#10b981",
      backgroundColor: "rgba(16,185,129,0.15)",
      tension: 0.4,
      fill: true,
      pointBackgroundColor: "#10b981",
      pointRadius: 5,
    }],
  };

  // Students below 75% attendance
  const studentAttAgg = {};
  allAttendance.forEach(a => {
    const sId = a.studentId;
    if (!sId) return;
    if (!studentAttAgg[sId]) {
      studentAttAgg[sId] = { name: a.studentName, totalClasses: 0, totalAttended: 0 };
    }
    studentAttAgg[sId].totalClasses += parseFloat(a.total_classes || 0);
    studentAttAgg[sId].totalAttended += parseFloat(a.classes_attended || 0);
  });
  const studentAttList = Object.values(studentAttAgg).map(s => ({
    ...s,
    pct: s.totalClasses > 0 ? ((s.totalAttended / s.totalClasses) * 100).toFixed(1) : 0,
  })).sort((a, b) => a.pct - b.pct);

  const attRiskCount = studentAttList.filter(s => parseFloat(s.pct) < 75).length;

  // Overall avg attendance
  const totalClasses = allAttendance.reduce((s, a) => s + parseFloat(a.total_classes || 0), 0);
  const totalAttended = allAttendance.reduce((s, a) => s + parseFloat(a.classes_attended || 0), 0);
  const overallAttPct = totalClasses > 0 ? ((totalAttended / totalClasses) * 100).toFixed(1) : "—";

  /* ─── KPIs ─── */
  const lowMarkCount = scoredMarks.filter(m => m.score < 50).length;
  const atRiskCount = Math.min(lowMarkCount > 0 ? Math.ceil(lowMarkCount / Math.max(subjectLabels.length, 1)) : 0, students.length);
  const completedMeetings = meetings.filter(m => m.status === "Completed").length;

  /* ─── CHART OPTIONS ─── */
  const barOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } };
  const lineOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } };
  const pieOpts = { responsive: true, maintainAspectRatio: false };

  const tabs = ["overview", "marks", "meetings", "attendance"];

  return (
    <div className="ma-layout">
      <Sidebar role="mentor" />

      <main className="ma-content">
        {/* Header */}
        <div className="ma-header">
          <div>
            <h2 className="ma-title">Mentor Analytics</h2>
            <p className="ma-subtitle">
              Comprehensive overview of your mentees' marks, meetings, and attendance.
            </p>
          </div>
          <div className="ma-header-badge">
            {students.length} Mentees
          </div>
        </div>

        {loading && (
          <div className="ma-loading">
            <div className="ma-spinner" />
            <span>Loading analytics data…</span>
          </div>
        )}

        {!loading && (
          <>
            {/* KPI Cards */}
            <div className="ma-kpi-row">
              <div className="ma-kpi-card" style={{ "--accent": "#6366f1" }}>
                <span className="ma-kpi-icon">👥</span>
                <div>
                  <span className="ma-kpi-label">Total Mentees</span>
                  <span className="ma-kpi-value">{students.length}</span>
                </div>
              </div>
              <div className="ma-kpi-card" style={{ "--accent": "#ef4444" }}>
                <span className="ma-kpi-icon">⚠️</span>
                <div>
                  <span className="ma-kpi-label">At-Risk (Marks)</span>
                  <span className="ma-kpi-value" style={{ color: "#ef4444" }}>{atRiskCount}</span>
                </div>
              </div>
              <div className="ma-kpi-card" style={{ "--accent": "#8b5cf6" }}>
                <span className="ma-kpi-icon">📅</span>
                <div>
                  <span className="ma-kpi-label">Total Meetings</span>
                  <span className="ma-kpi-value">{meetings.length}</span>
                </div>
              </div>
              <div className="ma-kpi-card" style={{ "--accent": "#10b981" }}>
                <span className="ma-kpi-icon">✅</span>
                <div>
                  <span className="ma-kpi-label">Completed Meetings</span>
                  <span className="ma-kpi-value" style={{ color: "#10b981" }}>{completedMeetings}</span>
                </div>
              </div>
              <div className="ma-kpi-card" style={{ "--accent": "#f59e0b" }}>
                <span className="ma-kpi-icon">📊</span>
                <div>
                  <span className="ma-kpi-label">Avg Attendance</span>
                  <span className="ma-kpi-value">{overallAttPct}{overallAttPct !== "—" ? "%" : ""}</span>
                </div>
              </div>
              <div className="ma-kpi-card" style={{ "--accent": "#ef4444" }}>
                <span className="ma-kpi-icon">🔴</span>
                <div>
                  <span className="ma-kpi-label">Low Attendance (&lt;75%)</span>
                  <span className="ma-kpi-value" style={{ color: "#ef4444" }}>{attRiskCount}</span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="ma-tabs">
              {tabs.map(tab => (
                <button
                  key={tab}
                  className={`ma-tab ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* ── OVERVIEW TAB ── */}
            {activeTab === "overview" && (
              <div className="ma-section">
                <div className="ma-grid-3">
                  <div className="ma-card ma-span-2">
                    <h3 className="ma-card-title">Subject-wise Average Marks</h3>
                    {subjectLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Bar data={subjectBarData} options={barOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No marks data yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Score Distribution</h3>
                    {scoredMarks.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Doughnut data={perfPieData} options={pieOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No score data yet.</p>}
                  </div>
                </div>

                <div className="ma-grid-2">
                  <div className="ma-card">
                    <h3 className="ma-card-title">Meetings by Status</h3>
                    {meetings.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Pie data={statusPieData} options={pieOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No meeting data yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Attendance Trend (Monthly Avg %)</h3>
                    {attMonthLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Line data={attMonthLineData} options={lineOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No attendance data yet.</p>}
                  </div>
                </div>
              </div>
            )}

            {/* ── MARKS TAB ── */}
            {activeTab === "marks" && (
              <div className="ma-section">
                <div className="ma-grid-2">
                  <div className="ma-card">
                    <h3 className="ma-card-title">Average Marks by Subject</h3>
                    {subjectLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Bar data={subjectBarData} options={barOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No marks recorded yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Performance by IA (Trend)</h3>
                    {iaLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Line data={iaTrendData} options={lineOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No IA data available.</p>}
                  </div>
                </div>

                <div className="ma-grid-2">
                  <div className="ma-card">
                    <h3 className="ma-card-title">Score Distribution</h3>
                    {scoredMarks.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Doughnut data={perfPieData} options={pieOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No score data yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Subject Performance Table</h3>
                    {subjectLabels.length > 0 ? (
                      <div className="ma-table-wrap">
                        <table className="ma-table">
                          <thead>
                            <tr>
                              <th>Subject</th>
                              <th>Avg Score</th>
                              <th>Entries</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {subjectLabels.map((sub, i) => {
                              const avg = parseFloat(subjectAvgs[i]);
                              return (
                                <tr key={sub}>
                                  <td>{sub}</td>
                                  <td><strong>{avg.toFixed(1)}</strong></td>
                                  <td>{subjectAgg[sub].count}</td>
                                  <td>
                                    <span className={`ma-badge ${avg >= 60 ? "good" : avg >= 40 ? "avg" : "fail"}`}>
                                      {avg >= 60 ? "Good" : avg >= 40 ? "Average" : "Poor"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : <p className="ma-empty-note">No marks data yet.</p>}
                  </div>
                </div>
              </div>
            )}

            {/* ── MEETINGS TAB ── */}
            {activeTab === "meetings" && (
              <div className="ma-section">
                <div className="ma-grid-3">
                  <div className="ma-card ma-span-2">
                    <h3 className="ma-card-title">Meetings per Month</h3>
                    {meetingMonthLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Bar
                          data={meetingMonthBarData}
                          options={{ ...barOpts, scales: { y: { beginAtZero: true } } }}
                        />
                      </div>
                    ) : <p className="ma-empty-note">No meeting data yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Meeting Mode</h3>
                    {Object.keys(modeAgg).length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Doughnut data={modeDoughnutData} options={pieOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No meeting data yet.</p>}
                  </div>
                </div>

                <div className="ma-grid-2">
                  <div className="ma-card">
                    <h3 className="ma-card-title">Meetings by Status</h3>
                    {meetings.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Pie data={statusPieData} options={pieOpts} />
                      </div>
                    ) : <p className="ma-empty-note">No meeting data yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Recent Meetings</h3>
                    <div className="ma-table-wrap">
                      {meetings.length > 0 ? (
                        <table className="ma-table">
                          <thead>
                            <tr>
                              <th>Student</th>
                              <th>Date</th>
                              <th>Topic</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {meetings.slice(0, 6).map(m => (
                              <tr key={m.id}>
                                <td>{m.studentName}</td>
                                <td>{m.date ? new Date(m.date).toLocaleDateString() : "—"}</td>
                                <td>{m.topic || "—"}</td>
                                <td>
                                  <span className={`ma-badge ${m.status === "Completed" ? "good" : m.status === "Scheduled" ? "avg" : "fail"}`}>
                                    {m.status || "—"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : <p className="ma-empty-note">No meetings found.</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── ATTENDANCE TAB ── */}
            {activeTab === "attendance" && (
              <div className="ma-section">
                <div className="ma-grid-2">
                  <div className="ma-card">
                    <h3 className="ma-card-title">Subject-wise Avg Attendance %</h3>
                    {attSubjectLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Bar
                          data={attSubjectBarData}
                          options={{
                            ...barOpts,
                            scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } },
                          }}
                        />
                      </div>
                    ) : <p className="ma-empty-note">No attendance data yet.</p>}
                  </div>
                  <div className="ma-card">
                    <h3 className="ma-card-title">Attendance Trend (Monthly)</h3>
                    {attMonthLabels.length > 0 ? (
                      <div className="ma-chart-wrap">
                        <Line
                          data={attMonthLineData}
                          options={{
                            ...lineOpts,
                            scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } },
                          }}
                        />
                      </div>
                    ) : <p className="ma-empty-note">No attendance data yet.</p>}
                  </div>
                </div>

                <div className="ma-card">
                  <h3 className="ma-card-title">Student Attendance Overview</h3>
                  {studentAttList.length > 0 ? (
                    <div className="ma-table-wrap">
                      <table className="ma-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Classes Attended / Total</th>
                            <th>Attendance %</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {studentAttList.map((s, i) => {
                            const pct = parseFloat(s.pct);
                            return (
                              <tr key={i}>
                                <td>{s.name}</td>
                                <td>{s.totalAttended} / {s.totalClasses}</td>
                                <td>
                                  <div className="ma-progress-wrap">
                                    <div
                                      className="ma-progress-bar"
                                      style={{
                                        width: `${Math.min(pct, 100)}%`,
                                        background: pct < 75 ? "#ef4444" : pct < 85 ? "#f59e0b" : "#10b981",
                                      }}
                                    />
                                    <span className="ma-progress-label">{pct}%</span>
                                  </div>
                                </td>
                                <td>
                                  <span className={`ma-badge ${pct >= 85 ? "good" : pct >= 75 ? "avg" : "fail"}`}>
                                    {pct >= 85 ? "Good" : pct >= 75 ? "Acceptable" : "Low"}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="ma-empty-note">No attendance records found.</p>}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
