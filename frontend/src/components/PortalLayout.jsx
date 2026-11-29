import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/apiClient';

export default function PortalLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [behindCount, setBehindCount] = useState(0);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    apiFetch('/subjects')
      .then((subs) => setBehindCount(subs.filter((s) => s.isBehindSchedule).length))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: '⌂' },
    { to: '/subjects', label: 'My Subjects', icon: '📖' },
    { to: '/revision', label: 'Revision Tracker', icon: '✔' },
    { to: '/reports', label: 'Progress Report', icon: '📊' },
    ...(user?.role === 'hod'
      ? [
          { to: '/manage-syllabus', label: 'Manage Subjects', sub: '(HOD)', icon: '🛡' },
          { to: '/members', label: 'Team & Seats', sub: '(HOD)', icon: '🏛' },
        ]
      : []),
    ...(user?.role === 'teacher' || user?.role === 'hod'
      ? [{ to: '/subjects', label: 'Mark Coverage', sub: '(Teacher)', icon: '📅' }]
      : []),
  ];

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'A';

  return (
    <div className="st-shell">
      <aside className="st-sidebar">
        <div className="st-brand" onClick={() => navigate('/dashboard')}>
          <div className="st-cap-icon">🎓</div>
          <div>
            <div className="st-brand-title">SyllabusTrack</div>
            <div className="st-brand-tagline">Track • Plan • Revise</div>
          </div>
        </div>

        <nav className="st-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) => `st-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="st-nav-ico">{item.icon}</span>
              <span className="st-nav-text">
                {item.label}
                {item.sub && <small className="st-nav-sub">{item.sub}</small>}
              </span>
            </NavLink>
          ))}

          <button type="button" onClick={handleLogout} className="st-nav-link st-logout-btn">
            <span className="st-nav-ico">↪</span>
            <span>Logout</span>
          </button>
        </nav>

        <div className="st-sidebar-promo">
          <div className="st-books-stack">📚🎓</div>
          <div className="st-promo-text">
            Track Every Topic,
            <br />
            Ace Every Exam.
          </div>
          <div className="st-promo-underline" />
        </div>
      </aside>

      <div className="st-main">
        <header className="st-topbar">
          <div />
          <div className="st-topbar-actions">
            <button
              type="button"
              className="st-theme-btn"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            <button
              type="button"
              className="st-bell-btn"
              title="Behind Schedule Alerts"
              onClick={() => navigate('/subjects')}
            >
              🔔
              {behindCount > 0 && <span className="st-bell-badge">{behindCount}</span>}
            </button>

            <div className="st-profile-chip" onClick={() => navigate('/profile')}>
              <div className="st-avatar">{initial}</div>
              <div className="st-profile-info">
                <span className="st-profile-name">{user?.name}</span>
                <span className="st-role-pill">
                  {user?.instituteCode || 'DEFAULT'} •{' '}
                  {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Student'} ▾
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="st-content">{children}</main>
      </div>
    </div>
  );
}