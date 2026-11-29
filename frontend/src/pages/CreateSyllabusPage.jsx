import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/apiClient';

export default function CreateSyllabusPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('CSE Core - Sec E');
  const [topics, setTopics] = useState([
    { unitNumber: 1, unitTitle: '', title: '', plannedDate: '' },
  ]);
  const [csvMsg, setCsvMsg] = useState('');
  const [error, setError] = useState('');

  const addRow = () => {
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

  const removeRow = (idx) => {
    if (topics.length === 1) return;
    setTopics(topics.filter((_, i) => i !== idx));
  };

  const updateRow = (idx, field, val) => {
    const copy = [...topics];
    copy[idx][field] = val;
    setTopics(copy);
  };

  // Download Sample CSV Template
  const downloadSampleCSV = () => {
    const sample = [
      'UnitNumber,UnitTitle,TopicTitle,PlannedDate',
      '1,Introduction to OS,Process Management & PCB,2026-11-10',
      '1,Introduction to OS,CPU Scheduling Algorithms,2026-11-18',
      '2,Memory Management,Paging & Segmentation,2026-12-05',
      '2,Memory Management,Virtual Memory & Page Replacement,2026-12-15',
    ].join('\n');

    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SyllabusTrack_Sample_Template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Parse Uploaded CSV File
  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    setCsvMsg('');

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const lines = event.target.result
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);

        // Skip header row if it starts with UnitNumber
        const startIdx = lines[0].toLowerCase().startsWith('unit') ? 1 : 0;
        const parsedTopics = [];

        for (let i = startIdx; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim());
          if (cols.length < 4) continue;
          parsedTopics.push({
            unitNumber: Number(cols[0]) || 1,
            unitTitle: cols[1],
            title: cols[2],
            plannedDate: cols[3], // Format: YYYY-MM-DD
          });
        }

        if (parsedTopics.length === 0) {
          setError('CSV file empty hai ya format galat hai. Sample CSV download karke check karein.');
          return;
        }

        setTopics(parsedTopics);
        setCsvMsg(`✅ ${parsedTopics.length} topics successfully CSV se load ho gaye! Neeche review karke Publish karein.`);
      } catch {
        setError('CSV parse karne mein error aaya. Please valid CSV file upload karein.');
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/subjects', {
        method: 'POST',
        body: JSON.stringify({ code, name, department, topics }),
      });
      navigate('/subjects');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-section">
      <div className="section-header-row">
        <div>
          <h1>＋ Publish Subject Syllabus</h1>
          <p>HOD Curriculum Builder — manually add topics or bulk import via CSV sheet</p>
        </div>

        {/* CSV Bulk Import Toolbar */}
        <div className="csv-toolbar">
          <button type="button" className="btn-outline" onClick={downloadSampleCSV}>
            ⬇ Sample CSV Template
          </button>
          <label className="btn-primary csv-upload-label">
            ⬆ Import CSV File
            <input type="file" accept=".csv" onChange={handleCSVUpload} hidden />
          </label>
        </div>
      </div>

      <form className="portal-card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}
        {csvMsg && <div className="info-msg mb-3">{csvMsg}</div>}

        <div className="form-grid-3">
          <div className="input-group">
            <label>Subject Code</label>
            <input
              type="text"
              placeholder="e.g. ETCCOS305"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Subject Name</label>
            <input
              type="text"
              placeholder="e.g. Operating Systems"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Department / Section</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />
          </div>
        </div>

        <h4 className="mt-4 mb-2">Units & Planned Topics ({topics.length})</h4>
        <div className="builder-rows">
          {topics.map((t, i) => (
            <div key={i} className="builder-row-5">
              <input
                type="number"
                min="1"
                placeholder="Unit #"
                value={t.unitNumber}
                onChange={(e) => updateRow(i, 'unitNumber', Number(e.target.value))}
                required
              />
              <input
                type="text"
                placeholder="Unit Title"
                value={t.unitTitle}
                onChange={(e) => updateRow(i, 'unitTitle', e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Topic Title"
                value={t.title}
                onChange={(e) => updateRow(i, 'title', e.target.value)}
                required
              />
              <input
                type="date"
                value={t.plannedDate}
                onChange={(e) => updateRow(i, 'plannedDate', e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-del-row"
                title="Remove row"
                onClick={() => removeRow(i)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="builder-footer">
          <button type="button" className="btn-outline" onClick={addRow}>
            + Add Another Topic
          </button>
          <button type="submit" className="btn-primary">
            Publish Syllabus ({topics.length} Topics)
          </button>
        </div>
      </form>
    </div>
  );
}