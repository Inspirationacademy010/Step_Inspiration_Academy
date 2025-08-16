import React, { useState, useEffect, useContext } from "react";
import { 
  getSubjectsByClass, 
  getChaptersBySubject, 
  getTopicsByChapter,
  addTopic, 
  setAuthToken 
} from "../../api/api";
import { AuthContext } from "../../context/AuthContext";

export default function TopicForm() {
  const { token, user } = useContext(AuthContext);
  const userRole = user?.role;
  const isAdmin = userRole === "alphaadmin";

  const classes = ["8th", "9th", "10th", "11th", "12th"];
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  const [className, setClassName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [topicName, setTopicName] = useState("");

  // Set token on mount when available
  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  // Fetch subjects when class changes
  useEffect(() => {
    if (className) {
      getSubjectsByClass(className)
        .then((res) => {
          setSubjects(res);
          setSubjectId("");
          setChapters([]);
          setChapterId("");
          setTopics([]);
        })
        .catch((err) => console.error(err));
    } else {
      setSubjects([]);
      setChapters([]);
      setTopics([]);
    }
  }, [className]);

  // Fetch chapters when subject changes
  useEffect(() => {
    if (subjectId) {
      getChaptersBySubject(subjectId) // ✅ now matches backend param name
        .then((res) => {
          setChapters(res);
          setChapterId("");
          setTopics([]);
        })
        .catch((err) => console.error(err));
    } else {
      setChapters([]);
      setTopics([]);
    }
  }, [subjectId]);

  // Fetch topics when chapter changes
  useEffect(() => {
    if (chapterId) {
      getTopicsByChapter(chapterId)
        .then((res) => setTopics(res))
        .catch((err) => console.error(err));
    } else {
      setTopics([]);
    }
  }, [chapterId]);

  const handleAdd = async () => {
    if (!isAdmin) return alert("Access denied. Only Alpha Admins can add topics.");
    if (!chapterId || !topicName.trim()) return alert("Please select a chapter and enter a topic name.");

    try {
      await addTopic({ name: topicName.trim(), chapterId });
      alert("✅ Topic added!");
      setTopicName("");
      const updatedTopics = await getTopicsByChapter(chapterId);
      setTopics(updatedTopics);
    } catch (err) {
      alert(err.response?.data?.message || "❌ Failed to add topic");
    }
  };

  return (
    <div>
      <h3>Topic Management</h3>

      {/* Class Dropdown */}
      <label>Class:</label>
      <select 
        value={className} 
        onChange={(e) => setClassName(e.target.value)} 
        disabled={!isAdmin}
      >
        <option value="">--Select Class--</option>
        {classes.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>

      {/* Subject Dropdown */}
      <label>Subject:</label>
      <select
        value={subjectId}
        onChange={(e) => setSubjectId(e.target.value)}
        disabled={!isAdmin}
      >
        <option value="">--Select Subject--</option>
        {subjects.length > 0
          ? subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))
          : <option disabled>No subjects found</option>
        }
      </select>

      {/* Chapter Dropdown */}
      <label>Chapter:</label>
      <select
        value={chapterId}
        onChange={(e) => setChapterId(e.target.value)}
        disabled={!isAdmin}
      >
        <option value="">--Select Chapter--</option>
        {chapters.length > 0
          ? chapters.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))
          : <option disabled>No chapters found</option>
        }
      </select>

      {/* Topic Input */}
      <input
        placeholder="Topic Name"
        value={topicName}
        onChange={(e) => setTopicName(e.target.value)}
        disabled={!isAdmin}
      />

      <button 
        onClick={handleAdd} 
        disabled={!isAdmin || !chapterId || !topicName.trim()}
      >
        Add Topic
      </button>

      {/* Topics List */}
      {topics.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <h4>Existing Topics:</h4>
          <ul>
            {topics.map((t) => (
              <li key={t._id}>{t.name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
