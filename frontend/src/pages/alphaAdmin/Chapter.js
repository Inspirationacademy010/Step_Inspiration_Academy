import React, { useState, useEffect, useContext } from "react";
import { getSubjectsByClass, addChapter, setAuthToken } from "../../api/api";
import { AuthContext } from "../../context/AuthContext";

export default function ChapterForm() {
  const { token, user } = useContext(AuthContext);
  const [className, setClassName] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [chapterName, setChapterName] = useState("");

  const isAdmin = user?.role === "alphaadmin";
  const classes = ["8th", "9th", "10th", "11th", "12th"];

  // Set token
  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  // Fetch subjects when class changes
  useEffect(() => {
    if (className) {
      getSubjectsByClass(className)
        .then((data) => {
          setSubjects(data);
          setSubjectId("");
        })
        .catch(() => {
          setSubjects([]);
          setSubjectId("");
        });
    } else {
      setSubjects([]);
      setSubjectId("");
    }
  }, [className]);

  const handleAdd = async () => {
    if (!isAdmin) return alert("Access denied. Only Alpha Admins can add chapters.");
    if (!className) return alert("Please select a class.");
    if (!subjectId) return alert("Please select a subject.");
    if (!chapterName.trim()) return alert("Please enter a chapter name.");

    try {
      await addChapter({ name: chapterName.trim(), subjectId });
      alert("✅ Chapter added!");
      setChapterName("");
      setSubjectId("");
      setClassName("");
      setSubjects([]);
    } catch (err) {
      alert(err.response?.data?.message || "❌ Failed to add chapter");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "auto", padding: 20 }}>
      <h2>Chapter Management</h2>

      <label>
        Select Class:
        <select
          value={className}
          onChange={(e) => setClassName(e.target.value)}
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

      <label>
        Select Subject:
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          disabled={!isAdmin || !className}
        >
          <option value="">-- Select Subject --</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <input
        placeholder="Chapter Name"
        value={chapterName}
        onChange={(e) => setChapterName(e.target.value)}
        disabled={!isAdmin}
      />

      <button
        onClick={handleAdd}
        disabled={!isAdmin || !className || !subjectId || !chapterName.trim()}
      >
        Add Chapter
      </button>
    </div>
  );
}
