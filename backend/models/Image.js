import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema(
  {
    oriSize: { width: Number, height: Number },
    imageSize: { width: Number, height: Number },
    text: { type: String, required: true },
    coords: { x: Number, y: Number, width: Number, height: Number },
    severity: { type: String, enum: ["low", "medium", "high"], default: "low" },
    roleTags: [String],
  },
  { id: false }
);

const ImageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    path: { type: String, required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    feedbackItems: [FeedbackSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Image", ImageSchema);
