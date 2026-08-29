import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getMyRooms } from '../services/roomService';
import RoomCard from '../components/RoomCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Dashboard = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRooms = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyRooms();
      setRooms(data);
    } catch (err) {
      setError('Could not load your rooms right now.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const activeRooms = rooms.filter((r) => r.status !== 'ended').slice(0, 3);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-sm text-slate-500">Here&apos;s what&apos;s happening with your interviews.</p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total rooms</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{rooms.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active rooms</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {rooms.filter((r) => r.status === 'active').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Your role</p>
          <p className="mt-1 text-2xl font-bold capitalize text-slate-900">{user?.role}</p>
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          to="/rooms/create"
          className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          + Create room
        </Link>
        <Link
          to="/rooms/join"
          className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Join with code
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Recent rooms</h2>
        <Link to="/rooms" className="text-sm font-medium text-primary-600 hover:underline">
          View all
        </Link>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <LoadingSpinner label="Loading your rooms..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadRooms} />
        ) : activeRooms.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-500">You don&apos;t have any rooms yet.</p>
            <Link to="/rooms/create" className="mt-2 inline-block text-sm font-semibold text-primary-600 hover:underline">
              Create your first room
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeRooms.map((room) => (
              <RoomCard key={room._id} room={room} currentUserId={user?.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
