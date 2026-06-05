import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Edit, ArrowLeft, AlertCircle } from 'lucide-react';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [language, setLanguage] = useState('English');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch categories and post data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories first
        const catRes = await axios.get('/api/categories');
        setCategories(catRes.data);

        // Fetch post details
        const postRes = await axios.get(`/api/posts/${id}`);
        setTitle(postRes.data.title);
        setContent(postRes.data.content);
        setLanguage(postRes.data.language);
        setCategory(postRes.data.category);
      } catch (err) {
        console.error('Error fetching edit page data:', err);
        setError('Error loading post information or categories.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content || !language || !category) {
      return setError('All fields are required');
    }

    setError('');
    setSubmitLoading(true);

    try {
      await axios.put(`/api/posts/${id}`, {
        title,
        content,
        language,
        category
      });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error updating post');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <span className="w-8 h-8 border-4 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin"></span>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="flex-grow max-w-3xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        
        {/* Back header */}
        <div className="flex items-center gap-3">
          <Link 
            to="/dashboard"
            className="p-2 rounded-xl bg-dark-card hover:bg-dark-border/40 text-dark-text border border-dark-border transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-outfit font-extrabold text-2xl text-dark-text tracking-tight flex items-center gap-2">
              <Edit className="w-6 h-6 text-brand-primary" />
              Edit Post
            </h1>
            <p className="text-dark-muted text-xs">Update your post parameters or content details</p>
          </div>
        </div>

        {error && (
          <div className="bg-brand-secondary/10 border border-brand-secondary/20 rounded-xl p-3.5 flex items-start gap-2.5 text-brand-secondary text-sm font-medium mb-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 md:p-8 border border-dark-border/40 flex flex-col gap-6 shadow-2xl animate-fade-in">
          
          {/* Title input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
              Post Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your post a descriptive title..."
              className="w-full px-4 py-3 rounded-xl text-sm font-semibold glass-input text-dark-text placeholder:text-dark-muted"
              maxLength={100}
              required
            />
          </div>

          {/* Grid for parameters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Language Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text bg-white cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi (हिंदी)</option>
                <option value="Marathi">Marathi (मराठी)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Telugu">Telugu (తెలుగు)</option>
              </select>
            </div>

            {/* Category Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text bg-white cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Content Body */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
              Post Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your article body here..."
              rows={8}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text placeholder:text-dark-muted resize-none leading-relaxed"
              required
            />
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 border-t border-dark-border/40 pt-6 mt-2">
            <Link 
              to="/dashboard"
              className="px-5 py-3 rounded-xl text-sm font-semibold hover:bg-dark-card transition-all text-dark-text border border-transparent hover:border-dark-border"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitLoading}
              className="bg-brand-primary text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {submitLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>

        </form>

      </main>

      <Footer />
    </div>
  );
};

export default EditPost;
