// client/src/api/api.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token automatically from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete api.defaults.headers.common.Authorization;
    localStorage.removeItem('token');
  }
};

/* ============================
   FILE UPLOAD (Cloudinary)
============================ */
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data; // { success, url, public_id }
};

/* ============================
   SUBJECTS
============================ */
export const getSubjectsByClass = async (className) => {
  const response = await api.get(`/alphaadmin/subjects`, { params: { className } });
  return response.data;
};
export const addSubject = async (subjectData) => {
  const response = await api.post('/alphaadmin/subjects', subjectData);
  return response.data;
};

/* ============================
   CHAPTERS
============================ */
export const getChaptersBySubject = async (subjectId) => {
  const response = await api.get(`/alphaadmin/chapters`, { params: { subjectId } });
  return response.data;
};
export const addChapter = async (chapterData) => {
  const response = await api.post('/alphaadmin/chapters', chapterData);
  return response.data;
};

/* ============================
   TOPICS
============================ */
export const getTopicsByChapter = async (chapterId) => {
  const response = await api.get(`/alphaadmin/topics`, { params: { chapterId } });
  return response.data;
};
export const addTopic = async (topicData) => {
  const response = await api.post('/alphaadmin/topics', topicData);
  return response.data;
};

/* ============================
   QUESTIONS - ADMIN SIDE
============================ */
export const getFilteredQuestions = async (filters) => {
  const response = await api.get('/questions', { params: filters });
  return response.data;
};
export const updateQuestion = async (id, questionData) => {
  const response = await api.put(`/questions/${id}`, questionData);
  return response.data;
};
export const deleteQuestion = async (id) => {
  const response = await api.delete(`/questions/${id}`);
  return response.data;
};

/* ============================
   QUESTIONS - STUDENT SIDE
============================ */
export const getClassQuestions = async () => {
  const response = await api.get('/student/questions');
  return response.data;
};
export const getQuestionById = async (id) => {
  const response = await api.get(`/student/questions/${id}`);
  return response.data;
};

// ✅ Record a step click (now supports passing timeTaken)
export const recordStepClick = async (questionId, stepNumber, timeTaken) => {
  const payload = { questionId, stepNumber };
  if (typeof timeTaken === 'number') payload.timeTaken = timeTaken;
  const response = await api.post('/student/step-click', payload);
  return response.data;
};

// ✅ Mark / Unmark a step for review
export const markStepForReview = async (questionId, stepNumber, marked = true) => {
  const response = await api.post('/student/mark-for-review', {
    questionId,
    stepNumber,
    marked,
  });
  return response.data;
};

// ✅ Mark the whole question as completed with total time
export const completeQuestion = async (questionId, totalTimeSpent) => {
  const response = await api.post('/student/complete-question', {
    questionId,
    totalTimeSpent,
  });
  return response.data;
};

export default api;
