import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import SubjectCard from '../components/SubjectCard';

export default function TeacherDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [filter, setFilter] = useState('all');

  const loadSubjects = async () => {
    const data = await apiFetch('/subjects');
    setSubjects(data);
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleMarkCovered = async (topicId, isCovered, actualDate) => {
    await apiFetch(`/topics/${topicId}/cover`, {
      method: 'PATCH',
      body: JSON.stringify({ isCovered, actualDate }),
    });
    loadSubjects();
  };

  const totalTopics = subjects.reduce((sum, s) => sum + s.totalTopics, 0);
  const totalCovered = subjects.reduce((sum, s) => sum + s.coveredTopics, 0);
  const behindCount = subjects.filter((s) => s.isBehindSchedule).length;

  const filteredSubjects = subjects.filter((sub) => {
    if (filter === 'behind') return sub.isBehindSchedule;
    if (filter === 'ontrack') return !sub.isBehindSchedule;
    return true;
  });

  return (
    <div className="dashboard">
      <div className="page-hero">
        <div>
          <h1>Faculty Syllabus Coverage Workspace</h1>
          <p>Log lecture completion dates to keep department schedules and students updated in real time.</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Active Subjects</span>
          <strong className="kpi-value">{subjects.length}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Topics Covered</span>
          <strong className="kpi-value text-blue">{totalCovered} / {totalTopics}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Subjects Behind Schedule</span>
          <strong className="kpi-value text-red">{behindCount}</strong>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs">
          <button className={filter === 'all' ? 'tab active' : 'tab'} onClick={() => setFilter('all')}>
            All Subjects
          </button>
          <button className={filter === 'behind' ? 'tab active' : 'tab'} onClick={() => setFilter('behind')}>
            Needs Attention ({behindCount})
          </button>
          <button className={filter === 'ontrack' ? 'tab active' : 'tab'} onClick={() => setFilter('ontrack')}>
            On Schedule
          </button>
        </div>
      </div>

      <div className="subjects-grid">
        {filteredSubjects.map((sub) => (
          <SubjectCard
            key={sub._id}
            subject={sub}
            role="teacher"
            onMarkCovered={handleMarkCovered}
          />
        ))}
      </div>
    </div>
  );
}