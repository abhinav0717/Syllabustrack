import { useState } from 'react';
import ProgressBar from './ProgressBar';
import TopicDoubtThread from './TopicDoubtThread';

export default function SubjectCard({
  subject,
  role,
  revisedTopicIds = [],
  onMarkCovered,
  onToggleRevised,
  onSaveResource,
  defaultExpanded = false,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [editingResourceId, setEditingResourceId] = useState(null);
  const [resForm, setResForm] = useState({ resourceLabel: '', resourceUrl: '' });
  const [lectureLogs, setLectureLogs] = useState({});
  const [activeDoubtTopicId, setActiveDoubtTopicId] = useState(null);

  const units = subject.topics.reduce((acc, topic) => {
    const key = `Unit ${topic.unitNumber}: ${topic.unitTitle}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(topic);
    return acc;
  }, {});

  const revisedCount = subject.topics.filter((t) => revisedTopicIds.includes(t._id)).length;
  const revisionPercentage =
    subject.totalTopics > 0 ? Math.round((revisedCount / subject.totalTopics) * 100) : 0;

  const canEditSyllabus = role === 'teacher' || role === 'hod';

  const openResourceEditor = (topic) => {
    setEditingResourceId(topic._id);
    setResForm({
      resourceLabel: topic.resourceLabel || 'Lecture Notes / PYQ',
      resourceUrl: topic.resourceUrl || '',
    });
  };

  const handleResourceSubmit = async (topicId) => {
    if (onSaveResource) {
      await onSaveResource(topicId, resForm.resourceLabel, resForm.resourceUrl);
    }
    setEditingResourceId(null);
  };

  const updateLogField = (topicId, field, value) => {
    setLectureLogs((prev) => ({
      ...prev,
      [topicId]: {
        ...(prev[topicId] || {}),
        [field]: value,
      },
    }));
  };

  return (
    <div className={`portal-card subject-box ${subject.isBehindSchedule ? 'border-behind' : ''}`}>
      <div className="subject-box-top">
        <div className="subject-icon-box">▤</div>
        <div className="subject-meta-head">
          <div className="subject-title-line">
            <h3>{subject.name}</h3>
            {subject.isBehindSchedule ? (
              <span className="badge-behind">● Behind Schedule</span>
            ) : (
              <span className="badge-live">● On Schedule</span>
            )}
          </div>
          <span className="subject-code-sub">{subject.code}</span>
        </div>
      </div>

      <div className="subject-bars">
        <ProgressBar
          label={`Coverage (${subject.coveredTopics}/${subject.totalTopics})`}
          percentage={subject.coveragePercentage}
          variant="coverage"
        />
        {role === 'student' && (
          <ProgressBar
            label={`Revised (${revisedCount}/${subject.totalTopics})`}
            percentage={revisionPercentage}
            variant="revision"
          />
        )}
      </div>

      <div className="subject-box-footer">
        <span className="dept-label">⌂ {subject.department}</span>
        <button
          type="button"
          className="view-link-btn"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Hide Syllabus ↑' : 'View →'}
        </button>
      </div>

      {expanded && (
        <div className="syllabus-drawer">
          {Object.entries(units).map(([unitLabel, topics]) => (
            <div key={unitLabel} className="drawer-unit">
              <div className="drawer-unit-title">{unitLabel}</div>
              <ul className="drawer-topic-list">
                {topics.map((topic) => {
                  const plannedStr = new Date(topic.plannedDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                  });
                  const actualStr = topic.actualDate
                    ? new Date(topic.actualDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })
                    : null;

                  const todayZero = new Date().setHours(0, 0, 0, 0);
                  const plannedZero = new Date(topic.plannedDate).setHours(0, 0, 0, 0);
                  const isLate =
                    (!topic.isCovered && plannedZero < todayZero) ||
                    (topic.isCovered &&
                      topic.actualDate &&
                      new Date(topic.actualDate).setHours(0, 0, 0, 0) > plannedZero);

                  const log = lectureLogs[topic._id] || {};
                  const isDoubtOpen = activeDoubtTopicId === topic._id;

                  return (
                    <li key={topic._id} className="drawer-topic-col">
                      <div className="drawer-topic-row">
                        <div>
                          <div className={`topic-name ${topic.isCovered ? 'done' : ''}`}>
                            {topic.title}
                          </div>
                          <div className="topic-dates">
                            <span>Planned: {plannedStr}</span>
                            {actualStr && <span> • Covered: {actualStr}</span>}
                            {topic.lectureNumber && (
                              <span className="lec-badge"> • Lec #{topic.lectureNumber}</span>
                            )}
                            {topic.attendanceCount && (
                              <span className="lec-badge"> • Att: {topic.attendanceCount}</span>
                            )}
                            {isLate && <span className="late-pill">Behind Schedule</span>}
                          </div>

                          {topic.resourceUrl && (
                            <a
                              href={topic.resourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="resource-link-pill"
                            >
                              📎 {topic.resourceLabel || 'Study Notes / PYQ'} ↗
                            </a>
                          )}
                        </div>

                        <div className="topic-controls">
                          <button
                            type="button"
                            className="btn-resource-tag"
                            onClick={() =>
                              setActiveDoubtTopicId(isDoubtOpen ? null : topic._id)
                            }
                          >
                            {isDoubtOpen ? 'Hide Doubts' : '💬 Doubts'}
                          </button>

                          {canEditSyllabus && (
                            <button
                              type="button"
                              className="btn-resource-tag"
                              onClick={() => openResourceEditor(topic)}
                            >
                              {topic.resourceUrl ? '✎ Edit Link' : '+ Notes/PYQ'}
                            </button>
                          )}

                          {canEditSyllabus && !topic.isCovered && (
                            <>
                              <input
                                type="number"
                                min="1"
                                placeholder="Lec #"
                                className="mini-lec-input"
                                value={log.lectureNumber ?? ''}
                                onChange={(e) =>
                                  updateLogField(topic._id, 'lectureNumber', e.target.value)
                                }
                              />
                              <input
                                type="text"
                                placeholder="Att (e.g. 54/60)"
                                className="mini-att-input"
                                value={log.attendanceCount ?? ''}
                                onChange={(e) =>
                                  updateLogField(topic._id, 'attendanceCount', e.target.value)
                                }
                              />
                            </>
                          )}

                          {role === 'teacher' && (
                            <input
                              type="date"
                              defaultValue={
                                topic.actualDate
                                  ? new Date(topic.actualDate).toISOString().split('T')[0]
                                  : new Date().toISOString().split('T')[0]
                              }
                              id={`date-${topic._id}`}
                              className="mini-date-input"
                            />
                          )}

                          {canEditSyllabus && (
                            <button
                              type="button"
                              className={topic.isCovered ? 'btn-status-done' : 'btn-status-mark'}
                              onClick={() => {
                                const el = document.getElementById(`date-${topic._id}`);
                                onMarkCovered(
                                  topic._id,
                                  !topic.isCovered,
                                  el ? el.value : new Date().toISOString(),
                                  log.lectureNumber,
                                  log.attendanceCount
                                );
                              }}
                            >
                              {topic.isCovered ? 'Covered ✓' : 'Mark Covered'}
                            </button>
                          )}

                          {role === 'student' && (
                            <label
                              className={`rev-check ${
                                revisedTopicIds.includes(topic._id) ? 'active' : ''
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={revisedTopicIds.includes(topic._id)}
                                onChange={() => onToggleRevised(subject._id, topic._id)}
                              />
                              <span>
                                {revisedTopicIds.includes(topic._id) ? 'Revised ✓' : 'Revise'}
                              </span>
                            </label>
                          )}
                        </div>
                      </div>

                      {editingResourceId === topic._id && (
                        <div className="resource-editor-bar">
                          <input
                            type="text"
                            placeholder="Label (e.g. Unit 1 Notes PDF / PYQ)"
                            value={resForm.resourceLabel}
                            onChange={(e) =>
                              setResForm({ ...resForm, resourceLabel: e.target.value })
                            }
                          />
                          <input
                            type="url"
                            placeholder="https://drive.google.com/... or YouTube URL"
                            value={resForm.resourceUrl}
                            onChange={(e) =>
                              setResForm({ ...resForm, resourceUrl: e.target.value })
                            }
                          />
                          <button
                            type="button"
                            className="btn-primary btn-xs"
                            onClick={() => handleResourceSubmit(topic._id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn-outline btn-xs"
                            onClick={() => setEditingResourceId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      {isDoubtOpen && (
                        <TopicDoubtThread topicId={topic._id} subjectId={subject._id} />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}