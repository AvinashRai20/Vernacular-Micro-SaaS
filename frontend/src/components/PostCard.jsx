import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Edit2, Trash2, Calendar, User, Globe, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const PostCard = ({ post, onEdit, onDelete }) => {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);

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
