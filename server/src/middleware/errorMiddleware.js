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

  if (err.name === 'MulterError') {
    const tooLarge = err.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      error: {
        code: tooLarge ? 'FILE_TOO_LARGE' : 'INVALID_FILE',
        message: tooLarge ? 'The image must be 2 MB or smaller' : 'Invalid upload',
      },
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please check the form',
        details: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
      },
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Please check the form', details: [{ field: err.path, message: 'Invalid value' }] },
    });
  }

  console.error(err);
  return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
}