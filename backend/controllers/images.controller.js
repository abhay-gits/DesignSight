import Image from "../models/Image.js";
import Project from "../models/Project.js";

export const uploadImage = async (req, res) => {
  const { projectId } = req.params;
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  try {
    const newImage = new Image({
      filename: req.file.filename,
      path: req.file.path,
      project: projectId,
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