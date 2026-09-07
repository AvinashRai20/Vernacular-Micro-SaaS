import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Edit2, Trash2, Calendar, Globe, MessageSquare, Heart, Bookmark, Share2, Copy, Flag, Eye, Send, Download } from 'lucide-react';

const PostCard = ({ post, onEdit, onDelete }) => {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(() => user?._id && post.likes?.some(id => (id._id || id).toString() === user._id.toString()));
  const [saved, setSaved] = useState(() => user?._id && post.bookmarks?.some(id => (id._id || id).toString() === user._id.toString()));
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    axios.post(`/api/posts/${post._id}/view`).catch(() => {});
  }, [post._id]);

  const requireLogin = () => {
    setMessage('Please log in to use this action.');
  };

  const toggleLike = async () => {
    if (!user) return requireLogin();
    try {
      const res = await axios.post(`/api/posts/${post._id}/like`);
      setLiked(res.data.liked);
      setLikeCount(res.data.likeCount);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update like.');
    }
  };

  const toggleBookmark = async () => {
    if (!user) return requireLogin();
    try {
      const res = await axios.post(`/api/posts/${post._id}/bookmark`);
      setSaved(res.data.saved);
      setMessage(res.data.saved ? 'Saved to your library.' : 'Removed from your library.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update saved content.');
    }
  };

  const loadComments = async () => {
    try {
      const res = await axios.get(`/api/comments/post/${post._id}`);
      setComments(res.data);
      setShowComments(true);
    } catch {
      setMessage('Unable to load comments.');
    }
  };

  const submitComment = async (event) => {
    event.preventDefault();
    if (!user) return requireLogin();
    if (!commentText.trim()) return;
    try {
      const res = await axios.post(`/api/comments/post/${post._id}`, { text: commentText, parentId: replyTo });
      setComments(previous => [...previous, res.data]);
      setCommentText('');
      setReplyTo(null);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to add comment.');
    }
  };

  const likeComment = async (commentId) => {
    if (!user) return requireLogin();
    try {
      const res = await axios.post(`/api/comments/${commentId}/like`);
      setComments(previous => previous.map(comment => comment._id === commentId
        ? { ...comment, likes: Array(res.data.likeCount).fill('liked') }
        : comment));
    } catch {
      setMessage('Unable to update comment like.');
    }
  };

  const copyPost = async () => {
    await navigator.clipboard.writeText(`${post.title}\n\n${post.content}`);
    setMessage('Post text copied.');
  };

  const sharePost = async () => {
    const url = `${window.location.origin}/?post=${post._id}`;
    if (navigator.share) await navigator.share({ title: post.title, text: post.content, url });
    else {
      await navigator.clipboard.writeText(url);
      setMessage('Post link copied.');
    }
  };

  const downloadPost = () => {
    const blob = new Blob([`${post.title}\n\n${post.content}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${post.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'post'}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const reportPost = async () => {
    if (!user) return requireLogin();
    const reason = window.prompt('Why are you reporting this post?', 'Inappropriate content');
    if (!reason) return;
    try {
      await axios.post(`/api/posts/${post._id}/report`, { reason });
      setMessage('Report submitted for moderation.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to report post.');
    }
  };

  const isOwner = user && post.userId && (user._id === post.userId._id || user._id === post.userId);
  const isAdmin = user && user.role === 'admin';
  const showControls = isOwner || isAdmin;

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const authorName = post.userId?.name || 'Anonymous User';
  const authorPic = post.userId?.profilePic;

  const wordLimit = 40;
  const words = post.content.split(/\s+/);
  const isLongContent = words.length > wordLimit;
  const displayContent = expanded 
    ? post.content 
    : (isLongContent ? words.slice(0, wordLimit).join(' ') + '...' : post.content);

  // Styling maps for categories/languages
  const getLanguageColor = (lang) => {
    switch (lang) {
      case 'Hindi': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'Marathi': return 'bg-amber-500/10 text-amber-700 border-amber-500/20';
      case 'English': return 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20';
      case 'Tamil': return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
      case 'Telugu': return 'bg-pink-500/10 text-pink-600 border-pink-500/20';
      default: return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
    }
  };

  return (
    <article className="glass rounded-3xl p-6 glass-hover animate-fade-in flex flex-col gap-4">
      {/* Category and Language Badges */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-3 py-1 rounded-full">
          {post.category}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${getLanguageColor(post.language)}`}>
          <Globe className="w-3.5 h-3.5" />
          {post.language}
        </span>
      </div>

      {/* Post Title */}
      <div>
        <h3 className="font-outfit font-bold text-xl text-dark-text tracking-tight leading-snug">
          {post.title}
        </h3>
        
        {/* Author info */}
        <div className="flex items-center gap-2 mt-2">
          {authorPic ? (
            <img 
              src={`/${authorPic}`} 
              alt={authorName} 
              className="w-5.5 h-5.5 rounded-full object-cover border border-dark-border"
              onError={(e) => {
                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(authorName)}`;
              }}
            />
          ) : (
            <div className="w-5.5 h-5.5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-white font-bold">
              {authorName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-xs font-medium text-dark-muted">
            by {authorName}
          </span>
          <span className="text-[10px] text-dark-muted/60 flex items-center gap-0.5 ml-2">
            <Calendar className="w-3 h-3" />
            {formatDate(post.createdAt)}
          </span>
        </div>
      </div>

      {/* Post Content */}
      <div className="text-dark-muted text-sm leading-relaxed whitespace-pre-wrap">
        {displayContent}
        {isLongContent && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-brand-primary hover:text-indigo-700 font-semibold text-xs ml-1.5 focus:outline-none"
          >
            {expanded ? 'Show Less' : 'Read Full Post'}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-dark-border/40 pt-4 text-xs">
        <button onClick={toggleLike} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${liked ? 'text-brand-secondary bg-brand-secondary/10' : 'text-dark-muted hover:text-brand-secondary'}`} title="Like or unlike post">
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} /> {likeCount}
        </button>
        <button onClick={toggleBookmark} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${saved ? 'text-brand-primary bg-brand-primary/10' : 'text-dark-muted hover:text-brand-primary'}`} title="Save or remove bookmark">
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} /> Save
        </button>
        <button onClick={showComments ? () => setShowComments(false) : loadComments} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-dark-muted hover:text-brand-primary" title="View comments">
          <MessageSquare className="w-4 h-4" /> Comments
        </button>
        <button onClick={sharePost} className="p-1.5 rounded-lg text-dark-muted hover:text-brand-primary" title="Share post"><Share2 className="w-4 h-4" /></button>
        <button onClick={copyPost} className="p-1.5 rounded-lg text-dark-muted hover:text-brand-primary" title="Copy post text"><Copy className="w-4 h-4" /></button>
        <button onClick={downloadPost} className="p-1.5 rounded-lg text-dark-muted hover:text-brand-primary" title="Download post"><Download className="w-4 h-4" /></button>
        <button onClick={reportPost} className="p-1.5 rounded-lg text-dark-muted hover:text-brand-secondary" title="Report post"><Flag className="w-4 h-4" /></button>
        <span className="ml-auto flex items-center gap-1 text-dark-muted" title="View count"><Eye className="w-3.5 h-3.5" />{post.views || 0}</span>
      </div>

      {message && <p className="text-xs text-brand-primary">{message}</p>}

      {showComments && (
        <div className="flex flex-col gap-3 border-t border-dark-border/40 pt-3">
          {comments.length === 0 ? <p className="text-xs text-dark-muted">No comments yet.</p> : comments.filter(comment => !comment.parentId).map(comment => (
            <div key={comment._id} className="text-xs text-dark-muted">
              <p><strong className="text-dark-text">{comment.userId?.name}</strong> {comment.text}</p>
              <div className="flex items-center gap-3 mt-1">
                <button onClick={() => likeComment(comment._id)} className="flex items-center gap-1 hover:text-brand-secondary"><Heart className="w-3 h-3" /> {comment.likes?.length || 0}</button>
                <button onClick={() => setReplyTo(comment._id)} className="hover:text-brand-primary">Reply</button>
              </div>
              {comments.filter(reply => reply.parentId === comment._id).map(reply => <p key={reply._id} className="ml-4 mt-2"><strong className="text-dark-text">{reply.userId?.name}</strong> {reply.text}</p>)}
            </div>
          ))}
          <form onSubmit={submitComment} className="flex items-center gap-2">
            <input value={commentText} onChange={event => setCommentText(event.target.value)} placeholder={replyTo ? 'Write a reply...' : 'Add a comment...'} className="glass-input min-w-0 flex-1 rounded-lg px-3 py-2 text-xs" />
            <button type="submit" className="rounded-lg bg-brand-primary p-2 text-white" title="Post comment"><Send className="w-3.5 h-3.5" /></button>
          </form>
        </div>
      )}

      {/* Post Controls (Owner/Admin) */}
      {showControls && (
        <div className="flex items-center gap-3 border-t border-dark-border/40 pt-4 mt-auto justify-end">
          {onEdit && isOwner && (
            <button
              onClick={() => onEdit(post._id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-brand-primary bg-brand-primary/5 hover:bg-brand-primary/10 border border-brand-primary/10 hover:border-brand-primary/20 transition-all active:scale-95"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(post._id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-brand-secondary bg-brand-secondary/5 hover:bg-brand-secondary/10 border border-brand-secondary/10 hover:border-brand-secondary/20 transition-all active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
};

export default PostCard;
