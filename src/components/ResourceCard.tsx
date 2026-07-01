// src/components/ResourceCard.tsx
import { motion } from 'framer-motion';
import { ThumbsUp, Bookmark, MapPin, Clock, MessageCircle, Sparkles, TrendingUp, Star, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useStore } from '../store/useStore';
import AnonymousAvatar from './AnonymousAvatar';
import type { Resource, Category } from '../types';

const CATEGORY_CONFIG: Record<Category, { color: string; bg: string; icon: string }> = {
  'Study':         { color: '#007BFF', bg: '#E0F0FF', icon: '📚' },
  'Mental Health': { color: '#0EA5E9', bg: '#E0F8FF', icon: '💚' },
  'Lost & Found':  { color: '#D97706', bg: '#FEF3C7', icon: '🔍' },
  'Events':        { color: '#7C3AED', bg: '#EDE9FE', icon: '🎉' },
  'Opportunities': { color: '#059669', bg: '#D1FAE5', icon: '🚀' },
};

const AVATAR_COLORS = [
  '#166534', '#15803d', '#0f766e', '#1d4ed8', '#7c3aed', '#b45309', '#dc2626'
];

interface Props {
  resource: Resource;
  index: number;
}

export default function ResourceCard({ resource, index }: Props) {
  const { toggleUpvote, toggleSave, setSelectedResource } = useStore();
  const cat = CATEGORY_CONFIG[resource.category];
  const avatarColor = AVATAR_COLORS[resource.author.charCodeAt(0) % AVATAR_COLORS.length];

  const isHot = resource.upvotes >= 60;
  const isPopular = resource.isPopular || resource.upvotes >= 40;

  const cardClass = isHot
    ? 'card-trending'
    : isPopular
    ? 'card-popular'
    : '';

  const expiryDate = resource.expiryDate ? new Date(resource.expiryDate) : null;
  const isExpiringSoon = expiryDate && (expiryDate.getTime() - Date.now()) < 3 * 24 * 60 * 60 * 1000;

  return (
    <motion.div
      className={`card cursor-pointer group ${cardClass}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: 'easeOut' }}
      layout
      onClick={() => setSelectedResource(resource)}
    >
      <div className="p-5">
        {/* Top row: avatar + meta + badges */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            {resource.isAnonymous ? (
              <AnonymousAvatar size={36} />
            ) : (
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow"
                style={{ background: avatarColor }}
              >
                {resource.author[0].toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
                {resource.isAnonymous ? 'Anonymous' : resource.author}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {formatDistanceToNow(new Date(resource.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>

          {/* Right badges */}
          <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
            {resource.isTrending && (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: '#FEF3C7', color: '#B45309' }}>
                <TrendingUp className="w-2.5 h-2.5" /> Trending
              </span>
            )}
            {isPopular && !resource.isTrending && (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: '#E0F0FF', color: '#007BFF' }}>
                <Star className="w-2.5 h-2.5" /> Popular
              </span>
            )}
            {resource.matchScore && resource.matchScore >= 85 && (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: '#D1FAE5', color: '#059669' }}>
                <Sparkles className="w-2.5 h-2.5" /> {resource.matchScore}%
              </span>
            )}
          </div>
        </div>

        {/* Category tag */}
        <div className="mb-3">
          <span
            className="tag-pill text-[11px] font-bold border"
            style={{ background: cat.bg, color: cat.color, borderColor: cat.color + '33' }}
          >
            {cat.icon} {resource.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-base mb-2 line-clamp-2 group-hover:text-[var(--accent-primary)] transition-colors"
          style={{ color: 'var(--text-primary)', lineHeight: 1.4 }}>
          {resource.title}
        </h3>

        {/* Description */}
        <p className="text-sm line-clamp-2 mb-3" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {resource.description}
        </p>

        {/* Location + Expiry */}
        <div className="flex items-center gap-3 flex-wrap mb-4">
          {resource.location && (
            <span className="flex items-center gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <MapPin className="w-3 h-3 flex-shrink-0" />
              {resource.location}
            </span>
          )}
          {expiryDate && (
            <span
              className="flex items-center gap-1 text-[11px] font-medium"
              style={{ color: isExpiringSoon ? '#dc2626' : 'var(--text-muted)' }}
            >
              <Clock className="w-3 h-3 flex-shrink-0" />
              {isExpiringSoon ? '⚠️ ' : ''}Expires {formatDistanceToNow(expiryDate, { addSuffix: true })}
            </span>
          )}
        </div>

        {/* Tags */}
        {resource.tags && resource.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {resource.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Action bar */}
        <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3">
            {/* Upvote */}
            <motion.button
              onClick={(e) => { e.stopPropagation(); toggleUpvote(resource.id); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200"
              style={{
                background: resource.hasUpvoted ? 'var(--accent-light)' : 'var(--bg-tertiary)',
                color: resource.hasUpvoted ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
              whileTap={{ scale: 0.9 }}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${resource.hasUpvoted ? 'fill-current' : ''}`} />
              {resource.upvotes}
            </motion.button>

            {/* Comment */}
            <button
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all duration-200"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}
            >
              <MessageCircle className="w-3.5 h-3.5" /> Connect
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Save */}
            <motion.button
              onClick={(e) => { e.stopPropagation(); toggleSave(resource.id); }}
              className="p-1.5 rounded-lg transition-all duration-200"
              style={{ color: resource.saved ? 'var(--accent-amber)' : 'var(--text-muted)', background: resource.saved ? 'var(--accent-amber-light)' : 'transparent' }}
              whileTap={{ scale: 0.9 }}
            >
              <Bookmark className={`w-4 h-4 ${resource.saved ? 'fill-current' : ''}`} />
            </motion.button>
            {/* Open drawer */}
            <motion.button
              onClick={(e) => { e.stopPropagation(); setSelectedResource(resource); }}
              className="p-1.5 rounded-lg transition-all duration-200"
              style={{ color: 'var(--text-muted)' }}
              whileTap={{ scale: 0.9 }}
            >
              <ExternalLink className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
