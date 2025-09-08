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
            src={`http://localhost:3000/${img.path}`}
            alt={img.filename}
            className="w-full rounded border"
            />
            </Link>
          {/* <div className="mt-2">
            <h3 className="font-semibold">AI Feedback:</h3>
            <ul className="list-disc list-inside text-sm text-gray-700">
              {img.feedbackItems.map((f, i) => (
                <li key={i}>
                  <span className="font-medium">{f.severity.toUpperCase()}</span>
                  : {f.text}
                </li>
              ))}
            </ul>
          </div> */}
        </div>
      ))}
    </div>
  );
}
