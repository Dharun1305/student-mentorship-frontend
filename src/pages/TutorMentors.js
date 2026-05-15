import React from "react";
import TutorLayout from "./TutorLayout";
import "./TutorTable.css";

export default function TutorMentors() {
  const [mentors, setMentors] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("http://localhost:5000/api/tutor/mentors")
      .then(res => res.json())
      .then(data => {
        setMentors(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading mentors:", err);
        setLoading(false);
      });
  }, []);

  return (
    <TutorLayout>
      <div className="tutor-page">
        <div className="tutor-header">
          <div>
            <h2 className="tutor-title">Mentors</h2>
            <p className="tutor-subtitle">
              List of all mentors in the system.
            </p>
          </div>
          <div className="tutor-pill">
            Total Mentors: {mentors.length}
          </div>
        </div>

        {loading && <div className="t-status">Loading mentors...</div>}

        {!loading && (
          <div className="t-table-card">
            <table className="t-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {mentors.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td>{m.email}</td>
                    <td>{m.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {mentors.length === 0 && (
              <div className="t-empty">No mentors found.</div>
            )}
          </div>
        )}
      </div>
    </TutorLayout>
  );
}
