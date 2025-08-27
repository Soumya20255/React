const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    const token =
      req.cookies?.token ||
      (header && header.startsWith('Bearer ') ? header.split(' ')[1] : null);

    if (!token) {
      if (req.path.startsWith('/api/'))
        return res.status(401).json({ message: 'Not authorized' });

      req.flash('error', 'Please login first');
      return res.redirect('/login');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'jwtsecret');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) throw new Error('User not found');

    req.user = user;
    res.locals.user = user;
    next();
  } catch (err) {
    if (req.path.startsWith('/api/'))
      return res.status(401).json({ message: 'Not authorized' });

    req.flash('error', 'Session expired, please login again');
    res.redirect('/login');
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    if (req.path.startsWith('/api/'))
      return res.status(403).json({ message: 'Forbidden' });

    req.flash('error', 'Access denied');
    return res.redirect('/dashboard');
  }
  next();
};
