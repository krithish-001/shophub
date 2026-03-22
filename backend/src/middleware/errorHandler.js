/**
 * @file middleware/errorHandler.js
 * @description Global error handler - formats and sends error responses.
 */

const logger = require('../utils/logger');

const handleCastErrorDB = (err) => ({
  message: `Invalid ${err.path}: ${err.value}`,
  statusCode: 400,
});

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return { message: `${field} '${value}' already exists.`, statusCode: 400 };
};

const handleValidationErrorDB = (err) => ({
  message: Object.values(err.errors).map(e => e.message).join('. '),
  statusCode: 400,
});

const handleJWTError = () => ({
  message: 'Invalid token. Please log in again.',
  statusCode: 401,
});

const handleJWTExpiredError = () => ({
  message: 'Session expired. Please log in again.',
  statusCode: 401,
});

const errorHandler = (err, req, res, next) => {
  let { statusCode = 500, message = 'Internal Server Error', isOperational } = err;

  // Handle specific Mongoose/JWT errors
  if (err.name === 'CastError') ({ message, statusCode } = handleCastErrorDB(err));
  if (err.code === 11000) ({ message, statusCode } = handleDuplicateFieldsDB(err));
  if (err.name === 'ValidationError') ({ message, statusCode } = handleValidationErrorDB(err));
  if (err.name === 'JsonWebTokenError') ({ message, statusCode } = handleJWTError());
  if (err.name === 'TokenExpiredError') ({ message, statusCode } = handleJWTExpiredError());

  // Log server errors
  if (statusCode >= 500) {
    logger.error('SERVER ERROR:', { message: err.message, stack: err.stack, url: req.url, method: req.method });
  }

  const response = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack, error: err }),
  };

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
