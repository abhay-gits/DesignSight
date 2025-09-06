import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import projectsRoute from './routes/projects.route.js';
import imagesRoute from './routes/images.route.js';
import connectDb from './db/connectDb.js';
import upload from './utils/multer.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json("Hello from the backend!");
});
app.use('/api/projects', projectsRoute);
app.use('/api/images', upload.single('image'), imagesRoute);
app.use('/uploads', express.static('uploads'));

app.listen(PORT, () => {
  try {
    connectDb();
  } catch (error) {
    console.error("Failed to connect to the database:", error);
  }
  console.log(`Server is running on port ${PORT}`);
});