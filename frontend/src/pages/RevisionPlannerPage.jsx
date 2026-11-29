import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import ProgressBar from '../components/ProgressBar';

export default function RevisionPlannerPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [revisedIds, setRevisedIds] = useState([]);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  const loadData = async () => {
    const subs = await apiFetch('/subjects');
    setSubjects(subs);
    if (user?.role === 'student') {
      const prog = await apiFetch('/progress');
      setRevisedIds(prog.map((p) => p.topic));
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleToggleRevised = async (subjectId, topicId) => {
    await apiFetch('/progress/toggle', {
      method: 'POST',
      body: JSON.stringify({ subjectId, topicId }),
    });
    loadData();
  };

  const allTopics = subjects.flatMap((sub) =>
    sub.topics.map((t) => ({
      ...t,
      subjectId: sub._id,
      subjectName: sub.name,
      subjectCode: sub.code,
      isRevised: revisedIds.includes(t._id),
    }))
  );

  const totalCount = allTopics.length;
  const doneCount =
    user?.role === 'student'
      ? allTopics.filter((t) => t.isRevised).length
      : allTopics.filter((t) => t.isCovered).length;
  const overallPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const filteredTopics = allTopics.filter((t) => {
    const match =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.subjectName.toLowerCase().includes(search.toLowerCase());
    const flag = user?.role === 'student' ? t.isRevised : t.isCovered;
    if (tab === 'pending') return match && !flag;
    if (tab === 'completed') return match && flag;
    return match;
  });

  return (
    <div className="page-section">
      <div className="section-header-row">
        <div>
          <h1>
            ☑ {user?.role === 'student' ? 'Exam Revision Planner' : 'Topic Schedule & Delay Audit'}
          </h1>
          <p>
            {user?.role === 'student'
              ? 'Check off topics as you revise them before exams'
              : 'Track covered vs pending topics across all department subjects'}
          </p>
        </div>
      </div>

      <div className="portal-card mb-4">
        <ProgressBar
          label={
            user?.role === 'student'
              ? `Overall Exam Revision Progress (${doneCount}/${totalCount} topics revised)`
              : `Overall Department Syllabus Coverage (${doneCount}/${totalCount} topics covered)`
          }
          percentage={overallPercent}
          variant={user?.role === 'student' ? 'revision' : 'coverage'}
        />
      </div>

      <input
        type="text"
        className="portal-search mb-3"
        placeholder="Search topics or subjects..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="portal-card">
        <div className="segmented-tabs">
          <button className={tab === 'all' ? 'seg-btn active' : 'seg-btn'} onClick={() => setTab('all')}>
            ▤ All ({totalCount})
          </button>
          <button className={tab === 'pending' ? 'seg-btn active' : 'seg-btn'} onClick={() => setTab('pending')}>
            🕒 Pending ({totalCount - doneCount})
          </button>
          <button className={tab === 'completed' ? 'seg-btn active' : 'seg-btn'} onClick={() => setTab('completed')}>
            ✓ {user?.role === 'student' ? 'Revised' : 'Covered'} ({doneCount})
          </button>
        </div>

        <div className="revision-table">
          {filteredTopics.map((topic) => (
            <div key={topic._id} className="rev-row">
              <div>
                <span className="rev-sub-badge">{topic.subjectCode} • Unit {topic.unitNumber}</span>
                <div className="rev-topic-title">{topic.title}</div>
                <small className="text-muted">{topic.subjectName}</small>
              </div>

              <div className="rev-right">
                <span className={topic.isCovered ? 'pill-green' : 'pill-gray'}>
                  {topic.isCovered ? 'Taught in Class' : 'Not Taught Yet'}
                </span>

                {user?.role === 'student' && (
                  <button
                    className={topic.isRevised ? 'btn-status-done' : 'btn-status-mark'}
                    onClick={() => handleToggleRevised(topic.subjectId, topic._id)}
                  >
                    {topic.isRevised ? 'Revised ✓' : 'Tick as Revised'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}