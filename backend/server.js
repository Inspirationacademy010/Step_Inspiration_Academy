// import express from 'express';
// import dotenv from 'dotenv';
// import cors from 'cors';
// import morgan from 'morgan';
// import connectDB from './config/db.js';
// import path from 'path';
// import multer from 'multer';
// import fs from 'fs';

// // Routes
// import authRoutes from './routes/authRoutes.js';
// import adminRoutes from './routes/adminRoutes.js';
// import studentRoutes from './routes/studentRoutes.js';
// import questionRoutes from './routes/questionRoutes.js';
// import analyticsRoutes from './routes/analyticsRoutes.js';
// import subjectRoutes from './routes/subjectRoutes.js';
// import chapterRoutes from './routes/chapterRoutes.js';
// import topicRoutes from './routes/topicRoutes.js';

// // Middlewares
// import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
// import adminOnly from './middlewares/adminMiddleware.js';
// import alphaAdminOnly from './middlewares/alphaadminMiddleware.js';
// import protect from './middlewares/authMiddleware.js';


// dotenv.config();

// connectDB();

// const app = express();

// const allowedOrigins = [
//   'http://localhost:3000',
//   'https://inspirationacademy010.web.app',
// ];

// app.use(cors({
//   origin: function (origin, callback) {
//     if (!origin || allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   },
//   credentials: true,
// }));

// app.options('*', cors({
//   origin: allowedOrigins,
//   credentials: true,
// }));

// app.use(express.json());

// if (process.env.NODE_ENV === 'development') {
//   app.use(morgan('dev'));
// }

// const uploadsDir = path.join(path.resolve(), 'uploads');
// if (!fs.existsSync(uploadsDir)) {
//   fs.mkdirSync(uploadsDir);
// }
// app.use('/uploads', express.static(uploadsDir));

// const storage = multer.diskStorage({
//   destination(req, file, cb) {
//     cb(null, uploadsDir);
//   },
//   filename(req, file, cb) {
//     cb(null, Date.now() + path.extname(file.originalname));
//   },
// });
// const upload = multer({ storage });

// app.get('/', (req, res) => {
//   res.send('Welcome to Inspiration Academy API');
// });

// // Middleware to allow admin OR alphaadmin
// const adminOrAlphaAdmin = (req, res, next) => {
//   if (req.user && (req.user.role === 'admin' || req.user.role === 'alphaadmin')) {
//     next();
//   } else {
//     res.status(403).json({ message: 'Access denied. Admins only.' });
//   }
// };

// // API Routes

// app.use('/api/auth', authRoutes);

// // Student routes including student question APIs
// app.use('/api/student', protect, studentRoutes);

// // Admin routes (admin or alphaadmin)
// app.use('/api/admin', protect, (req, res, next) => {
//   if (req.user.role === 'admin' || req.user.role === 'alphaadmin') {
//     return next();
//   }
//   return res.status(403).json({ message: 'Access denied. Admins only.' });
// }, adminRoutes);

// // Question routes - admin only
// app.use('/api/questions', protect, adminOnly, questionRoutes);

// // Analytics routes
// app.use('/api/analytics', protect, analyticsRoutes);

// // Subject routes - GET (admin or alphaadmin), POST (alphaadmin only)
// app.use('/api/alphaadmin/subjects', (req, res, next) => {
//   if (req.method === 'POST') {
//     return protect(req, res, () => {
//       alphaAdminOnly(req, res, next);
//     });
//   }
//   if (req.method === 'GET') {
//     return protect(req, res, () => {
//       adminOrAlphaAdmin(req, res, next);
//     });
//   }
//   next();
// }, subjectRoutes);

// // Chapter routes - same as subjects
// app.use('/api/alphaadmin/chapters', (req, res, next) => {
//   if (req.method === 'POST') {
//     return protect(req, res, () => {
//       alphaAdminOnly(req, res, next);
//     });
//   }
//   if (req.method === 'GET') {
//     return protect(req, res, () => {
//       adminOrAlphaAdmin(req, res, next);
//     });
//   }
//   next();
// }, chapterRoutes);

// // Topic routes - same as subjects and chapters
// app.use('/api/alphaadmin/topics', (req, res, next) => {
//   if (req.method === 'POST') {
//     return protect(req, res, () => {
//       alphaAdminOnly(req, res, next);
//     });
//   }
//   if (req.method === 'GET') {
//     return protect(req, res, () => {
//       adminOrAlphaAdmin(req, res, next);
//     });
//   }
//   next();
// }, topicRoutes);

// // File upload route
// app.post('/api/upload', protect, upload.single('file'), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ message: 'No file uploaded' });
//   }
//   res.json({
//     message: 'File uploaded successfully',
//     filePath: `/uploads/${req.file.filename}`,
//   });
// });

// app.use(notFound);
// app.use(errorHandler);

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
// });
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

import connectDB from './config/db.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import subjectRoutes from './routes/subjectRoutes.js';
import chapterRoutes from './routes/chapterRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js'; // ✅ NEW

// Middlewares
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import adminOnly from './middlewares/adminMiddleware.js';
import alphaAdminOnly from './middlewares/alphaadminMiddleware.js';
import protect from './middlewares/authMiddleware.js';

dotenv.config();
connectDB();

const app = express();

// Allowed origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'https://inspirationacademy010.web.app',
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.options('*', cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Public uploads folder (if needed for other static files)
const uploadsDir = path.join(path.resolve(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

app.get('/', (req, res) => {
  res.send('Welcome to Inspiration Academy API');
});

// Middleware to allow admin OR alphaadmin
const adminOrAlphaAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'alphaadmin')) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admins only.' });
  }
};

// API Routes
app.use('/api/auth', authRoutes);

// Student routes
app.use('/api/student', protect, studentRoutes);

// Admin routes (admin or alphaadmin)
app.use('/api/admin', protect, (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'alphaadmin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Admins only.' });
}, adminRoutes);

// Question routes - admin only
app.use('/api/questions', protect, adminOnly, questionRoutes);

// Analytics routes
app.use('/api/analytics', protect, analyticsRoutes);

// Subject routes - GET (admin or alphaadmin), POST (alphaadmin only)
app.use('/api/alphaadmin/subjects', (req, res, next) => {
  if (req.method === 'POST') {
    return protect(req, res, () => {
      alphaAdminOnly(req, res, next);
    });
  }
  if (req.method === 'GET') {
    return protect(req, res, () => {
      adminOrAlphaAdmin(req, res, next);
    });
  }
  next();
}, subjectRoutes);

// Chapter routes - same as subjects
app.use('/api/alphaadmin/chapters', (req, res, next) => {
  if (req.method === 'POST') {
    return protect(req, res, () => {
      alphaAdminOnly(req, res, next);
    });
  }
  if (req.method === 'GET') {
    return protect(req, res, () => {
      adminOrAlphaAdmin(req, res, next);
    });
  }
  next();
}, chapterRoutes);

// Topic routes - same as subjects and chapters
app.use('/api/alphaadmin/topics', (req, res, next) => {
  if (req.method === 'POST') {
    return protect(req, res, () => {
      alphaAdminOnly(req, res, next);
    });
  }
  if (req.method === 'GET') {
    return protect(req, res, () => {
      adminOrAlphaAdmin(req, res, next);
    });
  }
  next();
}, topicRoutes);

// ✅ New Cloudinary Upload Route (Admin only)
app.use('/api/upload', uploadRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
