import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { HttpError } from '../utils/errors.js';

/** Body-parser marks client mistakes, such as broken JSON, with a 4xx status. */
const isBadRequest = (err: unknown) =>
  err instanceof Error && 'status' in err && typeof err.status === 'number' && err.status >= 400 && err.status < 500;

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    if (err.status >= HTTP_STATUS.INTERNAL) console.error(err);
    return void res.status(err.status).json({ error: { message: err.message } });
  }
  if (err instanceof ZodError || isBadRequest(err)) {
    return void res.status(HTTP_STATUS.BAD_REQUEST).json({ error: { message: 'Yêu cầu không hợp lệ.' } });
  }
  console.error(err);
  res.status(HTTP_STATUS.INTERNAL).json({ error: { message: 'Máy chủ gặp lỗi. Vui lòng thử lại.' } });
};
