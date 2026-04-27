import React, { useEffect, useState } from 'react';
import api from '../api';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function CommentSection({ taskId, initialBody }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const userName = localStorage.getItem('userName') || '';
  const role = localStorage.getItem('role') || '';
  const authorName = userName || role || 'Unknown';

  const load = () => {
    api.get(`/comments/task/${taskId}`)
      .then(r => setComments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [taskId]);

  // Pre-fill textarea when a review note is passed in (e.g. after Submit for Review)
  useEffect(() => {
    if (initialBody) setBody(initialBody);
  }, [initialBody]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setPosting(true);
    try {
      await api.post(`/comments/task/${taskId}`, { author: authorName, body });
      setBody('');
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Error posting comment');
    } finally {
      setPosting(false);
    }
  };

  const initials = (name) => name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  const avatarColor = (name) => {
    const colors = ['bg-amber-500', 'bg-blue-600', 'bg-green-600', 'bg-purple-600', 'bg-red-500'];
    let hash = 0;
    for (const c of name) hash += c.charCodeAt(0);
    return colors[hash % colors.length];
  };

  return (
    <div className="card">
      <h2 className="font-semibold text-jcb-black mb-4 flex items-center gap-2">
        💬 Comments
        <span className="text-xs text-gray-400 font-normal">({comments.length})</span>
      </h2>

      {loading ? (
        <p className="text-gray-500 text-sm">Loading…</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-500 text-sm italic">No comments yet. Be the first to add one.</p>
      ) : (
        <div className="space-y-4 mb-5">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3">
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-white ${avatarColor(c.author)}`}>
                {initials(c.author)}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-sm font-semibold text-jcb-black">{c.author}</span>
                  <span className="text-xs text-gray-400">{timeAgo(c.created_at)}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="border-t border-gray-200 pt-4">
        <div className="flex gap-3">
          <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-white ${avatarColor(authorName)}`}>
            {initials(authorName)}
          </div>
          <div className="flex-1">
            <textarea
              className="input text-sm min-h-[72px] resize-none"
              placeholder={`Add a comment as ${authorName}…`}
              value={body}
              onChange={e => setBody(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(e);
              }}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-400">Ctrl+Enter to post</span>
              <button type="submit" className="btn-primary text-sm py-1.5 px-4" disabled={posting || !body.trim()}>
                {posting ? 'Posting…' : 'Post Comment'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
