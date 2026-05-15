import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./MentorTheme.css";
import "./MentorMeetings.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function MentorMeetings() {
  const [meetings, setMeetings] = useState([]);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [selectedStudent, setSelectedStudent] = useState("");
  const [students, setStudents] = useState([]);

  // Get logged-in mentor ID
  const mentorId = getRoleId();

  // Check auth
  useEffect(() => {
    requireAuth('mentor');
  }, []);

  useEffect(() => {
    if (!mentorId) return;

    // Fetch meetings
    fetch(`http://localhost:5000/api/mentor/${mentorId}/meetings`)
      .then((r) => r.json())
      .then((d) => setMeetings(Array.isArray(d) ? d : []))
      .catch((err) => {
        console.error("Error loading meetings", err);
        setMeetings([]);
      });

    // Fetch students
    fetch(`http://localhost:5000/api/mentor/${mentorId}/students`)
      .then((r) => r.json())
      .then((d) => setStudents(Array.isArray(d) ? d : []))
      .catch((err) => {
        console.error("Error loading students", err);
        setStudents([]);
      });
  }, [mentorId]);

  const addMeeting = async () => {
    if (!selectedStudent || !note || !date) {
      alert("All fields required");
      return;
    }

    const payload = {
      studentId: selectedStudent,
      mentorId: mentorId,
      date,
      note,
    };

    try {
      const res = await fetch("http://localhost:5000/api/mentor/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to save meeting");
      }

      const saved = await res.json();

      // Add student name to the saved meeting for display
      const student = students.find(s => s.id === Number(saved.studentId));
      const newMeeting = {
        ...saved,
        studentName: student ? student.name : 'Unknown Student',
        studentId: Number(saved.studentId)
      };

      setMeetings([newMeeting, ...meetings]);
      setNote("");
      // Keep date as is or reset? Keep as is usually convenient.
      alert("Meeting saved successfully");
    } catch (err) {
      console.error("Error saving meeting", err);
      alert("Error saving meeting");
    }
  };

  return (
    <div className="mentor-dashboard-container">
      <Sidebar role="mentor" />

      <main className="mentor-dashboard-content">
        <div className="mm-header">
          <div>
            <h2 className="mentor-page-title">Meetings</h2>
            <p className="mm-subtitle">
              Log mentoring meetings and review your recent discussions.
            </p>
          </div>
          <div className="mm-pill">
            <span className="mm-pill-label">Total Meetings</span>
            <span className="mm-pill-value">{meetings.length}</span>
          </div>
        </div>

        {/* Add Meeting Section */}
        <section className="mm-new">
          <h3>Add New Meeting</h3>
          <div className="mm-new-grid">
            <div className="mm-field">
              <label>Student</label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="mm-select"
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
              >
                <option value="">-- Select Student --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.reg_no})
                  </option>
                ))}
              </select>
            </div>

            <div className="mm-field">
              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
              />
            </div>

            <div className="mm-field full">
              <label>Meeting Note</label>
              <textarea
                rows={3}
                placeholder="Enter summary of discussion..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <button className="mm-btn" onClick={addMeeting}>
            Add Meeting
          </button>
        </section>

        {/* List of meetings */}
        <section className="mm-list">
          {meetings.map((m) => (
            <article key={m.id} className="mm-card">
              <div className="mm-card-header">
                <div className="mm-card-title">
                  <strong>{m.studentName || students.find(s => s.id === m.studentId)?.name || "Student"}</strong>
                  <span className="mm-card-id">
                    ID: {m.studentId || "N/A"}
                  </span>
                </div>
                <small className="mm-card-date">
                  {new Date(m.date).toLocaleDateString()}
                </small>
              </div>
              <p className="mm-note">{m.note}</p>
            </article>
          ))}

          {meetings.length === 0 && (
            <div className="mm-empty">No meetings recorded yet.</div>
          )}
        </section>
      </main>
    </div>
  );
}
