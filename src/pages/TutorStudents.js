import React, { useEffect, useState } from "react";
import TutorLayout from "./TutorLayout";
import "./TutorTable.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function TutorStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get logged-in tutor ID
  const tutorId = getRoleId();

  // Check auth
  useEffect(() => {
    requireAuth('tutor');
  }, []);

  useEffect(() => {
    if (!tutorId) return;

    fetch("http://localhost:5000/api/tutor/students")
      .then(res => res.json())
      .then(data => {
        setStudents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading students:", err);
        setLoading(false);
      });
  }, [tutorId]);

  return (
    <TutorLayout>
      <div className="tutor-page">
        <div className="tutor-header">
          <div>
            <h2 className="tutor-title">Students</h2>
            <p className="tutor-subtitle">
              List of all students and their assigned mentors.
            </p>
          </div>
          <div className="tutor-pill">Total Students: {students.length}</div>
        </div>

        {loading && <div className="t-status">Loading students...</div>}

        {!loading && (
          <div className="t-table-card">
            <table className="t-table">
              <thead>
                <tr>
                  <th>Reg No</th>
                  <th>Name</th>
                  <th>Section</th>
                  <th>Batch</th>
                  <th>Mentor</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td>{s.reg_no}</td>
                    <td>{s.name}</td>
                    <td>{s.section}</td>
                    <td>{s.batch}</td>
                    <td>{s.mentorName || "Unassigned"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {students.length === 0 && (
              <div className="t-empty">No students found.</div>
            )}
          </div>
        )}
      </div>
    </TutorLayout>
  );
}
