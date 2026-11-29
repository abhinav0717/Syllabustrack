import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import SubjectCard from '../components/SubjectCard';

export default function StudentDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [revisedTopicIds, setRevisedTopicIds] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadData = async () => {
    const [subData, progData] = await Promise.all([
      apiFetch('/subjects'),
      apiFetch('/progress'),
    ]);
    setSubjects(subData);
    setRevisedTopicIds(progData.map((p) => p.topic));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleRevised = async (subjectId, topicId) => {
    await apiFetch('/progress/toggle', {
      method: 'POST',
      body: JSON.stringify({ subjectId, topicId }),
    });
    loadData();
  };

  // KPI Metrics
  const totalSubjects = subjects.length;
  const behindCount = subjects.filter((s) => s.isBehindSchedule).length;
  const totalTopics = subjects.reduce((sum, s) => sum + s.totalTopics, 0);
  const totalCovered = subjects.reduce((sum, s) => sum + s.coveredTopics, 0);
  const avgCoverage = totalTopics > 0 ? Math.round((totalCovered / totalTopics) * 100) : 0;
  const overallRevision = totalTopics > 0 ? Math.round((revisedTopicIds.length / totalTopics) * 100) : 0;

  const filteredSubjects = subjects.filter((sub) => {
    const matchesSearch =
      sub.name.toLowerCase().includes(search.toLowerCase()) ||
      sub.code.toLowerCase().includes(search.toLowerCase());
    if (filter === 'behind') return matchesSearch && sub.isBehindSchedule;
    if (filter === 'ontrack') return matchesSearch && !sub.isBehindSchedule;
    return matchesSearch;
  });

  return (
    <div className="dashboard">
      <div className="page-hero">
        <div>
          <h1>Student Exam Readiness Dashboard</h1>
          <p>Track classroom syllabus completion, spot delayed subjects, and check off your exam revision.</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Enrolled Subjects</span>
          <strong className="kpi-value">{totalSubjects}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Syllabus Covered</span>
          <strong className="kpi-value text-blue">{avgCoverage}%</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Your Exam Revision</span>
          <strong className="kpi-value text-green">{overallRevision}%</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Behind Schedule</span>
          <strong className="kpi-value text-red">{behindCount}</strong>
        </div>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="Search subject by name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          <button className={filter === 'all' ? 'tab active' : 'tab'} onClick={() => setFilter('all')}>
            All ({totalSubjects})
          </button>
          <button className={filter === 'behind' ? 'tab active' : 'tab'} onClick={() => setFilter('behind')}>
            Behind Schedule ({behindCount})
          </button>
          <button className={filter === 'ontrack' ? 'tab active' : 'tab'} onClick={() => setFilter('ontrack')}>
            On Schedule ({totalSubjects - behindCount})
          </button>
        </div>
      </div>

      <div className="subjects-grid">
        {filteredSubjects.length === 0 ? (
          <div className="empty-state">No subjects match your current filter.</div>
        ) : (
          filteredSubjects.map((sub) => (
            <SubjectCard
              key={sub._id}
              subject={sub}
              role="student"
              revisedTopicIds={revisedTopicIds}
              onToggleRevised={handleToggleRevised}
            />
          ))
        )}
      </div>
    </div>
  );
}