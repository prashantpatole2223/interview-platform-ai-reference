import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

/**
 * Standard layout with the navbar for all "normal" pages (dashboard,
 * your rooms, create/join room, profile, home).
 */
const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
