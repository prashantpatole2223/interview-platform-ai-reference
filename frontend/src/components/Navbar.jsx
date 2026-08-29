import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white font-bold">
            IH
          </div>
          <span className="text-lg font-bold text-slate-900">InterviewHub</span>
        </Link>

        <div className="hidden items-center gap-6 sm:flex">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                Dashboard
              </Link>
              <Link to="/rooms" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                Your Rooms
              </Link>
              <Link to="/profile" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                Profile
              </Link>
              <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: user?.avatarColor || '#6366F1' }}
                >
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-slate-600 hover:text-red-600"
                >
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 sm:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
          </svg>
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-600">
                  Dashboard
                </Link>
                <Link to="/rooms" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-600">
                  Your Rooms
                </Link>
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-600">
                  Profile
                </Link>
                <button onClick={handleLogout} className="text-left text-sm font-medium text-red-600">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-600">
                  Log in
                </Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-primary-600">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
