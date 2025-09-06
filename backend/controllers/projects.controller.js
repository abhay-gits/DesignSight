import Project from '../models/Project.js';

export const createProject = async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: "Project name is required" });
    }
    try {
        const newProject = await Project.create({ name });
        res.status(201).json(newProject);
    } catch (error) {
        console.log("Error creating project:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
/* get Projects */
export const getProjects = async (req, res) => {
    try {
        const projects = await Project.find().populate('images');
        res.json(projects);
    } catch (error) {
        console.error("Error fetching projects:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};