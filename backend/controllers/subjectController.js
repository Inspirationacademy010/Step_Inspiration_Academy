import Subject from "../models/Subject.js";

// Add a subject
export const addSubject = async (req, res) => {
  try {
    const { name, className } = req.body;

    if (!name || !className) {
      return res.status(400).json({ message: "Name and className are required" });
    }

    const newSubject = new Subject({ name, className });
    await newSubject.save();

    res.status(201).json(newSubject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get subjects by className from query param
export const getSubjectsByClass = async (req, res) => {
  try {
    const { className } = req.query; // fetch from query param
    if (!className) {
      return res.status(400).json({ message: "className query param is required" });
    }

    const subjects = await Subject.find({ className });
    res.json(subjects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
