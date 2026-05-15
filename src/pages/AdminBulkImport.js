// src/pages/AdminBulkImport.js
import React, { useState, useRef, useCallback } from "react";
import AdminLayout from "./AdminLayout";
import { requireAuth } from "../utils/auth";
import * as XLSX from "xlsx";
import "./AdminBulkImport.css";

// ─── Column specs per role ───────────────────────────────────────────────────
const STUDENT_COLS = ["name", "email", "password", "phone", "reg_no", "section", "batch", "semester"];
const MENTOR_COLS = ["name", "email", "password", "phone", "department", "designation", "cabin"];
const TUTOR_COLS = ["name", "email", "password", "phone", "department"];

const ROLE_COLS = { student: STUDENT_COLS, mentor: MENTOR_COLS, tutor: TUTOR_COLS };

const SAMPLE_ROWS = {
    student: [
        {
            name: "Alice Kumar", email: "alice@example.com", password: "pass123", phone: "9876543210",
            reg_no: "CS2024001", section: "A", batch: "2024", semester: "1"
        },
        {
            name: "Bob Sharma", email: "bob@example.com", password: "pass123", phone: "9876543211",
            reg_no: "CS2024002", section: "B", batch: "2024", semester: "1"
        },
    ],
    mentor: [
        {
            name: "Dr. Priya", email: "priya@example.com", password: "pass123", phone: "9876543212",
            department: "Computer Science", designation: "Assistant Professor", cabin: "CS-201"
        },
    ],
    tutor: [
        {
            name: "Mr. Rajan", email: "rajan@example.com", password: "pass123", phone: "9876543213",
            department: "Computer Science"
        },
    ],
};

function validateRow(row, role) {
    const errors = [];
    if (!row.name) errors.push("name is required");
    if (!row.email) errors.push("email is required");
    if (!row.password || String(row.password).length < 6) errors.push("password must be ≥6 chars");
    if (role === "student" && !row.reg_no) errors.push("reg_no is required");
    return errors;
}

