import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    images:[{ type: mongoose.Schema.Types.ObjectId, ref: "Image" }],
}, { timestamps: true });

export default mongoose.model("Project", ProjectSchema);