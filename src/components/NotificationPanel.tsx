// src/components/NotificationPanel.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Check } from 'lucide-react';
import { useStore } from '../store/useStore';

const TYPE_ICONS: Record<string, string> = {
  upvote: '👍',
  reply: '💬',
  match: '✨',
  expiry: '⏰',
};

export default function NotificationPanel() {
  const { isNotifOpen, setNotifOpen, notifications, markAllRead, unreadCount } = useStore();

  return (
    <AnimatePresence>
      {isNotifOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNotifOpen(false)}
          />
          <motion.div
            className="fixed top-20 right-4 w-80 z-40 rounded-2xl border shadow-2xl overflow-hidden"
            style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Notifications</span>
                {unreadCount() > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                    style={{ background: 'var(--accent-amber)' }}>
                    {unreadCount()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount() > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs flex items-center gap-1 px-2 py-1 rounded-lg transition-colors font-medium"
                    style={{ color: 'var(--accent-primary)', background: 'var(--accent-light)' }}
                  >
                    <Check className="w-3 h-3" /> All read
                  </button>
                )}
                <button onClick={() => setNotifOpen(false)}>
                  <X className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="px-4 py-3 border-b flex items-start gap-3 transition-colors"
                  style={{
                    borderColor: 'var(--border)',
                    background: notif.read ? 'transparent' : 'var(--accent-light)',
                  }}
                >
                  <span className="text-xl flex-shrink-0 mt-0.5">{TYPE_ICONS[notif.type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{notif.title}</p>
                    <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{notif.message}</p>
                    <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>{notif.time}</p>
                  </div>
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: 'var(--accent-primary)' }} />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
