import React, { useState, useEffect, useContext, useMemo } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../global.css';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/student/questions', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setQuestions(data || []);
      } catch (err) {
        console.error(err);
        setError('❌ Failed to load questions');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [token]);

  // Build a proper hierarchy with string keys
  const hierarchy = useMemo(() => {
    const h = {};
    questions.forEach((q) => {
      const subjectName = q.subject?.name || q.subject || 'Unknown';
      const chapterName = q.chapter?.name || q.chapter || 'Unknown';
      const topicName = q.topic?.name || q.topic || 'Unknown';

      if (!h[subjectName]) h[subjectName] = {};
      if (!h[subjectName][chapterName]) h[subjectName][chapterName] = {};
      if (!h[subjectName][chapterName][topicName]) h[subjectName][chapterName][topicName] = [];

      h[subjectName][chapterName][topicName].push(q);
    });
    return h;
  }, [questions]);

  const subjects = Object.keys(hierarchy);
  const chapters = selectedSubject ? Object.keys(hierarchy[selectedSubject] || {}) : [];
  const topics =
    selectedSubject && selectedChapter
      ? Object.keys(hierarchy[selectedSubject][selectedChapter] || {})
      : [];
  const questionList =
    selectedSubject && selectedChapter && selectedTopic
      ? hierarchy[selectedSubject][selectedChapter][selectedTopic] || []
      : [];

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    setSelectedTopic(null);
  };

  const handleChapterSelect = (chapter) => {
    setSelectedChapter(chapter);
    setSelectedTopic(null);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
  };

  return (
    <div className="dashboard-container">
      <h1>Welcome {user?.name} 👋</h1>
      <h3>Your Class: {user?.className}</h3>

      {loading && <p>Loading questions...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && questions.length === 0 && <p>No questions available for your class.</p>}

      {!loading && questions.length > 0 && (
        <div className="selection-section">
          {!selectedSubject && (
            <div>
              <h2>Select a Subject</h2>
              <div className="selection-list">
                {subjects.map((subj) => (
                  <button
                    key={subj}
                    className="select-item"
                    onClick={() => handleSubjectSelect(subj)}
                  >
                    📚 {subj}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedSubject && !selectedChapter && (
            <div>
              <h2>{selectedSubject}</h2>
              <button
                onClick={() => setSelectedSubject(null)}
                className="back-btn"
                aria-label="Back to subjects"
                title="Back to subjects"
              >
                ⬅ Back
              </button>
              <h3>Select a Chapter</h3>
              <div className="selection-list">
                {chapters.length > 0 ? (
                  chapters.map((ch) => (
                    <button
                      key={ch}
                      className="select-item"
                      onClick={() => handleChapterSelect(ch)}
                    >
                      📘 {ch}
                    </button>
                  ))
                ) : (
                  <p>No chapters available for this subject.</p>
                )}
              </div>
            </div>
          )}

          {selectedChapter && !selectedTopic && (
            <div>
              <h2>{selectedChapter}</h2>
              <button
                onClick={() => setSelectedChapter(null)}
                className="back-btn"
                aria-label="Back to chapters"
                title="Back to chapters"
              >
                ⬅ Back
              </button>
              <h3>Select a Topic</h3>
              <div className="selection-list">
                {topics.length > 0 ? (
                  topics.map((topic) => (
                    <button
                      key={topic}
                      className="select-item"
                      onClick={() => handleTopicSelect(topic)}
                    >
                      🔹 {topic}
                    </button>
                  ))
                ) : (
                  <p>No topics available for this chapter.</p>
                )}
              </div>
            </div>
          )}

          {selectedTopic && (
            <div>
              <h2>{selectedTopic}</h2>
              <button
                onClick={() => setSelectedTopic(null)}
                className="back-btn"
                aria-label="Back to topics"
                title="Back to topics"
              >
                ⬅ Back
              </button>
              <h3>Questions</h3>
              <div className="questions-list-container">
                {questionList.length > 0 ? (
                  questionList.map((q) => (
                    <button
                      key={q._id}
                      className="select-item"
                      onClick={() => navigate(`/student/question/${q._id}`)}
                      dangerouslySetInnerHTML={{ __html: q.title }}
                    />
                  ))
                ) : (
                  <p>No questions available for this topic.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
