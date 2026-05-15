import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import "./MentorTheme.css";
import "./MentorMeetings.css";
import "./MeetingPages.css";
import { getRoleId, requireAuth } from "../utils/auth";

const MODE_OPTIONS = ["Online", "Offline", "Hybrid"];

export default function MentorScheduleMeeting() {
    const [students, setStudents] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState({ type: "", msg: "" });
    const [deletingId, setDeletingId] = useState(null);

    const [form, setForm] = useState({
        studentId: "",
        topic: "",
        date: new Date().toISOString().split("T")[0],
        time: "10:00",
        mode: "Offline",
        venue: "",
        note: "",
    });

    const mentorId = getRoleId();
    useEffect(() => { requireAuth("mentor"); }, []);

    const loadMeetings = useCallback(() => {
        if (!mentorId) return;
        fetch(`http://localhost:5000/api/mentor/${mentorId}/meetings`)
            .then(r => r.json())
            .then(d => setMeetings(Array.isArray(d) ? d.filter(m => m.status === "Scheduled") : []))
            .catch(() => setMeetings([]));
    }, [mentorId]);

    useEffect(() => {
        if (!mentorId) return;
        fetch(`http://localhost:5000/api/mentor/${mentorId}/students`)
            .then(r => r.json())
            .then(d => setStudents(Array.isArray(d) ? d : []))
            .catch(() => setStudents([]));
        loadMeetings();
    }, [mentorId, loadMeetings]);

    const handleChange = (field, value) =>
        setForm(prev => ({ ...prev, [field]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.studentId) { setStatus({ type: "error", msg: "Please select a student." }); return; }
        if (!form.date) { setStatus({ type: "error", msg: "Please select a date." }); return; }

        setSaving(true); setStatus({ type: "", msg: "" });
        try {
            const res = await fetch("http://localhost:5000/api/mentor/meetings/schedule", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, mentorId }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            setStatus({ type: "success", msg: `Meeting scheduled with ${students.find(s => String(s.id) === String(form.studentId))?.name} on ${form.date}.` });
            setForm({ studentId: "", topic: "", date: new Date().toISOString().split("T")[0], time: "10:00", mode: "Offline", venue: "", note: "" });
            loadMeetings();
        } catch (err) {
            setStatus({ type: "error", msg: err.message || "Failed to schedule meeting." });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Cancel this scheduled meeting?")) return;
        setDeletingId(id);
        const res = await fetch(`http://localhost:5000/api/mentor/meetings/${id}`, { method: "DELETE" });
        if (res.ok) setMeetings(prev => prev.filter(m => m.id !== id));
        setDeletingId(null);
    };

    const todayStr = new Date().toISOString().split("T")[0];

    return (
        <div className="mentor-dashboard-container">
            <Sidebar role="mentor" />
            <main className="mentor-dashboard-content">

                <div className="mp-header">
                    <div>
                        <h2 className="mentor-page-title">Schedule Meeting</h2>
                        <p className="mp-subtitle">Assign a new mentoring session for one of your students.</p>
                    </div>
                    <div className="mp-stat-pill mp-pill-blue">
                        <span>{meetings.length}</span> Upcoming
                    </div>
                </div>

                <div className="mp-two-col">
                    {/* ── Schedule Form ─── */}
                    <div className="mp-card">
                        <h3 className="mp-card-title">New Meeting</h3>
                        <form onSubmit={handleSubmit} className="mp-form">

                            {/* Student */}
                            <div className="mp-field">
                                <label>Student *</label>
                                <select value={form.studentId} onChange={e => handleChange("studentId", e.target.value)} required>
                                    <option value="">— Select student —</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} ({s.reg_no})</option>
                                    ))}
                                </select>
                            </div>

                            {/* Topic */}
                            <div className="mp-field">
                                <label>Meeting Topic</label>
                                <input
                                    type="text"
                                    placeholder="e.g., Mid-Semester Review, Career Guidance"
                                    value={form.topic}
                                    onChange={e => handleChange("topic", e.target.value)}
                                />
                            </div>

                            {/* Date + Time */}
                            <div className="mp-field-row">
                                <div className="mp-field">
                                    <label>Date *</label>
                                    <input type="date" min={todayStr} value={form.date} onChange={e => handleChange("date", e.target.value)} required />
                                </div>
                                <div className="mp-field">
                                    <label>Time</label>
                                    <input type="time" value={form.time} onChange={e => handleChange("time", e.target.value)} />
                                </div>
                            </div>

                            {/* Mode */}
                            <div className="mp-field">
                                <label>Mode</label>
                                <div className="mp-mode-group">
                                    {MODE_OPTIONS.map(m => (
                                        <button
                                            key={m} type="button"
                                            className={`mp-mode-btn ${form.mode === m ? "active" : ""}`}
                                            onClick={() => handleChange("mode", m)}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Venue */}
                            <div className="mp-field">
                                <label>Venue / Link {form.mode === "Online" ? "(Meeting Link)" : "(Room / Location)"}</label>
                                <input
                                    type="text"
                                    placeholder={form.mode === "Online" ? "https://meet.google.com/..." : "Room 204, Block A"}
                                    value={form.venue}
                                    onChange={e => handleChange("venue", e.target.value)}
                                />
                            </div>

                            {/* Note */}
                            <div className="mp-field">
                                <label>Agenda / Pre-meeting Notes</label>
                                <textarea
                                    rows={3}
                                    placeholder="Topics to discuss, documents to bring, preparation required..."
                                    value={form.note}
                                    onChange={e => handleChange("note", e.target.value)}
                                />
                            </div>

                            {status.msg && (
                                <div className={`mp-status mp-status-${status.type}`}>{status.msg}</div>
                            )}

                            <button type="submit" className="mp-btn" disabled={saving}>
                                {saving ? "Scheduling…" : "Schedule Meeting"}
                            </button>
                        </form>
                    </div>

                    {/* ── Upcoming Meetings ─── */}
                    <div className="mp-card">
                        <h3 className="mp-card-title">Upcoming Scheduled</h3>
                        {meetings.length === 0 ? (
                            <div className="mp-empty">No upcoming meetings scheduled.</div>
                        ) : (
                            <div className="mp-upcoming-list">
                                {meetings.map(m => (
                                    <div key={m.id} className="mp-upcoming-card">
                                        <div className="mp-upcoming-top">
                                            <div>
                                                <div className="mp-upcoming-name">{m.studentName}</div>
                                                <div className="mp-upcoming-reg">{m.reg_no}</div>
                                            </div>
                                            <span className="mp-mode-tag" data-mode={m.mode}>
                                                {m.mode}
                                            </span>
                                        </div>
                                        <div className="mp-upcoming-topic">{m.topic || "Mentoring Session"}</div>
                                        <div className="mp-upcoming-meta">
                                            <span>{new Date(m.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                            {m.time && <span>{m.time}</span>}
                                            {m.venue && <span>{m.venue}</span>}
                                        </div>
                                        {m.note && <p className="mp-upcoming-note">{m.note}</p>}
                                        <button
                                            className="mp-cancel-btn"
                                            onClick={() => handleDelete(m.id)}
                                            disabled={deletingId === m.id}
                                        >
                                            {deletingId === m.id ? "Cancelling…" : "✕ Cancel Meeting"}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
