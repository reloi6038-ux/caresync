const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

const protect = async (req, res, next) => {
  try {
    let token;
    
    // Check for token in cookies
    if (req.cookies && req.cookies.caresync_token) {
      token = req.cookies.caresync_token;
    }

    if (!token) {
      return next(new ApiError(401, 'Not authorized, no token provided.'));
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from the token
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || !user.isActive) {
      return next(new ApiError(401, 'Not authorized, user not found or inactive.'));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new ApiError(401, 'Not authorized, token failed.'));
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, `Role (${req.user.role}) is not allowed to access this resource.`));
    }
    next();
  };
};

module.exports = { protect, authorize };
