import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";

const roles = ["Designer", "Reviewer", "Product Manager", "Developer"];
const severityStyles = {
  high: {
    border: "border-red-500",
    bg: "bg-red-500/10",
    badge: "bg-red-500",
  },
  medium: {
    border: "border-yellow-500",
    bg: "bg-yellow-500/10",
    badge: "bg-yellow-500",
  },
  low: {
    border: "border-green-500",
    bg: "bg-green-500/10",
    badge: "bg-green-500",
  },
  default: {
    border: "border-gray-500",
    bg: "bg-gray-500/10",
    badge: "bg-gray-500",
  },
};


const FeedbackViewer = ({ feedback }) => {
  const imgRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [selectedRole, setSelectedRole] = useState("All");

  const { imageId } = useParams();

  // track image size to place feedback
  useEffect(() => {
    if (imgRef.current) {
      setDimensions({
        width: imgRef.current.offsetWidth,
        height: imgRef.current.offsetHeight,
      });
    }
  }, [imageId]);

  // filter feedback by selected role
  const filteredFeedback =
    selectedRole === "All"
      ? feedback
      : feedback.filter((item) => item.roleTags?.includes(selectedRole));

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Left: Image + overlays */}
      <div className="relative inline-block">
        <img
          ref={imgRef}
          src={`http://localhost:3000/uploads/${imageId}`}
          alt="Uploaded design"
          className="max-w-full rounded-lg shadow"
        />

        {filteredFeedback?.map((item, idx) => {
          const left = item.x * dimensions.width;
          const top = item.y * dimensions.height;
          const width = item.w * dimensions.width;
          const height = item.h * dimensions.height;

          const color = severityStyles[item.severity] || severityStyles["default"];

          return (
            <div
              key={idx}
              className={`absolute border-2 ${color.border} ${color.bg}` }
              style={{ left, top, width, height }}
              title={item.message}
            >
              <span
                className={`absolute bottom-0 right-0 ${color.badge} text-white text-xs px-1 rounded-br`}
              >
                {item.severity?.toUpperCase()}
              </span>
              <p className="absolute top-0 left-0 bg-white text-black text-xs px-1 rounded-br">
                {item.message}
              </p>
              <p className="absolute bottom-0 left-0 bg-white text-black text-xs px-1 rounded-tr">
                {item.roleTags?.join(", ") || "Unknown Role"}
              </p>
            </div>
          );
        })}
      </div>

      {/* Right: Feedback list + filters */}
      <div className="flex-1">
        <div className="mb-4">
          <label className="font-semibold mr-2">Filter by Role:</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="border rounded px-2 py-1"
          > 
            <option value="All">All</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <ul className="space-y-3">
          {filteredFeedback?.map((item, idx) => (
            <li
              key={idx}
              className="p-3 border rounded-lg shadow-sm bg-white"
            >
              <p className="font-semibold">{item.message}</p>
              <p className="text-sm text-gray-600">
                Severity: <span className="capitalize">{item.severity}</span>
              </p>
              <p className="text-sm text-gray-600">
                Coords: x={item.x}, y={item.y}, w={item.w}, h={item.h}
              </p>
              <p className="text-sm text-gray-600">
                Roles: {item.roleTags?.join(", ") || "None"}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default FeedbackViewer;
