import React from 'react';
import { Globe } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-dark-border/40 bg-[#FAF9F6] py-8 px-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-brand-primary" />
          <span className="font-outfit font-bold text-dark-text">
            VernacShare
          </span>
          <span className="text-xs text-dark-muted">
            &copy; {new Date().getFullYear()} All rights reserved.
          </span>
        </div>

        <div className="flex items-center gap-6 text-sm text-dark-muted">
          <a href="#" className="hover:text-brand-primary transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-brand-primary transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-brand-primary transition-colors">Contact Support</a>
        </div>
        
      </div>
    </footer>
  );
};

export default Footer;
