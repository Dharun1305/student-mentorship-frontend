// src/pages/TutorAttendance.js
import React, { useState, useEffect, useCallback } from "react";
import TutorLayout from "./TutorLayout";
import "./TutorTable.css";
import "./TutorAttendance.css";
import { getRoleId, requireAuth } from "../utils/auth";

const MONTHS = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
];

const pct = (attended, total) =>
    total > 0 ? Math.round((attended / total) * 100) : null;

function PctBadge({ attended, total }) {
    const p = pct(Number(attended), Number(total));
    if (p === null || isNaN(p)) return <span className="ta-badge ta-badge-none">—</span>;
    const cls = p >= 75 ? "ta-badge-good" : p >= 60 ? "ta-badge-warn" : "ta-badge-bad";
    return <span className={`ta-badge ${cls}`}>{p}%</span>;
}

export default function TutorAttendance() {
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter / header controls
    const now = new Date();
    const [selSubject, setSelSubject] = useState("");
    const [selMonth, setSelMonth] = useState(now.getMonth() + 1);
    const [selYear, setSelYear] = useState(now.getFullYear());

    // Per-student row state: { [studentId]: { total, attended, note, status } }
    const [rowData, setRowData] = useState({});

    // Bulk-save state
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Records viewer filter
    const [viewMonth, setViewMonth] = useState("");
    const [viewSubject, setViewSubject] = useState("");

    // Inline edit state for the records table
    const [editingId, setEditingId] = useState(null);
    const [editDraft, setEditDraft] = useState({ total: "", attended: "", note: "" });
    const [editSaving, setEditSaving] = useState(false);
    const [editError, setEditError] = useState("");

    const tutorId = getRoleId();
    useEffect(() => { requireAuth("tutor"); }, []);

    useEffect(() => {
        if (!tutorId) return;
        Promise.all([
            fetch("http://localhost:5000/api/tutor/students").then(r => r.json()),
            fetch("http://localhost:5000/api/mentor/subjects/all").then(r => r.json()),
            fetch("http://localhost:5000/api/tutor/attendance").then(r => r.json()),
        ]).then(([s, sub, rec]) => {
            setStudents(Array.isArray(s) ? s : []);
            setSubjects(Array.isArray(sub) ? sub : []);
            setRecords(Array.isArray(rec) ? rec : []);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [tutorId]);

    const refreshRecords = useCallback(() => {
        fetch("http://localhost:5000/api/tutor/attendance")
            .then(r => r.json())
            .then(d => setRecords(Array.isArray(d) ? d : []))
            .catch(() => { });
    }, []);

    // When subject / month / year changes, pre-fill rows from existing records
    useEffect(() => {
        const init = {};
        students.forEach(s => {
            const existing = records.find(
                r => r.student_id === s.id &&
                    r.subject === selSubject &&
                    r.month === selMonth &&
                    Number(r.year) === selYear
            );
            init[s.id] = {
                total: existing ? String(existing.total_classes) : "",
                attended: existing ? String(existing.classes_attended) : "",
                note: existing ? (existing.note || "") : "",
                status: "",   // "saved" | "error" | ""
                msg: "",
            };
        });
        setRowData(init);
        setMessage({ type: "", text: "" });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selSubject, selMonth, selYear, students, records.length]);

    const updateCell = (studentId, field, value) => {
        setRowData(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], [field]: value, status: "", msg: "" },
        }));
    };

    // Fill all "Total Classes" with the same value
    const fillAllTotal = (val) => {
        setRowData(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(id => {
                next[id] = { ...next[id], total: val, status: "", msg: "" };
            });
            return next;
        });
    };

    // Save a single row
    const saveRow = async (student) => {
        const row = rowData[student.id] || {};
        const total = Number(row.total);
        const attended = Number(row.attended);

        if (row.total === "" && row.attended === "") {
            setRowData(prev => ({ ...prev, [student.id]: { ...prev[student.id], status: "skipped", msg: "No data" } }));
            return true; // skipped is not an error
        }
        if (isNaN(total) || total < 0) {
            setRowData(prev => ({ ...prev, [student.id]: { ...prev[student.id], status: "error", msg: "Invalid total" } }));
            return false;
        }
        if (isNaN(attended) || attended < 0) {
            setRowData(prev => ({ ...prev, [student.id]: { ...prev[student.id], status: "error", msg: "Invalid attended" } }));
            return false;
        }
        if (attended > total) {
            setRowData(prev => ({ ...prev, [student.id]: { ...prev[student.id], status: "error", msg: "Attended > Total" } }));
            return false;
        }

        try {
            const res = await fetch("http://localhost:5000/api/tutor/attendance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    studentId: student.id,
                    subject: selSubject,
                    month: selMonth,
                    year: selYear,
                    totalClasses: total,
                    classesAttended: attended,
                    note: row.note || null,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            setRowData(prev => ({
                ...prev,
                [student.id]: { ...prev[student.id], status: "saved", msg: data.updated ? "Updated" : "Saved" },
            }));
            return true;
        } catch (err) {
            setRowData(prev => ({
                ...prev,
                [student.id]: { ...prev[student.id], status: "error", msg: err.message || "Error" },
            }));
            return false;
        }
    };

    const handleSaveAll = async () => {
        if (!selSubject) { setMessage({ type: "error", text: "Please select a subject first." }); return; }
        setSaving(true); setMessage({ type: "", text: "" });

        let saved = 0, errored = 0, skipped = 0;
        for (const s of students) {
            const row = rowData[s.id] || {};
            if (row.total === "" && row.attended === "") { skipped++; continue; }
            const ok = await saveRow(s);
            ok ? saved++ : errored++;
        }

        setSaving(false);
        refreshRecords();
        if (errored > 0)
            setMessage({ type: "error", text: `⚠️ ${saved} saved, ${errored} failed, ${skipped} skipped.` });
        else
            setMessage({ type: "success", text: `✅ ${saved} record(s) saved successfully! (${skipped} skipped)` });
    };

    const handleDeleteRecord = async (id) => {
        if (!window.confirm("Delete this attendance record?")) return;
        const res = await fetch(`http://localhost:5000/api/tutor/attendance/${id}`, { method: "DELETE" });
        if (res.ok) {
            setRecords(prev => prev.filter(r => r.id !== id));
        }
    };

    // ── Inline edit helpers ──────────────────────────────────────────────────
    const handleEditStart = (rec) => {
        setEditingId(rec.id);
        setEditDraft({
            total: String(rec.total_classes),
            attended: String(rec.classes_attended),
            note: rec.note || "",
        });
        setEditError("");
    };

    const handleEditCancel = () => {
        setEditingId(null);
        setEditDraft({ total: "", attended: "", note: "" });
        setEditError("");
    };

    const handleEditSave = async (rec) => {
        const total = Number(editDraft.total);
        const attended = Number(editDraft.attended);
        if (isNaN(total) || total < 0) { setEditError("Total must be ≥ 0"); return; }
        if (isNaN(attended) || attended < 0) { setEditError("Attended must be ≥ 0"); return; }
        if (attended > total) { setEditError("Attended cannot exceed Total"); return; }

        setEditSaving(true); setEditError("");
        try {
            const res = await fetch(`http://localhost:5000/api/tutor/attendance/${rec.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    totalClasses: total,
                    classesAttended: attended,
                    note: editDraft.note || null,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            // Update local records without re-fetching
            setRecords(prev => prev.map(r =>
                r.id === rec.id
                    ? { ...r, total_classes: total, classes_attended: attended, note: editDraft.note || null }
                    : r
            ));
            setEditingId(null);
        } catch (err) {
            setEditError(err.message || "Failed to save");
        } finally {
            setEditSaving(false);
        }
    };

    /* Totals row */
    const rowsWithData = students.filter(s => {
        const r = rowData[s.id] || {};
        return r.total !== "" || r.attended !== "";
    });

    /* ─── Render ─── */
    const semGroups = [1, 2, 3, 4, 5, 6, 7, 8].reduce((acc, sem) => {
        const subs = subjects.filter(s => s.semester === sem);
        if (subs.length) acc[sem] = subs;
        return acc;
    }, {});

    const filteredRecords = records.filter(r => {
        const matchM = !viewMonth || r.month === Number(viewMonth);
        const matchS = !viewSubject || r.subject === viewSubject;
        return matchM && matchS;
    });

    return (
        <TutorLayout>
            <div className="tutor-page">
                {/* Header */}
                <div className="tutor-header">
                    <div>
                        <h2 className="tutor-title">Attendance Entry</h2>
                        <p className="tutor-subtitle">
                            Select a subject and month, then fill in attendance for all students in the table below.
                        </p>
                    </div>
                    <div className="tutor-pill">{records.length} Records Total</div>
                </div>

                {loading && <div className="t-status">Loading…</div>}

                {!loading && (
                    <>
                        {/* ── Controls bar ── */}
                        <div className="ta-controls-bar">
                            <div className="ta-controls-group">
                                <label className="ta-ctrl-label">Subject</label>
                                <select
                                    className="ta-ctrl-select ta-ctrl-wide"
                                    value={selSubject}
                                    onChange={e => setSelSubject(e.target.value)}
                                >
                                    <option value="">— Select Subject —</option>
                                    {Object.entries(semGroups).map(([sem, subs]) => (
                                        <optgroup key={sem} label={`Semester ${sem}`}>
                                            {subs.map(sub => (
                                                <option key={sub.id} value={sub.name}>
                                                    [{sub.code}] {sub.name}
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            </div>

                            <div className="ta-controls-group">
                                <label className="ta-ctrl-label">Month</label>
                                <select
                                    className="ta-ctrl-select"
                                    value={selMonth}
                                    onChange={e => setSelMonth(Number(e.target.value))}
                                >
                                    {MONTHS.map(m => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="ta-controls-group">
                                <label className="ta-ctrl-label">Year</label>
                                <input
                                    type="number"
                                    className="ta-ctrl-input ta-ctrl-year"
                                    min="2020" max="2050"
                                    value={selYear}
                                    onChange={e => setSelYear(Number(e.target.value))}
                                />
                            </div>

                            <div className="ta-controls-group">
                                <label className="ta-ctrl-label">Fill All Total</label>
                                <div className="ta-fill-wrap">
                                    <input
                                        type="number"
                                        className="ta-ctrl-input ta-ctrl-fill"
                                        min="0" max="200"
                                        placeholder="e.g. 22"
                                        id="fillAllInput"
                                    />
                                    <button
                                        className="ta-fill-btn"
                                        onClick={() => {
                                            const v = document.getElementById("fillAllInput").value;
                                            if (v !== "") fillAllTotal(v);
                                        }}
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* ── Entry Table ── */}
                        <div className="t-table-card ta-entry-card">
                            <div className="ta-entry-header">
                                <div className="ta-entry-title">
                                    📋 Entry Grid
                                    {selSubject && (
                                        <span className="ta-subject-pill">{selSubject}</span>
                                    )}
                                    <span className="ta-month-pill">
                                        {MONTHS.find(m => m.value === selMonth)?.label} {selYear}
                                    </span>
                                </div>
                                <div className="ta-entry-actions">
                                    {message.text && (
                                        <span className={`ta-inline-msg ta-inline-msg-${message.type}`}>
                                            {message.text}
                                        </span>
                                    )}
                                    <button
                                        className="ta-save-all-btn"
                                        onClick={handleSaveAll}
                                        disabled={saving || !selSubject}
                                    >
                                        {saving ? (
                                            <><span className="ta-btn-spin" /> Saving…</>
                                        ) : (
                                            "💾 Save All"
                                        )}
                                    </button>
                                </div>
                            </div>

                            {!selSubject && (
                                <div className="ta-no-subject">
                                    Please select a subject above to begin entry.
                                </div>
                            )}

                            {selSubject && students.length === 0 && (
                                <div className="ta-no-subject">No students found.</div>
                            )}

                            {selSubject && students.length > 0 && (
                                <div className="ta-entry-table-wrap">
                                    <table className="ta-entry-table">
                                        <thead>
                                            <tr>
                                                <th className="ta-th-no">#</th>
                                                <th className="ta-th-name">Student Name</th>
                                                <th className="ta-th-reg">Reg No</th>
                                                <th className="ta-th-sec">Section</th>
                                                <th className="ta-th-total">Total Classes</th>
                                                <th className="ta-th-att">Classes Attended</th>
                                                <th className="ta-th-pct">%</th>
                                                <th className="ta-th-note">Note</th>
                                                <th className="ta-th-status">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.map((s, i) => {
                                                const row = rowData[s.id] || { total: "", attended: "", note: "", status: "", msg: "" };
                                                const rowCls =
                                                    row.status === "saved" ? "ta-row-saved" :
                                                        row.status === "error" ? "ta-row-error" :
                                                            row.status === "skipped" ? "ta-row-skipped" : "";
                                                return (
                                                    <tr key={s.id} className={rowCls}>
                                                        <td className="ta-td-no">{i + 1}</td>
                                                        <td className="ta-td-name">
                                                            <span className="ta-student-avatar">
                                                                {s.name.charAt(0).toUpperCase()}
                                                            </span>
                                                            {s.name}
                                                        </td>
                                                        <td className="ta-td-reg">{s.reg_no}</td>
                                                        <td className="ta-td-sec">{s.section || "—"}</td>
                                                        <td className="ta-td-num">
                                                            <input
                                                                type="number"
                                                                className="ta-cell-input"
                                                                min="0" max="200"
                                                                placeholder="0"
                                                                value={row.total}
                                                                onChange={e => updateCell(s.id, "total", e.target.value)}
                                                            />
                                                        </td>
                                                        <td className="ta-td-num">
                                                            <input
                                                                type="number"
                                                                className={`ta-cell-input ${Number(row.attended) > Number(row.total) && row.total !== "" ? "ta-cell-err" : ""}`}
                                                                min="0" max="200"
                                                                placeholder="0"
                                                                value={row.attended}
                                                                onChange={e => updateCell(s.id, "attended", e.target.value)}
                                                            />
                                                        </td>
                                                        <td className="ta-td-pct">
                                                            <PctBadge attended={row.attended} total={row.total} />
                                                        </td>
                                                        <td className="ta-td-note">
                                                            <input
                                                                type="text"
                                                                className="ta-cell-input ta-cell-note"
                                                                placeholder="Remarks…"
                                                                value={row.note}
                                                                onChange={e => updateCell(s.id, "note", e.target.value)}
                                                            />
                                                        </td>
                                                        <td className="ta-td-status">
                                                            {row.status === "saved" && <span className="ta-row-badge saved">✅ {row.msg}</span>}
                                                            {row.status === "error" && <span className="ta-row-badge error">❌ {row.msg}</span>}
                                                            {row.status === "skipped" && <span className="ta-row-badge skipped">— {row.msg}</span>}
                                                            {!row.status && <span className="ta-row-badge pending">—</span>}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>

                                        {/* Summary footer */}
                                        <tfoot>
                                            <tr className="ta-foot-row">
                                                <td colSpan={4} className="ta-foot-label">
                                                    {rowsWithData.length} / {students.length} students with data
                                                </td>
                                                <td className="ta-foot-num">
                                                    {Object.values(rowData).reduce((s, r) => s + (Number(r.total) || 0), 0)}
                                                </td>
                                                <td className="ta-foot-num">
                                                    {Object.values(rowData).reduce((s, r) => s + (Number(r.attended) || 0), 0)}
                                                </td>
                                                <td colSpan={3} />
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* ── Records Viewer ── */}
                        <div className="t-table-card">
                            <div className="ta-records-header">
                                <h3 className="ta-table-title">
                                    📊 Saved Records
                                    <span className="ta-count">{records.length} total</span>
                                </h3>
                                <div className="ta-records-filters">
                                    <select
                                        className="ta-filter-sel"
                                        value={viewMonth}
                                        onChange={e => setViewMonth(e.target.value)}
                                    >
                                        <option value="">All Months</option>
                                        {MONTHS.map(m => (
                                            <option key={m.value} value={m.value}>{m.label}</option>
                                        ))}
                                    </select>
                                    <select
                                        className="ta-filter-sel"
                                        value={viewSubject}
                                        onChange={e => setViewSubject(e.target.value)}
                                    >
                                        <option value="">All Subjects</option>
                                        {[...new Set(records.map(r => r.subject))].sort().map(sub => (
                                            <option key={sub} value={sub}>{sub}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {filteredRecords.length === 0 ? (
                                <p className="ta-empty">No records found.</p>
                            ) : (
                                <div className="ta-table-wrap">
                                    <table className="t-table">
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Student</th>
                                                <th>Reg No</th>
                                                <th>Subject</th>
                                                <th>Month / Year</th>
                                                <th>Attended / Total</th>
                                                <th>%</th>
                                                <th>Note</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredRecords.map((r, i) => {
                                                const isEditing = editingId === r.id;
                                                return isEditing ? (
                                                    <tr key={r.id} className="ta-rec-editing">
                                                        <td>{i + 1}</td>
                                                        <td><strong>{r.studentName}</strong></td>
                                                        <td>{r.reg_no}</td>
                                                        <td>{r.subject}</td>
                                                        <td>{MONTHS.find(m => m.value === r.month)?.label} {r.year}</td>
                                                        {/* Editable total */}
                                                        <td>
                                                            <div className="ta-edit-pair">
                                                                <input
                                                                    type="number"
                                                                    className="ta-rec-input"
                                                                    min="0" max="200"
                                                                    value={editDraft.attended}
                                                                    onChange={e => setEditDraft(d => ({ ...d, attended: e.target.value }))}
                                                                    placeholder="Attended"
                                                                />
                                                                <span className="ta-edit-slash">/</span>
                                                                <input
                                                                    type="number"
                                                                    className="ta-rec-input"
                                                                    min="0" max="200"
                                                                    value={editDraft.total}
                                                                    onChange={e => setEditDraft(d => ({ ...d, total: e.target.value }))}
                                                                    placeholder="Total"
                                                                />
                                                            </div>
                                                        </td>
                                                        <td><PctBadge attended={editDraft.attended} total={editDraft.total} /></td>
                                                        {/* Editable note */}
                                                        <td>
                                                            <input
                                                                type="text"
                                                                className="ta-rec-input ta-rec-note"
                                                                value={editDraft.note}
                                                                onChange={e => setEditDraft(d => ({ ...d, note: e.target.value }))}
                                                                placeholder="Note…"
                                                            />
                                                        </td>
                                                        <td>
                                                            <div className="ta-edit-actions">
                                                                {editError && <span className="ta-edit-err">{editError}</span>}
                                                                <button
                                                                    className="ta-save-btn"
                                                                    onClick={() => handleEditSave(r)}
                                                                    disabled={editSaving}
                                                                >
                                                                    {editSaving ? "…" : "Save"}
                                                                </button>
                                                                <button
                                                                    className="ta-cancel-btn"
                                                                    onClick={handleEditCancel}
                                                                    disabled={editSaving}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    <tr key={r.id}>
                                                        <td>{i + 1}</td>
                                                        <td><strong>{r.studentName}</strong></td>
                                                        <td>{r.reg_no}</td>
                                                        <td>{r.subject}</td>
                                                        <td>{MONTHS.find(m => m.value === r.month)?.label} {r.year}</td>
                                                        <td className="ta-fraction">{r.classes_attended} / {r.total_classes}</td>
                                                        <td><PctBadge attended={r.classes_attended} total={r.total_classes} /></td>
                                                        <td className="ta-note-cell">{r.note || <span className="ta-dash">—</span>}</td>
                                                        <td>
                                                            <div className="ta-rec-btns">
                                                                <button
                                                                    className="ta-edit-btn"
                                                                    onClick={() => handleEditStart(r)}
                                                                    disabled={editingId !== null}
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    className="ta-del-btn"
                                                                    onClick={() => handleDeleteRecord(r.id)}
                                                                    disabled={editingId !== null}
                                                                >
                                                                    Del
                                                                </button>
                                                            </div>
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
            </div>
        </TutorLayout>
    );
}
