import express from "express";
import { addSubject, getSubjectsByClass } from "../controllers/subjectController.js";
import protect from "../middlewares/authMiddleware.js";
import alphaAdminOnly from "../middlewares/alphaadminMiddleware.js";

const router = express.Router();

// POST: Only alphaadmins can add subjects
router.post("/", protect, alphaAdminOnly, addSubject);

// GET: Subjects by className via query param (e.g., /alphaadmin/subjects?className=10th)
router.get("/", protect, getSubjectsByClass);

export default router;
