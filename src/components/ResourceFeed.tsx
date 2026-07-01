// src/components/ResourceFeed.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import ResourceCard from './ResourceCard';
import { Sparkles, SearchX, Plus } from 'lucide-react';

export default function ResourceFeed() {
  const { filteredResources, activeTab, searchQuery, isSearching, setPostModalOpen, user } = useStore();
  const resources = filteredResources();

  return (
    <main className="flex-1 min-w-0">
      {/* Tab header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
              {activeTab === 'for-you' && `✨ For You, ${user?.name?.split(' ')[0] || 'Friend'}`}
              {activeTab === 'all' && '🌐 All Resources'}
              {activeTab === 'pulse' && '🔥 Campus Pulse'}
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {activeTab === 'for-you' && 'AI-matched resources based on your profile'}
              {activeTab === 'all' && 'Everything posted by the TIET community'}
              {activeTab === 'pulse' && 'Trending & most popular right now'}
            </p>
          </div>
          <motion.button
            onClick={() => setPostModalOpen(true)}
            className="btn-primary"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Plus className="w-4 h-4" />
            Post Resource
          </motion.button>
        </div>

        {/* Search result indicator */}
        <AnimatePresence>
          {searchQuery && (
            <motion.div
              className="mt-3 flex items-center gap-2 text-sm px-4 py-2 rounded-xl"
              style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <Sparkles className="w-4 h-4" />
              AI matched <strong>{resources.length}</strong> resource{resources.length !== 1 ? 's' : ''} for "{searchQuery}"
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Searching skeleton */}
      <AnimatePresence>
        {isSearching && (
          <motion.div
            className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[1, 2].map((i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-full" style={{ background: 'var(--border)' }} />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 rounded-full w-24" style={{ background: 'var(--border)' }} />
                    <div className="h-2 rounded-full w-16" style={{ background: 'var(--border)' }} />
                  </div>
                </div>
                <div className="h-4 rounded-full w-3/4 mb-2" style={{ background: 'var(--border)' }} />
                <div className="h-3 rounded-full w-full mb-1" style={{ background: 'var(--border)' }} />
                <div className="h-3 rounded-full w-5/6" style={{ background: 'var(--border)' }} />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resource grid */}
      {!isSearching && (
        <>
          {resources.length === 0 ? (
            <motion.div
              className="card p-12 text-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="text-5xl mb-4">
                {searchQuery ? '🔍' : activeTab === 'pulse' ? '🌙' : '📭'}
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                {searchQuery ? 'No matches found' : 'Nothing here yet'}
              </h3>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                {searchQuery
                  ? `Try a different search term or clear your filters`
                  : 'Be the first to post a resource for the TIET community!'}
              </p>
              <button
                onClick={() => setPostModalOpen(true)}
                className="btn-primary mx-auto"
              >
                <Plus className="w-4 h-4" /> Post a Resource
              </button>
            </motion.div>
          ) : (
            <motion.div
              className="grid grid-cols-1 xl:grid-cols-2 gap-4"
              layout
            >
              <AnimatePresence mode="popLayout">
                {resources.map((resource, i) => (
                  <ResourceCard key={resource.id} resource={resource} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </>
      )}
    </main>
  );
}
