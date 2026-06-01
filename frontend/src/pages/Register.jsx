import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome aboard.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.orb1} />
      <div style={styles.orb2} />

      <div className="glass fade-in" style={styles.card}>
        <div style={styles.logoRow}>
          <div style={styles.logo}>⚡</div>
          <span style={styles.logoText}>TaskFlow</span>
        </div>

        <h1 style={styles.title}>Create account</h1>
        <p style={styles.subtitle}>Start managing your work with clarity.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="field">
            <label>Full name</label>
            <input className="input" type="text" name="name" placeholder="Alice Smith"
              value={form.name} onChange={handleChange} required autoComplete="name" />
          </div>

          <div className="field">
            <label>Email</label>
            <input className="input" type="email" name="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} required autoComplete="email" />
          </div>

          <div className="field">
            <label>Password</label>
            <input className="input" type="password" name="password" placeholder="Min 8 chars, 1 uppercase, 1 number"
              value={form.password} onChange={handleChange} required autoComplete="new-password" />
          </div>

          <div className="field">
            <label>Role</label>
            <select className="input" name="role" value={form.role} onChange={handleChange}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 4 }}>
            {loading && <span className="spin" style={styles.spinner} />}
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', padding: 24, position: 'relative', zIndex: 1,
  },
  orb1: {
    position: 'fixed', top: '-15%', left: '-10%', width: 500, height: 500,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(167,139,250,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  orb2: {
    position: 'fixed', bottom: '-20%', right: '-8%', width: 420, height: 420,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(56,189,248,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  card: { width: '100%', maxWidth: 440, padding: '44px 40px', position: 'relative', zIndex: 1 },
  logoRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 },
  logo: { fontSize: 28 },
  logoText: {
    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
    background: 'linear-gradient(135deg, var(--accent), var(--accent3))',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  title: { fontSize: 30, fontWeight: 800, marginBottom: 6 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 15, marginBottom: 32 },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  footer: { textAlign: 'center', marginTop: 28, color: 'var(--text-secondary)', fontSize: 14 },
  link: { color: 'var(--accent2)', textDecoration: 'none', fontWeight: 600 },
  spinner: { width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' },
};

export default Register;
