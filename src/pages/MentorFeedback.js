import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import "./MentorTheme.css";
import "./MentorMeetings.css";
import "./MeetingPages.css";
import { getRoleId, requireAuth } from "../utils/auth";

const STATUS_COLORS = {
    Scheduled: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
    Completed: { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" },
    Cancelled: { bg: "#fef2f2", color: "#991b1b", border: "#fecaca" },
};

export default function MentorFeedback() {
    const [meetings, setMeetings] = useState([]);
    const [selected, setSelected] = useState(null);
    const [feedbackText, setFeedbackText] = useState("");
    const [meetingStatus, setMeetingStatus] = useState("Completed");
    const [saving, setSaving] = useState(false);
    const [pageStatus, setPageStatus] = useState({ type: "", msg: "" });
    const [filterStatus, setFilterStatus] = useState("All");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const mentorId = getRoleId();
    useEffect(() =>{ requireAuth("mentor"); }, []);

    const loadMeetings = useCallback(() =>{
        if (!mentorId) return;
        setLoading(true);
        fetch(`http://localhost:5000/api/mentor/${mentorId}/meetings`)
            .then(r => r.json())
            .then(d =>{ setMeetings(Array.isArray(d) ? d : []); setLoading(false); })
            .catch(() =>{ setMeetings([]); setLoading(false); });
    }, [mentorId]);

    useEffect(() =>{ loadMeetings(); }, [loadMeetings]);

    const handleSelectMeeting = (m) =>{
        setSelected(m);
        setFeedbackText(m.feedback || "");
        setMeetingStatus(m.status || "Completed");
        setPageStatus({ type: "", msg: "" });
    };

    const handleSaveFeedback = async (e) =>{
        e.preventDefault();
        if (!selected) return;
        if (!feedbackText.trim()) { setPageStatus({ type: "error", msg: "Please enter feedback." }); return; }

        setSaving(true); setPageStatus({ type: "", msg: "" });
        try {
            const res = await fetch(`http://localhost:5000/api/mentor/meetings/${selected.id}/feedback`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ feedback: feedbackText, status: meetingStatus }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            setPageStatus({ type: "success", msg: `Feedback saved for ${selected.studentName}'s meeting.` });
            setMeetings(prev => prev.map(m => m.id === selected.id
                ? { ...m, feedback: feedbackText, status: meetingStatus }
                : m
            ));
            setSelected(prev => ({ ...prev, feedback: feedbackText, status: meetingStatus }));
        } catch (err) {
            setPageStatus({ type: "error", msg: err.message || "Failed to save feedback." });
        } finally {
            setSaving(false);
        }
    };

    const filtered = meetings.filter(m =>{
        const matchStatus = filterStatus === "All" || m.status === filterStatus;
        const q = search.toLowerCase();
        const matchSearch = !q || m.studentName?.toLowerCase().includes(q) || m.topic?.toLowerCase().includes(q);
        return matchStatus && matchSearch;
    });

    const pendingCount = meetings.filter(m => !m.feedback && m.status !== "Cancelled").length;

    return (
        <div className="mentor-dashboard-container">
            <Sidebar role="mentor" />
            <main className="mentor-dashboard-content">

                <div className="mp-header">
                    <div>
                        <h2 className="mentor-page-title">Meeting Feedback</h2>
                        <p className="mp-subtitle">Select a meeting to write or update feedback for the student.</p>
                    </div>
                    <div style={{ display: "flex", gap: "0.6rem" }}>
                        <div className="mp-stat-pill mp-pill-amber">
                            <span>{pendingCount}</span> Pending Feedback
                        </div>
                        <div className="mp-stat-pill mp-pill-green">
                            <span>{meetings.filter(m => m.feedback).length}</span> Submitted
                        </div>
                    </div>
                </div>

                <div className="mp-two-col">
                    {/* ── Meeting List ─── */}
                    <div className="mp-card mp-meetings-panel">
                        <h3 className="mp-card-title">All Meetings</h3>

                        {/* Filters */}
                        <div className="mp-filters">
                            <input
                                className="mp-search"
                                placeholder="Search student or topic..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            <div className="mp-filter-tabs">
                                {["All", "Scheduled", "Completed", "Cancelled"].map(s => (
                                    <button
                                        key={s}
                                        className={`mp-tab ${filterStatus === s ? "active" : ""}`}
                                        onClick={() => setFilterStatus(s)}
                                    >{s}</button>
                                ))}
                            </div>
                        </div>

                        {loading && <div className="mp-empty">Loading meetings…</div>}

                        <div className="mp-meeting-list">
                            {filtered.map(m =>{
                                const sc = STATUS_COLORS[m.status] || STATUS_COLORS.Completed;
                                const isSelected = selected?.id === m.id;
                                return (
                                    <button
                                        key={m.id}
                                        className={`mp-meeting-row ${isSelected ? "active" : ""} ${!m.feedback && m.status !== "Cancelled" ? "mp-row-pending" : ""}`}
                                        onClick={() => handleSelectMeeting(m)}
                                    >
                                        <div className="mp-row-top">
                                            <div className="mp-row-info">
                                                <span className="mp-row-name">{m.studentName}</span>
                                                <span className="mp-row-topic">{m.topic || "Mentoring Session"}</span>
                                            </div>
                                            <div className="mp-row-right">
                                                <span className="mp-row-status" style={{ background: sc.bg, color: sc.color, borderColor: sc.border }}>
                                                    {m.status}
                                                </span>
                                                {!m.feedback && m.status !== "Cancelled" && (
                                                    <span className="mp-row-pending-dot" title="Feedback pending" />
                                                )}
                                            </div>
                                        </div>
                                        <div className="mp-row-meta">
                                            <span>{new Date(m.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                            {m.time && <span>{m.time}</span>}
                                            <span>{m.mode}</span>
                                        </div>
                                    </button>
                                );
                            })}
                            {filtered.length === 0 && !loading && (
                                <div className="mp-empty">No meetings found.</div>
                            )}
                        </div>
                    </div>

                    {/* ── Feedback Form ─── */}
                    <div className="mp-card">
                        {!selected ? (
                            <div className="mp-empty" style={{ marginTop: "3rem" }}>
                                ← Select a meeting from the list to add feedback.
                            </div>
                        ) : (
                            <>
                                <h3 className="mp-card-title">Write Feedback</h3>

                                {/* Meeting summary */}
                                <div className="mp-meeting-summary">
                                    <div className="mp-summary-row">
                                        <div>
                                            <div className="mp-summary-name">{selected.studentName}</div>
                                            <div className="mp-summary-reg">{selected.reg_no}</div>
                                        </div>
                                        <div className="mp-summary-meta">
                                            <span>{new Date(selected.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                            {selected.time && <span>{selected.time}</span>}
                                        </div>
                                    </div>
                                    <div className="mp-summary-topic">{selected.topic || "Mentoring Session"}</div>
                                    {selected.venue && <div className="mp-summary-venue">{selected.venue}</div>}
                                    {selected.note && (
                                        <div className="mp-summary-note">
                                            <strong>Agenda:</strong>{selected.note}
                                        </div>
                                    )}
                                </div>

                                <form onSubmit={handleSaveFeedback} className="mp-form">
                                    {/* Status update */}
                                    <div className="mp-field">
                                        <label>Meeting Status</label>
                                        <div className="mp-mode-group">
                                            {["Completed", "Cancelled"].map(s => (
                                                <button
                                                    key={s} type="button"
                                                    className={`mp-mode-btn ${meetingStatus === s ? "active" : ""}`}
                                                    style={meetingStatus === s && s === "Cancelled"
                                                        ? { background: "#ef4444", borderColor: "#ef4444", color: "#fff" }
                                                        : {}}
                                                    onClick={() => setMeetingStatus(s)}
                                                >
                                                    {s === "Completed" ? "" : "✕"} {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Feedback textarea */}
                                    <div className="mp-field">
                                        <label>Feedback / Discussion Summary *</label>
                                        <textarea
                                            rows={7}
                                            placeholder="Write detailed feedback about the meeting — topics discussed, student progress, areas of improvement, action items, next steps..."
                                            value={feedbackText}
                                            onChange={e => setFeedbackText(e.target.value)}
                                            required
                                        />
                                        <span className="mp-char-count">{feedbackText.length} characters</span>
                                    </div>

                                    {pageStatus.msg && (
                                        <div className={`mp-status mp-status-${pageStatus.type}`}>{pageStatus.msg}</div>
                                    )}

                                    <button type="submit" className="mp-btn" disabled={saving || !feedbackText.trim()}>
                                        {saving ? "Saving…" : selected.feedback ? "Update Feedback" : "Submit Feedback"}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
