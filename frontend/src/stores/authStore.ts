import { create } from 'zustand';
import { AuthState, User } from '../types';
import { preloginUser, loginUser, registerUser, logoutUser, getCurrentUser } from '../services/authApi';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { deriveMasterKeyAndAuthHash, generateRandomSalt } from '../features/vault/services/vaultCrypto';
import { queryClient } from '../lib/queryClient';

export function purgeSessionState() {
  useVaultStore.getState().resetVaultState();
  queryClient.clear();
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true, // Start in loading state until session check completes
  error: null,

  checkAuth: async () => {
    try {
      set({ isLoading: true, error: null });
      const user = await getCurrentUser();
      const currentUser = get().user;

      // If user changed during checkAuth, purge stale vault state
      if (currentUser && currentUser.id !== user.id) {
        purgeSessionState();
      }

      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      // 401 or network failure - user is unauthenticated
      purgeSessionState();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (credentials) => {
    try {
      set({ isLoading: true, error: null });

      // 1. Purge any previous user session, caches, and vault memory
      purgeSessionState();

      // 2. Obtain user's vaultSalt via zero-knowledge prelogin challenge (no password sent)
      const { vaultSalt } = await preloginUser(credentials.email);

      // 3. Derive VaultKey (in volatile memory) and client-side AuthHash locally
      const { vaultKey, authHash } = await deriveMasterKeyAndAuthHash(
        credentials.password,
        vaultSalt
      );

      // 4. Perform login request sending ONLY the authHash proof (zero plaintext password)
      const user = await loginUser({
        email: credentials.email,
        authHash,
      });

      // 5. Set derived VaultKey in in-memory store
      useVaultStore.getState().setVaultKey(vaultKey);

      // 6. Initialize/decrypt user sharing RSA keypair in browser memory
      try {
        await useVaultStore.getState().initUserKeypair(user, vaultKey);
      } catch (e) {
        console.error('Failed to init user sharing keypair on login:', e);
      }

      set({ user, isAuthenticated: true, isLoading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  register: async (data) => {
    try {
      set({ isLoading: true, error: null });

      // 1. Purge any previous user session, caches, and vault memory
      purgeSessionState();

      // 2. Generate client-side random 128-bit salt
      const vaultSalt = generateRandomSalt();

      // 3. Derive VaultKey (in volatile memory) and client-side AuthHash locally
      const { vaultKey, authHash } = await deriveMasterKeyAndAuthHash(
        data.password,
        vaultSalt
      );

      // 4. Register with backend sending ONLY authHash and vaultSalt (zero plaintext password)
      const user = await registerUser({
        name: data.name,
        email: data.email,
        authHash,
        vaultSalt,
      });

      // 5. Set derived VaultKey in in-memory store
      useVaultStore.getState().setVaultKey(vaultKey);

      // 6. Initialize fresh RSA keypair for sharing
      try {
        await useVaultStore.getState().initUserKeypair(user, vaultKey);
      } catch (e) {
        console.error('Failed to init user sharing keypair on register:', e);
      }

      set({ user, isAuthenticated: true, isLoading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true });
      await logoutUser();
    } catch {
      // Ignore network failure on logout
    } finally {
      // Purge in-memory crypto keys, query caches, and reset auth state
      purgeSessionState();
      set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
  },

  updateUser: (user: User) => {
    set({ user });
  },

  clearError: () => {
    set({ error: null });
  },
}));
