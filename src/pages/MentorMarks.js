import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import "./MentorTheme.css";
import "./MentorMarks.css";
import "./MentorMarksEnhanced.css";
import { getRoleId, requireAuth } from "../utils/auth";

const CIA_OPTIONS = [
  { value: "1", label: "CIA 1" },
  { value: "2", label: "CIA 2" },
  { value: "3", label: "Model" },
];

const getGrade = (score) => {
  if (score >= 90) return { g: "A+", c: "#059669" };
  if (score >= 80) return { g: "A", c: "#10b981" };
  if (score >= 70) return { g: "B+", c: "#3b82f6" };
  if (score >= 60) return { g: "B", c: "#6366f1" };
  if (score >= 50) return { g: "C", c: "#f59e0b" };
  return { g: "F", c: "#ef4444" };
};

export default function MentorMarks() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [allSubjects, setAllSubjects] = useState([]);   // all 36 subjects
  const [existingMarks, setExistingMarks] = useState([]);

  // Form state
  const [formSubject, setFormSubject] = useState("");
  const [formScore, setFormScore] = useState("");
  const [formSemMark, setFormSemMark] = useState("");
  const [formCIA, setFormCIA] = useState("1");
  const [editMode, setEditMode] = useState(null);   // { id, field: 'cia'|'sem' }

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [loadingData, setLoadingData] = useState(false);

  const mentorId = getRoleId();

  useEffect(() => { requireAuth("mentor"); }, []);

  // ── Load all 36 subjects once ──────────────────────────────
  useEffect(() => {
    fetch("http://localhost:5000/api/mentor/subjects/all")
      .then(r => r.json())
      .then(d => setAllSubjects(Array.isArray(d) ? d : []))
      .catch(() => setAllSubjects([]));
  }, []);

  // ── Load mentor's students ─────────────────────────────────
  useEffect(() => {
    if (!mentorId) return;
    fetch(`http://localhost:5000/api/mentor/${mentorId}/students`)
      .then(r => r.json())
      .then(d => setStudents(Array.isArray(d) ? d : []))
      .catch(() => setStudents([]));
  }, [mentorId]);

  // ── Load existing marks for selected student ───────────────
  const loadMarks = useCallback((studentId) => {
    setLoadingData(true);
    fetch(`http://localhost:5000/api/mentor/student-marks/${studentId}`)
      .then(r => r.json())
      .then(d => { setExistingMarks(Array.isArray(d) ? d : []); setLoadingData(false); })
      .catch(() => { setExistingMarks([]); setLoadingData(false); });
  }, []);

  const handleSelectStudent = useCallback((student) => {
    setSelected(student);
    setFormSubject(""); setFormScore(""); setFormSemMark(""); setFormCIA("1");
    setEditMode(null); setStatus({ type: "", msg: "" });
    loadMarks(student.id);
  }, [loadMarks]);

  // ── Edit an existing row ───────────────────────────────────
  const handleEdit = (mark, field) => {
    setFormSubject(mark.subject);
    if (field === "cia") {
      setFormScore(String(mark.score ?? ""));
      setFormCIA(String(mark.ia_number ?? "1"));
      setFormSemMark("");
    } else {
      setFormSemMark(String(mark.semester_mark ?? ""));
      setFormScore("");
    }
    setEditMode({ id: mark.id, field });
    setStatus({ type: "", msg: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setFormSubject(""); setFormScore(""); setFormSemMark(""); setFormCIA("1");
    setEditMode(null); setStatus({ type: "", msg: "" });
  };

  // ── Delete a mark row ──────────────────────────────────────
  const handleDelete = async (id, subject) => {
    if (!window.confirm(`Delete all marks for "${subject}"?`)) return;
    const res = await fetch(`http://localhost:5000/api/mentor/marks/${id}`, { method: "DELETE" });
    if (res.ok) {
      setExistingMarks(prev => prev.filter(m => m.id !== id));
      setStatus({ type: "success", msg: `🗑️ Deleted marks for "${subject}".` });
      if (editMode?.id === id) handleCancelEdit();
    }
  };

  // ── Save / Update mark ─────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected || !formSubject) { setStatus({ type: "error", msg: "Select a subject." }); return; }

    setSaving(true); setStatus({ type: "", msg: "" });
    try {
      let body;
      let displayInfo;
      if (formSemMark !== "") {
        const n = Number(formSemMark);
        if (isNaN(n) || n < 0 || n > 100) { setStatus({ type: "error", msg: "Semester mark must be 0–100." }); setSaving(false); return; }
        body = { studentId: selected.id, subject: formSubject, semesterMark: n };
        displayInfo = `Semester Mark · ${n}/100`;
      } else {
        if (formScore === "") { setStatus({ type: "error", msg: "Enter a CIA score." }); setSaving(false); return; }
        const n = Number(formScore);
        if (isNaN(n) || n < 0 || n > 100) { setStatus({ type: "error", msg: "CIA score must be 0–100." }); setSaving(false); return; }
        body = { studentId: selected.id, subject: formSubject, score: n, iaNumber: formCIA };
        displayInfo = `CIA ${formCIA === "3" ? "Model" : formCIA} · ${n}/100`;
      }

      const res = await fetch("http://localhost:5000/api/mentor/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      loadMarks(selected.id);
      setStatus({ type: "success", msg: `✅ ${data.updated ? "Updated" : "Saved"} — ${formSubject} · ${displayInfo}` });
      setFormSubject(""); setFormScore(""); setFormSemMark(""); setFormCIA("1"); setEditMode(null);
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Failed to save." });
    } finally {
      setSaving(false);
    }
  };

  const selectedSubjectInfo = allSubjects.find(s => s.name === formSubject);
  const scoreNum = formScore !== "" ? Number(formScore) : null;

  // Group existing marks by subject name for the table display
  // Each subject can have multiple rows (one per cia/model, one for semMark)
  const marksMap = {};
  existingMarks.forEach(m => {
    if (!marksMap[m.subject]) {
      marksMap[m.subject] = {
        subject: m.subject,
        id: m.id,        // primary ID (used for delete — first row of subject)
        cia1: null, cia2: null, model: null, semMark: null,
        id_cia1: null, id_cia2: null, id_model: null, id_sem: null,
      };
    }
    const score = m.score !== null && m.score !== undefined ? parseFloat(m.score) : null;
    const semMark = m.semester_mark !== null && m.semester_mark !== undefined ? parseFloat(m.semester_mark) : null;
    const ia = Number(m.ia_number);
    if (ia === 1) { marksMap[m.subject].cia1 = score; marksMap[m.subject].id_cia1 = m.id; }
    else if (ia === 2) { marksMap[m.subject].cia2 = score; marksMap[m.subject].id_cia2 = m.id; }
    else if (ia === 3) { marksMap[m.subject].model = score; marksMap[m.subject].id_model = m.id; }
    if (semMark !== null) { marksMap[m.subject].semMark = semMark; marksMap[m.subject].id_sem = m.id; }
    // Keep tracking the latest id for delete
    marksMap[m.subject].id = m.id;
  });
  const marksRows = Object.values(marksMap);

  return (
    <div className="mentor-dashboard-container">
      <Sidebar role="mentor" />
      <main className="mentor-dashboard-content">

        <div className="mmarks-header">
          <div>
            <h2 className="mentor-page-title">Marks Entry</h2>
            <p className="mmarks-subtitle">
              Select a student — choose from all 36 predefined subjects to enter CIA or Semester marks.
            </p>
          </div>
          <div className="mmarks-pill">
            <span className="mmarks-pill-label">Students</span>
            <span className="mmarks-pill-value">{students.length}</span>
          </div>
        </div>

        <div className="mmarks-grid">
          {/* ── Student List ─── */}
          <section className="mmarks-left">
            <h4 className="mmarks-left-title">My Students</h4>
            <div className="mmarks-student-list">
              {students.map(s => (
                <button
                  key={s.id}
                  type="button"
                  className={`mm-student ${selected?.id === s.id ? "active" : ""}`}
                  onClick={() => handleSelectStudent(s)}
                >
                  <span className="mm-student-name">{s.name}</span>
                  <span className="mm-student-meta">
                    <span className="mm-student-reg">{s.reg_no}</span>
                    <span className="mm-sem-badge">Sec {s.section}</span>
                  </span>
                </button>
              ))}
              {students.length === 0 && <div className="mm-empty-left">No students assigned.</div>}
            </div>
          </section>

          {/* ── Right Panel ─── */}
          <section className="mmarks-right">
            {!selected ? (
              <div className="mm-select-text">← Select a student to enter or edit marks.</div>
            ) : (
              <>
                {/* Entry Card */}
                <div className="mmarks-card">
                  <div className="mmarks-card-header">
                    <div>
                      <h4 className="mmarks-right-title">{selected.name}</h4>
                      <p className="mmarks-right-sub">{selected.reg_no} · Sec {selected.section} · Batch {selected.batch}</p>
                    </div>
                    <span className="mmarks-semester-pill">
                      {allSubjects.length} Subjects Available
                    </span>
                  </div>

                  {editMode && (
                    <div className="mmarks-edit-banner">
                      ✏️ Editing {editMode.field === "sem" ? "Semester Mark" : "CIA Mark"} for <strong>{formSubject}</strong>
                      &nbsp;—&nbsp;
                      <button type="button" className="mmarks-cancel-edit" onClick={handleCancelEdit}>Cancel</button>
                    </div>
                  )}

                  <form onSubmit={handleSave} className="mmarks-entry-form">
                    {/* Subject Dropdown — all 36 subjects, grouped by semester */}
                    <div className="mmarks-form-field" style={{ marginBottom: "1rem" }}>
                      <label>Subject</label>
                      <select
                        value={formSubject}
                        onChange={e => { setFormSubject(e.target.value); setStatus({ type: "", msg: "" }); }}
                        className="mmarks-select-dropdown"
                        required
                      >
                        <option value="">— Select subject —</option>
                        {[1, 2, 3, 4, 5, 6].map(sem => {
                          const semSubs = allSubjects.filter(s => s.semester === sem);
                          return semSubs.length > 0 ? (
                            <optgroup key={sem} label={`Semester ${sem}`}>
                              {semSubs.map(sub => (
                                <option key={sub.id} value={sub.name}>
                                  [{sub.code}] {sub.name}
                                </option>
                              ))}
                            </optgroup>
                          ) : null;
                        })}
                      </select>
                      {selectedSubjectInfo && (
                        <span className="mmarks-sub-hint">
                          {selectedSubjectInfo.code} · Semester {selectedSubjectInfo.semester}
                        </span>
                      )}
                    </div>

                    {/* Two columns: CIA section + Semester Mark section */}
                    <div className="mmarks-dual-entry">
                      {/* CIA Entry */}
                      <div className="mmarks-entry-box">
                        <div className="mmarks-entry-box-title">CIA Score</div>
                        <div className="mmarks-ia-row" style={{ marginBottom: "0.75rem" }}>
                          {CIA_OPTIONS.map(({ value, label }) => (
                            <button
                              key={value}
                              type="button"
                              className={`mmarks-ia-btn ${formCIA === value ? "active" : ""}`}
                              onClick={() => { setFormCIA(value); setFormSemMark(""); }}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <div className="mmarks-score-wrap">
                          <input
                            type="number" min={0} max={100} step={0.5}
                            placeholder="0 – 100"
                            value={formScore}
                            onChange={e => { setFormScore(e.target.value); setFormSemMark(""); setStatus({ type: "", msg: "" }); }}
                            className={`mmarks-score-field ${scoreNum !== null ? (scoreNum >= 50 ? "pass" : "fail") : ""}`}
                          />
                          {scoreNum !== null && (
                            <span className="mmarks-live-grade" style={{ color: getGrade(scoreNum).c }}>
                              {getGrade(scoreNum).g}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mmarks-entry-divider">or</div>

                      {/* Semester Mark Entry */}
                      <div className="mmarks-entry-box">
                        <div className="mmarks-entry-box-title">Semester Mark</div>
                        <div className="mmarks-sem-label">End Semester Exam Score</div>
                        <div className="mmarks-score-wrap">
                          <input
                            type="number" min={0} max={100} step={0.5}
                            placeholder="0 – 100"
                            value={formSemMark}
                            onChange={e => { setFormSemMark(e.target.value); setFormScore(""); setStatus({ type: "", msg: "" }); }}
                            className={`mmarks-score-field ${formSemMark !== "" ? (Number(formSemMark) >= 50 ? "pass" : "fail") : ""
                              }`}
                          />
                          {formSemMark !== "" && (
                            <span className="mmarks-live-grade" style={{ color: getGrade(Number(formSemMark)).c }}>
                              {getGrade(Number(formSemMark)).g}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {status.msg && (
                      <div className={`mmarks-status mmarks-status-${status.type}`}>{status.msg}</div>
                    )}

                    <button
                      type="submit"
                      className="mmarks-btn"
                      disabled={saving || !formSubject || (formScore === "" && formSemMark === "")}
                    >
                      {saving ? "Saving…" : editMode ? "Update Mark" : "Save Mark"}
                    </button>
                  </form>
                </div>

                {/* Recorded Marks Table */}
                <div className="mmarks-existing-card">
                  <div className="mmarks-existing-header">
                    <h4 className="mmarks-existing-title">
                      📋 Recorded Marks
                      {!loadingData && (
                        <span className="mmarks-marks-count">{marksRows.length} subjects</span>
                      )}
                    </h4>
                  </div>

                  {loadingData ? (
                    <div className="mmarks-loading" style={{ padding: "1.5rem" }}>Loading marks…</div>
                  ) : marksRows.length === 0 ? (
                    <div className="mmarks-empty-marks">No marks recorded yet.</div>
                  ) : (
                    <div className="mmarks-table-wrap">
                      <table className="mmarks-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Subject</th>
                            <th>CIA 1</th>
                            <th>CIA 2</th>
                            <th>Model</th>
                            <th>Sem Mark</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {marksRows.map((row, i) => {
                            const isEditing = editMode?.id === row.id;
                            return (
                              <tr key={row.id} className={isEditing ? "mmarks-row-editing" : ""}>
                                <td className="mmarks-td-num">{i + 1}</td>
                                <td className="mmarks-td-subject">{row.subject}</td>
                                {[row.cia1, row.cia2, row.model].map((val, idx) => (
                                  <td key={idx} className="mmarks-td-score">
                                    {val !== null && val !== undefined ? (
                                      <span>
                                        <strong>{val}</strong>
                                        <span className="mmarks-grade-inline" style={{ color: getGrade(val).c }}>
                                          {" "}{getGrade(val).g}
                                        </span>
                                      </span>
                                    ) : <span className="mmarks-dash">—</span>}
                                  </td>
                                ))}
                                <td className="mmarks-td-score mmarks-td-sem">
                                  {row.semMark !== null && row.semMark !== undefined ? (
                                    <span>
                                      <strong>{row.semMark}</strong>
                                      <span className="mmarks-grade-inline" style={{ color: getGrade(row.semMark).c }}>
                                        {" "}{getGrade(row.semMark).g}
                                      </span>
                                    </span>
                                  ) : <span className="mmarks-dash">—</span>}
                                </td>
                                <td className="mmarks-td-actions">
                                  <button
                                    type="button"
                                    className="mmarks-edit-btn"
                                    onClick={() => handleEdit(
                                      { ...row, score: row.cia1 ?? row.cia2 ?? row.model, ia_number: row.cia1 !== null ? 1 : row.cia2 !== null ? 2 : 3, semester_mark: row.semMark },
                                      "cia"
                                    )}
                                    disabled={isEditing}
                                    title="Edit CIA score"
                                  >Edit CIA</button>
                                  <button
                                    type="button"
                                    className="mmarks-edit-btn mmarks-edit-sem"
                                    onClick={() => handleEdit({ ...row, semester_mark: row.semMark }, "sem")}
                                    disabled={isEditing}
                                    title="Edit Semester Mark"
                                  >Edit Sem</button>
                                  <button
                                    type="button"
                                    className="mmarks-del-btn"
                                    onClick={() => handleDelete(row.id, row.subject)}
                                  >Del</button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
