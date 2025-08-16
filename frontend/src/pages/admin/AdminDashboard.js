import React, { useEffect, useState, useContext, useCallback } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './AdminDashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [filterClass, setFilterClass] = useState('All');
  const [loadingApproveId, setLoadingApproveId] = useState(null);
  const [error, setError] = useState(null);
  const [batchSelections, setBatchSelections] = useState({}); // ✅ track selected batch per student

  const fetchPendingStudents = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/pending-students');
      setPendingStudents(data);
    } catch (err) {
      console.error('Error fetching pending students:', err);
      setError('Failed to load pending students.');
    }
  }, []);

  const fetchAllStudents = useCallback(async () => {
    try {
      let url = '/admin/pending-students?all=true';
      if (filterClass !== 'All') {
        url += `&class=${filterClass}`;
      }
      const { data } = await api.get(url);
      setAllStudents(data);
    } catch (err) {
      console.error('Error fetching all students:', err);
      setError('Failed to load all students.');
    }
  }, [filterClass]);

  useEffect(() => {
    fetchPendingStudents();
    fetchAllStudents();
  }, [fetchPendingStudents, fetchAllStudents]);

  const approveStudent = async (id) => {
    setLoadingApproveId(id);
    try {
      const batch = batchSelections[id] || null; // ✅ take selected batch for this student
      await api.put(`/admin/approve/${id}`, { batch });
      await fetchPendingStudents();
      await fetchAllStudents();
    } catch (err) {
      console.error('Error approving student:', err);
      setError('Failed to approve student.');
    } finally {
      setLoadingApproveId(null);
    }
  };

  return (
    <div className="dashboard-container">
      <h2>Welcome, {user?.name}</h2>
      <h3>Admin Dashboard</h3>

      {error && <p className="error-message">{error}</p>}

      {/* Pending Students */}
      <section className="dashboard-section">
        <h3>Pending Students for Approval</h3>
        {pendingStudents.length === 0 ? (
          <p>No students pending for approval.</p>
        ) : (
          <div className="table-wrapper">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Class</th>
                  <th>Batch</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.className}</td>
                    <td>
                      <select
                        value={batchSelections[student._id] || ''}
                        onChange={(e) =>
                          setBatchSelections({
                            ...batchSelections,
                            [student._id]: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Batch</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() => approveStudent(student._id)}
                        disabled={loadingApproveId === student._id}
                      >
                        {loadingApproveId === student._id ? 'Approving...' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All Students */}
      <section className="dashboard-section">
        <h3>All Students</h3>
        <div className="filter-row">
          <label htmlFor="classFilter">Filter by Class:</label>
          <select
            id="classFilter"
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
          >
            <option value="All">All</option>
            <option value="8th">8th</option>
            <option value="9th">9th</option>
            <option value="10th">10th</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
          </select>
        </div>

        {allStudents.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Class</th>
                  <th>Batch</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {allStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.className}</td>
                    <td>{student.batch || '-'}</td>
                    <td>{student.isApproved ? 'Approved' : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
