/**
 * Sends a standardised JSON response.
 * Shape: { success, message, data?, error? }
 */

const sendSuccess = (res, statusCode = 200, message = 'OK', data = null) => {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  return res.status(statusCode).json(body);
};

const sendError = (res, statusCode = 500, message = 'Internal server error', error = null) => {
  const body = { success: false, message };
  if (error !== null && process.env.NODE_ENV !== 'production') body.error = error;
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess, sendError };
