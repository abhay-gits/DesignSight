export default function ProjectList({ projects, onSelect }) {
  const items = Array.isArray(projects) ? projects : [];
  return (
    <div className="space-y-2 mt-6">
      {items.length === 0 ? (
        <p className="text-gray-500">No projects yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((p) => (
            <li
              key={p._id}
              onClick={() => onSelect(p)}
              className="p-3 bg-emerald-100 rounded-lg cursor-pointer hover:bg-emerald-200"
            >
              {p.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
