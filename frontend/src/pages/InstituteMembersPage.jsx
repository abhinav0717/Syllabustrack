import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';

export default function InstituteMembersPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadMembers = async () => {
    try {
      const data = await apiFetch('/auth/users');
      setMembers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const handleRoleChange = async (memberId, newRole) => {
    await apiFetch(`/auth/users/${memberId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: newRole }),
    });
    loadMembers();
  };

  const filtered = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.rollNumber || '').toLowerCase().includes(search.toLowerCase());
    if (roleFilter !== 'all') return matchesSearch && m.role === roleFilter;
    return matchesSearch;
  });

  const maxSeats = 100;
  const seatPct = Math.min(100, Math.round((members.length / maxSeats) * 100));
  const teachersCount = members.filter((m) => m.role === 'teacher').length;
  const studentsCount = members.filter((m) => m.role === 'student').length;

  return (
    <div className="page-section">
      <div className="section-header-row">
        <div>
          <h1>🏛 Institute Directory & Workspace Seats</h1>
          <p>
            Manage faculty and students inside workspace{' '}
            <strong>{user?.instituteCode || 'DEFAULT-INST'}</strong>
          </p>
        </div>
        <div className="header-stats-inline">
          <span className="text-blue">👨‍🏫 {teachersCount} Faculty</span>
          <span>•</span>
          <span>🎓 {studentsCount} Students</span>
        </div>
      </div>

      {/* SaaS Plan & Seat Quota Card */}
      <div className="portal-card" style={{ marginBottom: '1.25rem' }}>
        <div className="progress-header">
          <span>
            <strong>Institutional Pro Plan</strong> • Active Workspace Seats ({members.length} /{' '}
            {maxSeats} Users)
          </span>
          <strong>{seatPct}% Used</strong>
        </div>
        <div className="css-progress-track">
          <div className="css-progress-fill coverage" style={{ width: `${seatPct}%` }} />
        </div>
      </div>

      {/* Search & Filter */}
      <div className="search-filter-row">
        <input
          type="text"
          className="portal-search"
          placeholder="Search by name, email, or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="portal-select"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">All Roles ({members.length})</option>
          <option value="hod">HODs</option>
          <option value="teacher">Teachers ({teachersCount})</option>
          <option value="student">Students ({studentsCount})</option>
        </select>
      </div>

      {/* Members Table */}
      <div className="portal-card" style={{ overflowX: 'auto' }}>
        {loading ? (
          <p>Loading workspace members...</p>
        ) : (
          <table className="audit-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.75rem' }}>Member</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem' }}>Department / ID</th>
                <th style={{ padding: '0.75rem' }}>Access Role</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{m.name}</td>
                  <td style={{ padding: '0.75rem' }}>{m.email}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {m.department} • <small>{m.rollNumber}</small>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <select
                      className="portal-select"
                      value={m.role}
                      disabled={m._id === user?.id}
                      onChange={(e) => handleRoleChange(m._id, e.target.value)}
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                      <option value="hod">HOD</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}