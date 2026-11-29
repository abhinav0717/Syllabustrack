import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import SubjectCard from '../components/SubjectCard';

export default function HodDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [topics, setTopics] = useState([
    { unitNumber: 1, unitTitle: '', title: '', plannedDate: '' },
  ]);
  const [message, setMessage] = useState('');

  const loadSubjects = async () => {
    const data = await apiFetch('/subjects');
    setSubjects(data);
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const addTopicRow = () => {
    const last = topics[topics.length - 1];
    setTopics([
      ...topics,
      {
        unitNumber: last ? last.unitNumber : 1,
        unitTitle: last ? last.unitTitle : '',
        title: '',
        plannedDate: '',
      },
    ]);
  };

  const updateTopicRow = (index, field, value) => {
    const updated = [...topics];
    updated[index][field] = value;
    setTopics(updated);
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/subjects', {
        method: 'POST',
        body: JSON.stringify({ code, name, department, topics }),
      });
      setMessage('Subject & syllabus created successfully!');
      setCode('');
      setName('');
      setTopics([{ unitNumber: 1, unitTitle: '', title: '', plannedDate: '' }]);
      loadSubjects();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleMarkCovered = async (topicId, isCovered, actualDate) => {
    await apiFetch(`/topics/${topicId}/cover`, {
      method: 'PATCH',
      body: JSON.stringify({ isCovered, actualDate }),
    });
    loadSubjects();
  };

  return (
    <div className="dashboard">
      <h2>HOD Curriculum Control Panel</h2>

      <form className="creator-card" onSubmit={handleCreateSubject}>
        <h3>Create New Subject & Syllabus Plan</h3>
        {message && <p className="info-msg">{message}</p>}
        <div className="form-row">
          <input
            type="text"
            placeholder="Subject Code (e.g. CS301)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Subject Name (e.g. Database Management Systems)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          />
        </div>

        <h4>Units & Planned Topics</h4>
        {topics.map((t, idx) => (
          <div key={idx} className="topic-builder-row">
            <input
              type="number"
              min="1"
              placeholder="Unit #"
              value={t.unitNumber}
              onChange={(e) => updateTopicRow(idx, 'unitNumber', Number(e.target.value))}
              required
            />
            <input
              type="text"
              placeholder="Unit Title (e.g. Relational Model)"
              value={t.unitTitle}
              onChange={(e) => updateTopicRow(idx, 'unitTitle', e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Topic Title (e.g. Normalization 1NF-BCNF)"
              value={t.title}
              onChange={(e) => updateTopicRow(idx, 'title', e.target.value)}
              required
            />
            <input
              type="date"
              value={t.plannedDate}
              onChange={(e) => updateTopicRow(idx, 'plannedDate', e.target.value)}
              required
            />
          </div>
        ))}

        <div className="builder-actions">
          <button type="button" onClick={addTopicRow} className="btn-outline">
            + Add Another Topic
          </button>
          <button type="submit" className="btn-primary">
            Publish Syllabus
          </button>
        </div>
      </form>

      <h3>Department Subjects Overview</h3>
      <div className="subjects-grid">
        {subjects.map((sub) => (
          <SubjectCard
            key={sub._id}
            subject={sub}
            role="hod"
            onMarkCovered={handleMarkCovered}
          />
        ))}
      </div>
    </div>
  );
}