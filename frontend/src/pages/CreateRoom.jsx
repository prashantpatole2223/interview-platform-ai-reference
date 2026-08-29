import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom } from '../services/roomService';

const CreateRoom = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', description: '', scheduledAt: '' });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const room = await createRoom(formData);
      setCreatedRoom(room);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create room, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const roomLink = createdRoom ? `${window.location.origin}/interview/${createdRoom.code}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(roomLink);
  };

  if (createdRoom) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Room created!</h2>
        <p className="mt-1 text-sm text-slate-500">Share this code or link with your candidate.</p>

        <div className="mt-6 rounded-lg bg-slate-50 px-4 py-3">
          <p className="font-mono text-2xl font-bold tracking-wider text-primary-700">{createdRoom.code}</p>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
          <input readOnly value={roomLink} className="flex-1 truncate bg-transparent text-sm text-slate-600 outline-none" />
          <button onClick={copyLink} className="shrink-0 text-sm font-medium text-primary-600 hover:underline">
            Copy
          </button>
        </div>

        <button
          onClick={() => navigate(`/interview/${createdRoom.code}`)}
          className="mt-6 w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          Enter room now
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-2 w-full rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-1 text-xl font-bold text-slate-900">Create an interview room</h2>
      <p className="mb-6 text-sm text-slate-500">
        You&apos;ll be the host. A unique room code will be generated automatically.
      </p>

      {error && (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Room title</label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="Frontend Engineer - Round 1"
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Description (optional)</label>
          <textarea
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="A few notes about this interview..."
            className="w-full resize-none rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Scheduled time (optional)</label>
          <input
            type="datetime-local"
            name="scheduledAt"
            value={formData.scheduledAt}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Creating...' : 'Create room'}
        </button>
      </form>
    </div>
  );
};

export default CreateRoom;
