import prisma from '../configs/prisma.js';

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
      select: { user: { select: { id: true, name: true, email: true } } },
    });
    return session?.user ?? null;
  },

  delete: (tokenHash: string) => prisma.session.deleteMany({ where: { tokenHash } }),
};
