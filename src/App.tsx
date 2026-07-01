// src/App.tsx
import { useEffect } from 'react';
import { useStore } from './store/useStore';
import OnboardingPage from './components/OnboardingPage';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ResourceFeed from './components/ResourceFeed';
import PostModal from './components/PostModal';
import AIDrawer from './components/AIDrawer';
import ProfilePage from './components/ProfilePage';
import NotificationPanel from './components/NotificationPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';

export default function App() {
  const { isOnboarded, isDark, setPostModalOpen, checkAuth } = useStore();

  // Check auth and theme class on mount
  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className={isDark ? 'dark' : ''}>
      <AnimatePresence mode="wait">
        {!isOnboarded ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.4 }}
          >
            <OnboardingPage />
          </motion.div>
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}
          >
            <Header />
            <NotificationPanel />

            {/* Main Layout */}
            <div className="max-w-[1400px] mx-auto px-4 py-6 flex gap-6">
              {/* Sidebar — hidden on mobile */}
              <div className="hidden lg:block">
                <Sidebar />
              </div>

              {/* Feed */}
              <ResourceFeed />
            </div>

            {/* Floating Action Button — mobile only */}
            <motion.button
              className="lg:hidden fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full shadow-xl flex items-center justify-center"
              style={{ background: 'var(--accent-primary)' }}
              onClick={() => setPostModalOpen(true)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Plus className="w-6 h-6 text-white" />
            </motion.button>

            {/* Modals & Drawers */}
            <PostModal />
            <AIDrawer />
            <ProfilePage />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
