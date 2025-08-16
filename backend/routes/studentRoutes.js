// routes/studentRoutes.js
import express from 'express';
import {
  getClassQuestions,
  getQuestionById,
  recordStepClick,
  markStepForReview,
  completeQuestion,
  saveStepTime,
} from '../controllers/studentController.js';
// import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// NOTE: server.js applies `protect` before this router

// Questions for the logged-in student's class
router.get('/questions', getClassQuestions);

// Get a single question
router.get('/questions/:id', getQuestionById);

// Step click (accepts optional timeTaken)
router.post('/step-click', recordStepClick);

// 🔖 Mark/unmark a step for review
router.post('/mark-for-review', markStepForReview);
router.post('/save-time', saveStepTime);
// protect,

// ✅ Complete question (accepts totalTimeSpent)
router.post('/complete-question', completeQuestion);

export default router;
