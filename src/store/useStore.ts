// src/store/useStore.ts
import { create } from 'zustand';
import type { Resource, UserProfile, Notification, Mood, Tab, Category } from '../types';

interface AppState {
  // User & Sessions
  user: UserProfile | null;
  isOnboarded: boolean;
  activeSessions: UserProfile[];
  isAddingAccount: boolean;
  
  setUser: (userData: { email: string; name: string; year: any; branch: string }) => Promise<void>;
  checkAuth: () => Promise<void>;
  switchAccount: (id: string) => Promise<void>;
  logoutCurrent: () => void;
  addNewAccount: () => void;
  setAddingAccount: (v: boolean) => void;

  // Theme
  isDark: boolean;
  toggleTheme: () => void;

  // Resources
  resources: Resource[];
  activeTab: Tab;
  selectedCategory: Category | null;
  selectedMood: Mood | null;
  selectedLocationPin: string | null;
  searchQuery: string;
  isSearching: boolean;
  setActiveTab: (tab: Tab) => void;
  setSelectedCategory: (cat: Category | null) => void;
  setSelectedMood: (mood: Mood | null) => void;
  setSelectedLocationPin: (pin: string | null) => void;
  setSearchQuery: (q: string) => void;
  setIsSearching: (v: boolean) => void;
  
  // Async API operations
  fetchResources: () => Promise<void>;
  addResource: (resourceData: {
    title: string;
    description: string;
    category: Category;
    isAnonymous: boolean;
    location?: string;
    locationPin?: string;
    contactInfo?: string;
    expiryDate?: string;
  }) => Promise<void>;
  toggleUpvote: (id: string) => Promise<void>;
  toggleSave: (id: string) => void;

  // Drawer
  selectedResource: Resource | null;
  setSelectedResource: (r: Resource | null) => void;
  aiInsight: string | null;
  isGeneratingInsight: boolean;
  fetchAIInsight: (resourceId: string) => Promise<void>;

  // Notifications
  notifications: Notification[];
  fetchNotifications: () => Promise<void>;
  markAllRead: () => Promise<void>;

  // Modals
  isPostModalOpen: boolean;
  isProfileOpen: boolean;
  isNotifOpen: boolean;
  setPostModalOpen: (v: boolean) => void;
  setProfileOpen: (v: boolean) => void;
  setNotifOpen: (v: boolean) => void;

  // Computed
  filteredResources: () => Resource[];
  unreadCount: () => number;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  isOnboarded: false,
  activeSessions: [],
  isAddingAccount: false,

