import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { requireAuth } from "../utils/auth";
import "./AdminManageUsers.css";

const ROLE_COLORS = {
    student: "#10b981",
    mentor: "#f59e0b",
    tutor: "#8b5cf6",
    admin: "#6366f1",
};

export default function AdminManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [deletingId, setDeletingId] = useState(null);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => { requireAuth("admin"); }, []);

    const fetchUsers = () => {
        setLoading(true);
        fetch("http://localhost:5000/api/admin/users")
            .then(r => r.json())
            .then(data => {
                setUsers(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching users:", err);
                setLoading(false);
            });
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;

        setDeletingId(id);
        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (res.ok) {
                setMessage({ type: "success", text: `✅ "${name}" deleted successfully.` });
                setUsers(prev => prev.filter(u => u.id !== id));
            } else {
                setMessage({ type: "error", text: data.message || "Failed to delete user." });
            }
        } catch (err) {
            setMessage({ type: "error", text: "Server error while deleting user." });
        } finally {
            setDeletingId(null);
            setTimeout(() => setMessage({ type: "", text: "" }), 4000);
        }
    };

    const filtered = users.filter(u => {
        const matchRole = filterRole === "all" || u.role === filterRole;
        const q = search.toLowerCase();
        const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.reg_no?.toLowerCase().includes(q);
        return matchRole && matchSearch;
    });

    return (
        <AdminLayout>
            <div className="amu-page">
                <div className="amu-header">
                    <div>
                        <h2 className="amu-title">Manage Users</h2>
                        <p className="amu-subtitle">View, search, and delete users in the system.</p>
                    </div>
                    <span className="amu-count-pill">{users.length} Total Users</span>
                </div>

                {/* Filters */}
                <div className="amu-filters">
                    <input
                        className="amu-search"
                        placeholder="🔍 Search by name, email, or reg no..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <select className="amu-role-filter" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                        <option value="all">All Roles</option>
                        <option value="student">Students</option>
                        <option value="mentor">Mentors</option>
                        <option value="tutor">Tutors</option>
                        <option value="admin">Admins</option>
                    </select>
                </div>

                {/* Status message */}
                {message.text && (
                    <div className={`amu-message amu-message-${message.type}`}>{message.text}</div>
                )}

                {loading && <div className="amu-loading">Loading users...</div>}

                {!loading && (
                    <div className="amu-table-wrapper">
                        <table className="amu-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Details</th>
                                    <th>Joined</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(u => (
                                    <tr key={u.id}>
                                        <td className="amu-id">{u.id}</td>
                                        <td className="amu-name">
                                            <div className="amu-avatar" style={{ background: ROLE_COLORS[u.role] + "22", color: ROLE_COLORS[u.role] }}>
                                                {u.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <span>{u.name}</span>
                                        </td>
                                        <td className="amu-email">{u.email}</td>
                                        <td>
                                            <span className="amu-role-badge" style={{ background: ROLE_COLORS[u.role] + "22", color: ROLE_COLORS[u.role] }}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="amu-details">
                                            {u.role === "student" && `${u.reg_no || "—"} · Sem ${u.semester || "—"} · Sec ${u.section || "—"}`}
                                            {u.role === "mentor" && `${u.department || "—"} · ${u.designation || "—"}`}
                                            {u.role === "tutor" && `${u.department || "—"}`}
                                            {u.role === "admin" && "System Admin"}
                                        </td>
                                        <td className="amu-date">
                                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                                        </td>
                                        <td>
                                            {u.role !== "admin" ? (
                                                <button
                                                    className="amu-delete-btn"
                                                    onClick={() => handleDelete(u.id, u.name)}
                                                    disabled={deletingId === u.id}
                                                >
                                                    {deletingId === u.id ? "..." : "Delete"}
                                                </button>
                                            ) : (
                                                <span className="amu-protected">Protected</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filtered.length === 0 && (
                            <div className="amu-empty">
                                {search || filterRole !== "all" ? "No users match your search/filter." : "No users found."}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
