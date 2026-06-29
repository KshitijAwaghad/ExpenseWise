import { create } from "zustand";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar: string;
  createdAt: string;
}

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  setUser: (user: UserProfile | null) => void;
  checkAuth: () => Promise<UserProfile | null>;
  logout: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({ user }),

  checkAuth: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      
      if (data.success && data.user) {
        const profile: UserProfile = {
          id: data.user._id || data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          avatar: data.user.avatar,
          createdAt: data.user.createdAt,
        };
        set({ user: profile, loading: false, initialized: true });
        return profile;
      } else {
        set({ user: null, loading: false, initialized: true });
        return null;
      }
    } catch (error) {
      console.error("Check Auth Error:", error);
      set({ user: null, loading: false, initialized: true });
      return null;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        set({ user: null, loading: false });
        return true;
      }
      set({ loading: false });
      return false;
    } catch (error) {
      console.error("Logout Error:", error);
      set({ loading: false });
      return false;
    }
  },
}));
