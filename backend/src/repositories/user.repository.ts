import prisma from '../configs/prisma.js';
import { Prisma } from '../generated/prisma/client.js';

/** What the client may know about a user. */
export const publicUserFields = {
  id: true,
  name: true,
  email: true,
  monthlyIncome: true,
  extraPayment: true,
} as const satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserFields }>;

export const userRepository = {
  findWithPassword: (email: string) =>
    prisma.user.findUnique({ where: { email }, select: { ...publicUserFields, passwordHash: true } }),

  /** Null when the email is already taken. */
  async create(data: { name: string; email: string; passwordHash: string }) {
    try {
      return await prisma.user.create({ data, select: publicUserFields });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') return null;
      throw err;
    }
  },

  update: (id: string, data: { monthlyIncome?: number | null; extraPayment?: number }) =>
    prisma.user.update({ where: { id }, data, select: publicUserFields }),
};
