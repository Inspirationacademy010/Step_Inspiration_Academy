import express from "express";
import { addTopic, getTopicsByChapter } from "../controllers/topicController.js";
import protect from "../middlewares/authMiddleware.js";
import alphaAdminOnly from "../middlewares/alphaadminMiddleware.js";

const router = express.Router();

// POST: Only alphaadmins can add topics
router.post("/", protect, alphaAdminOnly, addTopic);

// GET: Get topics by chapterId (query param)
router.get("/", getTopicsByChapter);

export default router;
