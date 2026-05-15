import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MentorLayout from "./MentorLayout";
import { requireAuth } from "../utils/auth";
import { Bar, Line, Pie, Doughnut } from "react-chartjs-2";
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
import "./MentorStudentDetails.css";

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

const API = "http://localhost:5000/api";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444",
  "#3b82f6", "#8b5cf6", "#14b8a6", "#f97316",
];

export default function MentorStudentDetails() {
  const { id: studentId } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [marks, setMarks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => { requireAuth("mentor"); }, []);

  useEffect(() => {
    if (!studentId) return;
    setLoading(true);
    setError(null);

    Promise.all([
      fetch(`${API}/student/${studentId}/profile`).then(r => r.json()),
      fetch(`${API}/student/${studentId}/marks`).then(r => r.json()),
      fetch(`${API}/student/${studentId}/meetings`).then(r => r.json()),
      fetch(`${API}/student/${studentId}/attendance`).then(r => r.json()),
    ])
      .then(([profileData, marksData, meetingsData, attendanceData]) => {
        if (profileData.message) {
          setError(profileData.message);
        } else {
          setStudent(profileData);
        }
        setMarks(Array.isArray(marksData) ? marksData : []);
        setMeetings(Array.isArray(meetingsData) ? meetingsData : []);
        setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading student details:", err);
        setError("Failed to load student data. Please try again.");
        setLoading(false);
      });
  }, [studentId]);

  /* ──────────────── marks helpers ──────────────── */
  const marksBySubject = marks.reduce((acc, m) => {
    if (!acc[m.subject]) acc[m.subject] = { ias: [], semesterMark: null };
    if (m.ia_number !== null && m.ia_number !== undefined)
      acc[m.subject].ias.push({ ia: m.ia_number, score: m.score });
    if (m.semester_mark !== null && m.semester_mark !== undefined)
      acc[m.subject].semesterMark = m.semester_mark;
    return acc;
  }, {});
  const subjects = Object.keys(marksBySubject);

  // chart data – marks
  const subjectData = marks.reduce((acc, m) => {
    if (!m.subject) return acc;
    if (!acc[m.subject]) acc[m.subject] = [];
    if (m.score !== null && m.score !== undefined)
      acc[m.subject].push(parseFloat(m.score));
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
      borderWidth: 1.5, borderRadius: 6,
    }],
  };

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
      borderColor: "#6366f1", backgroundColor: "rgba(99,102,241,0.15)",
      tension: 0.4, fill: true,
      pointBackgroundColor: "#6366f1", pointRadius: 5,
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

  /* ──────────────── meetings helpers ──────────────── */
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
      backgroundColor: "#8b5cf6cc", borderColor: "#8b5cf6",
      borderWidth: 1.5, borderRadius: 6,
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

  const completedMeetings = meetings.filter(m => m.status === "Completed").length;

  /* ──────────────── attendance helpers ──────────────── */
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
    return d.totalClasses > 0
      ? ((d.totalAttended / d.totalClasses) * 100).toFixed(1) : 0;
  });
  const attSubjectBarData = {
    labels: attSubjectLabels,
    datasets: [{
      label: "Attendance %",
      data: attSubjectPcts,
      backgroundColor: attSubjectLabels.map((_, i) => COLORS[i % COLORS.length] + "cc"),
      borderColor: attSubjectLabels.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 1.5, borderRadius: 6,
    }],
  };

  const attMonthAgg = attendance.reduce((acc, a) => {
    const k = `${MONTH_NAMES[(a.month || 1) - 1]} ${a.year || ""}`;
    if (!acc[k]) acc[k] = { totalClasses: 0, totalAttended: 0 };
    acc[k].totalClasses += parseFloat(a.total_classes || 0);
    acc[k].totalAttended += parseFloat(a.classes_attended || 0);
    return acc;
  }, {});
  const parseKey = k => { const [mon, yr] = k.split(" "); return new Date(`${mon} 1, ${yr}`); };
  const attMonthSorted = Object.entries(attMonthAgg).sort(([a], [b]) => parseKey(a) - parseKey(b));
  const attMonthLabels = attMonthSorted.map(([k]) => k);
  const attMonthPcts = attMonthSorted.map(([, v]) =>
    v.totalClasses > 0 ? ((v.totalAttended / v.totalClasses) * 100).toFixed(1) : 0
  );
  const attMonthLineData = {
    labels: attMonthLabels,
    datasets: [{
      label: "Attendance %",
      data: attMonthPcts,
      borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.15)",
      tension: 0.4, fill: true,
      pointBackgroundColor: "#10b981", pointRadius: 5,
    }],
  };

  const totalClasses = attendance.reduce((s, a) => s + parseFloat(a.total_classes || 0), 0);
  const totalAttended = attendance.reduce((s, a) => s + parseFloat(a.classes_attended || 0), 0);
  const overallAttPct = totalClasses > 0
    ? ((totalAttended / totalClasses) * 100).toFixed(1) : "—";

  /* ──────────────── chart options ──────────────── */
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

  /* ──────────────── util ──────────────── */
  const formatDate = d => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
    });
  };

  const analyticsTabs = ["overview", "marks", "attendance", "meetings"];

  /* ──────────────── render ──────────────── */
  if (loading)
    return (
      <MentorLayout>
        <div className="mdet-loading">Loading student details…</div>
      </MentorLayout>
    );

  if (error)
    return (
      <MentorLayout>
        <div className="mdet-error">
          <p>{error}</p>
          <button onClick={() => navigate("/mentor/students")} className="mdet-back-btn">
            Back to Students
          </button>
        </div>
      </MentorLayout>
    );

  return (
    <MentorLayout>
      {/* ── Page Header ── */}
      <div className="mdet-header">
        <div>
          <button className="mdet-back-link" onClick={() => navigate("/mentor/students")}>
            ← Back to Students
          </button>
          <h2 className="page-title">{student?.name || "Student Details"}</h2>
          <p className="page-subtitle">
            Overview of basic information, academics, meetings, and attendance analytics.
          </p>
        </div>
        <div className="mdet-pill">
          <span className="mdet-pill-label">Status</span>
          <span className="mdet-pill-value">Active</span>
        </div>
      </div>

      {/* ── Student Info Card ── */}
      <section className="student-info-card">
        <h3>Student Information</h3>
        <div className="info-grid">
          <div className="info-item"><label>Name</label><span>{student?.name || "—"}</span></div>
          <div className="info-item"><label>Register Number</label><span>{student?.reg_no || "—"}</span></div>
          <div className="info-item"><label>Department</label><span>{student?.department || "Computer Technology"}</span></div>
          <div className="info-item"><label>Semester</label><span>{student?.semester ? `Semester ${student.semester}` : "—"}</span></div>
          <div className="info-item"><label>Section</label><span>{student?.section || "—"}</span></div>
          <div className="info-item"><label>Batch</label><span>{student?.batch || "—"}</span></div>
          <div className="info-item"><label>Email</label><span>{student?.email || "—"}</span></div>
        </div>
      </section>

      {/* ── Analytics Section ── */}
      <section className="mdet-analytics-section">
        <div className="mdet-analytics-heading">
          <h3>Student Analytics</h3>
          <p>Performance overview across marks, attendance, and meetings.</p>
        </div>

        {/* KPI Cards */}
        <div className="mdet-kpi-row">
          <div className="mdet-kpi-card" style={{ "--accent": "#6366f1" }}>
            <div className="mdet-kpi-icon-wrap" style={{ background: "#ede9fe" }}>
              <span className="mdet-kpi-icon">📝</span>
            </div>
            <div>
              <span className="mdet-kpi-label">Marks Recorded</span>
              <span className="mdet-kpi-value">{scoredMarks.length}</span>
            </div>
          </div>
          <div className="mdet-kpi-card" style={{ "--accent": "#10b981" }}>
            <div className="mdet-kpi-icon-wrap" style={{ background: "#d1fae5" }}>
              <span className="mdet-kpi-icon">🎯</span>
            </div>
            <div>
              <span className="mdet-kpi-label">Overall Average</span>
              <span
                className="mdet-kpi-value"
                style={{ color: parseFloat(overallAvg) >= 60 ? "#10b981" : parseFloat(overallAvg) >= 40 ? "#f59e0b" : "#ef4444" }}
              >
                {overallAvg}{overallAvg > 0 ? "%" : ""}
              </span>
            </div>
          </div>
          <div className="mdet-kpi-card" style={{ "--accent": "#f59e0b" }}>
            <div className="mdet-kpi-icon-wrap" style={{ background: "#fef3c7" }}>
              <span className="mdet-kpi-icon">📊</span>
            </div>
            <div>
              <span className="mdet-kpi-label">Avg Attendance</span>
              <span
                className="mdet-kpi-value"
                style={{ color: parseFloat(overallAttPct) < 75 ? "#ef4444" : "#10b981" }}
              >
                {overallAttPct}{overallAttPct !== "—" ? "%" : ""}
              </span>
            </div>
          </div>
          <div className="mdet-kpi-card" style={{ "--accent": "#8b5cf6" }}>
            <div className="mdet-kpi-icon-wrap" style={{ background: "#ede9fe" }}>
              <span className="mdet-kpi-icon">📅</span>
            </div>
            <div>
              <span className="mdet-kpi-label">Total Meetings</span>
              <span className="mdet-kpi-value">{meetings.length}</span>
            </div>
          </div>
          <div className="mdet-kpi-card" style={{ "--accent": "#10b981" }}>
            <div className="mdet-kpi-icon-wrap" style={{ background: "#d1fae5" }}>
              <span className="mdet-kpi-icon">✅</span>
            </div>
            <div>
              <span className="mdet-kpi-label">Meetings Done</span>
              <span className="mdet-kpi-value" style={{ color: "#10b981" }}>{completedMeetings}</span>
            </div>
          </div>
          <div className="mdet-kpi-card" style={{ "--accent": "#3b82f6" }}>
            <div className="mdet-kpi-icon-wrap" style={{ background: "#dbeafe" }}>
              <span className="mdet-kpi-icon">📚</span>
            </div>
            <div>
              <span className="mdet-kpi-label">Subjects Tracked</span>
              <span className="mdet-kpi-value">{subjectLabels.length}</span>
            </div>
          </div>
        </div>

        {/* Analytics Tabs */}
        <div className="mdet-ana-tabs">
          {analyticsTabs.map(tab => (
            <button
              key={tab}
              className={`mdet-ana-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === "overview" && (
          <div className="mdet-ana-section">
            <div className="mdet-ana-grid-2">
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Marks by Subject</h4>
                {subjectLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Bar data={subjectBarData} options={barOpts} /></div>
                  : <p className="mdet-ana-empty">No marks data available.</p>}
              </div>
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Score Distribution</h4>
                {scoredMarks.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Doughnut data={perfDistData} options={pieOpts} /></div>
                  : <p className="mdet-ana-empty">No data yet.</p>}
              </div>
            </div>
            <div className="mdet-ana-grid-2">
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Attendance by Subject</h4>
                {attSubjectLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Bar data={attSubjectBarData} options={{ ...barOpts, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }} /></div>
                  : <p className="mdet-ana-empty">No attendance data.</p>}
              </div>
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Meeting Status</h4>
                {meetings.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Pie data={meetingStatusPieData} options={pieOpts} /></div>
                  : <p className="mdet-ana-empty">No meetings yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── MARKS TAB ── */}
        {activeTab === "marks" && (
          <div className="mdet-ana-section">
            <div className="mdet-ana-grid-2">
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Subject-wise Marks</h4>
                {subjectLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Bar data={subjectBarData} options={barOpts} /></div>
                  : <p className="mdet-ana-empty">No marks data yet.</p>}
              </div>
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">IA Performance Trend</h4>
                {iaLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Line data={iaTrendData} options={lineOpts} /></div>
                  : <p className="mdet-ana-empty">No IA data yet.</p>}
              </div>
            </div>
            <div className="mdet-ana-grid-2">
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Score Distribution</h4>
                {scoredMarks.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Doughnut data={perfDistData} options={pieOpts} /></div>
                  : <p className="mdet-ana-empty">No data yet.</p>}
              </div>
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Academic Marks Table</h4>
                {subjects.length === 0
                  ? <p className="mdet-ana-empty">No marks recorded yet.</p>
                  : (
                    <div className="mdet-marks-table-wrap">
                      <table className="mdet-marks-table">
                        <thead>
                          <tr>
                            <th>Subject</th><th>IA 1</th><th>IA 2</th><th>IA 3</th><th>Semester</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subjects.map(subj => {
                            const data = marksBySubject[subj];
                            const getIA = n => {
                              const entry = data.ias.find(i => Number(i.ia) === n);
                              return entry !== undefined ? entry.score : "—";
                            };
                            return (
                              <tr key={subj}>
                                <td className="mdet-subject-name">{subj}</td>
                                <td>{getIA(1)}</td>
                                <td>{getIA(2)}</td>
                                <td>{getIA(3)}</td>
                                <td>{data.semesterMark !== null ? data.semesterMark : "—"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}

        {/* ── ATTENDANCE TAB ── */}
        {activeTab === "attendance" && (
          <div className="mdet-ana-section">
            <div className="mdet-ana-grid-2">
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Attendance by Subject</h4>
                {attSubjectLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Bar data={attSubjectBarData} options={{ ...barOpts, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }} /></div>
                  : <p className="mdet-ana-empty">No attendance data yet.</p>}
              </div>
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Monthly Attendance Trend</h4>
                {attMonthLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Line data={attMonthLineData} options={{ ...lineOpts, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }} /></div>
                  : <p className="mdet-ana-empty">No attendance data yet.</p>}
              </div>
            </div>
            <div className="mdet-ana-card">
              <h4 className="mdet-ana-card-title">Subject-wise Attendance Breakdown</h4>
              {attendance.length > 0
                ? (
                  <div className="mdet-ana-table-wrap">
                    <table className="mdet-ana-table">
                      <thead>
                        <tr>
                          <th>Subject</th><th>Month / Year</th>
                          <th>Attended / Total</th><th>Percentage</th><th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendance.map((a, i) => {
                          const pct = a.total_classes > 0
                            ? ((a.classes_attended / a.total_classes) * 100).toFixed(1) : 0;
                          return (
                            <tr key={i}>
                              <td>{a.subject}</td>
                              <td>{MONTH_NAMES[(a.month || 1) - 1]} {a.year}</td>
                              <td>{a.classes_attended} / {a.total_classes}</td>
                              <td>
                                <div className="mdet-progress-wrap">
                                  <div
                                    className="mdet-progress-bar"
                                    style={{
                                      width: `${Math.min(pct, 100)}%`,
                                      background: pct < 75 ? "#ef4444" : pct < 85 ? "#f59e0b" : "#10b981",
                                    }}
                                  />
                                  <span className="mdet-progress-label">{pct}%</span>
                                </div>
                              </td>
                              <td>
                                <span className={`mdet-ana-badge ${parseFloat(pct) >= 85 ? "good" : parseFloat(pct) >= 75 ? "avg" : "fail"}`}>
                                  {parseFloat(pct) >= 85 ? "Good" : parseFloat(pct) >= 75 ? "OK" : "Low"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
                : <p className="mdet-ana-empty">No attendance records available.</p>}
            </div>
          </div>
        )}

        {/* ── MEETINGS TAB ── */}
        {activeTab === "meetings" && (
          <div className="mdet-ana-section">
            <div className="mdet-ana-grid-2">
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Meetings per Month</h4>
                {meetingMonthLabels.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Bar data={meetingMonthBarData} options={meetingBarOpts} /></div>
                  : <p className="mdet-ana-empty">No meetings found.</p>}
              </div>
              <div className="mdet-ana-card">
                <h4 className="mdet-ana-card-title">Meeting Status</h4>
                {meetings.length > 0
                  ? <div className="mdet-ana-chart-wrap"><Pie data={meetingStatusPieData} options={pieOpts} /></div>
                  : <p className="mdet-ana-empty">No meetings yet.</p>}
              </div>
            </div>
            <div className="mdet-ana-card">
              <h4 className="mdet-ana-card-title">Meeting History</h4>
              {meetings.length > 0
                ? (
                  <div className="mdet-meetings-list">
                    {meetings.map(m => (
                      <div key={m.id} className="mdet-meeting-item">
                        <div className="mdet-meeting-top">
                          <span className="mdet-meeting-topic">{m.topic || "Mentoring Session"}</span>
                          <span className={`mdet-status-badge mdet-status-${(m.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                            {m.status || "Scheduled"}
                          </span>
                        </div>
                        <div className="mdet-meeting-meta">
                          <span>{formatDate(m.date)}</span>
                          {m.time && <span>{m.time}</span>}
                          {m.mode && <span>{m.mode}</span>}
                          {m.venue && <span>{m.venue}</span>}
                        </div>
                        {m.note && <p className="mdet-meeting-note"><strong>Note:</strong> {m.note}</p>}
                        {m.feedback && (
                          <div className="mdet-feedback-box"><strong>Feedback:</strong> {m.feedback}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )
                : <p className="mdet-muted">No meetings recorded yet.</p>}
            </div>
          </div>
        )}
      </section>
    </MentorLayout>
  );
}
