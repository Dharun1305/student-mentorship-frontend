import React, { useState, useEffect } from "react";
import MentorLayout from "./MentorLayout";
import "./MentorProfile.css";
import { getRoleId, requireAuth } from "../utils/auth";

export default function MentorProfile() {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "Mentor",
    cabin: "",
  });

  // Get logged-in mentor ID
  const mentorId = getRoleId();

  // Check auth
  useEffect(() => {
    requireAuth('mentor');
  }, []);

  useEffect(() => {
    if (!mentorId) return;

    fetch(`http://localhost:5000/api/mentor/${mentorId}/profile`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch profile");
        return res.json();
      })
      .then((data) => {
        setForm((prev) => ({
          ...prev,
          name: data.name || "",
          email: data.email || "",
          department: data.department || "",
          // Phone, cabin, designation are not in DB for now, kepat as editable fields if backend supported them
          // For now, we just populate what we have
        }));
      })
      .catch((err) => console.error("Error loading profile:", err));
  }, [mentorId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setEditing(false);
    alert("Profile updated (sample, not saved to backend)");
  };

  return (
    <MentorLayout>
      <div className="mp-page">
        <div className="mp-header">
          <div>
            <h2 className="mp-title">My Profile</h2>
            <p className="mp-subtitle">
              Basic mentor information and academic details for this semester.
            </p>
          </div>
          <span className="mp-status-pill">Active</span>
        </div>

        <div className="mp-card">
          {/* Left: avatar + basic info */}
          <div className="mp-left">
            <div className="mp-avatar-wrapper">
              <div className="mp-avatar-circle">
                {/* you can later replace this with an <img /> */}
              </div>
            </div>
            <h3 className="mp-name">{form.name}</h3>
            <p className="mp-role">{form.designation}</p>
            <p className="mp-role">{form.department}</p>

            <div className="mp-badges">
              <div className="mp-badge">Mentor Batch: 2023 – 2026</div>
              <div className="mp-badge">Cabin: {form.cabin}</div>
            </div>
          </div>

          {/* Right: details + editable form */}
          <div className="mp-right">
            <form onSubmit={handleSave}>
              <div className="mp-section">
                <h4>Mentor Details</h4>
                <div className="mp-grid">
                  <div className="mp-field">
                    <label>Name</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                  <div className="mp-field">
                    <label>Email</label>
                    <input
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                  <div className="mp-field">
                    <label>Phone</label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                  <div className="mp-field">
                    <label>Department</label>
                    <input
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                  <div className="mp-field">
                    <label>Designation</label>
                    <input
                      name="designation"
                      value={form.designation}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                  <div className="mp-field">
                    <label>Cabin</label>
                    <input
                      name="cabin"
                      value={form.cabin}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                </div>
              </div>

              <div className="mp-section mp-summary">
                <h4>Mentoring Summary</h4>
                <div className="mp-summary-row">
                  <span className="mp-chip mp-chip-green">
                    Total Mentees: 22
                  </span>
                  <span className="mp-chip mp-chip-amber">
                    Meetings This Semester: 34
                  </span>
                  <span className="mp-chip mp-chip-red">
                    At‑Risk Students: 4
                  </span>
                </div>
              </div>

              <div className="mp-actions">
                {!editing ? (
                  <button
                    type="button"
                    className="mp-btn"
                    onClick={() => setEditing(true)}
                  >
                    Edit Profile
                  </button>
                ) : (
                  <button type="submit" className="mp-btn">
                    Save Changes
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </MentorLayout>
  );
}