  setUser: async (userData) => {
    try {
      const res = await fetch('/api/auth/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to onboard user');
      }
      const user: UserProfile = await res.json();
      
      // Update active sessions array
      const currentSessions = [...get().activeSessions];
      const existingIdx = currentSessions.findIndex((s) => s.id === user.id);
      if (existingIdx >= 0) {
        currentSessions[existingIdx] = user;
      } else {
        currentSessions.push(user);
      }

      // Save to localStorage
      localStorage.setItem('cc_active_sessions', JSON.stringify(currentSessions));
      localStorage.setItem('cc_current_user_id', user.id || '');
      
      set({ 
        user, 
        activeSessions: currentSessions, 
        isOnboarded: true,
        isAddingAccount: false 
      });
      
      // Sync user data
      await get().fetchResources();
      await get().fetchNotifications();
    } catch (err) {
      console.error('Error onboarding user:', err);
      throw err; // bubble up to let form show validation errors
    }
  },

  checkAuth: async () => {
    try {
      const sessionsStr = localStorage.getItem('cc_active_sessions');
      const currentId = localStorage.getItem('cc_current_user_id');
      
      if (!sessionsStr || !currentId) return;

      const sessions: UserProfile[] = JSON.parse(sessionsStr);
      const activeUser = sessions.find((s) => s.id === currentId);

      if (activeUser && activeUser.id) {
        // Fetch fresh profile details from server
        const res = await fetch(`/api/auth/profile/${activeUser.id}`);
        if (res.ok) {
          const freshUser = await res.json();
          
          // Sync sessions local storage with fresh server data
          const updatedSessions = sessions.map((s) => s.id === freshUser.id ? freshUser : s);
          localStorage.setItem('cc_active_sessions', JSON.stringify(updatedSessions));
          
          set({ 
            user: freshUser, 
            activeSessions: updatedSessions, 
            isOnboarded: true,
            isAddingAccount: false
          });
          
          // Initial resources/notifications fetch
          await get().fetchResources();
          await get().fetchNotifications();
        } else {
          // Remove stale session if server deleted profile
          const updatedSessions = sessions.filter((s) => s.id !== activeUser.id);
          localStorage.setItem('cc_active_sessions', JSON.stringify(updatedSessions));
          if (updatedSessions.length > 0 && updatedSessions[0].id) {
            localStorage.setItem('cc_current_user_id', updatedSessions[0].id);
            await get().checkAuth();
          } else {
            localStorage.removeItem('cc_current_user_id');
            set({ user: null, activeSessions: [], isOnboarded: false });
          }
        }
      }
    } catch (err) {
      console.error('Error checking authentication state:', err);
    }
  },

  switchAccount: async (id) => {
    const sessionsStr = localStorage.getItem('cc_active_sessions');
    if (!sessionsStr) return;

    const sessions: UserProfile[] = JSON.parse(sessionsStr);
    const targetUser = sessions.find((s) => s.id === id);

    if (targetUser && targetUser.id) {
      localStorage.setItem('cc_current_user_id', targetUser.id);
      
      // Fetch fresh profile for target user
      const res = await fetch(`/api/auth/profile/${targetUser.id}`);
      if (res.ok) {
        const freshUser = await res.json();
        const updatedSessions = sessions.map((s) => s.id === freshUser.id ? freshUser : s);
        localStorage.setItem('cc_active_sessions', JSON.stringify(updatedSessions));
        
        set({ 
          user: freshUser, 
          activeSessions: updatedSessions,
          isOnboarded: true,
          isAddingAccount: false,
          resources: [],
          notifications: []
        });

        // Sync fresh data
        await get().fetchResources();
        await get().fetchNotifications();
      }
    }
  },

  logoutCurrent: () => {
    const sessionsStr = localStorage.getItem('cc_active_sessions');
    const currentId = localStorage.getItem('cc_current_user_id');
    
    if (!sessionsStr || !currentId) return;

    const sessions: UserProfile[] = JSON.parse(sessionsStr);
    const updatedSessions = sessions.filter((s) => s.id !== currentId);

    localStorage.setItem('cc_active_sessions', JSON.stringify(updatedSessions));

    if (updatedSessions.length > 0 && updatedSessions[0].id) {
      localStorage.setItem('cc_current_user_id', updatedSessions[0].id);
      set({ activeSessions: updatedSessions });
      get().switchAccount(updatedSessions[0].id);
    } else {
      localStorage.removeItem('cc_current_user_id');
      localStorage.removeItem('cc_active_sessions');
      set({ 
        user: null, 
        activeSessions: [], 
        isOnboarded: false, 
        isAddingAccount: false,
        resources: [],
        notifications: []
      });
    }
  },

  addNewAccount: () => {
    set({ isOnboarded: false, isAddingAccount: true });
  },

  setAddingAccount: (v) => set({ isAddingAccount: v }),

  isDark: true,
  toggleTheme: () => {
    const next = !get().isDark;
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ isDark: next });
  },

  resources: [],
  activeTab: 'for-you',
  selectedCategory: null,
  selectedMood: null,
  selectedLocationPin: null,
  searchQuery: '',
  isSearching: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedCategory: (cat) => set({ selectedCategory: cat }),
  setSelectedMood: (mood) => set({ selectedMood: mood }),
  setSelectedLocationPin: (pin) => set({ selectedLocationPin: pin }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setIsSearching: (v) => set({ isSearching: v }),

  fetchResources: async () => {
    const user = get().user;
    const userIdQuery = user?.id ? `?userId=${user.id}` : '';
    
    try {
      const res = await fetch(`/api/resources${userIdQuery}`);
      if (res.ok) {
        const data = await res.json();
        set({ resources: data });
      }
    } catch (err) {
      console.error('Error fetching resources from API:', err);
    }
  },

  addResource: async (resourceData) => {
    const user = get().user;
    if (!user || !user.id) return;

    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...resourceData,
          authorId: user.id,
        }),
      });
      if (res.ok) {
        await get().fetchResources();
      }
    } catch (err) {
      console.error('Error posting new resource:', err);
    }
  },

  toggleUpvote: async (id) => {
    const user = get().user;
    if (!user || !user.id) return;

    // Optimistically update the UI to feel lightning fast
    const originalResources = [...get().resources];
    set({
      resources: get().resources.map((r) =>
        r.id === id
          ? {
              ...r,
              hasUpvoted: !r.hasUpvoted,
              upvotes: r.hasUpvoted ? r.upvotes - 1 : r.upvotes + 1,
            }
          : r
      ),
    });

    try {
      const res = await fetch(`/api/resources/${id}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (!res.ok) throw new Error('Failed to toggle upvote on API server');
      
      const data = await res.json();
      
      set({
        resources: get().resources.map((r) =>
          r.id === id ? { ...r, upvotes: data.upvotes, hasUpvoted: data.hasUpvoted } : r
        ),
      });

      await get().fetchNotifications();
    } catch (err) {
      console.error('Error toggling upvote:', err);
      set({ resources: originalResources });
    }
  },

  toggleSave: (id) =>
    set((state) => ({
      resources: state.resources.map((r) =>
        r.id === id ? { ...r, saved: !r.saved } : r
      ),
    })),

  selectedResource: null,
  setSelectedResource: (r) => set({ selectedResource: r, aiInsight: null }),

  aiInsight: null,
  isGeneratingInsight: false,

  fetchAIInsight: async (resourceId) => {
    const user = get().user;
    if (!user || !user.id) return;

    set({ isGeneratingInsight: true, aiInsight: null });
    try {
      const res = await fetch(`/api/resources/${resourceId}/insight`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (res.ok) {
        const data = await res.json();
        set({ aiInsight: data.insight });
      } else {
        set({ aiInsight: 'Unable to load personalized AI insights. Please check your credentials.' });
      }
    } catch (err) {
      console.error('Error fetching Gemini AI insights:', err);
      set({ aiInsight: 'Network error occurred while fetching AI insights.' });
    } finally {
      set({ isGeneratingInsight: false });
    }
  },

  notifications: [],
  fetchNotifications: async () => {
    const user = get().user;
    if (!user || !user.id) return;

    try {
      const res = await fetch(`/api/notifications?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        set({ notifications: data });
      }
    } catch (err) {
      console.error('Error fetching notifications from API:', err);
    }
  },

  markAllRead: async () => {
    const user = get().user;
    if (!user || !user.id) return;

    set({
      notifications: get().notifications.map((n) => ({ ...n, read: true })),
    });

    try {
      const res = await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (!res.ok) throw new Error('Failed to mark notifications read on server');
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  },

  isPostModalOpen: false,
  isProfileOpen: false,
  isNotifOpen: false,
  setPostModalOpen: (v) => set({ isPostModalOpen: v }),
  setProfileOpen: (v) => set({ isProfileOpen: v }),
  setNotifOpen: (v) => set({ isNotifOpen: v }),

  filteredResources: () => {
    const { resources, activeTab, selectedCategory, selectedMood, selectedLocationPin, searchQuery, user } = get();
    let list = [...resources];

    // Tab filter
    if (activeTab === 'pulse') {
      list = list.filter((r) => r.isTrending || r.isPopular || r.upvotes >= 20);
    } else if (activeTab === 'for-you' && user) {
      list = list.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    }

    // Category filter
    if (selectedCategory) {
      list = list.filter((r) => r.category === selectedCategory);
    }

    // Mood filter
    if (selectedMood) {
      const moodCategoryMap: Record<string, Category[]> = {
        Stressed: ['Mental Health', 'Study'],
        Bored: ['Events', 'Opportunities'],
        Lost: ['Lost & Found', 'Study'],
        Social: ['Events', 'Opportunities'],
        Curious: ['Study', 'Opportunities'],
        Focused: ['Study', 'Opportunities'],
      };
      const cats = moodCategoryMap[selectedMood] || [];
      list = list.filter((r) => cats.includes(r.category));
    }

    // Location pin filter
    if (selectedLocationPin) {
      list = list.filter((r) => r.locationPin === selectedLocationPin);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sort by upvotes (popular float up)
    if (activeTab !== 'for-you') {
      list = list.sort((a, b) => b.upvotes - a.upvotes);
    }

    return list;
  },

  unreadCount: () => get().notifications.filter((n) => !n.read).length,
}));
