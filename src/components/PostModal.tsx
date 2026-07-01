// src/components/PostModal.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MapPin, Eye, EyeOff, Send, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Category } from '../types';

const CATEGORIES: { label: Category; icon: string; color: string; bg: string }[] = [
  { label: 'Study',         icon: '📚', color: '#007BFF', bg: '#E0F0FF' },
  { label: 'Mental Health', icon: '💚', color: '#0EA5E9', bg: '#E0F8FF' },
  { label: 'Lost & Found',  icon: '🔍', color: '#D97706', bg: '#FEF3C7' },
  { label: 'Events',        icon: '🎉', color: '#7C3AED', bg: '#EDE9FE' },
  { label: 'Opportunities', icon: '🚀', color: '#059669', bg: '#D1FAE5' },
];

export default function PostModal() {
  const { isPostModalOpen, setPostModalOpen, addResource, user } = useStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [expiry, setExpiry] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!title || !description || !category) return;
    addResource({
      title,
      description,
      category,
      isAnonymous,
      location: location || undefined,
      contactInfo: contact || undefined,
      expiryDate: expiry || undefined,
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setTitle(''); setDescription(''); setCategory(null);
      setLocation(''); setContact(''); setExpiry('');
      setIsAnonymous(false);
      setPostModalOpen(false);
    }, 1500);
  };

  const isValid = title.trim() && description.trim() && category;

  if (!isPostModalOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
          onClick={() => setPostModalOpen(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Modal */}
        <motion.div
          className="card relative w-full max-w-lg max-h-[90vh] overflow-y-auto z-10 shadow-2xl"
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Success overlay */}
          <AnimatePresence>
            {submitted && (
              <motion.div
                className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl"
                style={{ background: 'var(--card-bg)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  className="text-6xl mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  🎉
                </motion.div>
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Resource Posted!</h3>
                <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your post is live on CampusConnect</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Post a Resource</h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Share something with the TIET community</p>
              </div>
              <button
                onClick={() => setPostModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center border transition-all"
                style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Pills */}
            <div className="mb-5">
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                Category *
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <motion.button
                    key={cat.label}
                    onClick={() => setCategory(cat.label)}
                    className="tag-pill border text-sm font-semibold"
                    style={{
                      background: category === cat.label ? cat.bg : 'var(--bg-secondary)',
                      borderColor: category === cat.label ? cat.color : 'var(--border-strong)',
                      color: category === cat.label ? cat.color : 'var(--text-secondary)',
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {cat.icon} {cat.label}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="mb-4">
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                Title *
              </label>
              <input
                className="input-field"
                placeholder="Give your resource a clear, catchy title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                Description *
              </label>
              <textarea
                className="input-field resize-none"
                rows={4}
                placeholder="Describe what you're sharing, where to find it, what's needed..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Location + Contact */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                  <MapPin className="w-3 h-3 inline mr-1" />Location
                </label>
                <input
                  className="input-field"
                  placeholder="e.g. Library, C-Block..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                  Contact Info
                </label>
                <input
                  className="input-field"
                  placeholder="Email or phone"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
            </div>

            {/* Expiry Date */}
            <div className="mb-5">
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                <Calendar className="w-3 h-3 inline mr-1" />Expiry Date
              </label>
              <input
                type="date"
                className="input-field"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                style={{ colorScheme: 'auto' }}
              />
            </div>

            {/* Anonymous Toggle */}
            {category === 'Mental Health' && (
              <motion.div
                className="rounded-xl p-3 mb-5 border"
                style={{ background: 'var(--accent-light)', borderColor: 'var(--accent-primary)' }}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <p className="text-xs" style={{ color: 'var(--accent-primary)' }}>
                  💚 Anonymous posting is recommended for Mental Health resources to protect your privacy.
                </p>
              </motion.div>
            )}

            <div
              className="flex items-center justify-between p-3 rounded-xl border mb-5 cursor-pointer"
              style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}
              onClick={() => setIsAnonymous(!isAnonymous)}
            >
              <div className="flex items-center gap-2.5">
                {isAnonymous ? <EyeOff className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} /> : <Eye className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />}
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Anonymous Post</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Your name won't be visible to others</p>
                </div>
              </div>
              <div
                className="w-10 h-6 rounded-full transition-all duration-300 relative"
                style={{ background: isAnonymous ? 'var(--accent-primary)' : 'var(--border)' }}
              >
                <motion.div
                  className="w-4 h-4 bg-white rounded-full absolute top-1 shadow"
                  animate={{ left: isAnonymous ? '22px' : '4px' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </div>
            </div>

            {/* Submit */}
            <motion.button
              onClick={handleSubmit}
              disabled={!isValid}
              className="btn-primary w-full justify-center py-3 disabled:opacity-40 disabled:cursor-not-allowed text-base"
              whileHover={isValid ? { scale: 1.02 } : {}}
              whileTap={isValid ? { scale: 0.98 } : {}}
            >
              <Send className="w-4 h-4" />
              Post to CampusConnect
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
