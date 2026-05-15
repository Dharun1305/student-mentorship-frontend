import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./StudentMarks.css";
import { getRoleId, requireAuth } from "../utils/auth";

const getGrade = (score) => {
  if (score >= 90) return { grade: "A+", color: "#059669" };
  if (score >= 80) return { grade: "A", color: "#10b981" };
  if (score >= 70) return { grade: "B+", color: "#3b82f6" };
  if (score >= 60) return { grade: "B", color: "#6366f1" };
  if (score >= 50) return { grade: "C", color: "#f59e0b" };
  return { grade: "F", color: "#ef4444" };
};

export default function StudentMarks() {
  const [allSubjects, setAllSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const studentId = getRoleId();
  useEffect(() => { requireAuth("student"); }, []);

  useEffect(() => {
    if (!studentId) return;

    Promise.all([
      fetch("http://localhost:5000/api/mentor/subjects/all").then(r => r.json()),
      fetch(`http://localhost:5000/api/student/${studentId}/marks`).then(r => r.json()),
    ])
      .then(([subs, marksData]) => {
        setAllSubjects(Array.isArray(subs) ? subs : []);
        setMarks(Array.isArray(marksData) ? marksData : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [studentId]);

  // Build marks map: subjectName → { cia1, cia2, model, semMark }
  const marksMap = {};
  marks.forEach(m => {
    if (!marksMap[m.subject]) marksMap[m.subject] = { cia1: null, cia2: null, model: null, semMark: null };
    if (m.ia_number === 1) marksMap[m.subject].cia1 = parseFloat(m.score);
    else if (m.ia_number === 2) marksMap[m.subject].cia2 = parseFloat(m.score);
    else if (m.ia_number === 3) marksMap[m.subject].model = parseFloat(m.score);
    if (m.semester_mark !== null && m.semester_mark !== undefined) {
      marksMap[m.subject].semMark = parseFloat(m.semester_mark);
    }
  });

  // Merge all 36 subjects with marks data
  const rows = allSubjects.map(sub => {
    const entry = marksMap[sub.name] || {};
    const ciaScores = [entry.cia1, entry.cia2, entry.model].filter(v => v !== null && v !== undefined);
    const bestCIA = ciaScores.length > 0 ? Math.max(...ciaScores) : null;
    return { ...sub, ...entry, bestCIA };
  });

  // Stats — best CIA per subject + semester marks
  const recordedBestCIA = rows.map(r => r.bestCIA).filter(v => v !== null);
  const recordedSemMarks = rows.map(r => r.semMark).filter(v => v !== null);
  const avgCIA = recordedBestCIA.length ? (recordedBestCIA.reduce((a, b) => a + b, 0) / recordedBestCIA.length).toFixed(1) : "—";
  const avgSem = recordedSemMarks.length ? (recordedSemMarks.reduce((a, b) => a + b, 0) / recordedSemMarks.length).toFixed(1) : "—";
  const passCount = recordedBestCIA.filter(s => s >= 50).length;
  const failCount = recordedBestCIA.filter(s => s < 50).length;

  const ScoreCell = ({ score }) => {
    if (score === null || score === undefined) return <td className="sm-cell sm-cell-empty">—</td>;
    const { grade, color } = getGrade(score);
    return (
      <td className="sm-cell">
        <span className="sm-score">{score}</span>
        <span className="sm-grade" style={{ color }}>{grade}</span>
      </td>
    );
  };

  // Group rows by semester for display
  const semGroups = [1, 2, 3, 4, 5, 6];

  return (
    <div className="student-marks-layout">
      <Sidebar role="student" />
      <main className="student-marks-content">

        {/* Header */}
        <div className="sm-header">
          <div>
            <h2 className="sm-title">Statement of Marks</h2>
            <p className="sm-subtitle">All 36 predefined subjects · CIA 1, CIA 2, Model & Semester marks</p>
          </div>
          <div className="sm-stats-row">
            <div className="sm-stat-chip sm-stat-avg">
              <span>Avg CIA</span><strong>{avgCIA}{avgCIA !== "—" ? "%" : ""}</strong>
            </div>
            <div className="sm-stat-chip sm-stat-sem">
              <span>Avg Sem</span><strong>{avgSem}{avgSem !== "—" ? "%" : ""}</strong>
            </div>
            <div className="sm-stat-chip sm-stat-pass">
              <span>Passed</span><strong>{passCount}</strong>
            </div>
            <div className="sm-stat-chip sm-stat-fail">
              <span>Failed</span><strong>{failCount}</strong>
            </div>
          </div>
        </div>

        {loading && <div className="sm-status">Loading marks…</div>}

        {!loading && semGroups.map(sem => {
          const semRows = rows.filter(r => r.semester === sem);
          return (
            <div className="sm-card" key={sem} style={{ marginBottom: "1.25rem" }}>
              <div className="sm-card-header">
                <h3 className="sm-section-title">
                  📘 Semester {sem}
                  <span className="sm-sem-tag">
                    {semRows.filter(r => r.bestCIA !== null || r.semMark !== null).length}/{semRows.length} recorded
                  </span>
                </h3>
              </div>

              <div className="sm-table-wrapper">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th className="sm-th-num">#</th>
                      <th className="sm-th-subject">Subject</th>
                      <th>Code</th>
                      <th>CIA 1</th>
                      <th>CIA 2</th>
                      <th>Model</th>
                      <th>Best CIA</th>
                      <th className="sm-th-sem">Sem Mark</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {semRows.map((row, i) => {
                      const hasAny = row.bestCIA !== null || row.semMark !== null;
                      const passed = row.bestCIA !== null && row.bestCIA >= 50;
                      return (
                        <tr key={row.id} className={!hasAny ? "sm-row-empty" : ""}>
                          <td className="sm-cell sm-cell-num">{i + 1}</td>
                          <td className="sm-title-cell">{row.name}</td>
                          <td className="sm-cell sm-cell-code">{row.code}</td>
                          <ScoreCell score={row.cia1} />
                          <ScoreCell score={row.cia2} />
                          <ScoreCell score={row.model} />
                          {/* Best CIA */}
                          <td className="sm-cell sm-best-cell">
                            {row.bestCIA !== null
                              ? <span className="sm-best-score">{row.bestCIA}</span>
                              : <span className="sm-cell-empty">—</span>}
                          </td>
                          {/* Semester Mark */}
                          <td className="sm-cell sm-sem-mark-cell">
                            {row.semMark !== null && row.semMark !== undefined ? (
                              <>
                                <span className="sm-best-score" style={{ color: getGrade(row.semMark).color }}>
                                  {row.semMark}
                                </span>
                                <span className="sm-grade" style={{ color: getGrade(row.semMark).color }}>
                                  {getGrade(row.semMark).grade}
                                </span>
                              </>
                            ) : <span className="sm-cell-empty">—</span>}
                          </td>
                          {/* Status */}
                          <td className="sm-cell">
                            {!hasAny
                              ? <span className="sm-badge sm-badge-pending">Pending</span>
                              : <span className={`sm-badge sm-badge-${passed ? "good" : "bad"}`}>
                                {passed ? "Pass" : "Fail"}
                              </span>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {!loading && (
          <div className="info-note">
            * CIA = Continuous Internal Assessment. Sem Mark = End Semester Exam. Grade: A+(90+) A(80+) B+(70+) B(60+) C(50+) F(&lt;50)
          </div>
        )}
      </main>
    </div>
  );
}