export default function AdminBulkImport() {
    const [role, setRole] = useState("student");
    const [rows, setRows] = useState([]);
    const [fileName, setFileName] = useState("");
    const [dragging, setDragging] = useState(false);
    const [results, setResults] = useState([]); // [{row, status, message}]
    const [importing, setImporting] = useState(false);
    const [importDone, setImportDone] = useState(false);
    const fileRef = useRef();

    React.useEffect(() => { requireAuth("admin"); }, []);

    // ─── Parse file ────────────────────────────────────────────────────────────
    const parseFile = useCallback((file) => {
        if (!file) return;
        setFileName(file.name);
        setResults([]);
        setImportDone(false);

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: "array" });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });
                setRows(json);
            } catch (err) {
                alert("Could not parse file. Please use a valid .xlsx or .csv file.");
                console.error(err);
            }
        };
        reader.readAsArrayBuffer(file);
    }, []);

    const handleFileInput = (e) => parseFile(e.target.files[0]);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        parseFile(e.dataTransfer.files[0]);
    };

    const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
    const handleDragLeave = () => setDragging(false);

    // ─── Download sample sheet ──────────────────────────────────────────────────
    const downloadSample = () => {
        const ws = XLSX.utils.json_to_sheet(SAMPLE_ROWS[role]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Users");
        XLSX.writeFile(wb, `sample_${role}s.xlsx`);
    };

    // ─── Import ─────────────────────────────────────────────────────────────────
    const handleImport = async () => {
        if (rows.length === 0) return;
        setImporting(true);
        setResults([]);
        const resultList = [];

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const errors = validateRow(row, role);
            if (errors.length > 0) {
                resultList.push({ row: i + 1, name: row.name || "—", status: "error", message: errors.join("; ") });
                continue;
            }

            try {
                const payload = {
                    name: String(row.name || "").trim(),
                    email: String(row.email || "").trim().toLowerCase(),
                    password: String(row.password || ""),
                    role,
                    phone: String(row.phone || ""),
                    reg_no: String(row.reg_no || ""),
                    section: String(row.section || "A"),
                    batch: String(row.batch || "2024"),
                    semester: String(row.semester || "1"),
                    department: String(row.department || "Computer Science"),
                    designation: String(row.designation || ""),
                    cabin: String(row.cabin || ""),
                };

                const res = await fetch("http://localhost:5000/api/admin/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
                const data = await res.json();

                if (res.ok) {
                    resultList.push({ row: i + 1, name: payload.name, status: "success", message: `Created (ID: ${data.userId})` });
                } else {
                    resultList.push({ row: i + 1, name: payload.name, status: "error", message: data.message || "Server error" });
                }
            } catch (err) {
                resultList.push({ row: i + 1, name: row.name || "—", status: "error", message: "Network error — is backend running?" });
            }

            // Update results live after each row
            setResults([...resultList]);
            // Small delay to avoid overwhelming the backend
            await new Promise(r => setTimeout(r, 80));
        }

        setImporting(false);
        setImportDone(true);
    };

    const successCount = results.filter(r => r.status === "success").length;
    const errorCount = results.filter(r => r.status === "error").length;

    const validationErrors = rows.map((row, i) => ({
        row: i + 1,
        errors: validateRow(row, role),
        name: row.name || "—",
    })).filter(r => r.errors.length > 0);

    const cols = ROLE_COLS[role];

    return (
        <AdminLayout>
            <div className="abi-page">
                {/* Header */}
                <div className="abi-header">
                    <div>
                        <h2 className="abi-title">Bulk User Import</h2>
                        <p className="abi-subtitle">
                            Upload an Excel (.xlsx) or CSV file to create multiple users at once.
                        </p>
                    </div>
                    <button className="abi-sample-btn" onClick={downloadSample}>
                        Download Sample ({role}s)
                    </button>
                </div>

                {/* Role Selector */}
                <div className="abi-card">
                    <h3 className="abi-card-title">1. Select User Role</h3>
                    <div className="abi-role-tabs">
                        {["student", "mentor", "tutor"].map(r => (
                            <button
                                key={r}
                                className={`abi-role-tab ${role === r ? "active" : ""}`}
                                onClick={() => { setRole(r); setRows([]); setFileName(""); setResults([]); setImportDone(false); }}
                            >
                                {r === "student" ? "🎓" : r === "mentor" ? "👨‍🏫" : "🏛️"} {r.charAt(0).toUpperCase() + r.slice(1)}
                            </button>
                        ))}
                    </div>

                    <div className="abi-col-hint">
                        <span className="abi-hint-label">Required columns:</span>
                        {cols.map(c => (
                            <span key={c} className={`abi-col-tag ${["name", "email", "password", role === "student" ? "reg_no" : ""].includes(c) ? "required" : ""}`}>
                                {c}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Drop zone */}
                <div className="abi-card">
                    <h3 className="abi-card-title">2. Upload File</h3>
                    <div
                        className={`abi-dropzone ${dragging ? "dragging" : ""} ${fileName ? "has-file" : ""}`}
                        onClick={() => fileRef.current.click()}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                    >
                        <input
                            ref={fileRef}
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            style={{ display: "none" }}
                            onChange={handleFileInput}
                        />
                        {fileName ? (
                            <div className="abi-file-info">
                                <span className="abi-file-icon">📄</span>
                                <div>
                                    <div className="abi-file-name">{fileName}</div>
                                    <div className="abi-file-rows">{rows.length} row{rows.length !== 1 ? "s" : ""} detected</div>
                                </div>
                                <button
                                    className="abi-clear-btn"
                                    onClick={(e) => { e.stopPropagation(); setRows([]); setFileName(""); setResults([]); setImportDone(false); fileRef.current.value = ""; }}
                                >
                                    ✕ Clear
                                </button>
                            </div>
                        ) : (
                            <div className="abi-drop-prompt">
                                <span className="abi-drop-icon">📥</span>
                                <p><strong>Drag & drop</strong> your file here or <span className="abi-browse">browse</span></p>
                                <p className="abi-drop-sub">Supports .xlsx, .xls, .csv</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Preview table */}
                {rows.length > 0 && (
                    <div className="abi-card">
                        <div className="abi-card-title-row">
                            <h3 className="abi-card-title">3. Preview Data</h3>
                            <div className="abi-preview-badges">
                                <span className="abi-badge green">{rows.length - validationErrors.length} valid</span>
                                {validationErrors.length > 0 && (
                                    <span className="abi-badge red">{validationErrors.length} with errors</span>
                                )}
                            </div>
                        </div>

                        {validationErrors.length > 0 && (
                            <div className="abi-validation-box">
                                <h4>Validation Issues</h4>
                                {validationErrors.map(e => (
                                    <div key={e.row} className="abi-val-row">
                                        <span className="abi-val-row-num">Row {e.row} — {e.name}</span>
                                        <span className="abi-val-errors">{e.errors.join(" · ")}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="abi-table-wrap">
                            <table className="abi-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        {cols.map(c => <th key={c}>{c}</th>)}
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((row, i) => {
                                        const result = results.find(r => r.row === i + 1);
                                        const errs = validateRow(row, role);
                                        return (
                                            <tr key={i} className={result ? (result.status === "success" ? "tr-success" : "tr-error") : errs.length > 0 ? "tr-warn" : ""}>
                                                <td>{i + 1}</td>
                                                {cols.map(c => <td key={c} title={String(row[c] || "")}>{String(row[c] || "").substring(0, 30) || "—"}</td>)}
                                                <td>
                                                    {result ? (
                                                        <span className={`abi-result-badge ${result.status}`}>
                                                            {result.status === "success" ? "✅" : "❌"} {result.message}
                                                        </span>
                                                    ) : errs.length > 0 ? (
                                                        <span className="abi-result-badge warn">⚠️ {errs[0]}</span>
                                                    ) : (
                                                        <span className="abi-result-badge pending">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Import button */}
                        {!importDone && (
                            <div className="abi-import-row">
                                <div className="abi-import-info">
                                    <strong>{rows.length - validationErrors.length}</strong> valid rows will be imported.
                                    {validationErrors.length > 0 && <span className="abi-skip-note"> {validationErrors.length} rows with errors will be skipped.</span>}
                                </div>
                                <button
                                    className="abi-import-btn"
                                    onClick={handleImport}
                                    disabled={importing || rows.length === 0}
                                >
                                    {importing ? (
                                        <><span className="abi-btn-spinner" /> Importing {results.length}/{rows.length}…</>
                                    ) : (
                                        "🚀 Import Users"
                                    )}
                                </button>
                            </div>
                        )}

                        {/* Summary */}
                        {importDone && (
                            <div className="abi-summary">
                                <div className="abi-sum-card green">
                                    <span className="abi-sum-num">{successCount}</span>
                                    <span className="abi-sum-label">Created</span>
                                </div>
                                <div className="abi-sum-card red">
                                    <span className="abi-sum-num">{errorCount}</span>
                                    <span className="abi-sum-label">Failed</span>
                                </div>
                                <button
                                    className="abi-import-btn abi-again-btn"
                                    onClick={() => { setRows([]); setFileName(""); setResults([]); setImportDone(false); fileRef.current.value = ""; }}
                                >
                                    Import Another File
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
