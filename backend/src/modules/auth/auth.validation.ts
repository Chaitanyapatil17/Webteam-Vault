import { z } from 'zod';

export const preloginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
});

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  authHash: z
    .string({ required_error: 'authHash is required' })
    .min(32, 'authHash must be at least 32 characters'),
  vaultSalt: z
    .string({ required_error: 'vaultSalt is required' })
    .min(16, 'vaultSalt must be at least 16 characters'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  authHash: z
    .string({ required_error: 'authHash is required' })
    .min(32, 'authHash must be at least 32 characters'),
});

export type PreloginInput = z.infer<typeof preloginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
