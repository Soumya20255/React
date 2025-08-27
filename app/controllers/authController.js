const jwt = require('jsonwebtoken');
const User = require('../models/User');

const genToken = (id) => 
  jwt.sign({ id }, process.env.JWT_SECRET || 'jwtsecret', { expiresIn: '7d' });

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields required' });
    }

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      name,
      email,
      password,
      profileImage: req.file ? `/uploads/${req.file.filename}` : null
    });

    const token = genToken(user._id);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    req.flash('success', 'Registration successful');

    res.status(201).json({
      message: 'Registered',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = genToken(user._id);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    req.flash('success', 'Logged in successfully');

    res.json({
      message: 'Logged in',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const logout = async (req, res) => {
  res.clearCookie('token');
  req.flash('success', 'Logged out successfully');
  res.json({ message: 'Logged out' });
};

module.exports = { register, login, logout };
