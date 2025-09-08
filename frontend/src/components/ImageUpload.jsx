import { useState } from "react"
import axiosInstance from "../utils/axios";

const ImageUpload = ({ projectId, onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append("image", file);

        try {
            setUploading(true);
            const res = await axiosInstance.post(
                `api/images/${projectId}`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );
            console.log("Upload success:", res.data);
            onUploadSuccess(res.data);
            alert("Image uploaded!");
        } catch (err) {
            console.error("Upload error:", err);
            alert("Upload failed!");
        } finally {
            setUploading(false);
        }
    };
    return (
        <div className="p-4 border rounded-lg bg-white shadow max-w-md">
            <form onSubmit={handleUpload} className="space-y-4">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-emerald-700
                    hover:file:bg-blue-100"
                />

                {preview && (
                    <div className="mt-2">
                        <img
                            src={preview}
                            alt="preview"
                            className="w-full rounded-lg border"
                        />
                    </div>
                )}

                <button
                    type="submit"
                    disabled={uploading}
                    className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                    {uploading ? "Uploading..." : "Upload Image"}
                </button>
            </form>
        </div>
    )
}

export default ImageUpload