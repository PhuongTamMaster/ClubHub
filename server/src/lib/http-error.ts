import { Prisma } from '@prisma/client';
import type { ErrorRequestHandler } from 'express';

/** Error carrying an HTTP status; message is shown to the user (Vietnamese). */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  // Serializable transaction lost a race with a concurrent write.
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2034') {
    res.status(409).json({ error: 'Dữ liệu vừa thay đổi, vui lòng thử lại' });
    return;
  }
  // Malformed JSON body from express.json()
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Dữ liệu gửi lên không hợp lệ' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Lỗi máy chủ, vui lòng thử lại sau' });
};
