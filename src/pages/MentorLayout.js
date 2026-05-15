import React from "react";
import Sidebar from "../components/Sidebar";
import "./MentorLayout.css";

export default function MentorLayout({ children }) {
  return (
    <div className="mentor-layout">
      <Sidebar role="mentor" />
      <main className="mentor-content">{children}</main>
    </div>
  );
}
