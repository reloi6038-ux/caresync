const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES } = require('../config/constants');

const generateTokenAndSetCookie = (res, userId, role) => {
  const token = jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
    algorithm: 'HS256',
  });

  res.cookie('caresync_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role } = req.body;
  if (!fullName || !email || !phone || !password) throw new ApiError(400, 'Please add all fields.');
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters.');

  const userExists = await User.findOne({ email });
  if (userExists) throw new ApiError(400, 'User already exists.');

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const finalRole = role === ROLES.CLINIC_ADMIN ? ROLES.CLINIC_ADMIN : ROLES.PATIENT;

  const user = await User.create({ fullName, email, phone, passwordHash, role: finalRole });
  if (user) {
    generateTokenAndSetCookie(res, user._id, user.role);
    res.status(201).json({
      status: 'ok',
      user: { _id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role }
    });
  } else {
    throw new ApiError(400, 'Invalid user data.');
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  
  if (user && (await bcrypt.compare(password, user.passwordHash))) {
    generateTokenAndSetCookie(res, user._id, user.role);
    res.json({
      status: 'ok',
      user: { _id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role }
    });
  } else {
    throw new ApiError(401, 'Invalid email or password.');
  }
});

const logoutUser = asyncHandler(async (req, res) => {
  res.cookie('caresync_token', '', { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ status: 'ok', message: 'Logged out successfully.' });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ status: 'ok', user: req.user });
});

module.exports = { registerUser, loginUser, logoutUser, getMe };