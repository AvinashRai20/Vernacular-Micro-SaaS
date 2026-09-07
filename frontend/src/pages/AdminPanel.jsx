import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, 
  FileText, 
  FolderEdit, 
  Trash2, 
  Plus, 
  Edit, 
  Check, 
  X, 
  ShieldAlert, 
  AlertCircle 
} from 'lucide-react';

const AdminPanel = () => {
  const { user } = useAuth();
  
  // Tab control
  const [activeTab, setActiveTab] = useState('users'); // users, posts, categories
  
  // Data lists
  const [usersList, setUsersList] = useState([]);
  const [postsList, setPostsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  
  // Loaders and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Category operations helper states
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState('');
  const [editingCatName, setEditingCatName] = useState('');

  // Fetch functions
  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsersList(res.data);
    } catch (err) {
      console.error(err);
      setError('Error loading users list.');
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await axios.get('/api/posts');
      setPostsList(res.data.posts || res.data);
    } catch (err) {
      console.error(err);
      setError('Error loading posts list.');
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/api/categories');
      setCategoriesList(res.data);
    } catch (err) {
      console.error(err);
      setError('Error loading categories.');
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      const loadData = async () => {
        setLoading(true);
        setError('');
        await Promise.all([fetchUsers(), fetchPosts(), fetchCategories()]);
        setLoading(false);
      };
      loadData();
    }
  }, [user]);

  // Auth Guard
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // --- ACTIONS ---

  // Delete User
  const handleDeleteUser = async (userId) => {
    if (userId === user._id) {
      return alert("You cannot delete your own admin account.");
    }
    if (window.confirm('Are you sure you want to delete this user? All their posts will also be deleted.')) {
      try {
        await axios.delete(`/api/users/${userId}`);
        setUsersList(usersList.filter(u => u._id !== userId));
        // Also clean posts list of deleted user
        setPostsList(postsList.filter(p => p.userId?._id !== userId && p.userId !== userId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete user.');
      }
    }
  };

  // Delete Post
  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`/api/posts/${postId}`);
        setPostsList(postsList.filter(p => p._id !== postId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete post.');
      }
    }
  };

  // Add Category
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const res = await axios.post('/api/categories', { name: newCatName });
      setCategoriesList([...categoriesList, res.data].sort((a,b) => a.name.localeCompare(b.name)));
      setNewCatName('');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to add category.');
    }
  };

  // Start Category Editing
  const startEditCategory = (cat) => {
    setEditingCatId(cat._id);
    setEditingCatName(cat.name);
  };

  // Cancel Category Editing
  const cancelEditCategory = () => {
    setEditingCatId('');
    setEditingCatName('');
  };

  // Save Category Edit
  const handleSaveCategory = async (catId) => {
    if (!editingCatName.trim()) return;
    try {
      const res = await axios.put(`/api/categories/${catId}`, { name: editingCatName });
      setCategoriesList(categoriesList.map(c => c._id === catId ? res.data : c).sort((a,b) => a.name.localeCompare(b.name)));
      setEditingCatId('');
      setEditingCatName('');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to edit category.');
    }
  };

  // Delete Category
  const handleDeleteCategory = async (catId) => {
    if (window.confirm('Are you sure you want to delete this category? (Note: Posts under this category will remain, but the category listing will be deleted)')) {
      try {
        await axios.delete(`/api/categories/${catId}`);
        setCategoriesList(categoriesList.filter(c => c._id !== catId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete category.');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        
        {/* Header */}
        <section className="flex flex-col gap-2">
          <h1 className="font-outfit font-extrabold text-3xl text-dark-text tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-8 h-8 text-brand-warning animate-pulse-glow" />
            Admin Control Panel
          </h1>
          <p className="text-dark-muted text-sm">Moderate users, system posts, and configure post categories.</p>
        </section>

        {error && (
          <div className="bg-brand-secondary/10 border border-brand-secondary/20 rounded-xl p-3.5 flex items-start gap-2.5 text-brand-secondary text-sm font-medium">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex border-b border-dark-border/40 pb-px gap-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-5 py-3 rounded-t-2xl font-semibold text-sm transition-all border-b-2 ${
              activeTab === 'users'
                ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
                : 'border-transparent text-dark-muted hover:text-dark-text hover:bg-dark-card/50'
            }`}
          >
            <Users className="w-4 h-4" />
            Manage Users ({usersList.length})
          </button>
          
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 px-5 py-3 rounded-t-2xl font-semibold text-sm transition-all border-b-2 ${
              activeTab === 'posts'
                ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
                : 'border-transparent text-dark-muted hover:text-dark-text hover:bg-dark-card/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            Manage Posts ({postsList.length})
          </button>
          
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-5 py-3 rounded-t-2xl font-semibold text-sm transition-all border-b-2 ${
              activeTab === 'categories'
                ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
                : 'border-transparent text-dark-muted hover:text-dark-text hover:bg-dark-card/50'
            }`}
          >
            <FolderEdit className="w-4 h-4" />
            Manage Categories ({categoriesList.length})
          </button>
        </div>

        {/* Tab Contents */}
        {loading ? (
          <div className="flex justify-center py-12">
            <span className="w-8 h-8 border-4 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin"></span>
          </div>
        ) : (
          <div className="animate-fade-in">
            
            {/* 1. USERS TAB */}
            {activeTab === 'users' && (
              <div className="glass rounded-3xl overflow-hidden border border-dark-border/40 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-dark-card/50 border-b border-dark-border/40 text-xs font-bold uppercase tracking-wider text-dark-muted">
                        <th className="px-6 py-4">Avatar</th>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Registered Date</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border/30 text-sm text-dark-text">
                      {usersList.map((usr) => (
                        <tr key={usr._id} className="hover:bg-dark-card/25 transition-all">
                          <td className="px-6 py-4">
                            {usr.profilePic ? (
                              <img 
                                src={`/${usr.profilePic}`} 
                                alt={usr.name} 
                                className="w-8 h-8 rounded-full object-cover border border-dark-border" 
                                onError={(e) => {
                                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(usr.name)}`;
                                }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-xs">
                                {usr.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 font-semibold">{usr.name}</td>
                          <td className="px-6 py-4 text-dark-muted">{usr.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                              usr.role === 'admin' 
                                ? 'bg-brand-warning/10 text-brand-warning border border-brand-warning/20' 
                                : 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20'
                            }`}>
                              {usr.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-dark-muted text-xs">
                            {new Date(usr.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {usr._id !== user._id ? (
                              <button
                                onClick={() => handleDeleteUser(usr._id)}
                                className="text-brand-secondary hover:bg-brand-secondary/15 p-2 rounded-xl border border-transparent hover:border-brand-secondary/10 transition-all active:scale-95"
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <span className="text-xs text-dark-muted font-medium italic pr-2">You</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. POSTS TAB */}
            {activeTab === 'posts' && (
              <div className="glass rounded-3xl overflow-hidden border border-dark-border/40 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-dark-card/50 border-b border-dark-border/40 text-xs font-bold uppercase tracking-wider text-dark-muted">
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4">Author</th>
                        <th className="px-6 py-4">Language</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border/30 text-sm text-dark-text">
                      {postsList.map((pst) => (
                        <tr key={pst._id} className="hover:bg-dark-card/25 transition-all">
                          <td className="px-6 py-4 font-semibold max-w-xs truncate" title={pst.title}>
                            {pst.title}
                          </td>
                          <td className="px-6 py-4 text-dark-muted">
                            {pst.userId?.name || 'Deleted User'}
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold">{pst.language}</td>
                          <td className="px-6 py-4">
                            <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-brand-primary/20">
                              {pst.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-dark-muted text-xs">
                            {new Date(pst.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDeletePost(pst._id)}
                              className="text-brand-secondary hover:bg-brand-secondary/15 p-2 rounded-xl border border-transparent hover:border-brand-secondary/10 transition-all active:scale-95"
                              title="Delete Post"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. CATEGORIES TAB */}
            {activeTab === 'categories' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left: Add Category Form */}
                <div className="glass rounded-3xl p-6 border border-dark-border/40 h-fit">
                  <h3 className="font-outfit font-bold text-lg text-dark-text mb-4">Add Category</h3>
                  <form onSubmit={handleAddCategory} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                        Category Name
                      </label>
                      <input
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="e.g. Science, Sports"
                        className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold glass-input text-dark-text"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-brand-primary text-white text-sm font-bold py-2.5 rounded-xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/25 active:scale-95"
                    >
                      <Plus className="w-4 h-4" />
                      Add Category
                    </button>
                  </form>
                </div>

                {/* Right: Categories List */}
                <div className="lg:col-span-2 glass rounded-3xl p-6 border border-dark-border/40 flex flex-col gap-4">
                  <h3 className="font-outfit font-bold text-lg text-dark-text mb-2">Active Categories</h3>
                  
                  <div className="flex flex-col gap-2">
                    {categoriesList.map((cat) => (
                      <div 
                        key={cat._id} 
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-dark-card/40 border border-dark-border/30 hover:border-brand-primary/20 transition-all"
                      >
                        {editingCatId === cat._id ? (
                          /* Editing Mode */
                          <div className="flex items-center gap-2 flex-grow pr-4">
                            <input
                              type="text"
                              value={editingCatName}
                              onChange={(e) => setEditingCatName(e.target.value)}
                              className="flex-grow px-3 py-1.5 text-sm font-semibold glass-input text-dark-text rounded-xl"
                            />
                            <button
                              onClick={() => handleSaveCategory(cat._id)}
                              className="bg-brand-accent/15 hover:bg-brand-accent/25 text-brand-accent p-2 rounded-xl border border-brand-accent/20 transition-all"
                              title="Save"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEditCategory}
                              className="bg-dark-border/40 hover:bg-dark-border/60 text-dark-text p-2 rounded-xl transition-all"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          /* View Mode */
                          <>
                            <span className="font-semibold text-dark-text text-sm pl-2">
                              {cat.name}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => startEditCategory(cat)}
                                className="bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary p-2 rounded-xl transition-all"
                                title="Edit Category"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(cat._id)}
                                className="bg-brand-secondary/10 hover:bg-brand-secondary/20 text-brand-secondary p-2 rounded-xl transition-all"
                                title="Delete Category"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default AdminPanel;
