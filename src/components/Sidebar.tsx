// src/components/Sidebar.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { Home, LayoutGrid, Flame, Filter, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import CampusMap from './CampusMap';
import type { Category, Mood, Tab } from '../types';

const CATEGORIES: { label: Category; icon: string; color: string; bg: string }[] = [
  { label: 'Study',        icon: '📚', color: '#007BFF', bg: '#E0F0FF' },
  { label: 'Mental Health',icon: '💚', color: '#0EA5E9', bg: '#E0F8FF' },
  { label: 'Lost & Found', icon: '🔍', color: '#D97706', bg: '#FEF3C7' },
  { label: 'Events',       icon: '🎉', color: '#7C3AED', bg: '#EDE9FE' },
  { label: 'Opportunities',icon: '🚀', color: '#059669', bg: '#D1FAE5' },
];

const MOODS: { label: Mood; icon: string; desc: string }[] = [
  { label: 'Stressed', icon: '😓', desc: 'Mental Health & Study' },
  { label: 'Bored', icon: '☕', desc: 'Events & Opps' },
  { label: 'Lost', icon: '🔍', desc: 'Lost & Found' },
  { label: 'Social', icon: '🎉', desc: 'Events & Opps' },
  { label: 'Curious', icon: '💡', desc: 'Study & Opps' },
  { label: 'Focused', icon: '🎧', desc: 'Study & Opps' },
];

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'for-you', label: 'For You', icon: <Home className="w-4 h-4" /> },
  { id: 'all', label: 'All Resources', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'pulse', label: 'Campus Pulse', icon: <Flame className="w-4 h-4" /> },
];

export default function Sidebar() {
  const {
    activeTab, setActiveTab,
    selectedCategory, setSelectedCategory,
    selectedMood, setSelectedMood,
    filteredResources,
  } = useStore();

  const count = filteredResources().length;

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setSelectedMood(null);
  };

  const hasFilters = selectedCategory || selectedMood;

  return (
    <aside className="w-72 flex-shrink-0 flex flex-col gap-5 sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto pb-6 pr-1"
      style={{ scrollbarWidth: 'thin' }}>

      {/* Navigation */}
      <div className="rounded-2xl border p-3" style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border)' }}>
        <p className="sidebar-label px-1 mb-2">Navigation</p>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.id === 'pulse' && (
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                style={{ background: '#ef4444' }}>HOT</span>
            )}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border p-4" style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="sidebar-label" style={{ marginBottom: 0 }}>
            <Filter className="w-3.5 h-3.5" />
            Categories
          </p>
          {hasFilters && (
            <button
              onClick={clearAllFilters}
              className="text-[10px] font-semibold flex items-center gap-1 px-2 py-1 rounded-lg transition-colors"
              style={{ color: 'var(--accent-amber)', background: 'var(--accent-amber-light)' }}
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.label;
            return (
              <motion.button
                key={cat.label}
                onClick={() => setSelectedCategory(isActive ? null : cat.label)}
                className="tag-pill border text-xs transition-all duration-200"
                style={{
                  background: isActive ? cat.bg : 'var(--bg-secondary)',
                  borderColor: isActive ? cat.color : 'var(--border-strong)',
                  color: isActive ? cat.color : 'var(--text-secondary)',
                  fontWeight: isActive ? 700 : 500,
                }}
                whileTap={{ scale: 0.95 }}
              >
                {cat.icon} {cat.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Mood Filter */}
      <div className="rounded-2xl border p-4" style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border)' }}>
        <p className="sidebar-label">😊 How Are You Feeling?</p>
        <div className="grid grid-cols-2 gap-2">
          {MOODS.map((mood) => {
            const isActive = selectedMood === mood.label;
            return (
              <motion.button
                key={mood.label}
                onClick={() => setSelectedMood(isActive ? null : mood.label)}
                className="rounded-xl p-2.5 text-left border transition-all duration-200"
                style={{
                  background: isActive ? 'var(--accent-light)' : 'var(--bg-secondary)',
                  borderColor: isActive ? 'var(--accent-primary)' : 'var(--border)',
                }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="text-xl block mb-1">{mood.icon}</span>
                <p className="text-xs font-semibold" style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                  {mood.label}
                </p>
                <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{mood.desc}</p>
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence>
          {selectedMood && (
            <motion.div
              className="mt-3 text-xs px-3 py-2 rounded-xl flex items-center gap-2"
              style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              ✨ Showing resources for: <strong>{selectedMood}</strong>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results count */}
      <div className="px-4 py-3 rounded-xl border flex items-center justify-between"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Resources found
        </span>
        <span className="text-sm font-bold px-2.5 py-0.5 rounded-full"
          style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}>
          {count}
        </span>
      </div>

      {/* Campus Map */}
      <div className="rounded-2xl border p-4" style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border)' }}>
        <p className="sidebar-label mb-3">
          <span>📍</span> TIET Campus Map
        </p>
        <CampusMap />
      </div>
    </aside>
  );
}
