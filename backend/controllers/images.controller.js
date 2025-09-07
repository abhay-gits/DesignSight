import Image from "../models/Image.js";
import Project from "../models/Project.js";
import { analyzeImage } from "../services/aiAnalysis.js";

export const uploadImage = async (req, res) => {
  const { projectId } = req.params;
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  const path = req.file.path;
  try {
    const feedback = await analyzeImage(path);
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