import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/ui/Navbar';
import StatsCards from '../components/dashboard/StatsCards';

const QuickCard = ({ to, icon, label, desc }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <div className="glass glass-hover" style={styles.quickCard}>
      <span style={{ fontSize: 28 }}>{icon}</span>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{desc}</span>
    </div>
  </Link>
);

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <main style={styles.main}>
        <div className="fade-in" style={styles.inner}>
          <div style={styles.greeting}>
            <h1 className="page-title">
              Good to see you,<br />{user?.name?.split(' ')[0]} 
            </h1>
            <Link to="/tasks" className="btn btn-primary">+ New task</Link>
          </div>

          <section>
            <h2 style={styles.sectionTitle}>Overview</h2>
            <StatsCards />
          </section>

          <section>
            <h2 style={styles.sectionTitle}>Quick actions</h2>
            <div style={styles.quickActions}>
              <QuickCard to="/tasks" icon="📋" label="All tasks" desc="View and manage your task list" />
              <QuickCard to="/tasks?status=in_progress" icon="⚙️" label="In Progress" desc="Tasks currently being worked on" />
              <QuickCard to="/tasks?status=pending" icon="⏳" label="Pending" desc="Tasks waiting to be started" />
              {user?.role === 'admin' && (
                <QuickCard to="/users" icon="👥" label="Manage Users" desc="Admin: view all registered users" />
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
};

const styles = {
  main: { minHeight: 'calc(100vh - 64px)', padding: '40px 24px', position: 'relative', zIndex: 1 },
  inner: { maxWidth: 1280, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 40 },
  greeting: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' },
  sectionTitle: {
    fontSize: 12, fontWeight: 700, color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16,
    fontFamily: 'var(--font-display)',
  },
  quickActions: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 },
  quickCard: {
    padding: '24px 20px', borderRadius: 'var(--radius-md)',
    display: 'flex', flexDirection: 'column', gap: 8, cursor: 'pointer',
  },
};

export default Dashboard;
