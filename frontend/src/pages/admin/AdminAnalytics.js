import React, { useContext, useState } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './AdminAnalytics.css';

const AdminAnalytics = () => {
  const { token } = useContext(AuthContext);

  const [mode, setMode] = useState('student');
  const [filterType, setFilterType] = useState('name');
  const [filterValue, setFilterValue] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const studentFilters = [
    { label: 'By Name', value: 'name' },
    { label: 'By Email', value: 'email' },
    { label: 'By Class', value: 'className' },
    { label: 'By Batch', value: 'batch' },
  ];

  const questionFilters = [
    { label: 'By Subject', value: 'subject' },
    { label: 'By Chapter', value: 'chapter' },
    { label: 'By Topic', value: 'topic' },
    { label: 'By Batch', value: 'batch' },
  ];

  const safeRender = (field) => {
    if (!field) return 'N/A';
    if (typeof field === 'object') return field.name || JSON.stringify(field);
    return field;
  };

  const fetchAnalytics = async () => {
    if (!filterValue.trim()) return;
    setLoading(true);
    setAnalytics(null);
    setError(null);

    try {
      let endpoint = '';

      if (mode === 'student') {
        endpoint = `/analytics/student?${filterType}=${encodeURIComponent(
          filterValue
        )}`;
      } else {
        endpoint = `/analytics/question?${filterType}=${encodeURIComponent(
          filterValue
        )}`;
      }

      const { data } = await api.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAnalytics(data);
    } catch (err) {
      console.error(err);
      setError('❌ Failed to fetch analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analytics-container">
      <h1>Admin Analytics</h1>

      <div className="mode-toggle">
        <label>
          <input
            type="radio"
            value="student"
            checked={mode === 'student'}
            onChange={() => {
              setMode('student');
              setFilterType('name');
              setFilterValue('');
              setAnalytics(null);
              setError(null);
            }}
          />
          Student Analytics
        </label>

        <label>
          <input
            type="radio"
            value="question"
            checked={mode === 'question'}
            onChange={() => {
              setMode('question');
              setFilterType('subject');
              setFilterValue('');
              setAnalytics(null);
              setError(null);
            }}
          />
          Question Analytics
        </label>
      </div>

      <div className="filter-controls">
        <label htmlFor="filterType">Filter Type:</label>
        <select
          id="filterType"
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setFilterValue('');
            setAnalytics(null);
            setError(null);
          }}
        >
          {(mode === 'student' ? studentFilters : questionFilters).map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <label htmlFor="filterValue">Filter Value:</label>
        <input
          id="filterValue"
          type="text"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          placeholder={`Enter ${filterType}`}
        />
        <button onClick={fetchAnalytics} disabled={loading || !filterValue.trim()}>
          {loading ? 'Loading...' : 'Fetch Analytics'}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="analytics-results">
        {/* ---------- Student Analytics ---------- */}
        {analytics &&
          !analytics.error &&
          mode === 'student' &&
          Array.isArray(analytics) && (
            <div className="card">
              <h3>Student Step Click Logs</h3>
              {analytics.length === 0 ? (
                <p>No activity found for this student.</p>
              ) : (
                analytics.map((log, idx) => {
                  const logHTML = `
                    <strong>${safeRender(log.title)}</strong> 
                    (${safeRender(log.subject)}/${safeRender(log.chapter)}/${safeRender(log.topic)}) 
                    | Completed: ${log.isCompleted ? '✅' : '❌'}
                    <br/>
                    <strong>Batch:</strong> ${safeRender(log.batch)} | <strong>Class:</strong> ${safeRender(log.className)}
                    <br/>
                    <strong>Steps Clicked:</strong>
                    ${log.stepsClicked
                      .map(
                        (step) => `
                        <div>
                          Step ${step.stepNumber}<br/>
                          Clicked At: ${new Date(step.clickedAt).toLocaleString()}<br/>
                          Time Taken: ${
                            step.timeTaken ? step.timeTaken + ' sec' : 'N/A'
                          }<br/>
                          Marked for Review: ${step.markedForReview ? 'Yes' : 'No'}
                        </div>
                      `
                      )
                      .join('')}
                    ${
                      log.totalTimeSpent
                        ? `<div>Total Time Spent: ${log.totalTimeSpent} sec</div>`
                        : ''
                    }
                  `;
                  return (
                    <div
                      key={idx}
                      className="log-entry"
                      dangerouslySetInnerHTML={{ __html: logHTML }}
                    />
                  );
                })
              )}
            </div>
          )}

        {/* ---------- Question Analytics ---------- */}
        {analytics && !analytics.error && mode === 'question' && (
          <div className="card">
            <h3>Question Analytics</h3>

            {Array.isArray(analytics) && analytics.length > 0 ? (
              analytics.map((q, qIdx) => (
                <div key={qIdx} className="question-block">
                  <h4>
                    {q.title} ({q.subject}/{q.chapter}/{q.topic})
                  </h4>

                  <p>
                    <strong>Total Attempts:</strong> {q.totalAttempts} |{' '}
                    <strong>Total Completions:</strong> {q.totalCompletions}
                  </p>

                  {/* Chart: completions vs attempts */}
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart
                      data={[
                        { name: 'Attempts', count: q.totalAttempts },
                        { name: 'Completions', count: q.totalCompletions },
                      ]}
                    >
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Student-wise breakdown */}
                  <div className="student-list">
                    {q.students.map((s, idx) => (
                      <div key={idx} className="student-entry">
                        <p>
                          <strong>{s.name}</strong> ({s.email}) | Class:{' '}
                          {s.className || 'N/A'} | Batch: {s.batch || 'N/A'} <br />
                          Completed: {s.isCompleted ? '✅' : '❌'} | Total Time:{' '}
                          {s.totalTimeSpent || 0} sec
                        </p>
                        <div className="steps-log">
                          <strong>Steps:</strong>
                          {s.clickedSteps.length > 0 ? (
                            s.clickedSteps.map((step, stepIdx) => (
                              <div key={stepIdx} className="step-entry">
                                Step {step.stepNumber} | Clicked At:{' '}
                                {new Date(step.clickedAt).toLocaleString()} <br />
                                Time Taken: {step.timeTaken || 'N/A'} sec <br />
                                Marked for Review: {step.markedForReview ? 'Yes' : 'No'}
                              </div>
                            ))
                          ) : (
                            <p>No steps recorded.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p>No question analytics found for this filter.</p>
            )}
          </div>
        )}

        {analytics && analytics.error && (
          <p className="error-message">{analytics.error}</p>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
