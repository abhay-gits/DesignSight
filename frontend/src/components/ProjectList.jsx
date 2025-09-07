export default function ProjectList({ projects, onSelect }) {
  return (
    <div className="space-y-2 mt-6">
      {projects.length === 0 ? (
        <p className="text-gray-500">No projects yet.</p>
      ) : (
        <ul className="space-y-2">
          {projects.map((p) => (
            <li
              key={p._id}
              onClick={() => onSelect(p)}
              className="p-3 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200"
            >
              {p.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
