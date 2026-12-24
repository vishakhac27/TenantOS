import AppError from '../utils/AppError.js';

export default function errorMiddleware(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: { code: 'BAD_JSON', message: 'Request body is not valid JSON' } });
  }

  console.error(err);
  return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
}