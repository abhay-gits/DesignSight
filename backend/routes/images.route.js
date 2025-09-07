import express from 'express';
import { getImagesByProject, uploadImage } from '../controllers/images.controller.js';
const router = express.Router();

router.post('/:projectId', uploadImage);
router.get('/:projectId', getImagesByProject);

export default router;