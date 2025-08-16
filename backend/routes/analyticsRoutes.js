// routes/analyticsRoutes.js
import express from 'express';
import {
  getStudentAnalytics,
  getQuestionAnalytics,
  getCombinedAnalytics,
  getFilteredStudentAnalytics,
} from '../controllers/analyticsController.js';
import protect from '../middlewares/authMiddleware.js';
import adminOnly from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

// Student analytics
router.get('/student/:id', getStudentAnalytics);
router.get('/student', getFilteredStudentAnalytics);

// Question analytics
// router.get('/question/:id', getQuestionAnalytics);
// Filter mode for questions (subject/chapter/topic/batch)
router.get('/question', getQuestionAnalytics);

router.get('/combined', getCombinedAnalytics);

export default router;
