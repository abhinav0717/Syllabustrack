import { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';

export default function TopicDoubtThread({ topicId, subjectId }) {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [question, setQuestion] = useState('');
  const [replyText, setReplyText] = useState({});
  const [loading, setLoading] = useState(true);

  const loadDoubts = async () => {
    try {
      const data = await apiFetch(`/doubts/${topicId}`);
      setDoubts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoubts();
  }, [topicId]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    await apiFetch(`/doubts/${topicId}`, {
      method: 'POST',
      body: JSON.stringify({ question, subjectId }),
    });
    setQuestion('');
    loadDoubts();
  };

  const handleReply = async (e, doubtId) => {
    e.preventDefault();
    const text = replyText[doubtId];
    if (!text?.trim()) return;
    await apiFetch(`/doubts/${doubtId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    setReplyText((prev) => ({ ...prev, [doubtId]: '' }));
    loadDoubts();
  };

  const handleToggleResolve = async (doubtId) => {
    await apiFetch(`/doubts/${doubtId}/resolve`, { method: 'PATCH' });
    loadDoubts();
  };

  return (
    <div className="doubt-drawer">
      <form onSubmit={handleAsk} className="doubt-ask-form">
        <input
          type="text"
          placeholder="Ask a doubt or share a note about this topic..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="btn-primary btn-xs">
          Post Doubt
        </button>
      </form>

      {loading ? (
        <small style={{ opacity: 0.7 }}>Loading discussion...</small>
      ) : doubts.length === 0 ? (
        <small style={{ opacity: 0.7 }}>No doubts asked on this topic yet. Start the thread!</small>
      ) : (
        <div className="doubt-list">
          {doubts.map((d) => {
            const canResolve =
              user?.role === 'teacher' || user?.role === 'hod' || d.askedBy === user?.id;

            return (
              <div key={d._id} className="doubt-item">
                <div className="doubt-item-head">
                  <div>
                    <strong>{d.authorName}</strong>{' '}
                    <span className="doubt-role-tag">{d.authorRole?.toUpperCase()}</span>
                    {d.isResolved && <span className="doubt-resolved-badge">✓ Resolved</span>}
                  </div>
                  {canResolve && (
                    <button
                      type="button"
                      className="btn-outline btn-xs"
                      onClick={() => handleToggleResolve(d._id)}
                    >
                      {d.isResolved ? 'Reopen' : 'Mark Resolved'}
                    </button>
                  )}
                </div>

                <p className="doubt-question-text">{d.question}</p>

                {/* Replies List */}
                {d.replies?.length > 0 && (
                  <div className="doubt-replies">
                    {d.replies.map((r) => {
                      const isFaculty = r.authorRole === 'teacher' || r.authorRole === 'hod';
                      return (
                        <div
                          key={r._id}
                          className={`doubt-reply-card ${isFaculty ? 'faculty-reply' : ''}`}
                        >
                          <div className="doubt-reply-meta">
                            <strong>{r.authorName}</strong>
                            {isFaculty ? (
                              <span className="faculty-verified-pill">
                                ★ Faculty ({r.authorRole.toUpperCase()})
                              </span>
                            ) : (
                              <span className="doubt-role-tag">STUDENT</span>
                            )}
                          </div>
                          <div>{r.text}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Reply Input */}
                <form onSubmit={(e) => handleReply(e, d._id)} className="doubt-reply-form">
                  <input
                    type="text"
                    placeholder={
                      user?.role === 'teacher' || user?.role === 'hod'
                        ? 'Write official faculty answer...'
                        : 'Write a reply...'
                    }
                    value={replyText[d._id] || ''}
                    onChange={(e) =>
                      setReplyText((prev) => ({ ...prev, [d._id]: e.target.value }))
                    }
                  />
                  <button type="submit" className="btn-outline btn-xs">
                    Reply
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}