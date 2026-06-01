import React, { useEffect, useState } from 'react';
import Navbar from '../components/ui/Navbar';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    usersAPI.list({ page, limit: 20 })
      .then(res => {
        setUsers(res.data.data.users);
        setPagination(res.data.data.pagination);
      })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <>
      <Navbar />
      <main style={styles.main}>
        <div style={styles.inner} className="fade-in">
          <div>
            <h1 className="page-title">Users</h1>
            <p style={styles.subtitle}>{pagination.total} registered users</p>
          </div>

          {loading ? (
            <div style={styles.center}>
              <div className="spin" style={styles.spinner} />
            </div>
          ) : (
            <div className="glass" style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['Name', 'Email', 'Role', 'Joined'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.nameCell}>
                          <div style={styles.avatar}>{u.name?.[0]?.toUpperCase()}</div>
                          <span>{u.name}</span>
                        </div>
                      </td>
                      <td style={{ ...styles.td, color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.roleBadge, ...(u.role === 'admin' ? styles.adminBadge : styles.userBadge) }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ ...styles.td, color: 'var(--text-muted)', fontSize: 13 }}>
                        {new Date(u.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div style={styles.pagination}>
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={styles.pageInfo}>Page {page} of {pagination.totalPages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

const styles = {
  main: { minHeight: 'calc(100vh - 64px)', padding: '40px 24px', position: 'relative', zIndex: 1 },
  inner: { maxWidth: 1280, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 },
  center: { display: 'flex', justifyContent: 'center', padding: 80 },
  spinner: { width: 40, height: 40, border: '3px solid var(--glass-border)', borderTopColor: 'var(--accent)', borderRadius: '50%' },
  tableWrap: { padding: '0', overflow: 'hidden', borderRadius: 'var(--radius-md)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '14px 20px', textAlign: 'left',
    fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700,
    color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em',
    borderBottom: '1px solid var(--glass-border)',
  },
  tr: { transition: 'background var(--transition)', borderBottom: '1px solid rgba(255,255,255,0.04)' },
  td: { padding: '16px 20px', fontSize: 14, verticalAlign: 'middle' },
  nameCell: { display: 'flex', alignItems: 'center', gap: 12 },
  avatar: {
    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff',
  },
  roleBadge: {
    display: 'inline-block', padding: '3px 10px', borderRadius: 999,
    fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-display)',
    textTransform: 'capitalize',
  },
  adminBadge: { background: 'rgba(124,111,247,0.2)', color: 'var(--accent2)', border: '1px solid rgba(124,111,247,0.3)' },
  userBadge: { background: 'rgba(255,255,255,0.07)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 },
  pageInfo: { color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'var(--font-display)', fontWeight: 600 },
};

export default Users;
