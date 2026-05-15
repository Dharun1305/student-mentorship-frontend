// src/pages/StudentAnalytics.js
import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { Bar, Line, Pie, Doughnut } from "react-chartjs-2";
import { getRoleId, requireAuth } from "../utils/auth";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import "./StudentAnalytics.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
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
];

export default function StudentAnalytics() {
  const [marks, setMarks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const studentId = getRoleId();

  React.useEffect(() => { requireAuth("student"); }, []);

  useEffect(() => {
    if (!studentId) return;
    Promise.all([
      fetch(`http://localhost:5000/api/student/${studentId}/marks`).then(r => r.json()),
      fetch(`http://localhost:5000/api/student/${studentId}/meetings`).then(r => r.json()),
      fetch(`http://localhost:5000/api/student/${studentId}/attendance`).then(r => r.json()),
    ])
      .then(([marksData, meetingsData, attendanceData]) => {
        setMarks(Array.isArray(marksData) ? marksData : []);
        setMeetings(Array.isArray(meetingsData) ? meetingsData : []);
        setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching analytics:", err);
        setLoading(false);
      });
  }, [studentId]);

  /* ─── MARKS ─── */
  const subjectData = marks.reduce((acc, m) => {
    if (!m.subject) return acc;
    if (!acc[m.subject]) acc[m.subject] = [];
    if (m.score !== null && m.score !== undefined) acc[m.subject].push(parseFloat(m.score));
    return acc;
  }, {});

  const subjectLabels = Object.keys(subjectData);
  const subjectAvgs = subjectLabels.map(s => {
    const arr = subjectData[s];
    return arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : 0;
  });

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

  // IA trend
  const iaGroups = marks.filter(m => m.ia_number).reduce((acc, m) => {
    const k = `IA ${m.ia_number}`;
    if (!acc[k]) acc[k] = [];
    if (m.score !== null) acc[k].push(parseFloat(m.score));
    return acc;
  }, {});
  const iaLabels = Object.keys(iaGroups).sort();
  const iaTrendData = {
    labels: iaLabels,
    datasets: [{
      label: "Avg Score per IA",
      data: iaLabels.map(k => {
        const arr = iaGroups[k];
        return arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : 0;
      }),
      borderColor: "#6366f1",
      backgroundColor: "rgba(99,102,241,0.15)",
      tension: 0.4,
      fill: true,
      pointBackgroundColor: "#6366f1",
      pointRadius: 5,
    }],
  };

  const scoredMarks = marks.filter(m => m.score !== null && m.score !== undefined);
  const overallAvg = scoredMarks.length
    ? (scoredMarks.reduce((s, m) => s + parseFloat(m.score), 0) / scoredMarks.length).toFixed(1)
    : 0;

  const perfDistData = {
    labels: ["Below 40", "40–60", "60–80", "80+"],
    datasets: [{
      data: [
        scoredMarks.filter(m => m.score < 40).length,
        scoredMarks.filter(m => m.score >= 40 && m.score < 60).length,
        scoredMarks.filter(m => m.score >= 60 && m.score < 80).length,
        scoredMarks.filter(m => m.score >= 80).length,
      ],
      backgroundColor: ["#ef4444cc", "#f59e0bcc", "#6366f1cc", "#10b981cc"],
      borderColor: ["#ef4444", "#f59e0b", "#6366f1", "#10b981"],
      borderWidth: 2,
    }],
  };

  /* ─── MEETINGS ─── */
  const meetingsByMonth = meetings.reduce((acc, m) => {
    if (!m.date) return acc;
    const d = new Date(m.date);
    const k = `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
  const meetingMonthLabels = Object.keys(meetingsByMonth);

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

  const statusAgg = meetings.reduce((acc, m) => {
    const s = m.status || "Unknown";
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const meetingStatusPieData = {
    labels: Object.keys(statusAgg),
    datasets: [{
      data: Object.values(statusAgg),
      backgroundColor: ["#10b981cc", "#f59e0bcc", "#ef4444cc", "#6366f1cc"],
      borderColor: ["#10b981", "#f59e0b", "#ef4444", "#6366f1"],
      borderWidth: 2,
    }],
  };

  /* ─── ATTENDANCE ─── */
  const attSubjectAgg = attendance.reduce((acc, a) => {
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
      label: "Attendance %",
      data: attSubjectPcts,
      backgroundColor: attSubjectLabels.map((_, i) => COLORS[i % COLORS.length] + "cc"),
      borderColor: attSubjectLabels.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 1.5,
      borderRadius: 6,
    }],
  };

  // Monthly attendance trend
  const attMonthAgg = attendance.reduce((acc, a) => {
    const k = `${MONTH_NAMES[(a.month || 1) - 1]} ${a.year || ""}`;
    if (!acc[k]) acc[k] = { totalClasses: 0, totalAttended: 0 };
    acc[k].totalClasses += parseFloat(a.total_classes || 0);
    acc[k].totalAttended += parseFloat(a.classes_attended || 0);
    return acc;
  }, {});
  const parseKey = k => { const [mon, yr] = k.split(" "); return new Date(`${mon} 1, ${yr}`); };
  const attMonthSorted = Object.entries(attMonthAgg)
    .sort(([a], [b]) => parseKey(a) - parseKey(b));
  const attMonthLabels = attMonthSorted.map(([k]) => k);
  const attMonthPcts = attMonthSorted.map(([, v]) =>
    v.totalClasses > 0 ? ((v.totalAttended / v.totalClasses) * 100).toFixed(1) : 0
  );
  const attMonthLineData = {
    labels: attMonthLabels,
    datasets: [{
      label: "Attendance %",
      data: attMonthPcts,
      borderColor: "#10b981",
      backgroundColor: "rgba(16,185,129,0.15)",
      tension: 0.4,
      fill: true,
      pointBackgroundColor: "#10b981",
      pointRadius: 5,
    }],
  };

  const totalClasses = attendance.reduce((s, a) => s + parseFloat(a.total_classes || 0), 0);
  const totalAttended = attendance.reduce((s, a) => s + parseFloat(a.classes_attended || 0), 0);
  const overallAttPct = totalClasses > 0 ? ((totalAttended / totalClasses) * 100).toFixed(1) : "—";
  const completedMeetings = meetings.filter(m => m.status === "Completed").length;

  /* ── CHART OPTIONS ── */
  const barOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, max: 100 } },
  };
  const lineOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, max: 100 } },
  };
  const pieOpts = { responsive: true, maintainAspectRatio: false };
  const meetingBarOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } },
  };

  const tabs = ["overview", "marks", "meetings", "attendance"];

  return (
    <div className="sa-layout">
      <Sidebar role="student" />

      <main className="sa-content">
        {/* Header */}
        <div className="sa-header">
          <div>
            <h2 className="sa-title">Performance Analytics</h2>
            <p className="sa-subtitle">Visual overview of your marks, meetings, and attendance.</p>
          </div>
          <div className="sa-avg-badge">
            <span className="sa-avg-label">Overall Avg</span>
            <span className="sa-avg-value"
              style={{ color: parseFloat(overallAvg) >= 60 ? "#10b981" : parseFloat(overallAvg) >= 40 ? "#f59e0b" : "#ef4444" }}
            >
              {overallAvg}{overallAvg > 0 ? "%" : ""}
            </span>
          </div>
        </div>

        {loading && (
          <div className="sa-loading">
            <div className="sa-spinner" />
            <span>Loading analytics…</span>
          </div>
        )}

        {!loading && (
          <>
            {/* KPI Cards */}
            <div className="sa-kpi-row">
              <div className="sa-kpi-card" style={{ "--accent": "#6366f1" }}>
                <span className="sa-kpi-icon">📝</span>
                <div>
                  <span className="sa-kpi-label">Marks Recorded</span>
                  <span className="sa-kpi-value">{scoredMarks.length}</span>
                </div>
              </div>
              <div className="sa-kpi-card" style={{ "--accent": "#10b981" }}>
                <span className="sa-kpi-icon">🎯</span>
                <div>
                  <span className="sa-kpi-label">Overall Average</span>
                  <span className="sa-kpi-value" style={{ color: parseFloat(overallAvg) >= 60 ? "#10b981" : "#f59e0b" }}>
                    {overallAvg}%
                  </span>
                </div>
              </div>
              <div className="sa-kpi-card" style={{ "--accent": "#8b5cf6" }}>
                <span className="sa-kpi-icon">📅</span>
                <div>
                  <span className="sa-kpi-label">Total Meetings</span>
                  <span className="sa-kpi-value">{meetings.length}</span>
                </div>
              </div>
              <div className="sa-kpi-card" style={{ "--accent": "#10b981" }}>
                <span className="sa-kpi-icon">✅</span>
                <div>
                  <span className="sa-kpi-label">Meetings Done</span>
                  <span className="sa-kpi-value" style={{ color: "#10b981" }}>{completedMeetings}</span>
                </div>
              </div>
              <div className="sa-kpi-card" style={{ "--accent": "#f59e0b" }}>
                <span className="sa-kpi-icon">📊</span>
                <div>
                  <span className="sa-kpi-label">Avg Attendance</span>
                  <span className="sa-kpi-value"
                    style={{ color: parseFloat(overallAttPct) < 75 ? "#ef4444" : "#10b981" }}
                  >
                    {overallAttPct}{overallAttPct !== "—" ? "%" : ""}
                  </span>
                </div>
              </div>
              <div className="sa-kpi-card" style={{ "--accent": "#3b82f6" }}>
                <span className="sa-kpi-icon">📚</span>
                <div>
                  <span className="sa-kpi-label">Subjects Tracked</span>
                  <span className="sa-kpi-value">{subjectLabels.length}</span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="sa-tabs">
              {tabs.map(tab => (
                <button
                  key={tab}
                  className={`sa-tab ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* ── OVERVIEW TAB ── */}
            {activeTab === "overview" && (
              <div className="sa-section">
                <div className="sa-grid-2">
                  <div className="sa-card">
                    <h3 className="sa-card-title">Marks by Subject</h3>
                    {subjectLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Bar data={subjectBarData} options={barOpts} />
                      </div>
                    ) : <p className="sa-empty">No marks data available.</p>}
                  </div>
                  <div className="sa-card">
                    <h3 className="sa-card-title">Score Distribution</h3>
                    {scoredMarks.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Doughnut data={perfDistData} options={pieOpts} />
                      </div>
                    ) : <p className="sa-empty">No data yet.</p>}
                  </div>
                </div>

                <div className="sa-grid-2">
                  <div className="sa-card">
                    <h3 className="sa-card-title">Attendance by Subject</h3>
                    {attSubjectLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Bar
                          data={attSubjectBarData}
                          options={{ ...barOpts, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }}
                        />
                      </div>
                    ) : <p className="sa-empty">No attendance data.</p>}
                  </div>
                  <div className="sa-card">
                    <h3 className="sa-card-title">Meeting Status</h3>
                    {meetings.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Pie data={meetingStatusPieData} options={pieOpts} />
                      </div>
                    ) : <p className="sa-empty">No meetings yet.</p>}
                  </div>
                </div>
              </div>
            )}

            {/* ── MARKS TAB ── */}
            {activeTab === "marks" && (
              <div className="sa-section">
                <div className="sa-grid-2">
                  <div className="sa-card">
                    <h3 className="sa-card-title">Subject-wise Marks</h3>
                    {subjectLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Bar data={subjectBarData} options={barOpts} />
                      </div>
                    ) : <p className="sa-empty">No marks data yet.</p>}
                  </div>
                  <div className="sa-card">
                    <h3 className="sa-card-title">IA Performance Trend</h3>
                    {iaLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Line data={iaTrendData} options={lineOpts} />
                      </div>
                    ) : <p className="sa-empty">No IA data yet.</p>}
                  </div>
                </div>

                <div className="sa-grid-2">
                  <div className="sa-card">
                    <h3 className="sa-card-title">Score Distribution</h3>
                    {scoredMarks.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Doughnut data={perfDistData} options={pieOpts} />
                      </div>
                    ) : <p className="sa-empty">No data yet.</p>}
                  </div>
                  <div className="sa-card">
                    <h3 className="sa-card-title">Subject Performance Table</h3>
                    {subjectLabels.length > 0 ? (
                      <div className="sa-table-wrap">
                        <table className="sa-table">
                          <thead>
                            <tr>
                              <th>Subject</th>
                              <th>Avg Score</th>
                              <th>Tests</th>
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
                                  <td>{subjectData[sub].length}</td>
                                  <td>
                                    <span className={`sa-badge ${avg >= 60 ? "good" : avg >= 40 ? "avg" : "fail"}`}>
                                      {avg >= 60 ? "Pass" : avg >= 40 ? "Average" : "Fail"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : <p className="sa-empty">No marks data yet.</p>}
                  </div>
                </div>
              </div>
            )}

            {/* ── MEETINGS TAB ── */}
            {activeTab === "meetings" && (
              <div className="sa-section">
                <div className="sa-grid-2">
                  <div className="sa-card">
                    <h3 className="sa-card-title">Meetings per Month</h3>
                    {meetingMonthLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Bar data={meetingMonthBarData} options={meetingBarOpts} />
                      </div>
                    ) : <p className="sa-empty">No meetings found.</p>}
                  </div>
                  <div className="sa-card">
                    <h3 className="sa-card-title">Meeting Status</h3>
                    {meetings.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Pie data={meetingStatusPieData} options={pieOpts} />
                      </div>
                    ) : <p className="sa-empty">No meetings yet.</p>}
                  </div>
                </div>

                <div className="sa-card">
                  <h3 className="sa-card-title">Meeting History</h3>
                  {meetings.length > 0 ? (
                    <div className="sa-table-wrap">
                      <table className="sa-table">
                        <thead>
                          <tr>
                            <th>Mentor</th>
                            <th>Date</th>
                            <th>Topic</th>
                            <th>Mode</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {meetings.map(m => (
                            <tr key={m.id}>
                              <td>{m.mentorName || "—"}</td>
                              <td>{m.date ? new Date(m.date).toLocaleDateString() : "—"}</td>
                              <td>{m.topic || "—"}</td>
                              <td>{m.mode || "—"}</td>
                              <td>
                                <span className={`sa-badge ${m.status === "Completed" ? "good" : m.status === "Scheduled" ? "avg" : "fail"}`}>
                                  {m.status || "—"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="sa-empty">No meetings yet.</p>}
                </div>
              </div>
            )}

            {/* ── ATTENDANCE TAB ── */}
            {activeTab === "attendance" && (
              <div className="sa-section">
                <div className="sa-grid-2">
                  <div className="sa-card">
                    <h3 className="sa-card-title">Attendance by Subject</h3>
                    {attSubjectLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Bar
                          data={attSubjectBarData}
                          options={{ ...barOpts, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }}
                        />
                      </div>
                    ) : <p className="sa-empty">No attendance data yet.</p>}
                  </div>
                  <div className="sa-card">
                    <h3 className="sa-card-title">Monthly Attendance Trend</h3>
                    {attMonthLabels.length > 0 ? (
                      <div className="sa-chart-wrap">
                        <Line
                          data={attMonthLineData}
                          options={{ ...lineOpts, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }}
                        />
                      </div>
                    ) : <p className="sa-empty">No attendance data yet.</p>}
                  </div>
                </div>

                <div className="sa-card">
                  <h3 className="sa-card-title">Subject-wise Attendance Breakdown</h3>
                  {attendance.length > 0 ? (
                    <div className="sa-table-wrap">
                      <table className="sa-table">
                        <thead>
                          <tr>
                            <th>Subject</th>
                            <th>Month / Year</th>
                            <th>Attended / Total</th>
                            <th>Percentage</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendance.map((a, i) => {
                            const pct = a.total_classes > 0
                              ? ((a.classes_attended / a.total_classes) * 100).toFixed(1)
                              : 0;
                            return (
                              <tr key={i}>
                                <td>{a.subject}</td>
                                <td>{MONTH_NAMES[(a.month || 1) - 1]} {a.year}</td>
                                <td>{a.classes_attended} / {a.total_classes}</td>
                                <td>
                                  <div className="sa-progress-wrap">
                                    <div
                                      className="sa-progress-bar"
                                      style={{
                                        width: `${Math.min(pct, 100)}%`,
                                        background: pct < 75 ? "#ef4444" : pct < 85 ? "#f59e0b" : "#10b981",
                                      }}
                                    />
                                    <span className="sa-progress-label">{pct}%</span>
                                  </div>
                                </td>
                                <td>
                                  <span className={`sa-badge ${parseFloat(pct) >= 85 ? "good" : parseFloat(pct) >= 75 ? "avg" : "fail"}`}>
                                    {parseFloat(pct) >= 85 ? "Good" : parseFloat(pct) >= 75 ? "OK" : "Low"}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="sa-empty">No attendance records available.</p>}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
