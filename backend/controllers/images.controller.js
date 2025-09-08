import Image from "../models/Image.js";
import Project from "../models/Project.js";
import { analyzeImage } from "../services/aiAnalysis.js";
import sizeOf from 'image-size';
import fs from 'fs';

export const uploadImage = async (req, res) => {
  const { projectId } = req.params;
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  
  const path = req.file.path;
  
  try {
    // Get image dimensions from the uploaded file
 // Read the file as a buffer first
    const buffer = fs.readFileSync(path);
    const dimensions = sizeOf(buffer);
    
    const width = dimensions.width;
    const height = dimensions.height;
    
    console.log(`Image dimensions: ${width}x${height}`);
    
    // Pass dimensions to your AI analysis function
    const feedback = await analyzeImage(path, width, height);
    
    console.log("Upload image called");
    
    const newImage = new Image({
      filename: req.file.filename,
      path: req.file.path,
      project: projectId,
      feedbackItems: feedback,
    });
    
    await newImage.save();
    
    const project = await Project.findById(projectId);
    if (project) {
      project.images.push(newImage._id);
      await project.save();
    }
    
    res.status(201).json(newImage);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: "Failed to upload image" });
  }
};

export const getImagesByProject = async (req, res) => {
  const { projectId } = req.params;
  try {
    const images = await Image.find({ project: projectId });
    res.status(200).json(images);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve images" });
  }
};

export const getImageById = async (req, res) => {
  const { imageId } = req.params;
  console.log("Get image by ID called with ID:", imageId);
  try {
    const image = await Image.findById(imageId);
    if (!image) {
      return res.status(404).json({ error: "Image not found" });
    }
    res.status(200).json(image);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve image" });
  }
};