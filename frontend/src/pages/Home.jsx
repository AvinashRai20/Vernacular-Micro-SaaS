import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SearchBar from '../components/SearchBar';
import PostCard from '../components/PostCard';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, FilePlus, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('/api/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Error loading categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch posts when filters change
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { sort, page, limit: 12 };
        if (searchQuery) params.search = searchQuery;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedLanguage) params.language = selectedLanguage;

        const res = await axios.get('/api/posts', { params });
        setPosts(previous => page === 1 ? (res.data.posts || res.data) : [...previous, ...(res.data.posts || res.data)]);
        setPages(res.data.pages || 1);
      } catch (err) {
        console.error('Error fetching posts:', err);
        setError('Could not load posts. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    // Debounce search slightly
    const delayDebounce = setTimeout(() => {
      fetchPosts();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, selectedCategory, selectedLanguage, sort, page]);

  const updateSearchQuery = value => {
    setPage(1);
    setSearchQuery(value);
  };

  const updateCategory = value => {
    setPage(1);
    setSelectedCategory(value);
  };

  const updateLanguage = value => {
    setPage(1);
    setSelectedLanguage(value);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedLanguage('');
    setSort('recent');
  };

  // Handle post deletion
  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`/api/posts/${postId}`);
        setPosts(posts.filter(p => p._id !== postId));
      } catch (err) {
        console.error('Error deleting post:', err);
        alert(err.response?.data?.message || 'Failed to delete post');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        
        {/* Banner Section */}
        <section className="glass rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative border border-dark-border/40">
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl -z-10"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-secondary/5 rounded-full blur-3xl -z-10"></div>
          
          <div className="flex-1 flex flex-col gap-3">
            <h1 className="font-outfit font-extrabold text-3xl md:text-4xl text-dark-text tracking-tight leading-tight">
              Express Yourself in Your <span className="bg-gradient-to-r from-brand-primary via-indigo-400 to-brand-secondary bg-clip-text text-transparent">Own Language</span>
            </h1>
            <p className="text-dark-muted text-sm md:text-base max-w-xl">
              Write, share, and discover articles, news, education guides, and micro-posts in Hindi, Marathi, English, Tamil, and Telugu.
            </p>
          </div>

          <div className="w-full md:w-auto">
            <SearchBar searchQuery={searchQuery} setSearchQuery={updateSearchQuery} />
          </div>
        </section>

        {/* Content Section (Sidebar + Feed) */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar filters */}
          <Sidebar 
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={updateCategory}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={updateLanguage}
          />

          {/* Posts Feed */}
          <div className="flex-grow flex flex-col gap-6">
            
            {/* Active Filters Display */}
            {(selectedCategory || selectedLanguage || searchQuery) && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-dark-muted">
                <span>Active Filters:</span>
                {selectedCategory && (
                  <span className="bg-brand-primary/10 border border-brand-primary/30 text-brand-primary px-2.5 py-1 rounded-lg">
                    Category: {selectedCategory}
                  </span>
                )}
                {selectedLanguage && (
                  <span className="bg-brand-secondary/10 border border-brand-secondary/30 text-brand-secondary px-2.5 py-1 rounded-lg">
                    Language: {selectedLanguage}
                  </span>
                )}
                {searchQuery && (
                  <span className="bg-dark-card border border-dark-border text-dark-text px-2.5 py-1 rounded-lg truncate max-w-xs">
                    Search: "{searchQuery}"
                  </span>
                )}
                <button onClick={clearFilters} className="flex items-center gap-1 text-brand-secondary hover:underline"><X className="h-3 w-3" /> Clear all</button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-dark-muted"><SlidersHorizontal className="h-4 w-4" /> Discover</div>
              <select value={sort} onChange={event => { setPage(1); setSort(event.target.value); }} className="glass-input rounded-xl px-3 py-2 text-xs font-semibold text-dark-text">
                <option value="recent">Recently added</option>
                <option value="trending">Trending</option>
                <option value="popular">Popular</option>
                <option value="featured">Featured</option>
              </select>
            </div>

            {/* Posts Grid / State */}
            {loading ? (
              // Loading skeletons
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(idx => (
                  <div key={idx} className="glass rounded-3xl p-6 flex flex-col gap-4 animate-pulse">
                    <div className="flex justify-between">
                      <div className="h-6 w-24 bg-dark-border rounded-lg skeleton-shimmer"></div>
                      <div className="h-6 w-16 bg-dark-border rounded-lg skeleton-shimmer"></div>
                    </div>
                    <div className="h-7 w-3/4 bg-dark-border rounded-lg skeleton-shimmer mt-2"></div>
                    <div className="flex gap-2">
                      <div className="h-4 w-4 bg-dark-border rounded-full skeleton-shimmer"></div>
                      <div className="h-4 w-28 bg-dark-border rounded-lg skeleton-shimmer"></div>
                    </div>
                    <div className="space-y-2 mt-2">
                      <div className="h-4 w-full bg-dark-border rounded-lg skeleton-shimmer"></div>
                      <div className="h-4 w-full bg-dark-border rounded-lg skeleton-shimmer"></div>
                      <div className="h-4 w-2/3 bg-dark-border rounded-lg skeleton-shimmer"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="glass rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-3">
                <AlertCircle className="w-12 h-12 text-brand-secondary" />
                <p className="text-dark-text font-medium">{error}</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="glass rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 border border-dashed border-dark-border">
                <div className="bg-dark-card p-4 rounded-full text-dark-muted">
                  <FilePlus className="w-10 h-10" />
                </div>
                <h3 className="font-outfit font-bold text-xl text-dark-text">No Posts Found</h3>
                <p className="text-dark-muted text-sm max-w-sm">
                  We couldn't find any posts matching your selected filters. Try adjusting your query or write a new post!
                </p>
                {user ? (
                  <Link 
                    to="/create-post" 
                    className="bg-brand-primary text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/25"
                  >
                    Create a Post
                  </Link>
                ) : (
                  <Link 
                    to="/login" 
                    className="bg-dark-card border border-dark-border text-dark-text text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-dark-border/40 transition-all"
                  >
                    Login to Write Post
                  </Link>
                )}
              </div>
            ) : (
              // Posts feed list
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map(post => (
                  <PostCard 
                    key={post._id} 
                    post={post} 
                    onDelete={handleDeletePost}
                    onEdit={(id) => window.location.href = `/edit-post/${id}`}
                  />
                ))}
              </div>
            )}

            {!loading && !error && posts.length > 0 && page < pages && (
              <button onClick={() => setPage(previous => previous + 1)} className="self-center rounded-xl border border-dark-border bg-dark-card px-5 py-2.5 text-sm font-semibold text-dark-text hover:border-brand-primary hover:text-brand-primary">
                Load more posts
              </button>
            )}

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
};

export default Home;
