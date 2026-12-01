import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string({ error: 'Email là bắt buộc' }).trim().toLowerCase().min(1, 'Email là bắt buộc'),
  password: z.string({ error: 'Mật khẩu là bắt buộc' }).min(1, 'Mật khẩu là bắt buộc'),
});

export type LoginInput = z.infer<typeof loginSchema>;
