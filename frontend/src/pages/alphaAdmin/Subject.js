import React, { useState, useEffect, useContext } from "react";
import { addSubject, setAuthToken } from "../../api/api";
import { AuthContext } from "../../context/AuthContext";

export default function SubjectManager() {
  const { token, user } = useContext(AuthContext);
  const [selectedClass, setSelectedClass] = useState("");
  const [name, setName] = useState("");

  const isAdmin = user?.role === "alphaadmin";
  const classes = ["8th", "9th", "10th", "11th", "12th"];

  // Set token globally
  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  const handleAdd = async () => {
    if (!isAdmin) return alert("Access denied. Only Alpha Admins can add subjects.");
    if (!selectedClass) return alert("Please select a class before adding a subject.");
    if (!name.trim()) return alert("Please enter a subject name.");

    try {
      await addSubject({ name: name.trim(), className: selectedClass });
      alert("✅ Subject added!");
      setName("");
    } catch (err) {
      alert(err.response?.data?.message || "❌ Failed to add subject");
    }
  };

  return (
    <div>
      <h2>Subject Management</h2>

      <label>
        Select Class:{" "}
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          disabled={!isAdmin}
        >
          <option value="">-- Select Class --</option>
          {classes.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>
      </label>

      <div style={{ marginTop: "1rem" }}>
        <h3>Add Subject for {selectedClass || "No Class Selected"}</h3>
        <input
          placeholder="Subject Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!isAdmin}
        />
        <button
          onClick={handleAdd}
          disabled={!isAdmin || !selectedClass || !name.trim()}
          style={{ marginLeft: "0.5rem" }}
        >
          Add
        </button>
      </div>
    </div>
  );
}
