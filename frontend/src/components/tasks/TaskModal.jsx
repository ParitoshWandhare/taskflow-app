import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { tasksAPI } from '../../services/api';

const EMPTY = { title: '', description: '', status: 'pending', priority: 'medium' };

const TaskModal = ({ task, onClose, onSaved }) => {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const isEdit = !!task;

  useEffect(() => {
    if (task) setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority });
    else setForm(EMPTY);
  }, [task]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await tasksAPI.update(task.id, form);
        toast.success('Task updated');
      } else {
        await tasksAPI.create(form);
        toast.success('Task created');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div className="glass fade-in" style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>{isEdit ? 'Edit task' : 'New task'}</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="field">
            <label>Title *</label>
            <input className="input" name="title" placeholder="What needs to be done?"
              value={form.title} onChange={handleChange} required maxLength={255} />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea className="input" name="description" placeholder="Optional details…"
              value={form.description} onChange={handleChange} rows={4} />
          </div>

          <div style={styles.row}>
            <div className="field" style={{ flex: 1 }}>
              <label>Status</label>
              <select className="input" name="status" value={form.status} onChange={handleChange}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Priority</label>
              <select className="input" name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div style={styles.actions}>
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading && <span className="spin" style={styles.spinner} />}
              {loading ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
  },
  modal: { width: '100%', maxWidth: 520, padding: '36px 32px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  title: { fontSize: 22, fontWeight: 700 },
  closeBtn: {
    background: 'none', border: 'none', color: 'var(--text-muted)',
    fontSize: 18, cursor: 'pointer', padding: 4, lineHeight: 1,
    transition: 'color var(--transition)',
  },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  row: { display: 'flex', gap: 16 },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 4 },
  spinner: { width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' },
};

export default TaskModal;
