import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "./StudentAttendance.css";
import { getRoleId, requireAuth } from "../utils/auth";

const MONTHS = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const getPct = (attended, total) => {
    if (!total) return null;
    return Math.round((attended / total) * 100);
};

const PctBadge = ({ attended, total }) => {
    const pct = getPct(attended, total);
    if (pct === null) return <span className="sa-badge sa-badge-none">—</span>;
    const cls = pct >= 75 ? "sa-badge-good" : pct >= 60 ? "sa-badge-warn" : "sa-badge-bad";
    return <span className={`sa-badge ${cls}`}>{pct}%</span>;
};

export default function StudentAttendance() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    const studentId = getRoleId();
    useEffect(() => { requireAuth("student"); }, []);

    useEffect(() => {
        if (!studentId) return;
        fetch(`http://localhost:5000/api/student/${studentId}/attendance`)
            .then(r => r.json())
            .then(d => { setRecords(Array.isArray(d) ? d : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, [studentId]);

    // Aggregate stats
    const allPcts = records.map(r => getPct(r.classes_attended, r.total_classes)).filter(p => p !== null);
    const overallPct = allPcts.length
        ? Math.round(allPcts.reduce((a, b) => a + b, 0) / allPcts.length)
        : null;
    const above75 = allPcts.filter(p => p >= 75).length;
    const below60 = allPcts.filter(p => p < 60).length;

    // Group records by subject
    const subjectMap = {};
    records.forEach(r => {
        if (!subjectMap[r.subject]) subjectMap[r.subject] = [];
        subjectMap[r.subject].push(r);
    });
    const subjects = Object.keys(subjectMap);

    return (
        <div className="sa-layout">
            <Sidebar role="student" />
            <main className="sa-content">

                {/* Header */}
                <div className="sa-header">
                    <div>
                        <h2 className="sa-title">My Attendance</h2>
                        <p className="sa-subtitle">Monthly attendance tracked by your tutor.</p>
                    </div>
                </div>

                {loading && <div className="sa-status">Loading attendance…</div>}

                {!loading && (
                    <>
                        {/* KPI Row */}
                        <div className="sa-kpi-row">
                            <div className="sa-kpi-card">
                                <span className="sa-kpi-label">Subjects Tracked</span>
                                <span className="sa-kpi-value">{subjects.length}</span>
                            </div>
                            <div className="sa-kpi-card">
                                <span className="sa-kpi-label">Overall Attendance</span>
                                <span className={`sa-kpi-value ${overallPct !== null ? (overallPct >= 75 ? "sa-good" : overallPct >= 60 ? "sa-warn" : "sa-bad") : ""}`}>
                                    {overallPct !== null ? `${overallPct}%` : "—"}
                                </span>
                            </div>
                            <div className="sa-kpi-card">
                                <span className="sa-kpi-label">Above 75%</span>
                                <span className="sa-kpi-value sa-good">{above75}</span>
                            </div>
                            <div className="sa-kpi-card">
                                <span className="sa-kpi-label">Below 60%</span>
                                <span className={`sa-kpi-value ${below60 > 0 ? "sa-bad" : ""}`}>{below60}</span>
                            </div>
                        </div>

                        {records.length === 0 ? (
                            <div className="sa-card">
                                <p className="sa-empty">No attendance records found. Your tutor hasn't entered any records yet.</p>
                            </div>
                        ) : (
                            subjects.map(subject => {
                                const subRecords = subjectMap[subject];
                                const subPcts = subRecords.map(r => getPct(r.classes_attended, r.total_classes)).filter(p => p !== null);
                                const subAvg = subPcts.length
                                    ? Math.round(subPcts.reduce((a, b) => a + b, 0) / subPcts.length)
                                    : null;
                                return (
                                    <div className="sa-card" key={subject}>
                                        <div className="sa-card-header">
                                            <h3 className="sa-subject-title">📘 {subject}</h3>
                                            {subAvg !== null && (
                                                <span className={`sa-avg-pill ${subAvg >= 75 ? "sa-avg-good" : subAvg >= 60 ? "sa-avg-warn" : "sa-avg-bad"}`}>
                                                    Avg {subAvg}%
                                                </span>
                                            )}
                                        </div>

                                        <div className="sa-table-wrap">
                                            <table className="sa-table">
                                                <thead>
                                                    <tr>
                                                        <th>#</th>
                                                        <th>Month</th>
                                                        <th>Year</th>
                                                        <th>Attended</th>
                                                        <th>Total Classes</th>
                                                        <th>Attendance %</th>
                                                        <th>Note</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {subRecords.map((r, i) => (
                                                        <tr key={r.id}>
                                                            <td className="sa-num">{i + 1}</td>
                                                            <td><strong>{MONTHS[r.month]}</strong></td>
                                                            <td>{r.year}</td>
                                                            <td className="sa-score">{r.classes_attended}</td>
                                                            <td className="sa-score">{r.total_classes}</td>
                                                            <td>
                                                                <PctBadge attended={r.classes_attended} total={r.total_classes} />
                                                            </td>
                                                            <td className="sa-note">{r.note || <span className="sa-dash">—</span>}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                );
                            })
                        )}

                        <div className="sa-info-note">
                            * Attendance is updated monthly by your tutor. ≥75% is required. Contact your mentor if below 60%.
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
