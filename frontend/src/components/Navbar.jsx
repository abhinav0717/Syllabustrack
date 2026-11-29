import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-brand">
          <span className="brand-icon">ST</span>
          <div>
            <span className="brand-title">SyllabusTrack</span>
            <span className="brand-sub">Academic Coverage & Revision Portal</span>
          </div>
        </Link>

        <div className="nav-links">
          {user ? (
            <>
              <div className="user-pill">
                <span className="avatar-circle">{user.name.charAt(0).toUpperCase()}</span>
                <div className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className={`role-tag role-${user.role}`}>{user.role.toUpperCase()}</span>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-ghost">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link-item">Sign In</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}