import Chapter from "../models/Chapter.js";

// Add Chapter (AlphaAdmin only)
export const addChapter = async (req, res) => {
  try {
    const { name, subjectId } = req.body;

    if (!name || !subjectId) {
      return res.status(400).json({ message: "name and subjectId are required" });
    }

    const newChapter = new Chapter({ name, subjectId });
    await newChapter.save();

    res.status(201).json(newChapter);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Chapters by subjectId (anyone can use)
export const getChaptersBySubject = async (req, res) => {
  try {
    const { subjectId } = req.query; // ✅ now expecting subjectId in query

    if (!subjectId) {
      return res.status(400).json({ message: "subjectId query parameter is required" });
    }

    const chapters = await Chapter.find({ subjectId });
    res.json(chapters);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
