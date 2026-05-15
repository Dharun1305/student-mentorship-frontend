import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./StudentMeetings.css";
import "./MeetingPages.css";
import { getRoleId, requireAuth } from "../utils/auth";

const STATUS_CONFIG = {
  Scheduled: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", icon: "🗓️" },
  Completed: { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0", icon: "✅" },
  Cancelled: { bg: "#fef2f2", color: "#991b1b", border: "#fecaca", icon: "✕" },
};
const MODE_ICONS = { Online: "💻", Offline: "🏫", Hybrid: "🔀" };

export default function StudentMeetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(null);

  const studentId = getRoleId();
  useEffect(() => { requireAuth("student"); }, []);

  useEffect(() => {
    if (!studentId) return;
    setLoading(true);
    fetch(`http://localhost:5000/api/student/${studentId}/meetings`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { setMeetings(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => { setError("Unable to load meetings."); setLoading(false); });
  }, [studentId]);

  const filtered = filter === "All" ? meetings : meetings.filter(m => m.status === filter);

  const upcoming = meetings.filter(m => m.status === "Scheduled").length;
  const completed = meetings.filter(m => m.status === "Completed").length;
  const withFeedback = meetings.filter(m => m.feedback).length;

  return (
    <div className="student-meetings-layout">
      <Sidebar role="student" />
      <main className="student-meetings-content">

        {/* Header */}
        <div className="smg-header">
          <div>
            <h2 className="smg-title">My Mentoring Meetings</h2>
            <p className="smg-subtitle">Scheduled sessions, meeting notes, and mentor feedback.</p>
          </div>
          <div className="smg-stats-row">
            <div className="smg-stat-chip" style={{ background: "#eff6ff", color: "#1d4ed8" }}>
              <span>Upcoming</span><strong>{upcoming}</strong>
            </div>
            <div className="smg-stat-chip" style={{ background: "#f0fdf4", color: "#166534" }}>
              <span>Completed</span><strong>{completed}</strong>
            </div>
            <div className="smg-stat-chip" style={{ background: "#ede9fe", color: "#6d28d9" }}>
              <span>Feedback</span><strong>{withFeedback}</strong>
            </div>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="smg-filter-tabs">
          {["All", "Scheduled", "Completed", "Cancelled"].map(s => (
            <button
              key={s}
              className={`smg-tab ${filter === s ? "active" : ""}`}
              onClick={() => setFilter(s)}
            >
              {s} {s === "All" ? `(${meetings.length})` : `(${meetings.filter(m => m.status === s).length})`}
            </button>
          ))}
        </div>

        {loading && <div className="smg-status">Loading meetings...</div>}
        {error && <div className="smg-status smg-error">{error}</div>}

        {!loading && !error && (
          <>
            {filtered.length === 0 ? (
              <div className="smg-empty">No {filter !== "All" ? filter.toLowerCase() : ""} meetings found.</div>
            ) : (
              <div className="smg-list">
                {filtered.map(m => {
                  const sc = STATUS_CONFIG[m.status] || STATUS_CONFIG.Completed;
                  const open = expanded === m.id;
                  return (
                    <div key={m.id} className={`smg-card ${open ? "smg-card-open" : ""}`}>
                      {/* Card top: click to expand */}
                      <button className="smg-card-top" onClick={() => setExpanded(open ? null : m.id)}>
                        <div className="smg-card-left">
                          <span className="smg-status-badge"
                            style={{ background: sc.bg, color: sc.color, borderColor: sc.border }}>
                            {sc.icon} {m.status}
                          </span>
                          <div>
                            <div className="smg-card-topic">{m.topic || "Mentoring Session"}</div>
                            <div className="smg-card-meta">
                              <span>📅 {new Date(m.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                              {m.time && <span>⏰ {m.time}</span>}
                              <span>{MODE_ICONS[m.mode] || "🏫"} {m.mode || "Offline"}</span>
                              <span>👤 {m.mentorName}</span>
                            </div>
                          </div>
                        </div>
                        <div className="smg-card-right">
                          {m.feedback && <span className="smg-feedback-dot" title="Feedback available" />}
                          <span className="smg-chevron">{open ? "▲" : "▼"}</span>
                        </div>
                      </button>

                      {/* Expanded details */}
                      {open && (
                        <div className="smg-card-body">
                          {m.venue && (
                            <div className="smg-detail-row">
                              <span className="smg-detail-label">📍 Venue / Link</span>
                              <span className="smg-detail-value">
                                {m.venue.startsWith("http") ? (
                                  <a href={m.venue} target="_blank" rel="noreferrer">{m.venue}</a>
                                ) : m.venue}
                              </span>
                            </div>
                          )}
                          {m.note && (
                            <div className="smg-detail-section">
                              <div className="smg-detail-label">📋 Agenda / Pre-meeting Notes</div>
                              <div className="smg-detail-text">{m.note}</div>
                            </div>
                          )}
                          {m.feedback ? (
                            <div className="smg-feedback-box">
                              <div className="smg-feedback-title">💬 Mentor Feedback</div>
                              <div className="smg-feedback-text">{m.feedback}</div>
                            </div>
                          ) : (
                            m.status !== "Cancelled" && (
                              <div className="smg-no-feedback">Feedback not yet provided by mentor.</div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        <p className="smg-note">* Meetings are scheduled by your mentor. Click a card to view details and feedback.</p>
      </main>
    </div>
  );
}
