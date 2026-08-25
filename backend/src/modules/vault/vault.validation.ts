import { z } from 'zod';

export const vaultItemTypeEnum = z.enum(['LOGIN', 'SECURE_NOTE', 'CARD', 'IDENTITY']);

export const createVaultItemSchema = z.object({
  type: vaultItemTypeEnum.default('LOGIN'),
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(100, 'Title cannot exceed 100 characters'),
  username: z.string().trim().max(100).optional().nullable(),
  websiteUrl: z.string().trim().max(255).optional().nullable(),
  encryptedData: z
    .string({ required_error: 'Encrypted data is required' })
    .min(5, 'Invalid encrypted data format')
    .refine((val) => val.startsWith('v1:'), {
      message: 'Encrypted data must use the v1 format (v1:iv:ciphertext)',
    }),
  folderId: z.string().uuid('Invalid folder ID').optional().nullable(),
  favorite: z.boolean().optional().default(false),
});

export const updateVaultItemSchema = z.object({
  type: vaultItemTypeEnum.optional(),
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(100, 'Title cannot exceed 100 characters')
    .optional(),
  username: z.string().trim().max(100).optional().nullable(),
  websiteUrl: z.string().trim().max(255).optional().nullable(),
  encryptedData: z
    .string()
    .min(5, 'Invalid encrypted data format')
    .refine((val) => val.startsWith('v1:'), {
      message: 'Encrypted data must use the v1 format (v1:iv:ciphertext)',
    })
    .optional(),
  folderId: z.string().uuid('Invalid folder ID').optional().nullable(),
  favorite: z.boolean().optional(),
});

export type CreateVaultItemInput = z.infer<typeof createVaultItemSchema>;
export type UpdateVaultItemInput = z.infer<typeof updateVaultItemSchema>;
