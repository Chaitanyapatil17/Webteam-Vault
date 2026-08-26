// API Response standard envelopes
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Prelogin Response
export interface PreloginResponse {
  vaultSalt: string;
}

// User Profile
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  vaultSalt: string;
  publicKey?: string | null;
  encryptedPrivateKey?: string | null;
  createdAt: string;
}

// Vault Types
export type VaultItemType = 'LOGIN' | 'SECURE_NOTE' | 'CARD' | 'IDENTITY';

export interface FolderResponse {
  id: string;
  name: string;
  userId: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface VaultItemResponse {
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

// Sharing Types
export type SharePermission = 'VIEW' | 'EDIT';

export interface ShareResponse {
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

// Audit Log Types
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

export interface AuditLogResponse {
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
