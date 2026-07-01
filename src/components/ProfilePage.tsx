// src/components/ProfilePage.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Flame, Bookmark, FileText, GraduationCap, Users, LogOut, UserPlus } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function ProfilePage() {
  const {
    isProfileOpen,
    setProfileOpen,
    user,
    resources,
    activeSessions,
    switchAccount,
    logoutCurrent,
    addNewAccount
  } = useStore();

  const myPosts = resources.filter((r) => r.author === user?.name);
  const saved = resources.filter((r) => r.saved);
  const totalUpvotes = myPosts.reduce((sum, r) => sum + r.upvotes, 0);

  // Exclude current user from switchable account list
  const otherSessions = activeSessions.filter((s) => s.id !== user?.id);

  return (
    <AnimatePresence>
      {isProfileOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProfileOpen(false)}
          />
          <motion.div
            className="fixed top-0 right-0 h-full w-full max-w-sm z-50 overflow-y-auto shadow-drawer"
            style={{ background: 'var(--card-bg)', borderLeft: '1px solid var(--border)' }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>My Profile</h2>
                <button onClick={() => setProfileOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center border"
                  style={{ borderColor: 'var(--border)' }}>
                  <X className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              {/* Avatar & Info */}
              <div className="text-center mb-6">
                <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-lg mb-3 animate-float"
                  style={{ background: 'linear-gradient(135deg, var(--accent-primary), #00C6FF)' }}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
                  {user?.name}
                </h3>
                <p className="text-xs mt-0.5 font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  {user?.email}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {user?.year} · {user?.branch?.split(' (')[0]}
                </p>
                <div className="flex items-center justify-center gap-1.5 mt-2">
                  <GraduationCap className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    TIET Patiala
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { label: 'Karma', value: user?.karma !== undefined ? user.karma : totalUpvotes, icon: <Star className="w-4 h-4" />, color: 'var(--accent-amber)' },
                  { label: 'Streak', value: `${user?.streak || 1}d`, icon: <Flame className="w-4 h-4" />, color: '#ef4444' },
                  { label: 'Posts', value: myPosts.length, icon: <FileText className="w-4 h-4" />, color: 'var(--accent-primary)' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl p-3 text-center border"
                    style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                    <div className="flex justify-center mb-1" style={{ color: stat.color }}>{stat.icon}</div>
                    <p className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
                    <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Multi-Account Switching Section */}
              <div className="rounded-2xl p-4 mb-6 border"
                style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500" style={{ color: 'var(--text-secondary)' }}>
                    Manage Accounts
                  </span>
                </div>

                {/* Other Sessions List */}
                {otherSessions.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {otherSessions.map((session) => (
                      <button
                        key={session.id}
                        onClick={() => {
                          if (session.id) {
                            switchAccount(session.id);
                          }
                        }}
                        className="w-full flex items-center gap-3 p-2 rounded-xl border text-left transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                        style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-secondary)' }}
                      >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ background: 'var(--text-muted)' }}>
                          {session.name[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                            {session.name}
                          </p>
                          <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                            {session.email}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Account Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      addNewAccount();
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold transition-all"
                    style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)', background: 'var(--bg-secondary)' }}
                  >
                    <UserPlus className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                    Add Account
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logoutCurrent();
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold transition-all"
                    style={{ borderColor: 'var(--border-strong)', color: 'red', background: 'var(--bg-secondary)' }}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              {/* My Posts */}
              <div className="mb-5">
                <p className="flex items-center gap-2 text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                  <FileText className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  My Posts ({myPosts.length})
                </p>
                {myPosts.length === 0 ? (
                  <p className="text-xs text-center py-4 border rounded-xl" style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
                    You haven't posted anything yet. Share something with TIET! 🎓
                  </p>
                ) : (
                  <div className="space-y-2">
                    {myPosts.map((r) => (
                      <div key={r.id} className="p-3 rounded-xl border"
                        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                        <p className="text-sm font-semibold line-clamp-1" style={{ color: 'var(--text-primary)' }}>{r.title}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          👍 {r.upvotes} upvotes · {r.category}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saved */}
              <div>
                <p className="flex items-center gap-2 text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                  <Bookmark className="w-4 h-4" style={{ color: 'var(--accent-amber)' }} />
                  Saved Resources ({saved.length})
                </p>
                {saved.length === 0 ? (
                  <p className="text-xs text-center py-4 border rounded-xl" style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
                    Bookmark resources to find them quickly later 🔖
                  </p>
                ) : (
                  <div className="space-y-2">
                    {saved.map((r) => (
                      <div key={r.id} className="p-3 rounded-xl border"
                        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                        <p className="text-sm font-semibold line-clamp-1" style={{ color: 'var(--text-primary)' }}>{r.title}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{r.category}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
