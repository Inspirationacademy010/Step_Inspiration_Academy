// deleteAllStudents.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js'; // adjust the path if needed

dotenv.config(); // Load .env variables

const deleteAllStudents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const result = await User.deleteMany({ role: 'student' });

    console.log(`✅ Deleted ${result.deletedCount} students from the database.`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error deleting students:', error);
    process.exit(1);
  }
};

deleteAllStudents();
