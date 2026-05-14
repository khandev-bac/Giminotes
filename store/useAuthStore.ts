import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { tokenService } from '@/service/auth/tokenService';

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  language?: string;
  isPro?: boolean;
}

interface UsageData {
  recordingMinutesUsed: number;
  recordingCount: number;
  aiSearchCount: number;
  aiAskCount: number;
  isPro: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  usage: UsageData | null;
  setUser: (user: User | null) => void;
  setAuthenticated: (status: boolean) => void;
  setLoading: (loading: boolean) => void;
  setUsage: (usage: UsageData | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      usage: null,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setAuthenticated: (status) => set({ isAuthenticated: status }),
      setLoading: (loading) => set({ isLoading: loading }),
      setUsage: (usage) => set({ usage }),
      logout: async () => {
        await tokenService.removeTokens();
        set({ user: null, isAuthenticated: false, usage: null });
      },
    }),
    {
      name: 'gimo-auth-storage',
      storage: createJSONStorage(() => tokenService.storage),
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated, usage: state.usage }),
    }
  )
);
