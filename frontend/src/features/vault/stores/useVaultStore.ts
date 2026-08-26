import { create } from 'zustand';
import { VaultItem, VaultItemType, Folder, User } from '../../../types';
import { deriveVaultKey } from '../services/vaultCrypto';
import {
  generateUserKeyPair,
  exportPublicKey,
  encryptPrivateKey,
  decryptPrivateKey,
} from '../../sharing/services/shareCrypto';
import { storeUserKeypairApi } from '../../sharing/services/shareApi';
import { useAuthStore } from '../../../stores/authStore';

export interface InitialItemData {
  type?: VaultItemType;
  title?: string;
  username?: string;
  password?: string;
  websiteUrl?: string;
  notes?: string;
}

interface VaultStoreState {
  // In-Memory Cryptographic State (Never stored in localStorage / cookies)
  vaultKey: CryptoKey | null;
  userPrivateKey: CryptoKey | null;
  isUnlocked: boolean;
  setVaultKey: (key: CryptoKey | null) => void;
  setUserPrivateKey: (key: CryptoKey | null) => void;
  unlockVault: (masterPassword: string, user: User) => Promise<void>;
  initUserKeypair: (user: User, vaultKey: CryptoKey) => Promise<CryptoKey>;
  lockVault: () => void;
  resetVaultState: () => void;

  // Filter & Search State
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFolderId: string | null;
  setActiveFolderId: (folderId: string | null) => void;
  isFavoriteOnly: boolean;
  setIsFavoriteOnly: (fav: boolean) => void;
  activeType: VaultItemType | 'ALL';
  setActiveType: (type: VaultItemType | 'ALL') => void;
  clearFilters: () => void;

  // Modals & Selection State
  selectedItem: VaultItem | null;
  modalMode: 'create' | 'view' | 'edit';
  initialItemData: InitialItemData | null;
  isItemModalOpen: boolean;
  openItemModal: (
    item?: VaultItem | null,
    mode?: 'create' | 'view' | 'edit',
    initialData?: InitialItemData | null
  ) => void;
  closeItemModal: () => void;

  isFolderModalOpen: boolean;
  openFolderModal: () => void;
  closeFolderModal: () => void;

  isUnlockModalOpen: boolean;
  openUnlockModal: () => void;
  closeUnlockModal: () => void;

  // Share Modal State
  isShareModalOpen: boolean;
  shareItem: VaultItem | null;
  openShareModal: (item: VaultItem) => void;
  closeShareModal: () => void;

  // Folders Cache State
  folders: Folder[];
  setFolders: (folders: Folder[]) => void;
}

export const useVaultStore = create<VaultStoreState>((set, get) => ({
  vaultKey: null,
  userPrivateKey: null,
  isUnlocked: false,

  setVaultKey: (key) => set({ vaultKey: key, isUnlocked: !!key }),
  setUserPrivateKey: (key) => set({ userPrivateKey: key }),

  initUserKeypair: async (user, vaultKey) => {
    // If user already has an encrypted keypair stored on backend, decrypt it
    if (user.publicKey && user.encryptedPrivateKey) {
      const privateKey = await decryptPrivateKey(user.encryptedPrivateKey, vaultKey);
      set({ userPrivateKey: privateKey });
      return privateKey;
    }

    // Otherwise generate fresh RSA-OAEP 2048-bit keypair once
    const keyPair = await generateUserKeyPair();
    const publicKeyBase64 = await exportPublicKey(keyPair.publicKey);
    const encryptedPrivateKey = await encryptPrivateKey(keyPair.privateKey, vaultKey);

    const updatedUser = await storeUserKeypairApi(publicKeyBase64, encryptedPrivateKey);
    useAuthStore.getState().updateUser(updatedUser);
    set({ userPrivateKey: keyPair.privateKey });

    return keyPair.privateKey;
  },

  unlockVault: async (masterPassword, user) => {
    const vaultKey = await deriveVaultKey(masterPassword, user.vaultSalt);
    set({ vaultKey, isUnlocked: true, isUnlockModalOpen: false });

    // Initialize/decrypt sharing RSA keypair in memory
    try {
      await get().initUserKeypair(user, vaultKey);
    } catch (err) {
      console.error('Error initializing user sharing keypair on unlock:', err);
      throw err;
    }
  },

  lockVault: () => {
    set({
      vaultKey: null,
      userPrivateKey: null,
      isUnlocked: false,
      selectedItem: null,
      initialItemData: null,
      isItemModalOpen: false,
      isShareModalOpen: false,
      shareItem: null,
    });
  },

  resetVaultState: () => {
    set({
      vaultKey: null,
      userPrivateKey: null,
      isUnlocked: false,
      selectedItem: null,
      initialItemData: null,
      isItemModalOpen: false,
      isFolderModalOpen: false,
      isUnlockModalOpen: false,
      isShareModalOpen: false,
      shareItem: null,
      folders: [],
      searchQuery: '',
      activeFolderId: null,
      isFavoriteOnly: false,
      activeType: 'ALL',
    });
  },

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  activeFolderId: null,
  setActiveFolderId: (folderId) => set({ activeFolderId: folderId }),

  isFavoriteOnly: false,
  setIsFavoriteOnly: (fav) => set({ isFavoriteOnly: fav }),

  activeType: 'ALL',
  setActiveType: (type) => set({ activeType: type }),

  clearFilters: () =>
    set({
      searchQuery: '',
      activeFolderId: null,
      isFavoriteOnly: false,
      activeType: 'ALL',
    }),

  selectedItem: null,
  modalMode: 'view',
  initialItemData: null,
  isItemModalOpen: false,

  openItemModal: (item = null, mode = 'view', initialData = null) =>
    set({
      selectedItem: item,
      modalMode: mode,
      initialItemData: initialData,
      isItemModalOpen: true,
    }),

  closeItemModal: () =>
    set({
      isItemModalOpen: false,
      selectedItem: null,
      initialItemData: null,
    }),

  isFolderModalOpen: false,
  openFolderModal: () => set({ isFolderModalOpen: true }),
  closeFolderModal: () => set({ isFolderModalOpen: false }),

  isUnlockModalOpen: false,
  openUnlockModal: () => set({ isUnlockModalOpen: true }),
  closeUnlockModal: () => set({ isUnlockModalOpen: false }),

  isShareModalOpen: false,
  shareItem: null,
  openShareModal: (item) => set({ isShareModalOpen: true, shareItem: item }),
  closeShareModal: () => set({ isShareModalOpen: false, shareItem: null }),

  folders: [],
  setFolders: (folders) => set({ folders }),
}));
