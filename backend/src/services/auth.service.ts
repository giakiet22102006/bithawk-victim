import { createHash, randomBytes } from 'node:crypto';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import type { LoginBody, RegisterBody } from '../rules/requests/auth.request.js';
import { HttpError } from '../utils/errors.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

export const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

async function startSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await sessionRepository.create({ userId, tokenHash: hashToken(token), expiresAt });
  return token;
}

/** Checked when the email is unknown, so both failures take as long and reveal nothing. */
const decoyHash = hashPassword(randomBytes(16).toString('hex'));

export const authService = {
  async register({ name, email, password }: RegisterBody) {
    const user = await userRepository.create({ name, email, passwordHash: await hashPassword(password) });
    if (!user) throw new HttpError(HTTP_STATUS.CONFLICT, 'Email này đã có tài khoản.');
    return { user, token: await startSession(user.id) };
  },

  async login({ email, password }: LoginBody) {
    const account = await userRepository.findWithPassword(email);
    const isValid = await verifyPassword(password, account?.passwordHash ?? (await decoyHash));
    if (!account || !isValid) throw new HttpError(HTTP_STATUS.UNAUTHORIZED, 'Email hoặc mật khẩu chưa đúng.');
    const { passwordHash: _, ...user } = account;
    return { user, token: await startSession(user.id) };
  },

  getUser: (token: string) => sessionRepository.findUser(hashToken(token)),

  logout: (token: string) => sessionRepository.delete(hashToken(token)),
};
