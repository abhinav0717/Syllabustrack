import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    rollNumber: user?.rollNumber || '',
    batch: user?.batch || '2026-27',
    department: user?.department || '',
    phone: user?.phone || '',
  });
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    await updateUserProfile(form);
    setEditing(false);
    setSavedMsg('Profile updated successfully!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AK';

  return (
    <div className="page-section">
      {/* Top Banner Card */}
      <div className="portal-card profile-banner">
        <div className="profile-big-avatar">{initials}</div>
        <div>
          <h1>{user?.name}</h1>
          <p className="text-muted">{user?.email}</p>
          <div className="profile-chips">
            <span className="chip-blue">👤 {user?.rollNumber}</span>
            <span className="chip-gray">📅 {user?.batch}</span>
            <span className="chip-gray">🏛 {user?.department}</span>
            <span className="chip-gray">🔑 {user?.role?.toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Profile Information Card */}
      <div className="portal-card profile-details-card">
        <div className="panel-head">
          <h3>Profile Information</h3>
          <button className="view-link-btn" onClick={() => setEditing(!editing)}>
            ✎ {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {savedMsg && <div className="info-msg mb-3">{savedMsg}</div>}

        {editing ? (
          <form onSubmit={handleSave} className="profile-edit-form">
            <div className="input-group">
              <label>Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label>Roll / Faculty ID</label>
              <input
                value={form.rollNumber}
                onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label>Batch / Academic Year</label>
              <input
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label>Department</label>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label>Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">Save Changes</button>
          </form>
        ) : (
          <div className="profile-fields-list">
            <div className="p-field">
              <span>Name</span>
              <strong>{user?.name}</strong>
            </div>
            <div className="p-field">
              <span>Email</span>
              <strong>✉ {user?.email}</strong>
            </div>
            <div className="p-field">
              <span>Roll / ID Number</span>
              <strong>{user?.rollNumber || '—'}</strong>
            </div>
            <div className="p-field">
              <span>Batch</span>
              <strong>{user?.batch || '2026-27'}</strong>
            </div>
            <div className="p-field">
              <span>Department</span>
              <strong>{user?.department || 'CSE Core'}</strong>
            </div>
            <div className="p-field">
              <span>Phone</span>
              <strong>{user?.phone || 'Not added'}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}