import React from "react";
import { Link } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({ role }) {
  const studentMenu = [
    { label: "Home", path: "/student/dashboard" },
    { label: "Profile", path: "/student/profile" },
    { label: "Marks", path: "/student/marks" },
    { label: "Meetings", path: "/student/meetings" },
    { label: "Attendance", path: "/student/attendance" },
    { label: "Analytics", path: "/student/analytics" },
  ];

  const mentorMenu = [
    { label: "Home", path: "/mentor/dashboard" },
    { label: "My Students", path: "/mentor/students" },
    { label: "Schedule Meeting", path: "/mentor/schedule-meeting" },
    { label: "Meeting Feedback", path: "/mentor/feedback" },
    { label: "Marks Entry", path: "/mentor/marks" },
    { label: "Attendance", path: "/mentor/attendance" },
    { label: "Analytics", path: "/mentor/analytics" },
    { label: "Profile", path: "/mentor/profile" },
  ];

  const tutorMenu = [
    { label: "Home", path: "/tutor/dashboard" },
    { label: "Mentors", path: "/tutor/mentors" },
    { label: "Students", path: "/tutor/students" },
    { label: "Assignments", path: "/tutor/assignments" },
    { label: "Attendance", path: "/tutor/attendance" },
  ];

  const adminMenu = [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Create User", path: "/admin/create-user" },
    { label: "Bulk Import", path: "/admin/bulk-import" },
    { label: "Manage Users", path: "/admin/users" },
  ];

  // Normalize role; default to student
  const normalized = role ? role.toLowerCase() : "student";
  const currentRole =
    normalized === "mentor" || normalized === "tutor" || normalized === "admin"
      ? normalized
      : "student";

  const menu =
    currentRole === "mentor" ? mentorMenu
      : currentRole === "tutor" ? tutorMenu
        : currentRole === "admin" ? adminMenu
          : studentMenu;

  return (
    <div className={`sidebar ${currentRole}-theme`}>
      <h2 className="sidebar-title">{currentRole.toUpperCase()} PANEL</h2>

      <ul>
        {menu.map((item) => (
          <li key={item.path}>
            <Link to={item.path}>{item.label}</Link>
          </li>
        ))}

        <li className="logout">
          <Link to="/">Logout</Link>
        </li>
      </ul>
    </div>
  );
}
