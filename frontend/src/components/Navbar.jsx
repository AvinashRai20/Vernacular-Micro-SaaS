import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  LogIn, 
  UserPlus, 
  LayoutDashboard, 
  ShieldAlert, 
  User, 
  PenSquare,
  Globe
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo/Brand */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-gradient-to-tr from-brand-primary to-brand-secondary p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-all duration-300">
            <Globe className="w-5 h-5 animate-pulse-glow" />
          </div>
          <span className="font-outfit text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-800 bg-clip-text text-transparent">
            Vernac<span className="text-brand-primary">Share</span>
          </span>
        </Link>

        {/* Desktop Actions */}
        <div className="flex items-center gap-6">
          <Link 
            to="/" 
            className={`text-sm font-medium transition-colors hover:text-brand-primary ${
              isActive('/') ? 'text-brand-primary font-semibold' : 'text-dark-muted'
            }`}
          >
            Home Feed
          </Link>

          {user && (
            <>
              <Link 
                to="/dashboard" 
                className={`text-sm font-medium transition-colors hover:text-brand-primary ${
                  isActive('/dashboard') ? 'text-brand-primary font-semibold' : 'text-dark-muted'
                }`}
              >
                Dashboard
              </Link>

              {user.role === 'admin' && (
                <Link 
                  to="/admin" 
                  className={`text-sm font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-brand-warning bg-brand-warning/10 hover:bg-brand-warning/20 transition-all ${
                    isActive('/admin') ? 'ring-1 ring-brand-warning/50' : ''
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  Admin Panel
                </Link>
              )}

              <Link 
                to="/create-post" 
                className="flex items-center gap-1.5 bg-brand-primary text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all shadow-md shadow-indigo-500/25"
              >
                <PenSquare className="w-4 h-4" />
                Write Post
              </Link>
            </>
          )}

          {/* User Account Controls */}
          {user ? (
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-dark-card/50 border border-transparent hover:border-dark-border transition-all focus:outline-none"
              >
                {user.profilePic ? (
                  <img 
                    src={`/${user.profilePic}`} 
                    alt={user.name} 
                    className="w-8 h-8 rounded-full object-cover border border-brand-primary" 
                    onError={(e) => {
                      e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
                    }}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm font-medium text-dark-text hidden sm:inline">{user.name}</span>
              </button>

              {/* Profile Dropdown */}
              {dropdownOpen && (
                <>
                  {/* Backdrop closer */}
                  <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)}></div>
                  
                  <div className="absolute right-0 mt-3 w-52 glass rounded-2xl p-2 shadow-2xl z-20 animate-fade-in">
                    <div className="px-3 py-2 border-b border-dark-border/40">
                      <p className="text-xs text-dark-muted">Logged in as</p>
                      <p className="text-sm font-semibold text-dark-text truncate">{user.email}</p>
                    </div>
                    
                    <Link 
                      to="/profile" 
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 w-full text-left px-3 py-2.5 mt-1 rounded-xl text-sm text-dark-text hover:bg-dark-border/30 hover:text-brand-primary transition-all"
                    >
                      <User className="w-4 h-4" />
                      Manage Profile
                    </Link>

                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-xl text-sm text-brand-secondary hover:bg-brand-secondary/10 transition-all mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link 
                to="/login" 
                className="text-sm font-medium text-dark-text hover:text-brand-primary transition-colors flex items-center gap-1"
              >
                <LogIn className="w-4 h-4" />
                Login
              </Link>
              <Link 
                to="/register" 
                className="bg-dark-card hover:bg-dark-border/40 text-dark-text border border-dark-border text-sm font-medium px-4 py-2 rounded-xl transition-all flex items-center gap-1"
              >
                <UserPlus className="w-4 h-4" />
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
