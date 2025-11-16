/**
 * Global error handler middleware
 * Catches all errors and returns consistent error responses
 */
function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Handle custom error objects with status
  if (err.status) {
    return res.status(err.status).json({
      error: err.error || 'error',
      message: err.message,
      ...(err.details && { details: err.details })
    });
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'validation_error',
      message: err.message
    });
  }

  // Handle MongoDB cast errors
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'invalid_id',
      message: 'Invalid ID format'
    });
  }

  // Handle CORS errors
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: 'cors_error',
      message: 'Origin not allowed'
    });
  }

  // Default error
  res.status(500).json({
    error: 'internal_server_error',
    message: 'An unexpected error occurred'
  });
}

module.exports = errorHandler;
