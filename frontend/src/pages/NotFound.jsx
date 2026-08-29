import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <p className="text-6xl font-extrabold text-primary-600">404</p>
    <h1 className="mt-4 text-xl font-bold text-slate-900">Page not found</h1>
    <p className="mt-2 text-sm text-slate-500">The page you&apos;re looking for doesn&apos;t exist.</p>
    <Link
      to="/"
      className="mt-6 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
    >
      Go home
    </Link>
  </div>
);

export default NotFound;
