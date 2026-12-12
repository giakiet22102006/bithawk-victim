import { z } from 'zod';

export const chatBody = z.object({ message: z.string().min(1).max(2000) });
export type ChatBody = z.infer<typeof chatBody>;
