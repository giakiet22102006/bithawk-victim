import prisma from '../configs/prisma.js';
import { publicUserFields } from './user.repository.js';

export const sessionRepository = {
  /** Also clears the user's expired sessions, so the table does not grow forever. */
  create: (data: { userId: string; tokenHash: string; expiresAt: Date }) =>
    prisma.$transaction([
      prisma.session.deleteMany({ where: { userId: data.userId, expiresAt: { lt: new Date() } } }),
      prisma.session.create({ data, select: { id: true } }),
    ]),

  async findUser(tokenHash: string) {
    const session = await prisma.session.findUnique({
      where: { tokenHash, expiresAt: { gt: new Date() } },
      select: { user: { select: publicUserFields } },
    });
    return session?.user ?? null;
  },

  delete: (tokenHash: string) => prisma.session.deleteMany({ where: { tokenHash } }),
};
