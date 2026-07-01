// src/components/AIDrawer.tsx
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Calendar, MessageCircle, Bookmark, MapPin, Clock, ThumbsUp, ExternalLink } from 'lucide-react';
import { useStore } from '../store/useStore';
import AnonymousAvatar from './AnonymousAvatar';
import { formatDistanceToNow } from 'date-fns';

const SUGGESTED_ACTIONS = [
  { icon: <Calendar className="w-4 h-4" />, label: 'Add to Calendar', color: '#2563eb' },
  { icon: <MessageCircle className="w-4 h-4" />, label: 'Message Poster', color: '#166534' },
  { icon: <Bookmark className="w-4 h-4" />, label: 'Save Resource', color: '#d97706' },
  { icon: <ExternalLink className="w-4 h-4" />, label: 'Share', color: '#7c3aed' },
];

export default function AIDrawer() {
  const {
    selectedResource,
    setSelectedResource,
    user,
    toggleUpvote,
    toggleSave,
    aiInsight,
    isGeneratingInsight,
    fetchAIInsight,
    resources
  } = useStore();

  // Trigger Gemini AI match query when details drawer opens
  useEffect(() => {
    if (selectedResource) {
      fetchAIInsight(selectedResource.id);
    }
  }, [selectedResource?.id]);

  const similar = resources
    .filter((r) => r.id !== selectedResource?.id && r.category === selectedResource?.category)
    .slice(0, 3);

  return (
    <AnimatePresence>
      {selectedResource && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedResource(null)}
          />

          {/* Drawer */}
          <motion.div
            className="fixed top-0 right-0 h-full w-full max-w-md z-50 overflow-y-auto shadow-drawer"
            style={{ background: 'var(--card-bg)', borderLeft: '1px solid var(--border)' }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>Resource Details</h2>
                <button
                  onClick={() => setSelectedResource(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center border"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Author */}
              <div className="flex items-center gap-3 mb-4">
                {selectedResource.isAnonymous ? (
                  <AnonymousAvatar size={44} />
                ) : (
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg shadow"
                    style={{ background: 'var(--accent-primary)' }}>
                    {selectedResource.author[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {selectedResource.isAnonymous ? 'Anonymous Thaparion' : selectedResource.author}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {formatDistanceToNow(new Date(selectedResource.createdAt), { addSuffix: true })}
                  </p>
                </div>
                <div className="ml-auto">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}>
                    {selectedResource.category}
                  </span>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
                {selectedResource.title}
              </h3>
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text-secondary)' }}>
                {selectedResource.description}
              </p>

              {/* Meta */}
              <div className="flex flex-wrap gap-3 mb-5">
                {selectedResource.location && (
                  <div className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg"
                    style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                    <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                    {selectedResource.location}
                  </div>
                )}
                {selectedResource.expiryDate && (
                  <div className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg"
                    style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                    <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber)' }} />
                    Expires {formatDistanceToNow(new Date(selectedResource.expiryDate), { addSuffix: true })}
                  </div>
                )}
                {selectedResource.contactInfo && (
                  <div className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg"
                    style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                    📧 {selectedResource.contactInfo}
                  </div>
                )}
              </div>

              {/* Match Score */}
              {selectedResource.matchScore && (
                <div className="rounded-xl p-4 mb-5 border"
                  style={{ background: 'var(--accent-light)', borderColor: 'var(--accent-primary)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>Match Score</span>
                    <span className="text-xl font-black" style={{ color: 'var(--accent-primary)' }}>
                      {selectedResource.matchScore}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: 'var(--accent-primary)' }}
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedResource.matchScore}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                    />
                  </div>
                </div>
              )}

              {/* Live Gemini AI Insights */}
              <div className="rounded-2xl p-5 mb-5 border"
                style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #007BFF, #00C6FF)' }}>
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    Gemini AI Matching Insight
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}>
                    LIVE API
                  </span>
                </div>
                
                {isGeneratingInsight ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full w-full" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full w-5/6" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full w-4/5" />
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {aiInsight || 'No AI insights available for this resource.'}
                  </p>
                )}
              </div>

              {/* Suggested Actions */}
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
                  Quick Actions
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SUGGESTED_ACTIONS.map((action) => (
                    <button
                      key={action.label}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-secondary)' }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = action.color;
                        (e.currentTarget as HTMLButtonElement).style.color = action.color;
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
                        (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                      }}
                    >
                      <span style={{ color: action.color }}>{action.icon}</span>
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex gap-3 mb-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <motion.button
                  onClick={() => toggleUpvote(selectedResource.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{
                    background: selectedResource.hasUpvoted ? 'var(--accent-light)' : 'var(--bg-tertiary)',
                    color: selectedResource.hasUpvoted ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ThumbsUp className={`w-4 h-4 ${selectedResource.hasUpvoted ? 'fill-current' : ''}`} />
                  {selectedResource.upvotes} Upvotes
                </motion.button>
                <motion.button
                  onClick={() => toggleSave(selectedResource.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{
                    background: selectedResource.saved ? 'var(--accent-amber-light)' : 'var(--bg-tertiary)',
                    color: selectedResource.saved ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Bookmark className={`w-4 h-4 ${selectedResource.saved ? 'fill-current' : ''}`} />
                  {selectedResource.saved ? 'Saved' : 'Save'}
                </motion.button>
              </div>

              {/* Similar Resources */}
              {similar.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
                    Similar Resources
                  </p>
                  <div className="space-y-2">
                    {similar.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedResource(r)}
                        className="w-full text-left p-3 rounded-xl border transition-all duration-200 hover:border-[var(--accent-primary)]"
                        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
                      >
                        <p className="text-sm font-semibold line-clamp-1" style={{ color: 'var(--text-primary)' }}>
                          {r.title}
                        </p>
                        <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                          <ThumbsUp className="w-3 h-3" /> {r.upvotes} ·
                          {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
