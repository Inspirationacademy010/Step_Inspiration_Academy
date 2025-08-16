// controllers/analyticsController.js
import ActivityLog from '../models/ActivityLog.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

// 1) Student-wise analytics by ID
export const getStudentAnalytics = async (req, res) => {
  try {
    const studentId = req.params.id;

    const logs = await ActivityLog.find({ user: studentId })
      .populate('question', 'title subject chapter topic className steps')
      .lean();

    const analytics = logs.map((log) => ({
      questionId: log.question._id,
      title: log.question.title,
      subject: log.question.subject,
      chapter: log.question.chapter,
      topic: log.question.topic,
      className: log.studentClass ?? log.question.className,
      batch: log.batch,
      stepsClicked: log.clickedSteps.map((step) => ({
        stepNumber: step.stepNumber,
        clickedAt: step.clickedAt,
        timeTaken: step.timeTaken || 0,
        markedForReview: !!step.markedForReview,
        content: log.question.steps[step.stepNumber - 1]?.content || '',
        hint: log.question.steps[step.stepNumber - 1]?.hint || '',
      })),
      totalSteps: log.question.steps.length,
      isCompleted: log.isCompleted,
      totalTimeSpent: log.totalTimeSpent || 0,
    }));

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3) Combined analytics for Admin (unchanged + review tally)
export const getCombinedAnalytics = async (req, res) => {
  try {
    const { subject, chapter, topic, className } = req.query;

    const filter = {};
    if (subject) filter.subject = subject;
    if (chapter) filter.chapter = chapter;
    if (topic) filter.topic = topic;
    if (className) filter.className = className;

    const questions = await Question.find(filter).lean();
    const questionIds = questions.map((q) => q._id);

    const logs = await ActivityLog.find({ question: { $in: questionIds } }).lean();

    const analytics = questions.map((q) => {
      const qLogs = logs.filter((log) => String(log.question) === String(q._id));
      const stepAnalytics = {};
      let totalCompletions = 0;
      let totalReviewMarks = 0;

      qLogs.forEach((log) => {
        if (log.isCompleted) totalCompletions++;
        log.clickedSteps.forEach((step) => {
          stepAnalytics[step.stepNumber] = (stepAnalytics[step.stepNumber] || 0) + 1;
          if (step.markedForReview) totalReviewMarks++;
        });
      });

      return {
        questionId: q._id,
        title: q.title,
        subject: q.subject,
        chapter: q.chapter,
        topic: q.topic,
        className: q.className,
        totalAttempts: qLogs.length,
        totalCompletions,
        completionRate: qLogs.length
          ? `${((totalCompletions / qLogs.length) * 100).toFixed(2)}%`
          : '0%',
        stepClicks: stepAnalytics,
        totalReviewMarks,
      };
    });

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4) Student analytics by filters
export const getFilteredStudentAnalytics = async (req, res) => {
  try {
    const { name, email, className, batch } = req.query;

    if (!name && !email && !className && !batch) {
      return res
        .status(400)
        .json({ message: 'Provide at least name, email, className, or batch' });
    }

    const query = { role: 'student' };
    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (className) query.className = className;
    if (batch) query.batch = batch;

    const users = await User.find(query).select('_id');
    if (!users.length) return res.json([]);

    const userIds = users.map((u) => u._id);

    const logs = await ActivityLog.find({ user: { $in: userIds } })
      .populate('question', 'title subject chapter topic className steps')
      .lean();

    const analytics = logs.map((log) => ({
      questionId: log.question._id,
      title: log.question.title,
      subject: log.question.subject,
      chapter: log.question.chapter,
      topic: log.question.topic,
      className: log.studentClass ?? log.question.className,
      batch: log.batch,
      stepsClicked: log.clickedSteps.map((step) => ({
        stepNumber: step.stepNumber,
        clickedAt: step.clickedAt,
        timeTaken: step.timeTaken || 0,
        markedForReview: !!step.markedForReview,
        content: log.question.steps[step.stepNumber - 1]?.content || '',
        hint: log.question.steps[step.stepNumber - 1]?.hint || '',
      })),
      totalSteps: log.question.steps.length,
      isCompleted: log.isCompleted,
      totalTimeSpent: log.totalTimeSpent || 0,
    }));

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getQuestionAnalytics = async (req, res) => {
  try {
    const { subject, chapter, topic, batch } = req.query;

    // Build Mongo filter dynamically for questions
    const questionFilter = {};
    if (subject) questionFilter.subject = { $regex: subject, $options: "i" };
    if (chapter) questionFilter.chapter = { $regex: chapter, $options: "i" };
    if (topic) questionFilter.topic = { $regex: topic, $options: "i" };
    if (batch) questionFilter.batch = { $regex: batch, $options: "i" };

    console.log("👉 Question Analytics Filters:", questionFilter);

    // Find matching questions first
    const questions = await Question.find(questionFilter).select("_id title subject chapter topic");
    if (!questions.length) {
      return res.json([]);
    }

    const questionIds = questions.map((q) => q._id);

    // Fetch logs for these questions
    const logs = await ActivityLog.find({ question: { $in: questionIds } })
      .populate('user', 'name className batch')
      .populate('question', 'title subject chapter topic')
      .lean();

    // Compile analytics per question
    const analytics = questions.map((q) => {
      const qLogs = logs.filter((log) => log.question._id.toString() === q._id.toString());

      return {
        questionId: q._id,
        title: q.title,
        subject: q.subject,
        chapter: q.chapter,
        topic: q.topic,
        students: qLogs.map((log) => ({
          studentName: log.user?.name || "Unknown",
          className: log.user?.className || log.studentClass || "N/A",
          batch: log.user?.batch || log.batch || "N/A",
          isCompleted: log.isCompleted,
          totalTimeSpent: log.totalTimeSpent,
          clickedSteps: log.clickedSteps,
        })),
      };
    });

    res.json(analytics);
  } catch (error) {
    console.error("❌ Error in getQuestionAnalytics:", error);
    res.status(500).json({ error: "Server error while fetching question analytics" });
  }
};