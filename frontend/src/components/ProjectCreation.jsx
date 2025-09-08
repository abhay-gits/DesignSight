import { useState } from "react";
import axios from "axios";
import axiosInstance from "../utils/axios";

export default function ProjectCreation({ onProjectCreated }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setLoading(true);
      const res = await axiosInstance.post("/api/projects", {
        name,
      });
      onProjectCreated(res.data);
      setName("");
    } catch (err) {
      console.error("Error creating project:", err);
      alert("Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 rounded-lg bg-white shadow space-y-4 max-w-md"
    >
      <h2 className="text-lg font-semibold italic">Create New Project</h2>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Project name"
        className="w-full border-emerald-200 border rounded-lg p-2 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-emerald-600 text-white py-2 px-4 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
      >
        {loading ? "Creating..." : "Create Project"}
      </button>
    </form>
  );
}
