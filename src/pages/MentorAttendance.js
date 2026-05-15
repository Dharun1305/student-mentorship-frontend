import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import "./MentorTheme.css";
import "./MentorAttendance.css";
import { getRoleId, requireAuth } from "../utils/auth";

const MONTHS = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const getAttPct = (attended, total) => {
    if (!total) return null;
    return Math.round((attended / total) * 100);
};

const AttBadge = ({ attended, total }) => {
    const pct = getAttPct(attended, total);
    if (pct === null) return <span className="ma-badge ma-badge-none">—</span>;
    const cls = pct >= 75 ? "ma-badge-good" : pct >= 60 ? "ma-badge-warn" : "ma-badge-bad";
    return <span className={`ma-badge ${cls}`}>{pct}%</span>;
};

export default function MentorAttendance() {
    const [students, setStudents] = useState([]);
    const [selected, setSelected] = useState(null);
    const [allRecords, setAllRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    const mentorId = getRoleId();
    useEffect(() => { requireAuth("mentor"); }, []);

    useEffect(() => {
        if (!mentorId) return;
        Promise.all([
            fetch(`http://localhost:5000/api/mentor/${mentorId}/students`).then(r => r.json()),
            fetch(`http://localhost:5000/api/mentor/${mentorId}/attendance`).then(r => r.json()),
        ]).then(([studentsData, recordsData]) => {
            setStudents(Array.isArray(studentsData) ? studentsData : []);
            setAllRecords(Array.isArray(recordsData) ? recordsData : []);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [mentorId]);

    const handleSelect = useCallback((student) => {
        setSelected(student);
    }, []);

    // Filter records for selected student
    const studentRecords = selected
        ? allRecords.filter(r => r.studentId === selected.id)
        : [];

    // Compute avg attendance % for selected student
    const withPct = studentRecords
        .map(r => getAttPct(r.classes_attended, r.total_classes))
        .filter(p => p !== null);
    const avgPct = withPct.length
        ? Math.round(withPct.reduce((a, b) => a + b, 0) / withPct.length)
        : null;

    return (
        <div className="mentor-dashboard-container">
            <Sidebar role="mentor" />
            <main className="mentor-dashboard-content">

                <div className="mmarks-header">
                    <div>
                        <h2 className="mentor-page-title">Attendance View</h2>
                        <p className="mmarks-subtitle">
                            Monthly attendance records entered by the tutor for your students.
                        </p>
                    </div>
                    <div className="mmarks-pill">
                        <span className="mmarks-pill-label">Students</span>
                        <span className="mmarks-pill-value">{students.length}</span>
                    </div>
                </div>

                {loading && <div className="mmarks-loading">Loading attendance data…</div>}

                {!loading && (
                    <div className="mmarks-grid">
                        {/* Left: student list */}
                        <section className="mmarks-left">
                            <h4 className="mmarks-left-title">My Students</h4>
                            <div className="mmarks-student-list">
                                {students.map(s => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        className={`mm-student ${selected?.id === s.id ? "active" : ""}`}
                                        onClick={() => handleSelect(s)}
                                    >
                                        <span className="mm-student-name">{s.name}</span>
                                        <span className="mm-student-meta">
                                            <span className="mm-student-reg">{s.reg_no}</span>
                                            <span className="mm-sem-badge">Sec {s.section}</span>
                                        </span>
                                    </button>
                                ))}
                                {students.length === 0 && (
                                    <div className="mm-empty-left">No students assigned.</div>
                                )}
                            </div>
                        </section>

                        {/* Right: attendance records */}
                        <section className="mmarks-right">
                            {!selected ? (
                                <div className="mm-select-text">← Select a student to view attendance.</div>
                            ) : (
                                <>
                                    {/* Student info + summary */}
                                    <div className="mmarks-card">
                                        <div className="mmarks-card-header">
                                            <div>
                                                <h4 className="mmarks-right-title">{selected.name}</h4>
                                                <p className="mmarks-right-sub">
                                                    {selected.reg_no} · Sec {selected.section} · Batch {selected.batch}
                                                </p>
                                            </div>
                                            {avgPct !== null && (
                                                <span className={`ma-avg-pill ${avgPct >= 75 ? "ma-avg-good" : avgPct >= 60 ? "ma-avg-warn" : "ma-avg-bad"}`}>
                                                    Avg {avgPct}%
                                                </span>
                                            )}
                                        </div>

                                        {/* KPI row */}
                                        <div className="ma-kpi-row">
                                            <div className="ma-kpi">
                                                <span className="ma-kpi-label">Subjects Tracked</span>
                                                <span className="ma-kpi-value">{studentRecords.length}</span>
                                            </div>
                                            <div className="ma-kpi">
                                                <span className="ma-kpi-label">Above 75%</span>
                                                <span className="ma-kpi-value ma-good">
                                                    {studentRecords.filter(r => getAttPct(r.classes_attended, r.total_classes) >= 75).length}
                                                </span>
                                            </div>
                                            <div className="ma-kpi">
                                                <span className="ma-kpi-label">Below 60%</span>
                                                <span className="ma-kpi-value ma-bad">
                                                    {studentRecords.filter(r => {
                                                        const p = getAttPct(r.classes_attended, r.total_classes);
                                                        return p !== null && p < 60;
                                                    }).length}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Attendance table */}
                                    <div className="mmarks-existing-card">
                                        <div className="mmarks-existing-header">
                                            <h4 className="mmarks-existing-title">
                                                📅 Monthly Attendance
                                                {studentRecords.length > 0 && (
                                                    <span className="mmarks-marks-count">{studentRecords.length} records</span>
                                                )}
                                            </h4>
                                        </div>

                                        {studentRecords.length === 0 ? (
                                            <div className="mmarks-empty-marks">
                                                No attendance records found for this student. The tutor has not entered any yet.
                                            </div>
                                        ) : (
                                            <div className="mmarks-table-wrap">
                                                <table className="mmarks-table">
                                                    <thead>
                                                        <tr>
                                                            <th>#</th>
                                                            <th>Subject</th>
                                                            <th>Month</th>
                                                            <th>Year</th>
                                                            <th>Attended / Total</th>
                                                            <th>Attendance %</th>
                                                            <th>Note</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {studentRecords.map((r, i) => (
                                                            <tr key={r.id}>
                                                                <td className="mmarks-td-num">{i + 1}</td>
                                                                <td className="mmarks-td-subject">{r.subject}</td>
                                                                <td>{MONTHS[r.month]}</td>
                                                                <td>{r.year}</td>
                                                                <td className="mmarks-td-score">
                                                                    <strong>{r.classes_attended}</strong>
                                                                    <span style={{ color: "#94a3b8" }}> / {r.total_classes}</span>
                                                                </td>
                                                                <td>
                                                                    <AttBadge attended={r.classes_attended} total={r.total_classes} />
                                                                </td>
                                                                <td style={{ fontSize: "0.8rem", color: "#64748b" }}>
                                                                    {r.note || <span className="mmarks-dash">—</span>}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}
