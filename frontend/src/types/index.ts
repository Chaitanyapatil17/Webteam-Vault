export type VaultItemType = 'LOGIN' | 'SECURE_NOTE' | 'CARD' | 'IDENTITY';

export interface User {
  id: string;
  email: string;
  name: string;
  vaultSalt: string;
  publicKey?: string | null;
  encryptedPrivateKey?: string | null;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  checkAuth: () => Promise<void>;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string; vaultSalt?: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
}

export interface Folder {
  id: string;
  name: string;
  userId: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface VaultItem {
  id: string;
  userId: string;
  folderId: string | null;
  type: VaultItemType;
  title: string;
  username: string | null;
  websiteUrl: string | null;
  encryptedData: string;
  favorite: boolean;
  folder?: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export type SharePermission = 'VIEW' | 'EDIT';

export interface Share {
  id: string;
  vaultItemId: string;
  ownerId: string;
  recipientId: string;
  permission: SharePermission;
  encryptedData: string;
  createdAt: string;
  updatedAt: string;
  vaultItem?: {
    id: string;
    title: string;
    type: VaultItemType;
    username: string | null;
    websiteUrl: string | null;
  };
  owner?: {
    id: string;
    name: string;
    email: string;
  };
  recipient?: {
    id: string;
    name: string;
    email: string;
  };
}

export type AuditAction =
  | 'USER_REGISTERED'
  | 'USER_LOGIN'
  | 'USER_LOGOUT'
  | 'VAULT_UNLOCKED'
  | 'VAULT_ITEM_CREATED'
  | 'VAULT_ITEM_ACCESSED'
  | 'VAULT_ITEM_UPDATED'
  | 'VAULT_ITEM_DELETED'
  | 'VAULT_ITEM_FAVORITED'
  | 'VAULT_ITEM_UNFAVORITED'
  | 'FOLDER_CREATED'
  | 'FOLDER_UPDATED'
  | 'FOLDER_DELETED'
  | 'PASSWORD_GENERATED'
  | 'SHARE_CREATED'
  | 'SHARE_REVOKED'
  | 'PROFILE_UPDATED';

export interface AuditLog {
  id: string;
  userId: string;
  action: AuditAction;
  resourceType: string | null;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface DecryptedSecrets {
  password?: string;
  notes?: string;
  cardNumber?: string;
  cvv?: string;
  cardholderName?: string;
  expiryDate?: string;
  idNumber?: string;
  fullName?: string;
  [key: string]: unknown;
}
