import { z } from 'zod';

export const sharePermissionEnum = z.enum(['VIEW', 'EDIT']);

export const createShareSchema = z.object({
  vaultItemId: z.string().uuid('Invalid vault item ID'),
  recipientEmail: z
    .string({ required_error: 'Recipient email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid recipient email'),
  permission: sharePermissionEnum.default('VIEW'),
  encryptedData: z
    .string({ required_error: 'Encrypted share data is required' })
    .min(5, 'Invalid encrypted share data format')
    .refine((val) => val.startsWith('v1:'), {
      message: 'Encrypted share data must use the v1 format (v1:wrappedKey:iv:ciphertext)',
    }),
});

export type CreateShareInput = z.infer<typeof createShareSchema>;
