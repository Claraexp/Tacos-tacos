import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';

/**
 * Hook to access authentication state and methods
 */
export function useAuth() {
  const store = useAuthStore();

  // Initialize auth on mount
  useEffect(() => {
    if (!store.initialized) {
      store.initialize();
    }
  }, [store.initialized]);

  return {
    user: store.user,
    session: store.session,
    loading: store.loading,
    signIn: store.signIn,
    signUp: store.signUp,
    signOut: store.signOut,
    isAuthenticated: !!store.user,
  };
}
