import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/ui/Navbar';
import TaskCard from '../components/tasks/TaskCard';
import TaskModal from '../components/tasks/TaskModal';
import { tasksAPI } from '../services/api';

const STATUSES = ['', 'pending', 'in_progress', 'completed'];
const PRIORITIES = ['', 'low', 'medium', 'high'];

const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const page = parseInt(searchParams.get('page')) || 1;

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (status) params.status = status;
      if (priority) params.priority = priority;
      const res = await tasksAPI.list(params);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, status, priority]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const setParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const setPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', p);
    setSearchParams(next);
  };

  const openCreate = () => { setEditTask(null); setModalOpen(true); };
  const openEdit = (task) => { setEditTask(task); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditTask(null); };

  return (
    <>
      <Navbar />
      <main style={styles.main}>
        <div style={styles.inner} className="fade-in">
          {/* Header */}
          <div style={styles.header}>
            <div>
              <h1 className="page-title">Tasks</h1>
              <p style={styles.subtitle}>{pagination.total} task{pagination.total !== 1 ? 's' : ''} total</p>
            </div>
            <button className="btn btn-primary" onClick={openCreate}>+ New task</button>
          </div>

          {/* Filters */}
          <div style={styles.filters}>
            <div className="field" style={{ minWidth: 160 }}>
              <label>Status</label>
              <select className="input" value={status} onChange={e => setParam('status', e.target.value)}>
                <option value="" >All statuses</option>
                {STATUSES.filter(Boolean).map(s => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ minWidth: 160 }}>
              <label>Priority</label>
              <select className="input" value={priority} onChange={e => setParam('priority', e.target.value)}>
                <option value="">All priorities</option>
                {PRIORITIES.filter(Boolean).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Task grid */}
          {loading ? (
            <div style={styles.center}>
              <div className="spin" style={styles.spinner} />
            </div>
          ) : tasks.length === 0 ? (
            <div className="glass" style={styles.empty}>
              <span style={{ fontSize: 40 }}>📭</span>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>No tasks found</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Create your first task to get started</p>
              <button className="btn btn-primary" onClick={openCreate}>+ Create task</button>
            </div>
          ) : (
            <div style={styles.grid}>
              {tasks.map(t => (
                <TaskCard key={t.id} task={t} onEdit={openEdit} onDeleted={fetchTasks} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={styles.pagination}>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >← Prev</button>
              <span style={styles.pageInfo}>Page {page} of {pagination.totalPages}</span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
              >Next →</button>
            </div>
          )}
        </div>
      </main>

      {modalOpen && (
        <TaskModal
          task={editTask}
          onClose={closeModal}
          onSaved={fetchTasks}
        />
      )}
    </>
  );
};

const styles = {
  main: { minHeight: 'calc(100vh - 64px)', padding: '40px 24px', position: 'relative', zIndex: 1 },
  inner: { maxWidth: 1280, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 },
  filters: { display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  center: { display: 'flex', justifyContent: 'center', padding: 80 },
  spinner: { width: 40, height: 40, border: '3px solid var(--glass-border)', borderTopColor: 'var(--accent)', borderRadius: '50%' },
  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', gap: 16, padding: '80px 40px',
    textAlign: 'center',
  },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 8 },
  pageInfo: { color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'var(--font-display)', fontWeight: 600 },
};

export default Tasks;
