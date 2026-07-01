// src/components/Header.tsx
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Search, Mic, Sun, Moon, Bell, User,
  Sparkles, X, Wifi
} from 'lucide-react';
import { useStore } from '../store/useStore';

const MOOD_SEARCH_HINTS = [
  'stressed about exams',
  'looking for a lost item',
  'need counselling',
  'upcoming events',
  'internship opportunities',
  'study group for GATE',
];

export default function Header() {
  const {
    isDark,
    toggleTheme,
    user,
    setProfileOpen,
    setNotifOpen,
    isNotifOpen,
    unreadCount,
    searchQuery,
    setSearchQuery,
    setIsSearching,
    isSearching,
    setActiveTab,
    setSelectedCategory,
    setSelectedMood,
    setSelectedLocationPin
  } = useStore();
  const [hint, setHint] = useState(0);
  const [localQ, setLocalQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Cycle placeholder hints
  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % MOOD_SEARCH_HINTS.length), 3000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (q: string) => {
    setLocalQ(q);
    setSearchQuery(q);
    if (q.trim()) {
      setIsSearching(true);
      setTimeout(() => setIsSearching(false), 800);
    }
  };

  const clearSearch = () => {
    setLocalQ('');
    setSearchQuery('');
    inputRef.current?.focus();
  };

  // Time display
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <header
      className="sticky top-0 z-50 glass border-b"
      style={{ background: isDark ? 'rgba(14,15,15,0.85)' : 'rgba(233,239,239,0.85)', borderColor: 'var(--border)' }}
    >
      <div className="max-w-[1400px] mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo (Clickable Home Link) */}
        <button
          onClick={() => {
            setActiveTab('for-you');
            setSelectedCategory(null);
            setSelectedMood(null);
            setSelectedLocationPin(null);
            setSearchQuery('');
            setLocalQ('');
          }}
          className="flex items-center gap-2.5 flex-shrink-0 hover:opacity-90 transition-opacity outline-none text-left"
        >
          {/* Thapar University Crest SVG */}
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-md border p-1"
            style={{ borderColor: 'var(--border-strong)' }}>
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                {/* 3D red gradient to match the official logo */}
                <linearGradient id="tiRedGrad" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#E52D27" />
                  <stop offset="45%" stopColor="#B31217" />
                  <stop offset="100%" stopColor="#6E0B0E" />
                </linearGradient>
                {/* Subtle shadow to give it that 3D lift */}
                <filter id="tiShadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="1" dy="2" stdDeviation="1" floodColor="#000" floodOpacity="0.15" />
                </filter>
              </defs>
              <g filter="url(#tiShadow)">
                {/* Stylized 't' */}
                {/* Vertical stem curving at bottom */}
                <path d="M 40 22 L 40 62 C 40 70, 44 74, 52 74 C 55 74, 57 73, 59 71" 
                  stroke="url(#tiRedGrad)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {/* Crossbar that merges into the 'i' */}
                <path d="M 24 43 L 52 43" 
                  stroke="url(#tiRedGrad)" strokeWidth="15" strokeLinecap="round" fill="none" />
                
                {/* Stylized 'i' */}
                {/* Vertical stem */}
                <path d="M 68 43 L 68 74" 
                  stroke="url(#tiRedGrad)" strokeWidth="15" strokeLinecap="round" fill="none" />
                {/* Dot */}
                <circle cx="68" cy="23" r="8.5" fill="url(#tiRedGrad)" />
              </g>
            </svg>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-black leading-tight" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
              ThaparConnect
            </p>
            <p className="text-[10px] font-extrabold tracking-widest uppercase" style={{ color: 'var(--accent-primary)' }}>
              TIET Patiala
            </p>
          </div>
        </button>

        {/* AI Search Bar */}
        <div className="flex-1 max-w-2xl mx-4">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
              <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5"
                style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}>
                <Sparkles className="w-2.5 h-2.5" /> AI
              </span>
            </div>
            <input
              ref={inputRef}
              className="w-full pl-24 pr-16 py-2.5 rounded-xl text-sm outline-none transition-all duration-200 border"
              style={{
                background: 'var(--bg-secondary)',
                borderColor: localQ ? 'var(--accent-primary)' : 'var(--border)',
                color: 'var(--text-primary)',
                boxShadow: localQ ? '0 0 0 3px rgba(22,101,52,0.1)' : 'none',
              }}
              placeholder={`Try: "${MOOD_SEARCH_HINTS[hint]}"`}
              value={localQ}
              onChange={(e) => handleSearch(e.target.value)}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <AnimatePresence>
                {localQ && (
                  <motion.button
                    onClick={clearSearch}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    className="p-0.5 rounded-md transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>
              <button
                className="p-1 rounded-md transition-all duration-200 hover:scale-110"
                style={{ color: 'var(--accent-primary)' }}
                title="Voice search"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>
          {/* Searching indicator */}
          <AnimatePresence>
            {isSearching && (
              <motion.div
                className="absolute mt-1 text-xs flex items-center gap-1.5"
                style={{ color: 'var(--accent-primary)' }}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <Sparkles className="w-3 h-3 animate-spin" />
                AI is matching resources...
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Campus Vibe Widget */}
        <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl border flex-shrink-0"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Campus Online</span>
          </div>
          <div className="w-px h-4" style={{ background: 'var(--border)' }} />
          <Wifi className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <div className="text-right">
            <p className="text-xs font-bold leading-none" style={{ color: 'var(--text-primary)' }}>{timeStr}</p>
            <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{dateStr}</p>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Theme Toggle */}
          <motion.button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-200"
            style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            whileTap={{ scale: 0.9 }}
            title="Toggle theme"
          >
            <AnimatePresence mode="wait">
              {isDark ? (
                <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Sun className="w-4 h-4" style={{ color: 'var(--accent-amber)' }} />
                </motion.div>
              ) : (
                <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Moon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Notifications */}
          <motion.button
            onClick={() => setNotifOpen(!isNotifOpen)}
            className="w-9 h-9 rounded-xl flex items-center justify-center border relative transition-all duration-200"
            style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            whileTap={{ scale: 0.9 }}
          >
            <Bell className="w-4 h-4" />
            {unreadCount() > 0 && (
              <motion.span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                style={{ background: 'var(--accent-amber)' }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
              >
                {unreadCount()}
              </motion.span>
            )}
          </motion.button>

          {/* Profile */}
          <motion.button
            onClick={() => setProfileOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-200"
            style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: 'var(--accent-primary)' }}>
              {user?.name?.[0]?.toUpperCase() || <User className="w-3 h-3" />}
            </div>
            <span className="text-sm font-medium hidden sm:block" style={{ color: 'var(--text-primary)' }}>
              {user?.name?.split(' ')[0] || 'Profile'}
            </span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
