import React from "react";
import Sidebar from "../components/Sidebar";
import "./AdminLayout.css";

export default function AdminLayout({ children }) {
    return (
        <div className="admin-layout">
            <Sidebar role="admin" />
            <main className="admin-content">{children}</main>
        </div>
    );
}
