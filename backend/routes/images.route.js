import express from 'express';
import { uploadImage } from '../controllers/images.controller.js';
const router = express.Router();

router.post('/:projectId', uploadImage);

export default router;