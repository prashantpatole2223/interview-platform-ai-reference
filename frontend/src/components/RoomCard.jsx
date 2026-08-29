import { useNavigate } from 'react-router-dom';

const statusStyles = {
  scheduled: 'bg-amber-100 text-amber-700',
  active: 'bg-emerald-100 text-emerald-700',
  ended: 'bg-slate-100 text-slate-500',
};

const RoomCard = ({ room, currentUserId }) => {
  const navigate = useNavigate();
  const isHost = room.host?._id === currentUserId || room.host === currentUserId;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 line-clamp-1">{room.title}</h3>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[room.status]}`}>
            {room.status}
          </span>
        </div>
        {room.description && (
          <p className="mb-3 text-sm text-slate-500 line-clamp-2">{room.description}</p>
        )}
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="rounded bg-slate-100 px-2 py-1 font-mono font-medium text-slate-600">
            {room.code}
          </span>
          <span>{isHost ? 'You are hosting' : `Hosted by ${room.host?.name || 'Unknown'}`}</span>
        </div>
      </div>

      <button
        onClick={() => navigate(`/interview/${room.code}`)}
        disabled={room.status === 'ended'}
        className="mt-4 w-full rounded-lg bg-primary-600 py-2 text-sm font-medium text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        {room.status === 'ended' ? 'Room ended' : 'Enter room'}
      </button>
    </div>
  );
};

export default RoomCard;
