// import mongoose from 'mongoose';
// import Question from './models/Question.js'; // adjust path accordingly

// async function listAllSubjects() {
//   try {
//     const topics = await Question.distinct('chapter');
//     console.log('topics in DB:', topics);
//   } catch (error) {
//     console.error('Error fetching subjects:', error);
//   }
// }

// async function main() {
//   try {
//     await mongoose.connect('mongodb+srv://linubu511:PzwMXwBXzh5SgdcC@cluster0.wsosq1u.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0', {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     });
//     console.log('MongoDB connected');

//     await listAllSubjects();

//     await mongoose.disconnect();
//     console.log('MongoDB disconnected');
//   } catch (error) {
//     console.error('Connection error:', error);
//   }
// }

// main();


// // import mongoose from 'mongoose';
// // import Question from './models/Question.js'; // fix this path!

// // async function trimSubjects() {
// //   const questions = await Question.find({});

// //   for (const q of questions) {
// //     const trimmed = q.topic.trim();
// //     if (trimmed !== q.topic) {
// //       q.topic = trimmed;
// //       await q.save();
// //       console.log(`Trimmed topic for question ${q._id}`);
// //     }
// //   }
// // }

// // async function main() {
// //   try {
// //     await mongoose.connect('mongodb+srv://linubu511:PzwMXwBXzh5SgdcC@cluster0.wsosq1u.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0');
// //     console.log('Connected to MongoDB');

// //     await trimSubjects();

// //     await mongoose.disconnect();
// //     console.log('Disconnected from MongoDB');
// //   } catch (error) {
// //     console.error('Error:', error);
// //   }
// // }

// // main();



import mongoose from 'mongoose';
import fs from 'fs';
import Question from './models/Question.js';  // adjust path if needed
import Subject from './models/Subject.js';
import Chapter from './models/Chapter.js';
import Topic from './models/Topic.js';
// Replace with your MongoDB connection string
const MONGODB_URI = 'mongodb+srv://linubu511:PzwMXwBXzh5SgdcC@cluster0.wsosq1u.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
async function fetchAndSaveQuestions() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const questions = await Question.find({}).lean();

    fs.writeFileSync('questions.txt', JSON.stringify(questions, null, 2));
    console.log(`Saved ${questions.length} questions to questions.txt`);

    await mongoose.disconnect();
  } catch (err) {
    console.error('Error fetching or saving questions:', err);
  }
}

fetchAndSaveQuestions();