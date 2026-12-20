const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('./AppError');

// Verifies "Authorization: Bearer <token>" and attaches req.user.
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
    if (!token) throw new AppError('Please log in to continue', 401);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) throw new AppError('This account no longer exists', 401);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
