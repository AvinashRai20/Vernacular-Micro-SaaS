import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Newspaper, 
  Cpu, 
  Briefcase, 
  Clapperboard, 
  RotateCcw,
  Tag,
  Languages
} from 'lucide-react';

const Sidebar = ({ 
  categories = [], 
  selectedCategory, 
  setSelectedCategory,
  selectedLanguage,
  setSelectedLanguage
}) => {
  const { user } = useAuth();
  
  // Custom icons for default categories
  const getCategoryIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'education': return <BookOpen className="w-4 h-4" />;
      case 'news': return <Newspaper className="w-4 h-4" />;
      case 'technology': return <Cpu className="w-4 h-4" />;
      case 'business': return <Briefcase className="w-4 h-4" />;
      case 'entertainment': return <Clapperboard className="w-4 h-4" />;
      default: return <Tag className="w-4 h-4" />;
    }
  };

  const languages = ['Hindi', 'Marathi', 'English', 'Tamil', 'Telugu'];

  const resetFilters = () => {
    setSelectedCategory('');
    setSelectedLanguage('');
  };

  return (
    <aside className="w-full lg:w-64 flex flex-col gap-6">
      
      {/* User profile card mini */}
      {user && (
        <div className="glass rounded-3xl p-5 flex items-center gap-4 animate-fade-in">
          {user.profilePic ? (
            <img 
              src={`/${user.profilePic}`} 
              alt={user.name} 
              className="w-12 h-12 rounded-full object-cover border-2 border-brand-primary/50"
              onError={(e) => {
                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-extrabold text-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="overflow-hidden">
            <h4 className="font-outfit font-semibold text-dark-text truncate">{user.name}</h4>
            <p className="text-xs text-dark-muted capitalize">{user.role} Account</p>
          </div>
        </div>
      )}

      {/* Filter Options */}
      <div className="glass rounded-3xl p-5 flex flex-col gap-6">
        
        <div className="flex items-center justify-between border-b border-dark-border/40 pb-3">
          <h3 className="font-outfit font-bold text-dark-text tracking-wide text-sm uppercase">
            Filter Feed
          </h3>
          {(selectedCategory || selectedLanguage) && (
            <button 
              onClick={resetFilters}
              className="text-xs text-brand-secondary flex items-center gap-1 hover:underline focus:outline-none"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-xs font-semibold text-dark-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-brand-primary" />
            Categories
          </h4>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => setSelectedCategory('')}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center gap-2.5 ${
                !selectedCategory 
                  ? 'bg-brand-primary/15 text-brand-primary font-medium' 
                  : 'text-dark-muted hover:bg-dark-card hover:text-dark-text'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id || cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center gap-2.5 ${
                  selectedCategory === cat.name
                    ? 'bg-brand-primary/15 text-brand-primary font-medium' 
                    : 'text-dark-muted hover:bg-dark-card hover:text-dark-text'
                }`}
              >
                <span className="text-current">{getCategoryIcon(cat.name)}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Languages */}
        <div>
          <h4 className="text-xs font-semibold text-dark-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Languages className="w-3.5 h-3.5 text-brand-secondary" />
            Languages
          </h4>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => setSelectedLanguage('')}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center gap-2.5 ${
                !selectedLanguage 
                  ? 'bg-brand-secondary/15 text-brand-secondary font-medium' 
                  : 'text-dark-muted hover:bg-dark-card hover:text-dark-text'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              All Languages
            </button>
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center gap-2.5 ${
                  selectedLanguage === lang
                    ? 'bg-brand-secondary/15 text-brand-secondary font-medium' 
                    : 'text-dark-muted hover:bg-dark-card hover:text-dark-text'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                {lang}
              </button>
            ))}
          </div>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;
