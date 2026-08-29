const ParticipantsList = ({ participants }) => {
  if (!participants || participants.length === 0) {
    return <p className="p-4 text-sm text-slate-400">No one else is here yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-2 p-3">
      {participants.map((p) => (
        <li key={p.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: p.avatarColor || '#6366F1' }}
          >
            {p.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm font-medium text-slate-700">{p.name}</span>
        </li>
      ))}
    </ul>
  );
};

export default ParticipantsList;
