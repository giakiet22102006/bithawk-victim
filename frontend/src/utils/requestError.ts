import { isAxiosError } from 'axios';

const HTTP_BAD_REQUEST = 400;

/** What to tell the user when a request fails. The API's own messages are written for them, except validation ones. */
export function getRequestError(error: unknown): { status?: number; message: string } {
  if (!isAxiosError<{ error?: { message?: string } }>(error)) throw error;
  const status = error.response?.status;
  if (status === HTTP_BAD_REQUEST) return { status, message: 'Thông tin chưa hợp lệ. Hãy kiểm tra lại các ô.' };
  return {
    status,
    message: error.response?.data?.error?.message ?? 'Không kết nối được máy chủ. Hãy thử lại sau ít phút.',
  };
}
