import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MentorLayout from "./MentorLayout";
import { getRoleId, requireAuth } from "../utils/auth";
import "./MentorStudents.css";

function MentorStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get logged-in mentor ID
  const mentorId = getRoleId();

  // Check auth
  useEffect(() => {
    requireAuth('mentor');
  }, []);

  // load from backend
  useEffect(() => {
    if (!mentorId) {
      setLoading(false); // If no mentorId, stop loading and show no students
      return;
    }

    fetch(`http://localhost:5000/api/mentor/${mentorId}/students`)
      .then((res) => res.json())
      .then((data) => {
        setStudents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading students", err);
        setStudents([]);
        setLoading(false);
      });
  }, [mentorId]);

  return (
    <MentorLayout>
      <div className="ms-header">
        <div>
          <h2 className="ms-title">My Students</h2>
          <p className="ms-subtitle">
            Click a student card to view detailed performance and meetings.
          </p>
        </div>
        <div className="ms-pill">
          <span className="ms-pill-label">Total Students</span>
          <span className="ms-pill-value">{students.length}</span>
        </div>
      </div>

      <div className="mentor-student-list">
        {students.map((stu) => (
          <button
            key={stu.id}
            className="mentor-student-card"
            onClick={() => navigate(`/mentor/student/${stu.id}`)}
            type="button"
          >
            <div className="msc-main">
              <h3 className="msc-name">{stu.name}</h3>
              <p className="msc-reg">Reg No: {stu.reg_no}</p>
            </div>
            <div className="msc-meta">
              <span className="msc-section">{stu.section}</span>
              <span className="msc-link">View profile →</span>
            </div>
          </button>
        ))}

        {!loading && students.length === 0 && (
          <div className="mm-empty">No students assigned.</div>
        )}

        {loading && (
          <div className="mm-empty">Loading students...</div>
        )}
      </div>
    </MentorLayout>
  );
}

export default MentorStudents;
