import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useNavigate } from "react-router-dom";
import { requireAuth } from "../utils/auth";
import "./AdminDashboard.css";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total: 0, students: 0, mentors: 0, tutors: 0,
        meetings: 0, unassigned: 0, loading: true
    });

    useEffect(() => { requireAuth("admin"); }, []);

    useEffect(() => {
        fetch("http://localhost:5000/api/admin/stats")
            .then(r => r.json())
            .then(data => setStats({ ...data, loading: false }))
            .catch(err => {
                console.error("Error fetching admin stats:", err);
                setStats(prev => ({ ...prev, loading: false }));
            });
    }, []);

    const kpis = [
        { label: "Total Users", value: stats.total, color: "#6366f1", icon: "👥" },
        { label: "Students", value: stats.students, color: "#10b981", icon: "🎓" },
        { label: "Mentors", value: stats.mentors, color: "#f59e0b", icon: "👨‍🏫" },
        { label: "Tutors", value: stats.tutors, color: "#8b5cf6", icon: "🏛️" },
        { label: "Total Meetings", value: stats.meetings, color: "#3b82f6", icon: "📅" },
        { label: "Unassigned Students", value: stats.unassigned, color: "#ef4444", icon: "⚠️" },
    ];

    return (
        <AdminLayout>
            <div className="adm-page">
                <div className="adm-header">
                    <div>
                        <h2 className="adm-title">Admin Dashboard</h2>
                        <p className="adm-subtitle">System overview and user management controls.</p>
                    </div>
                    <span className="adm-badge">Administration Panel</span>
                </div>

                {stats.loading && <div className="adm-loading">Loading statistics...</div>}

                {!stats.loading && (
                    <>
                        {/* KPI Grid */}
                        <div className="adm-kpi-grid">
                            {kpis.map(k => (
                                <div className="adm-kpi-card" key={k.label} style={{ borderTop: `4px solid ${k.color}` }}>
                                    <span className="adm-kpi-icon">{k.icon}</span>
                                    <span className="adm-kpi-value" style={{ color: k.color }}>{k.value}</span>
                                    <span className="adm-kpi-label">{k.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Quick Actions */}
                        <div className="adm-actions-section">
                            <h3 className="adm-section-title">Quick Actions</h3>
                            <div className="adm-action-cards">
                                <button className="adm-action-card adm-action-create" onClick={() => navigate("/admin/create-user")}>
                                    <span className="adm-action-icon">➕</span>
                                    <strong>Create User</strong>
                                    <p>Add a new student, mentor, or tutor to the system.</p>
                                </button>
                                <button className="adm-action-card adm-action-bulk" onClick={() => navigate("/admin/bulk-import")}>
                                    <span className="adm-action-icon">📥</span>
                                    <strong>Bulk Import</strong>
                                    <p>Upload an Excel / CSV file to create multiple users at once.</p>
                                </button>
                                <button className="adm-action-card adm-action-manage" onClick={() => navigate("/admin/users")}>
                                    <span className="adm-action-icon">📋</span>
                                    <strong>Manage Users</strong>
                                    <p>View, search, and delete existing users.</p>
                                </button>
                            </div>
                        </div>

                        {/* System Info */}
                        <div className="adm-info-card">
                            <h3 className="adm-section-title">System Information</h3>
                            <ul className="adm-info-list">
                                <li><span>Mentor Assignment Rate</span> <strong>{stats.students > 0 ? (((stats.students - stats.unassigned) / stats.students) * 100).toFixed(0) : 0}%</strong></li>
                                <li><span>Avg Meetings / Mentor</span> <strong>{stats.mentors > 0 ? (stats.meetings / stats.mentors).toFixed(1) : 0}</strong></li>
                                <li><span>Students per Mentor (avg)</span> <strong>{stats.mentors > 0 ? (stats.students / stats.mentors).toFixed(1) : 0}</strong></li>
                                <li><span>Unassigned Students</span> <strong style={{ color: stats.unassigned > 0 ? "#ef4444" : "#10b981" }}>{stats.unassigned}</strong></li>
                            </ul>
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}
