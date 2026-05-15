import React from "react";
import Sidebar from "../components/Sidebar";
import "./TutorLayout.css";

export default function TutorLayout({ children }) {
  return (
    <div className="tutor-layout">
      <Sidebar role="tutor" />
      <main className="tutor-content">{children}</main>
    </div>
  );
}
