import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const features = [
  {
    title: 'Live video interviews',
    description: 'Crystal-clear peer-to-peer video calls powered by WebRTC, right in the browser.',
  },
  {
    title: 'Real-time chat',
    description: 'Share notes, links, and questions instantly with a persistent chat history.',
  },
  {
    title: 'Shareable rooms',
    description: 'Create a room in seconds and invite candidates with a simple code or link.',
  },
];

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col items-center py-12 text-center">
      <span className="mb-4 rounded-full bg-primary-50 px-4 py-1.5 text-sm font-medium text-primary-700">
        Interviews, simplified
      </span>
      <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
        Run great technical interviews from anywhere
      </h1>
      <p className="mt-5 max-w-xl text-lg text-slate-600">
        Create a room, share the link, and hop on a live video call with real-time chat — no
        installs, no hassle.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {isAuthenticated ? (
          <Link
            to="/dashboard"
            className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
          >
            Go to dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/signup"
              className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
            >
              Get started free
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Log in
            </Link>
          </>
        )}
      </div>

      <div className="mt-20 grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm">
            <h3 className="mb-2 text-base font-semibold text-slate-900">{feature.title}</h3>
            <p className="text-sm text-slate-500">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
