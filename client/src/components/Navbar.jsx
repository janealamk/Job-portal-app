import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `rounded-full px-3 py-1.5 text-sm ${isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:text-white'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  const seekerLinks = [
    { to: '/seeker', label: 'Recommended' },
    { to: '/jobs', label: 'Browse' },
    { to: '/seeker/applications', label: 'Applications' },
    { to: '/seeker/interviews', label: 'Interviews' },
    { to: '/seeker/profile', label: 'Profile' },
  ];
  const employerLinks = [
    { to: '/employer', label: 'Overview' },
    { to: '/employer/jobs', label: 'Jobs' },
    { to: '/employer/interviews', label: 'Interviews' },
    { to: '/employer/analytics', label: 'Analytics' },
    { to: '/employer/company', label: 'Company' },
  ];
  const adminLinks = [
    { to: '/admin', label: 'Overview' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/jobs', label: 'Jobs' },
  ];

  const links =
    user?.role === 'seeker' ? seekerLinks : user?.role === 'employer' ? employerLinks : user?.role === 'admin' ? adminLinks : [];

  return (
    <header className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-sage text-white">
            <Briefcase size={18} />
          </span>
          Hireline
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {!user && (
            <>
              <NavLink to="/jobs" className={linkClass}>
                Jobs
              </NavLink>
            </>
          )}
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/seeker' || l.to === '/employer' || l.to === '/admin'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="hidden text-sm text-white/70 sm:block">{user.name}</span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10"
              >
                <LogOut size={14} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-3 py-1.5 text-sm text-white/80 hover:text-white">
                Log in
              </Link>
              <Link to="/register" className="rounded-full bg-sage px-3 py-1.5 text-sm font-medium hover:bg-sage-dark">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 md:hidden">
          {!user && (
            <NavLink to="/jobs" className={linkClass} onClick={() => setOpen(false)}>
              Jobs
            </NavLink>
          )}
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <button type="button" onClick={onLogout} className="rounded-full px-3 py-1.5 text-left text-sm text-white/80">
              Log out
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass} onClick={() => setOpen(false)}>
                Join
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  );
}
