import React, { useEffect, useState } from 'react';
import { tasksAPI } from '../../services/api';

const StatCard = ({ label, value, color, icon }) => (
  <div className="glass" style={{ ...styles.card, borderTop: `2px solid ${color}` }}>
    <div style={styles.icon}>{icon}</div>
    <div style={{ ...styles.value, color }}>{value ?? '—'}</div>
    <div style={styles.label}>{label}</div>
  </div>
);

const StatsCards = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    tasksAPI.stats()
      .then(r => setStats(r.data.data.stats))
      .catch(() => {});
  }, []);

  return (
    <div style={styles.grid}>
      <StatCard label="Total Tasks"    value={stats?.total}       color="var(--accent2)"  icon="📋" />
      <StatCard label="Pending"        value={stats?.pending}     color="var(--warning)"  icon="⏳" />
      <StatCard label="In Progress"    value={stats?.in_progress} color="var(--accent3)"  icon="⚙️" />
      <StatCard label="Completed"      value={stats?.completed}   color="var(--success)"  icon="✅" />
    </div>
  );
};

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 },
  card: { padding: '24px 20px', borderRadius: 'var(--radius-md)' },
  icon: { fontSize: 28, marginBottom: 12 },
  value: { fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, lineHeight: 1, marginBottom: 6 },
  label: { color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' },
};

export default StatsCards;
