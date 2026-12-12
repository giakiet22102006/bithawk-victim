import { z } from 'zod';

const email = z.string().trim().toLowerCase().max(255).pipe(z.email());

export const registerBody = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  /* The upper limit keeps hashing cheap. Keep in step with the hints in the sign-up form. */
  password: z.string().min(8).max(128).regex(/\p{L}/u).regex(/\d/),
});
export type RegisterBody = z.infer<typeof registerBody>;

export const loginBody = z.object({ email, password: z.string().min(1).max(128) });
export type LoginBody = z.infer<typeof loginBody>;
