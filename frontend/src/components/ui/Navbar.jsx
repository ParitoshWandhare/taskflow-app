import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/tasks', label: 'Tasks' },
    ...(user?.role === 'admin' ? [{ to: '/users', label: 'Users' }] : []),
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Brand */}
        <Link to="/dashboard" style={styles.brand}>
          <span style={styles.brandIcon}>⚡</span>
          <span style={styles.brandText}>TaskFlow</span>
        </Link>

        {/* Links */}
        <div style={styles.links}>
          {navLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              style={{
                ...styles.link,
                ...(location.pathname.startsWith(l.to) ? styles.linkActive : {}),
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* User info + logout */}
        <div style={styles.right}>
          <div style={styles.userChip}>
            <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user?.name}</span>
              <span style={styles.userRole}>{user?.role}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(10,10,26,0.7)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom: '1px solid var(--glass-border)',
  },
  inner: {
    maxWidth: 1280, margin: '0 auto',
    padding: '0 24px',
    height: 64,
    display: 'flex', alignItems: 'center', gap: 32,
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 8,
    textDecoration: 'none', flexShrink: 0,
  },
  brandIcon: { fontSize: 22 },
  brandText: {
    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18,
    background: 'linear-gradient(135deg, var(--accent), var(--accent3))',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  links: { display: 'flex', gap: 4, flex: 1 },
  link: {
    fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14,
    color: 'var(--text-secondary)', textDecoration: 'none',
    padding: '6px 14px', borderRadius: 8,
    transition: 'all var(--transition)',
  },
  linkActive: { color: 'var(--accent2)', background: 'var(--glass-active)' },
  right: { display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 },
  userChip: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: '#fff',
    flexShrink: 0,
  },
  userInfo: { display: 'flex', flexDirection: 'column', gap: 1 },
  userName: { fontWeight: 600, fontSize: 13, lineHeight: 1 },
  userRole: {
    fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize',
    fontFamily: 'var(--font-display)', letterSpacing: '0.05em',
  },
};

export default Navbar;
