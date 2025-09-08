import express from 'express';
import upload from '../utils/multer.js';
import { getImageById, getImagesByProject, uploadImage } from '../controllers/images.controller.js';
const router = express.Router();

router.post('/:projectId',upload.single('image'), uploadImage);
router.get('/:projectId', getImagesByProject);
router.get('/get/:imageId', getImageById);

export default router;