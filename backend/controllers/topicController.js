import Topic from "../models/Topic.js";

// Add Topic (AlphaAdmin only)
export const addTopic = async (req, res) => {
  try {
    const { name, chapterId } = req.body;

    if (!name || !chapterId) {
      return res.status(400).json({ message: "Name and chapterId are required" });
    }

    // Check if topic already exists for this chapter
    const exists = await Topic.findOne({ name, chapterId });
    if (exists) {
      return res.status(400).json({ message: "Topic already exists for this chapter" });
    }

    // Save with correct field name
    const topic = await Topic.create({ name, chapterId });
    res.status(201).json(topic);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Topics by chapterId (anyone can use)
export const getTopicsByChapter = async (req, res) => {
  try {
    const { chapterId } = req.query; // ✅ now matches schema

    if (!chapterId) {
      return res.status(400).json({ message: "chapterId query parameter is required" });
    }

    const topics = await Topic.find({ chapterId });
    res.json(topics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
