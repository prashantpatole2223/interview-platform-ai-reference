import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { joinRoomByCode } from '../services/roomService';

const JoinRoom = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const room = await joinRoomByCode(code);
      navigate(`/interview/${room.code}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not join room, please check the code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-1 text-xl font-bold text-slate-900">Join an interview room</h2>
      <p className="mb-6 text-sm text-slate-500">Enter the room code your interviewer shared with you.</p>

      {error && (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Room code</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ABC-1234"
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-center font-mono text-lg tracking-wider outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !code.trim()}
          className="mt-2 rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Joining...' : 'Join room'}
        </button>
      </form>
    </div>
  );
};

export default JoinRoom;
