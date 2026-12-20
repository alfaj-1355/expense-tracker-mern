// Operational error with an HTTP status code. Thrown from controllers and
// turned into a JSON response by errorHandler.
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
