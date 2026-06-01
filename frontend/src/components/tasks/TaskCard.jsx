import React from 'react';
import toast from 'react-hot-toast';
import { tasksAPI } from '../../services/api';

const STATUS_LABELS = { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed' };
const PRIORITY_ICONS = { low: '🟢', medium: '🟡', high: '🔴' };

const TaskCard = ({ task, onEdit, onDeleted }) => {
  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(task.id);
      toast.success('Task deleted');
      onDeleted();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const created = new Date(task.created_at).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="glass glass-hover" style={styles.card}>
      <div style={styles.top}>
        <div style={styles.badges}>
          <span className={`badge badge-${task.status}`}>{STATUS_LABELS[task.status]}</span>
          <span className={`badge badge-${task.priority}`}>{PRIORITY_ICONS[task.priority]} {task.priority}</span>
        </div>
        <div style={styles.actions}>
          <button onClick={() => onEdit(task)} style={styles.iconBtn} title="Edit">✏️</button>
          <button onClick={handleDelete} style={styles.iconBtn} title="Delete">🗑️</button>
        </div>
      </div>

      <h3 style={styles.taskTitle}>{task.title}</h3>
      {task.description && <p style={styles.desc}>{task.description}</p>}

      <div style={styles.meta}>
        <span style={styles.metaItem}>
          <span style={styles.metaLabel}>By</span> {task.owner_name || 'You'}
        </span>
        <span style={styles.metaItem}>
          <span style={styles.metaLabel}>Created</span> {created}
        </span>
      </div>
    </div>
  );
};

const styles = {
  card: {
    padding: '20px',
    borderRadius: 'var(--radius-md)',
    display: 'flex', flexDirection: 'column', gap: 12,
    cursor: 'default',
  },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  badges: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  actions: { display: 'flex', gap: 4, flexShrink: 0 },
  iconBtn: {
    background: 'none', border: 'none', cursor: 'pointer', fontSize: 16,
    padding: '4px 6px', borderRadius: 6,
    transition: 'background var(--transition)',
    opacity: 0.7,
  },
  taskTitle: {
    fontSize: 16, fontWeight: 700,
    color: 'var(--text-primary)',
    lineHeight: 1.3,
  },
  desc: {
    fontSize: 14, color: 'var(--text-secondary)',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  meta: { display: 'flex', gap: 20, marginTop: 4, flexWrap: 'wrap' },
  metaItem: { fontSize: 12, color: 'var(--text-muted)' },
  metaLabel: { color: 'var(--text-muted)', marginRight: 4, fontFamily: 'var(--font-display)', fontWeight: 600 },
};

export default TaskCard;
