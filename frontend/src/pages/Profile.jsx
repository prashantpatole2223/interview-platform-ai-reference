import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Your profile</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white"
            style={{ backgroundColor: user?.avatarColor || '#6366F1' }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{user?.name}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <dl className="mt-8 divide-y divide-slate-100 border-t border-slate-100">
          <div className="flex justify-between py-3">
            <dt className="text-sm text-slate-500">Role</dt>
            <dd className="text-sm font-medium capitalize text-slate-900">{user?.role}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-sm text-slate-500">Member since</dt>
            <dd className="text-sm font-medium text-slate-900">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export default Profile;
