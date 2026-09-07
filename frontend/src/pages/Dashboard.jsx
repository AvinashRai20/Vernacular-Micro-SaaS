import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  User, 
  Settings, 
  PenSquare, 
  ShieldAlert, 
  ArrowRight,
  Clock,
  Trash2,
  Edit
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    postCount: 0,
    recentPosts: [],
    savedPosts: [],
    viewedPosts: [],
    recommendations: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('/api/users/profile');
      const [savedRes, historyRes, recommendationsRes] = await Promise.all([
        axios.get('/api/posts/saved/list'),
        axios.get('/api/posts/history/list'),
        axios.get('/api/posts/recommendations/list')
      ]);
      setStats({
        postCount: res.data.postCount,
        recentPosts: res.data.recentPosts,
        savedPosts: savedRes.data,
        viewedPosts: historyRes.data,
        recommendations: recommendationsRes.data
      });
    } catch (err) {
      console.error('Error fetching dashboard:', err);
      setError('Could not retrieve dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`/api/posts/${postId}`);
        setStats(prev => ({
          ...prev,
          postCount: prev.postCount - 1,
          recentPosts: prev.recentPosts.filter(p => p._id !== postId)
        }));
      } catch (err) {
        console.error(err);
        alert('Failed to delete post');
      }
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

      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        
        {/* Welcome Section */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-dark-border/40 pb-6">
          <div>
            <h1 className="font-outfit font-extrabold text-3xl text-dark-text tracking-tight">
              Dashboard
            </h1>
            <p className="text-dark-muted text-sm mt-1">
              Welcome back, <span className="text-brand-primary font-semibold">{user?.name}</span>. Manage your regional posts here.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              to="/profile" 
              className="flex items-center gap-1.5 bg-dark-card hover:bg-dark-border/40 text-dark-text border border-dark-border text-sm font-semibold px-4.5 py-2.5 rounded-xl transition-all"
            >
              <Settings className="w-4 h-4" />
              Settings
            </Link>
            <Link 
              to="/create-post" 
              className="flex items-center gap-1.5 bg-brand-primary text-white text-sm font-semibold px-4.5 py-2.5 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all shadow-lg shadow-indigo-500/25"
            >
              <PenSquare className="w-4 h-4" />
              Create Post
            </Link>
          </div>
        </section>

        {error && (
          <div className="bg-brand-secondary/15 border border-brand-secondary/35 text-brand-secondary p-4 rounded-2xl text-sm font-medium">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Total Posts */}
          <div className="glass rounded-3xl p-6 flex items-center justify-between border border-dark-border/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full blur-2xl"></div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold uppercase tracking-wider text-dark-muted">Total Posts</span>
              <span className="font-outfit font-extrabold text-4xl text-dark-text mt-1">{stats.postCount}</span>
            </div>
            <div className="bg-brand-primary/10 p-3 rounded-2xl text-brand-primary">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2: Account Role */}
          <div className="glass rounded-3xl p-6 flex items-center justify-between border border-dark-border/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-secondary/5 rounded-full blur-2xl"></div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold uppercase tracking-wider text-dark-muted">Account Type</span>
              <span className="font-outfit font-extrabold text-2xl text-dark-text mt-2 capitalize">{user?.role}</span>
            </div>
            <div className="bg-brand-secondary/10 p-3 rounded-2xl text-brand-secondary">
              <User className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3: Quick Admin Access */}
          <div className="glass rounded-3xl p-6 flex items-center justify-between border border-dark-border/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-accent/5 rounded-full blur-2xl"></div>
            {user?.role === 'admin' ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-dark-muted">Administration</span>
                  <Link to="/admin" className="text-brand-warning text-sm font-semibold hover:underline flex items-center gap-1.5 mt-2">
                    Open Admin Panel <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="bg-brand-warning/10 p-3 rounded-2xl text-brand-warning">
                  <ShieldAlert className="w-6 h-6" />
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-dark-muted">Need Help?</span>
                  <a href="#" className="text-brand-accent text-sm font-semibold hover:underline flex items-center gap-1.5 mt-2">
                    Contact Support <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
                <div className="bg-brand-accent/10 p-3 rounded-2xl text-brand-accent">
                  <Settings className="w-6 h-6" />
                </div>
              </>
            )}
          </div>
        </section>

        {/* Content lists */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
          
          {/* Recent Posts List (Left 2 columns) */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <h3 className="font-outfit font-bold text-xl text-dark-text flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-primary" />
              Your Recent Posts
            </h3>
            
            {stats.recentPosts.length === 0 ? (
              <div className="glass rounded-3xl p-10 text-center flex flex-col items-center justify-center gap-4 border border-dashed border-dark-border">
                <p className="text-dark-muted text-sm">
                  You haven't written any posts yet. Start sharing today!
                </p>
                <Link 
                  to="/create-post"
                  className="text-brand-primary text-sm font-semibold hover:underline flex items-center gap-1"
                >
                  Create your first post <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {stats.recentPosts.map(post => (
                  <div key={post._id} className="glass rounded-2xl p-5 flex items-center justify-between border border-dark-border/30 hover:border-brand-primary/30 transition-all">
                    <div className="flex flex-col gap-1 truncate pr-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                        {post.category} • {post.language}
                      </span>
                      <h4 className="font-semibold text-dark-text truncate max-w-md">
                        {post.title}
                      </h4>
                      <span className="text-[10px] text-dark-muted">
                        Published {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/edit-post/${post._id}`}
                        className="bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary p-2 rounded-xl transition-all"
                        title="Edit Post"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeletePost(post._id)}
                        className="bg-brand-secondary/10 hover:bg-brand-secondary/20 text-brand-secondary p-2 rounded-xl transition-all"
                        title="Delete Post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User Profile Summary Card (Right 1 column) */}
          <div className="flex flex-col gap-5">
            <h3 className="font-outfit font-bold text-xl text-dark-text flex items-center gap-2">
              <User className="w-5 h-5 text-brand-secondary" />
              Profile details
            </h3>

            <div className="glass rounded-3xl p-6 border border-dark-border/40 flex flex-col items-center gap-4 text-center">
              <div className="relative">
                {user?.profilePic ? (
                  <img 
                    src={`/${user.profilePic}`} 
                    alt={user.name} 
                    className="w-24 h-24 rounded-full object-cover border-4 border-brand-primary/40"
                    onError={(e) => {
                      e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
                    }}
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-extrabold text-3xl shadow-lg">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-outfit font-bold text-lg text-dark-text">{user?.name}</h4>
                <p className="text-xs text-dark-muted mt-0.5">{user?.email}</p>
              </div>

              <div className="w-full border-t border-dark-border/40 pt-4 mt-2">
                <Link 
                  to="/profile"
                  className="w-full block bg-dark-card hover:bg-dark-border/30 text-dark-text text-sm font-semibold py-2.5 rounded-xl border border-dark-border transition-all"
                >
                  Edit Profile & Photo
                </Link>
              </div>
            </div>
          </div>

        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass rounded-3xl p-5 border border-dark-border/40">
            <h3 className="font-outfit font-bold text-lg text-dark-text">My Saved Content</h3>
            <p className="mt-1 text-sm text-dark-muted">{stats.savedPosts.length} bookmarked posts</p>
            <Link to="/?sort=popular" className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline">Browse saved topics</Link>
          </div>
          <div className="glass rounded-3xl p-5 border border-dark-border/40">
            <h3 className="font-outfit font-bold text-lg text-dark-text">View History</h3>
            <p className="mt-1 text-sm text-dark-muted">{stats.viewedPosts.length} recently viewed posts</p>
            <Link to="/" className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline">Return to feed</Link>
          </div>
          <div className="glass rounded-3xl p-5 border border-dark-border/40">
            <h3 className="font-outfit font-bold text-lg text-dark-text">For You</h3>
            <p className="mt-1 text-sm text-dark-muted">{stats.recommendations.length} recommendations based on your activity</p>
            <Link to="/" className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline">Explore recommendations</Link>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
