import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';

export default function Layout() {
  const home = useLocation().pathname === '/';
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className={home ? 'flex-1' : 'wrap interior flex-1'}>
        <Outlet />
      </main>
      <footer className="border-t border-line bg-surface">
        <p className="wrap py-5 text-sm text-ink-soft">
          BookEasy · Appointments for local clinics and salons
        </p>
      </footer>
    </div>
  );
}
