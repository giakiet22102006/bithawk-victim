import prisma from '../configs/prisma.js';
import { Prisma } from '../generated/prisma/client.js';

const publicFields = { id: true, name: true, email: true } as const;

export const userRepository = {
  findWithPassword: (email: string) =>
    prisma.user.findUnique({ where: { email }, select: { ...publicFields, passwordHash: true } }),

  /** Null when the email is already taken. */
  async create(data: { name: string; email: string; passwordHash: string }) {
    try {
      return await prisma.user.create({ data, select: publicFields });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') return null;
      throw err;
    }
  },
};
