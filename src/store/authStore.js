/**
 * PROTOTYPE AUTH STORE
 * Uses dummy credentials — no backend required.
 * User session is persisted in localStorage under 'dummyUser'.
 */
import { create } from 'zustand';
import { DUMMY_USERS } from '../data/dummy';

// In-session registry: starts with seeded users, grows with registrations
let userRegistry = DUMMY_USERS.map((u) => ({ ...u }));

/** Throw an error shaped like an axios response so existing catch blocks work */
const apiError = (message) => { throw { response: { data: { message } } }; };

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: async ({ email, password }) => {
    await new Promise((res) => setTimeout(res, 300));
    const found = userRegistry.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) apiError('Invalid email or password.');
    if (!found.isActive) apiError('Your account has been suspended.');
    const { password: _pw, ...safeUser } = found;
    localStorage.setItem('dummyUser', JSON.stringify(safeUser));
    set({ user: safeUser, isAuthenticated: true });
    return { data: { user: safeUser } };
  },

  register: async (userData) => {
    await new Promise((res) => setTimeout(res, 300));
    const exists = userRegistry.find(
      (u) => u.email.toLowerCase() === userData.email.toLowerCase()
    );
    if (exists) apiError('An account with this email already exists.');
    const newUser = {
      _id: `u${Date.now()}`,
      isActive: true,
      createdAt: new Date().toISOString(),
      ...userData,
    };
    userRegistry.push(newUser);
    const { password: _pw, ...safeUser } = newUser;
    localStorage.setItem('dummyUser', JSON.stringify(safeUser));
    set({ user: safeUser, isAuthenticated: true });
    return { data: { user: safeUser } };
  },

  logout: async () => {
    localStorage.removeItem('dummyUser');
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    try {
      const stored = localStorage.getItem('dummyUser');
      if (!stored) { set({ isLoading: false }); return; }
      const user = JSON.parse(stored);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('dummyUser');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: async (profileData) => {
    await new Promise((res) => setTimeout(res, 300));
    const currentUser = get().user;
    const updated = { ...currentUser, ...profileData };
    // Keep registry in sync
    const idx = userRegistry.findIndex((u) => u._id === currentUser._id);
    if (idx >= 0) Object.assign(userRegistry[idx], profileData);
    localStorage.setItem('dummyUser', JSON.stringify(updated));
    set({ user: updated });
    return { data: updated };
  },
}));

export default useAuthStore;
