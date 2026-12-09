import type { ErrorRequestHandler } from 'express';
import { BaseError } from '../errors/BaseError';

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req,
  res,
  next,
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const appError = err instanceof BaseError ? err : undefined;
  const statusCode = appError?.statusCode ?? 500;
  const code = appError?.code ?? 'INTERNAL_ERROR';
  const message = appError?.publicMessage ?? 'An unexpected error occurred.';

  if (statusCode >= 500) {
    console.error('Request failed', {
      method: req.method,
      code,
      errorType: err instanceof Error ? err.name : typeof err,
    });
  }

  res.status(statusCode).json({ error: { code, message } });
};
