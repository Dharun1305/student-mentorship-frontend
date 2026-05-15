import React, { useState } from "react";
import AdminLayout from "./AdminLayout";
import { requireAuth } from "../utils/auth";
import "./AdminCreateUser.css";

const INITIAL_FORM = {
    name: "", email: "", password: "", confirmPassword: "",
    phone: "", role: "student",
    // student fields
    reg_no: "", section: "A", batch: "2024", semester: "1",
    // mentor/tutor fields
    department: "Computer Science", designation: "Mentor", cabin: "",
};

export default function AdminCreateUser() {
    const [form, setForm] = useState(INITIAL_FORM);
    const [status, setStatus] = useState({ type: "", msg: "" });
    const [loading, setLoading] = useState(false);

    React.useEffect(() => { requireAuth("admin"); }, []);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setStatus({ type: "", msg: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: "", msg: "" });

        if (form.password !== form.confirmPassword) {
            setStatus({ type: "error", msg: "Passwords do not match." });
            return;
        }
        if (form.password.length < 6) {
            setStatus({ type: "error", msg: "Password must be at least 6 characters." });
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: form.name,
                email: form.email,
                password: form.password,
                role: form.role,
                phone: form.phone,
                // student-specific
                reg_no: form.reg_no,
                section: form.section,
                batch: form.batch,
                semester: form.semester,
                // mentor/tutor-specific
                department: form.department,
                designation: form.designation,
                cabin: form.cabin,
            };

            const res = await fetch("http://localhost:5000/api/admin/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                setStatus({ type: "error", msg: data.message || "Failed to create user." });
            } else {
                setStatus({ type: "success", msg: `✅ User "${data.name}" created successfully! (ID: ${data.userId})` });
                setForm(INITIAL_FORM);
            }
        } catch (err) {
            console.error("Create user error:", err);
            setStatus({ type: "error", msg: "Could not connect to server. Is the backend running?" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="acu-page">
                <div className="acu-header">
                    <div>
                        <h2 className="acu-title">Create New User</h2>
                        <p className="acu-subtitle">Add a student, mentor, or tutor to the system. The user can login immediately with the password you set.</p>
                    </div>
                </div>

                <form className="acu-form" onSubmit={handleSubmit}>
                    {/* ── Common Fields ─────────────────────── */}
                    <div className="acu-card">
                        <h3 className="acu-card-title">👤 Basic Information</h3>
                        <div className="acu-grid">
                            <div className="acu-field">
                                <label>Full Name <span className="acu-req">*</span></label>
                                <input name="name" value={form.name} onChange={handleChange}
                                    placeholder="e.g. Arjun Sharma" required />
                            </div>
                            <div className="acu-field">
                                <label>Email Address <span className="acu-req">*</span></label>
                                <input type="email" name="email" value={form.email} onChange={handleChange}
                                    placeholder="e.g. arjun@example.com" required />
                            </div>
                            <div className="acu-field">
                                <label>Phone Number</label>
                                <input name="phone" value={form.phone} onChange={handleChange}
                                    placeholder="e.g. 9876543210" />
                            </div>
                            <div className="acu-field">
                                <label>Role <span className="acu-req">*</span></label>
                                <select name="role" value={form.role} onChange={handleChange}>
                                    <option value="student">Student</option>
                                    <option value="mentor">Mentor</option>
                                    <option value="tutor">Tutor</option>
                                </select>
                            </div>
                            <div className="acu-field">
                                <label>Password <span className="acu-req">*</span></label>
                                <input type="password" name="password" value={form.password} onChange={handleChange}
                                    placeholder="Min 6 characters" required />
                            </div>
                            <div className="acu-field">
                                <label>Confirm Password <span className="acu-req">*</span></label>
                                <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                                    placeholder="Re-enter password" required />
                            </div>
                        </div>
                    </div>

                    {/* ── Student Fields ─────────────────────── */}
                    {form.role === "student" && (
                        <div className="acu-card">
                            <h3 className="acu-card-title">🎓 Student Details</h3>
                            <div className="acu-grid">
                                <div className="acu-field">
                                    <label>Registration Number <span className="acu-req">*</span></label>
                                    <input name="reg_no" value={form.reg_no} onChange={handleChange}
                                        placeholder="e.g. CS2024013" required={form.role === "student"} />
                                </div>
                                <div className="acu-field">
                                    <label>Section</label>
                                    <select name="section" value={form.section} onChange={handleChange}>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                    </select>
                                </div>
                                <div className="acu-field">
                                    <label>Batch Year</label>
                                    <input name="batch" value={form.batch} onChange={handleChange}
                                        placeholder="e.g. 2024" />
                                </div>
                                <div className="acu-field">
                                    <label>Semester</label>
                                    <select name="semester" value={form.semester} onChange={handleChange}>
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                                            <option key={s} value={s}>Semester {s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Mentor Fields ─────────────────────── */}
                    {form.role === "mentor" && (
                        <div className="acu-card">
                            <h3 className="acu-card-title">👨‍🏫 Mentor Details</h3>
                            <div className="acu-grid">
                                <div className="acu-field">
                                    <label>Department</label>
                                    <input name="department" value={form.department} onChange={handleChange}
                                        placeholder="e.g. Computer Science" />
                                </div>
                                <div className="acu-field">
                                    <label>Designation</label>
                                    <select name="designation" value={form.designation} onChange={handleChange}>
                                        <option value="Professor">Professor</option>
                                        <option value="Associate Professor">Associate Professor</option>
                                        <option value="Assistant Professor">Assistant Professor</option>
                                        <option value="Mentor">Mentor</option>
                                    </select>
                                </div>
                                <div className="acu-field">
                                    <label>Cabin / Office</label>
                                    <input name="cabin" value={form.cabin} onChange={handleChange}
                                        placeholder="e.g. CS-205" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Tutor Fields ─────────────────────── */}
                    {form.role === "tutor" && (
                        <div className="acu-card">
                            <h3 className="acu-card-title">🏛️ Tutor Details</h3>
                            <div className="acu-grid">
                                <div className="acu-field">
                                    <label>Department</label>
                                    <input name="department" value={form.department} onChange={handleChange}
                                        placeholder="e.g. Computer Science" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Status Banner ─────────────────────── */}
                    {status.msg && (
                        <div className={`acu-status acu-status-${status.type}`}>
                            {status.msg}
                        </div>
                    )}

                    {/* ── Submit ───────────────────────────── */}
                    <button type="submit" className="acu-submit" disabled={loading}>
                        {loading ? "Creating User..." : "Create User"}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
