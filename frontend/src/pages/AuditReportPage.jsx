import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';

export default function AuditReportPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [revisedIds, setRevisedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const subs = await apiFetch('/subjects');
        setSubjects(subs);
        if (user?.role === 'student') {
          const prog = await apiFetch('/progress');
          setRevisedIds(prog.map((p) => p.topic));
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const totalSubjects = subjects.length;
  const totalTopics = subjects.reduce((acc, s) => acc + s.totalTopics, 0);
  const coveredTopics = subjects.reduce((acc, s) => acc + s.coveredTopics, 0);
  const behindSubjects = subjects.filter((s) => s.isBehindSchedule).length;
  const overallCoverage = totalTopics > 0 ? Math.round((coveredTopics / totalTopics) * 100) : 0;

  // 1. Export CSV Audit Report
  const handleExportCSV = () => {
    const headers = [
      'Subject Code',
      'Subject Name',
      'Department',
      'Total Topics',
      'Covered Topics',
      'Pending Topics',
      'Coverage (%)',
      'Schedule Status',
    ];

    const rows = subjects.map((sub) => [
      `"${sub.code}"`,
      `"${sub.name}"`,
      `"${sub.department}"`,
      sub.totalTopics,
      sub.coveredTopics,
      sub.totalTopics - sub.coveredTopics,
      `${sub.coveragePercentage}%`,
      sub.isBehindSchedule ? 'Behind Schedule' : 'On Track',
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SyllabusTrack_Audit_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 2. Print / Save as PDF
  const handlePrintPDF = () => {
    window.print();
  };

  if (loading) return <div className="portal-card">Generating audit report...</div>;

  return (
    <div className="page-section audit-print-area">
      <div className="section-header-row">
        <div>
          <h1>📊 Academic Syllabus Audit Report</h1>
          <p>
            Generated for <strong>{user?.name}</strong> ({user?.role?.toUpperCase()}) • Date:{' '}
            {new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>

        <div className="csv-toolbar no-print">
          <button type="button" className="btn-outline" onClick={handleExportCSV}>
            ⬇ Export CSV Sheet
          </button>
          <button type="button" className="btn-primary" onClick={handlePrintPDF}>
            🖨 Print / Save PDF
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="st-kpi-row mb-4">
        <div className="st-kpi pastel-blue">
          <div className="st-kpi-icon bg-blue">📚</div>
          <div>
            <div className="st-kpi-num">{totalSubjects}</div>
            <div className="st-kpi-label text-blue">Total Subjects</div>
          </div>
        </div>

        <div className="st-kpi pastel-green">
          <div className="st-kpi-icon bg-green">✓</div>
          <div>
            <div className="st-kpi-num">{overallCoverage}%</div>
            <div className="st-kpi-label text-green">
              Overall Coverage ({coveredTopics}/{totalTopics})
            </div>
          </div>
        </div>

        <div className="st-kpi pastel-peach">
          <div className="st-kpi-icon bg-orange">⚠</div>
          <div>
            <div className="st-kpi-num">{behindSubjects}</div>
            <div className="st-kpi-label text-orange">Behind Schedule</div>
          </div>
        </div>
      </div>

      {/* Detailed Audit Table */}
      <div className="portal-card">
        <h3 className="mb-3">Subject-Wise Compliance & Schedule Breakdown</h3>
        <div className="audit-table-wrap">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject Name</th>
                <th>Department</th>
                <th>Covered / Total</th>
                <th>Coverage %</th>
                {user?.role === 'student' && <th>My Revision</th>}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub) => {
                const subTopicIds = sub.topics.map((t) => t._id);
                const revCount = subTopicIds.filter((id) => revisedIds.includes(id)).length;
                const revPct =
                  sub.totalTopics > 0 ? Math.round((revCount / sub.totalTopics) * 100) : 0;

                return (
                  <tr key={sub._id}>
                    <td>
                      <strong>{sub.code}</strong>
                    </td>
                    <td>{sub.name}</td>
                    <td>{sub.department}</td>
                    <td>
                      {sub.coveredTopics} / {sub.totalTopics} Topics
                    </td>
                    <td>
                      <div className="table-bar-cell">
                        <div className="st-plain-track" style={{ width: '90px' }}>
                          <div
                            className="st-plain-fill"
                            style={{
                              width: `${sub.coveragePercentage}%`,
                              backgroundColor: sub.isBehindSchedule ? '#f59e0b' : '#2563eb',
                            }}
                          />
                        </div>
                        <span>{sub.coveragePercentage}%</span>
                      </div>
                    </td>
                    {user?.role === 'student' && (
                      <td>
                        {revCount}/{sub.totalTopics} ({revPct}%)
                      </td>
                    )}
                    <td>
                      {sub.isBehindSchedule ? (
                        <span className="st-pill-behind">Behind Schedule</span>
                      ) : (
                        <span className="st-pill-ontrack">On Track</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}