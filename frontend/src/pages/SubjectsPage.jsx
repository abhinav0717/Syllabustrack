import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import SubjectCard from '../components/SubjectCard';

export default function SubjectsPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [revisedTopicIds, setRevisedTopicIds] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadData = async () => {
    const subs = await apiFetch('/subjects');
    setSubjects(subs);
    if (user?.role === 'student') {
      const prog = await apiFetch('/progress');
      setRevisedTopicIds(prog.map((p) => p.topic));
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleMarkCovered = async (
    topicId,
    isCovered,
    actualDate,
    lectureNumber,
    attendanceCount
  ) => {
    await apiFetch(`/topics/${topicId}/cover`, {
      method: 'PATCH',
      body: JSON.stringify({ isCovered, actualDate, lectureNumber, attendanceCount }),
    });
    loadData();
  };

  const handleToggleRevised = async (subjectId, topicId) => {
    await apiFetch('/progress/toggle', {
      method: 'POST',
      body: JSON.stringify({ subjectId, topicId }),
    });
    loadData();
  };

  const handleSaveResource = async (topicId, resourceLabel, resourceUrl) => {
    await apiFetch(`/subjects/topics/${topicId}/resource`, {
      method: 'PATCH',
      body: JSON.stringify({ resourceLabel, resourceUrl }),
    });
    loadData();
  };

  const filtered = subjects.filter((s) => {
    const matchText =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase());
    if (statusFilter === 'behind') return matchText && s.isBehindSchedule;
    if (statusFilter === 'ontrack') return matchText && !s.isBehindSchedule;
    return matchText;
  });

  const behindCount = subjects.filter((s) => s.isBehindSchedule).length;

  return (
    <div className="page-section">
      <div className="section-header-row">
        <div>
          <h1>🎓 My Subjects & Syllabus</h1>
          <p>
            Your department subjects — click View to inspect units, study materials, and track coverage
          </p>
        </div>
        <div className="header-stats-inline">
          <span className="text-blue">↗ {subjects.length} Active</span>
          <span>•</span>
          <span className="text-red">● {behindCount} Behind Schedule</span>
        </div>
      </div>

      <div className="search-filter-row">
        <input
          type="text"
          className="portal-search"
          placeholder="Search subjects, codes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="portal-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Subjects ({subjects.length})</option>
          <option value="behind">Behind Schedule ({behindCount})</option>
          <option value="ontrack">On Schedule ({subjects.length - behindCount})</option>
        </select>
      </div>

      <div className="showing-count">
        Showing {filtered.length} of {subjects.length} subjects
      </div>

      <div className="cards-grid-2col">
        {filtered.map((sub) => (
          <SubjectCard
            key={sub._id}
            subject={sub}
            role={user?.role}
            revisedTopicIds={revisedTopicIds}
            onMarkCovered={handleMarkCovered}
            onToggleRevised={handleToggleRevised}
            onSaveResource={handleSaveResource}
          />
        ))}
      </div>
    </div>
  );
}