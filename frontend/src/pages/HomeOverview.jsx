import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import NoticeBoard from '../components/NoticeBoard';

const BAR_COLORS = ['#2563eb', '#22c55e', '#8b5cf6', '#f59e0b', '#06b6d4', '#ec4899'];
const SUBJECT_ICONS = ['</>', '🗄', '🌐', '🔗', '⚙', '📐'];

export default function HomeOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [revisedIds, setRevisedIds] = useState([]);

  useEffect(() => {
    const load = async () => {
      const subs = await apiFetch('/subjects');
      setSubjects(subs);
      if (user?.role === 'student') {
        const prog = await apiFetch('/progress');
        setRevisedIds(prog.map((p) => p.topic));
      }
    };
    load();
  }, [user]);

  const totalSubjects = subjects.length;
  const behindSubjects = subjects.filter((s) => s.isBehindSchedule);
  const totalTopics = subjects.reduce((a, b) => a + b.totalTopics, 0);
  const coveredTopics = subjects.reduce((a, b) => a + b.coveredTopics, 0);

  const syllabusCoveredPct = totalTopics > 0 ? Math.round((coveredTopics / totalTopics) * 100) : 0;
  const revisionPct =
    user?.role === 'student'
      ? totalTopics > 0
        ? Math.round((revisedIds.length / totalTopics) * 100)
        : 0
      : syllabusCoveredPct;

  const padZero = (num) => String(num).padStart(2, '0');

  return (
    <div className="st-dashboard">
      {/* Top Welcome Banner */}
      <div className="st-welcome-banner">
        <div className="st-welcome-copy">
          <h1>Welcome back, {user?.name}! 👋</h1>
          <p>Track your syllabus, stay on schedule and ace your exams.</p>
        </div>
        <div className="st-banner-illustration" aria-hidden="true">
          <div className="st-checklist-card">
            <span>☑ Unit 1</span>
            <span>☑ Unit 2</span>
            <span>☐ Unit 3</span>
          </div>
          <div className="st-student-emoji">🧑‍💻</div>
        </div>
      </div>

      {/* 4 Pastel KPI Cards */}
      <div className="st-kpi-row">
        <div className="st-kpi pastel-blue" onClick={() => navigate('/subjects')}>
          <div className="st-kpi-icon bg-blue">📖</div>
          <div>
            <div className="st-kpi-num">{padZero(totalSubjects)}</div>
            <div className="st-kpi-label text-blue">Total Subjects</div>
          </div>
        </div>

        <div className="st-kpi pastel-green" onClick={() => navigate('/subjects')}>
          <div className="st-kpi-icon bg-green">✓</div>
          <div>
            <div className="st-kpi-num">{syllabusCoveredPct}%</div>
            <div className="st-kpi-label text-green">Syllabus Covered</div>
          </div>
        </div>

        <div className="st-kpi pastel-purple" onClick={() => navigate('/revision')}>
          <div className="st-kpi-icon bg-purple">↻</div>
          <div>
            <div className="st-kpi-num">{revisionPct}%</div>
            <div className="st-kpi-label text-purple">Revision Progress</div>
          </div>
        </div>

        <div className="st-kpi pastel-peach" onClick={() => navigate('/subjects')}>
          <div className="st-kpi-icon bg-orange">⚠</div>
          <div>
            <div className="st-kpi-num">{padZero(behindSubjects.length)}</div>
            <div className="st-kpi-label text-orange">Behind Schedule</div>
          </div>
        </div>
      </div>

      {/* Middle 2-Column Section */}
      <div className="st-mid-grid">
        {/* Subject-wise Progress Card */}
        <div className="st-card">
          <div className="st-card-head">
            <h3>
              <span className="head-ico blue">📶</span> Subject-wise Progress
            </h3>
            <button className="st-link-btn" onClick={() => navigate('/subjects')}>
              View All →
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="st-empty">
              No subjects found.{' '}
              {user?.role === 'hod' && (
                <button className="st-link-btn" onClick={() => navigate('/manage-syllabus')}>
                  + Create Subject
                </button>
              )}
            </div>
          ) : (
            <div className="st-sub-progress-list">
              {subjects.map((sub, idx) => {
                const uniqueUnits = new Set(sub.topics.map((t) => t.unitNumber)).size;
                const barColor = sub.isBehindSchedule
                  ? '#f59e0b'
                  : BAR_COLORS[idx % BAR_COLORS.length];

                return (
                  <div
                    key={sub._id}
                    className="st-sub-row"
                    onClick={() => navigate('/subjects')}
                  >
                    <div className="st-sub-left">
                      <div className="st-sub-badge-ico">
                        {SUBJECT_ICONS[idx % SUBJECT_ICONS.length]}
                      </div>
                      <div>
                        <div className="st-sub-name">{sub.name}</div>
                        <div className="st-sub-meta">
                          Units: {uniqueUnits} • Topics: {sub.totalTopics}
                        </div>
                      </div>
                    </div>

                    <div className="st-sub-bar-wrap">
                      <div className="st-plain-track">
                        <div
                          className="st-plain-fill"
                          style={{
                            width: `${sub.coveragePercentage}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>
                    </div>

                    <div className="st-sub-right">
                      <span className="st-pct-text">{sub.coveragePercentage}%</span>
                      {sub.isBehindSchedule ? (
                        <span className="st-pill-behind">Behind</span>
                      ) : (
                        <span className="st-pill-ontrack">On Track</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Schedule Status Card */}
        <div className="st-card">
          <div className="st-card-head">
            <h3>
              <span className="head-ico blue">📅</span> Schedule Status
            </h3>
          </div>

          {behindSubjects.length > 0 ? (
            <>
              <div className="st-alert-box">
                <div className="st-alert-triangle">▲</div>
                <div>
                  <div className="st-alert-title">
                    {behindSubjects.length} Subject{behindSubjects.length > 1 ? 's' : ''} Are Behind Schedule!
                  </div>
                  <div className="st-alert-desc">
                    Please complete the pending topics soon.
                  </div>
                </div>
              </div>

              <div className="st-behind-list">
                {behindSubjects.map((sub, i) => {
                  const overdueTopic = sub.topics.find((t) => !t.isCovered) || sub.topics[0];
                  const plannedDate = overdueTopic
                    ? new Date(overdueTopic.plannedDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                      })
                    : '';

                  return (
                    <div
                      key={sub._id}
                      className="st-behind-row"
                      onClick={() => navigate('/subjects')}
                    >
                      <span>
                        <strong>{i + 1}.</strong> {sub.name}
                      </span>
                      {plannedDate && (
                        <span className="st-planned-red">(Planned: {plannedDate})</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="st-ontrack-box">
              <div className="st-check-circle">✓</div>
              <h4>All Subjects On Track!</h4>
              <p>Every topic is progressing right on or ahead of schedule.</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom 2-Column Section: Circular Revision Ring + Quick Actions */}
      <div className="st-bot-grid">
        {/* Revision Progress Ring Card */}
        <div className="st-card">
          <div className="st-card-head">
            <h3>
              <span className="head-ico purple">↻</span> Revision Progress
            </h3>
            <button className="st-link-btn" onClick={() => navigate('/revision')}>
              View Details →
            </button>
          </div>

          <div className="st-rev-widget">
            <div className="st-ring-box">
              {/* Pure CSS Conic-Gradient Circular Progress Ring */}
              <div
                className="st-css-ring"
                style={{
                  background: `conic-gradient(#2563eb ${revisionPct * 3.6}deg, #e2e8f0 0deg)`,
                }}
              >
                <div className="st-css-ring-inner">{revisionPct}%</div>
              </div>
              <span className="st-ring-caption">Overall Revision</span>
            </div>

            <div className="st-rev-copy">
              <h4>{revisionPct >= 75 ? 'Exam Ready!' : 'Keep going!'}</h4>
              <p>
                {user?.role === 'student'
                  ? `You have revised ${revisionPct}% of your topics.`
                  : `${revisionPct}% of total department topics have been covered.`}
              </p>
              <div className="st-plain-track lg">
                <div
                  className="st-plain-fill striped-purple"
                  style={{ width: `${revisionPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="st-card">
          <div className="st-card-head">
            <h3>
              <span className="head-ico gold">⚡</span> Quick Actions
            </h3>
          </div>

          <div className="st-quick-tiles">
            <button
              type="button"
              className="st-tile tile-blue"
              onClick={() => navigate('/subjects')}
            >
              <span className="st-tile-ico">📖</span>
              <span>View Subjects</span>
            </button>

            <button
              type="button"
              className="st-tile tile-green"
              onClick={() =>
                navigate(user?.role === 'hod' ? '/manage-syllabus' : '/revision')
              }
            >
              <span className="st-tile-ico">✓</span>
              <span>{user?.role === 'hod' ? 'Add Subject' : 'Mark Revision'}</span>
            </button>

            <button
              type="button"
              className="st-tile tile-purple"
              onClick={() => navigate('/reports')}
            >
              <span className="st-tile-ico">📊</span>
              <span>View Reports</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Department Notice & Exam Board */}
      <NoticeBoard />
    </div>
  );
}