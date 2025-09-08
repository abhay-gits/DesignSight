import { Link } from "react-router-dom";

export default function ImageGallery({ images }) {
  if (images.length === 0) {
    return <p className="text-gray-500 mt-4">No images uploaded yet.</p>;
  }

  return (
    <div className="grid md:grid-cols-2 gap-6 mt-6">
      {images.map((img) => (
        <div key={img._id} className="bg-emerald-50 p-4 shadow rounded-lg">
         <Link to={`/${img._id}`}>
          <img
            src={`${import.meta.env.VITE_API_BASE_URL}/${img.path}`}
            alt={img.filename}
            className="w-full rounded border"
            />
            </Link>
        </div>
      ))}
    </div>
  );
}
