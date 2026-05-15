import React, { useState, useEffect } from "react";
import TutorLayout from "./TutorLayout";
import "./TutorTable.css";
import "./TutorAttendance.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function TutorAssignments() {
  const [students, setStudents] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedMentor, setSelectedMentor] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Inline-edit state
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editMentorId, setEditMentorId] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  const tutorId = getRoleId();

  useEffect(() => { requireAuth("tutor"); }, []);

  const loadData = () => {
    return Promise.all([
      fetch("http://localhost:5000/api/tutor/students").then(r => r.json()),
      fetch("http://localhost:5000/api/tutor/mentors").then(r => r.json()),
    ]).then(([studentsData, mentorsData]) => {
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setMentors(Array.isArray(mentorsData) ? mentorsData : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    if (!tutorId) return;
    loadData();
  }, [tutorId]);

  // ── New assignment (unassigned students) ──────────────────
  const unassignedStudents = students.filter(s => !s.mentor_id);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedMentor) {
      setMessage("Please select both student and mentor");
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/api/tutor/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: selectedStudent, mentorId: selectedMentor }),
      });
      if (res.ok) {
        setMessage("✅ Student assigned successfully!");
        setSelectedStudent(""); setSelectedMentor("");
        loadData();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("❌ Failed to assign student");
      }
    } catch {
      setMessage("❌ Error occurred");
    }
  };

  // ── Inline edit handlers ───────────────────────────────────
  const startEdit = (student) => {
    setEditingStudentId(student.id);
    setEditMentorId(student.mentor_id ? String(student.mentor_id) : "");
  };

  const cancelEdit = () => {
    setEditingStudentId(null);
    setEditMentorId("");
  };

  const saveEdit = async (studentId) => {
    setEditSaving(true);
    try {
      const res = await fetch("http://localhost:5000/api/tutor/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          mentorId: editMentorId || null,
        }),
      });
      if (res.ok) {
        setMessage("✅ Assignment updated!");
        cancelEdit();
        loadData();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("❌ Failed to update");
      }
    } catch {
      setMessage("❌ Error occurred");
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <TutorLayout>
      <div className="tutor-page">
        <div className="tutor-header">
          <div>
            <h2 className="tutor-title">Mentor Assignments</h2>
            <p className="tutor-subtitle">
              Assign unassigned students, or click <strong>Edit</strong> on any row to reassign.
            </p>
          </div>
          <div className="tutor-pill">
            Unassigned: {unassignedStudents.length}
          </div>
        </div>

        {loading && <div className="t-status">Loading...</div>}

        {!loading && (
          <>
            {/* ── New Assignment Form (only for unassigned) ── */}
            {unassignedStudents.length > 0 && (
              <div className="t-form-card">
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "1rem", color: "#1e293b" }}>
                  Assign Unassigned Student
                </h3>
                <form className="tutor-form" onSubmit={handleAssign}>
                  <div className="ta-form-row">
                    <div className="t-form-field">
                      <label>Select Student</label>
                      <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}>
                        <option value="">-- Select Student --</option>
                        {unassignedStudents.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.reg_no})</option>
                        ))}
                      </select>
                    </div>
                    <div className="t-form-field">
                      <label>Select Mentor</label>
                      <select value={selectedMentor} onChange={e => setSelectedMentor(e.target.value)}>
                        <option value="">-- Select Mentor --</option>
                        {mentors.map(m => (
                          <option key={m.id} value={m.id}>{m.name} ({m.department})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="t-btn" style={{ marginTop: "0.5rem" }}>
                    Assign Mentor
                  </button>
                </form>
              </div>
            )}

            {/* ── Global message ── */}
            {message && (
              <div className={`ta-msg ${message.startsWith("✅") ? "ta-msg-success" : "ta-msg-error"}`}
                style={{ marginBottom: "1rem" }}>
                {message}
              </div>
            )}

            {/* ── Assignments Table ── */}
            <div className="t-table-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                <h3 style={{ margin: 0 }}>Current Assignments</h3>
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                  Click <strong>Edit</strong> on any row to reassign a student's mentor
                </span>
              </div>
              <div className="ta-table-wrap">
                <table className="t-table">
                  <thead>
                    <tr>
                      <th>Reg No</th>
                      <th>Student Name</th>
                      <th>Section</th>
                      <th>Batch</th>
                      <th>Assigned Mentor</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(s => {
                      const isEditing = editingStudentId === s.id;
                      return (
                        <tr key={s.id} className={isEditing ? "ta-row-editing" : ""}>
                          <td>{s.reg_no}</td>
                          <td><strong>{s.name}</strong></td>
                          <td>{s.section}</td>
                          <td>{s.batch}</td>

                          {/* Mentor cell — dropdown in edit mode, text when not */}
                          <td>
                            {isEditing ? (
                              <select
                                value={editMentorId}
                                onChange={e => setEditMentorId(e.target.value)}
                                className="ta-inline-select"
                              >
                                <option value="">-- Unassign --</option>
                                {mentors.map(m => (
                                  <option key={m.id} value={String(m.id)}>
                                    {m.name}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              s.mentorName
                                ? <span className="ta-mentor-name">{s.mentorName}</span>
                                : <em style={{ color: "#94a3b8" }}>Unassigned</em>
                            )}
                          </td>

                          {/* Action buttons */}
                          <td>
                            {isEditing ? (
                              <div style={{ display: "flex", gap: "0.4rem" }}>
                                <button
                                  className="ta-save-btn"
                                  onClick={() => saveEdit(s.id)}
                                  disabled={editSaving}
                                >
                                  {editSaving ? "…" : "Save"}
                                </button>
                                <button className="ta-cancel-btn" onClick={cancelEdit}>
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                className="ta-edit-btn"
                                onClick={() => startEdit(s)}
                              >
                                ✏️ Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </TutorLayout>
  );
}
