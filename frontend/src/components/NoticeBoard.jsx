import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';

export default function NoticeBoard() {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', priority: 'info' });

  const canPost = user?.role === 'teacher' || user?.role === 'hod';

  const loadNotices = async () => {
    try {
      const data = await apiFetch('/announcements');
      setNotices(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    await apiFetch('/announcements', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    setForm({ title: '', message: '', priority: 'info' });
    setShowForm(false);
    loadNotices();
  };

  const handleDelete = async (id) => {
    await apiFetch(`/announcements/${id}`, { method: 'DELETE' });
    loadNotices();
  };

  const badgeStyle = {
    urgent: { bg: '#fee2e2', color: '#b91c1c', label: 'URGENT' },
    exam: { bg: '#fef3c7', color: '#b45309', label: 'EXAM CUTOFF' },
    info: { bg: '#e0f2fe', color: '#0369a1', label: 'NOTICE' },
  };

  return (
    <div className="portal-card" style={{ marginTop: '1.25rem' }}>
      <div className="section-header-row" style={{ marginBottom: '0.75rem' }}>
        <div>
          <h3 style={{ margin: 0 }}>📢 Department Notice & Exam Board</h3>
          <small style={{ opacity: 0.75 }}>
            Live announcements for {user?.instituteCode || 'DEFAULT-INST'}
          </small>
        </div>
        {canPost && (
          <button
            type="button"
            className="btn-primary btn-xs"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Close' : '+ Post Notice'}
          </button>
        )}
      </div>

      {showForm && canPost && (
        <form
          onSubmit={handleCreate}
          style={{
            display: 'grid',
            gap: '0.6rem',
            padding: '0.85rem',
            marginBottom: '1rem',
            borderRadius: '8px',
            border: '1px dashed var(--border)',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="portal-search"
              placeholder="Notice Title (e.g. Mid-Sem Syllabus Cutoff)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <select
              className="portal-select"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="info">General Notice</option>
              <option value="exam">Exam Cutoff</option>
              <option value="urgent">Urgent Alert</option>
            </select>
          </div>
          <textarea
            rows="2"
            placeholder="Write details for students and faculty..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            style={{
              padding: '0.55rem',
              borderRadius: '6px',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
            }}
            required
          />
          <div>
            <button type="submit" className="btn-primary btn-xs">
              Publish to Workspace
            </button>
          </div>
        </form>
      )}

      {notices.length === 0 ? (
        <p style={{ opacity: 0.7, fontSize: '0.9rem', margin: 0 }}>
          No announcements posted yet for this institute.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: '0.65rem' }}>
          {notices.map((n) => {
            const tag = badgeStyle[n.priority] || badgeStyle.info;
            return (
              <div
                key={n._id}
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        background: tag.bg,
                        color: tag.color,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.15rem 0.5rem',
                        borderRadius: '999px',
                      }}
                    >
                      {tag.label}
                    </span>
                    <strong>{n.title}</strong>
                  </div>
                  <p style={{ margin: '0.35rem 0', fontSize: '0.88rem' }}>{n.message}</p>
                  <small style={{ opacity: 0.65 }}>
                    Posted by {n.authorName} ({n.authorRole?.toUpperCase()}) •{' '}
                    {new Date(n.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </small>
                </div>

                {canPost && (
                  <button
                    type="button"
                    className="btn-outline btn-xs"
                    onClick={() => handleDelete(n._id)}
                    title="Delete Notice"
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}