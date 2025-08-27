const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { deleteIfExists } = require('../utils/deleteFile');
const path = require('path');

const router = express.Router();

const uploadsDir = path.join(__dirname, '../../uploads');

// Home -> blogs
router.get('/', (req, res) => res.redirect('/blogs'));

// Auth pages
router.get('/register', (req, res) => res.render('auth/register'));
router.get('/login', (req, res) => res.render('auth/login'));

// Auth handlers for EJS forms (mirror API but redirect)
router.post('/register', upload.single('profileImage'), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      req.flash('error', 'All fields required');
      return res.redirect('/register');
    }
    if (await User.findOne({ email })) {
      req.flash('error', 'Email already registered');
      return res.redirect('/register');
    }
    const user = await User.create({
      name,
      email,
      password,
      profileImage: req.file ? `/uploads/${req.file.filename}` : null,
    });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'jwtsecret', {
      expiresIn: '7d',
    });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    req.flash('success', 'Registration successful');
    res.redirect('/dashboard');
  } catch (e) {
    req.flash('error', e.message);
    res.redirect('/register');
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) throw new Error('Invalid credentials');
    const ok = await user.matchPassword(password);
    if (!ok) throw new Error('Invalid credentials');
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'jwtsecret', {
      expiresIn: '7d',
    });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    req.flash('success', 'Logged in successfully');
    res.redirect('/dashboard');
  } catch (e) {
    req.flash('error', e.message);
    res.redirect('/login');
  }
});

router.get('/logout', protect, (req, res) => {
  res.clearCookie('token');
  req.flash('success', 'Logged out successfully');
  res.redirect('/login');
});

// Dashboard
router.get('/dashboard', protect, async (req, res) => {
  const myBlogs = await Blog.find({ author: req.user._id, isDeleted: false }).sort('-createdAt');
  res.render('dashboard', { myBlogs });
});

// Admin users page
router.get('/users', protect, authorize('admin'), async (req, res) => {
  const users = await User.find().select('-password').sort('-createdAt');
  res.render('admin/users', { users });
});

// Blog pages
router.get('/blogs', async (req, res) => {
  const blogs = await Blog.find({ isDeleted: false }).populate('author', 'name');
  res.render('blogs/list', { blogs });
});

router.get('/blogs/create', protect, (req, res) => res.render('blogs/create'));

router.get('/blogs/edit/:id', protect, async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog || blog.isDeleted) return res.redirect('/blogs');
  const isOwner =
    blog.author.toString() === req.user._id.toString() || req.user.role === 'admin';
  if (!isOwner) return res.redirect('/dashboard');
  res.render('blogs/edit', { blog });
});

router.get('/blogs/:id', async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate('author', 'name');
  if (!blog || blog.isDeleted) return res.redirect('/blogs');
  res.render('blogs/view', { blog });
});

// Blog form handlers with redirects + flash
router.post('/blogs', protect, upload.single('image'), async (req, res) => {
  try {
    await Blog.create({
      title: req.body.title,
      content: req.body.content,
      image: req.file ? `/uploads/${req.file.filename}` : null,
      author: req.user._id,
    });
    req.flash('success', 'Blog created');
    res.redirect('/dashboard');
  } catch (e) {
    req.flash('error', e.message);
    res.redirect('/blogs/create');
  }
});

router.put('/blogs/:id', protect, upload.single('image'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog || blog.isDeleted) throw new Error('Blog not found');
    const isOwner =
      blog.author.toString() === req.user._id.toString() || req.user.role === 'admin';
    if (!isOwner) throw new Error('Forbidden');
    blog.title = req.body.title ?? blog.title;
    blog.content = req.body.content ?? blog.content;
    if (req.file) {
      if (blog.image) {
        const filepath = path.join(uploadsDir, path.basename(blog.image));
        deleteIfExists(filepath);
      }
      blog.image = `/uploads/${req.file.filename}`;
    }
    await blog.save();
    req.flash('success', 'Blog updated');
    res.redirect('/dashboard');
  } catch (e) {
    req.flash('error', e.message);
    res.redirect('/blogs/edit/' + req.params.id);
  }
});

router.delete('/blogs/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) throw new Error('Blog not found');
    const isOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) throw new Error('Forbidden');
    if (isOwner && !isAdmin) {
      blog.isDeleted = true;
      await blog.save();
      req.flash('success', 'Blog moved to trash');
    } else {
      if (blog.image) {
        const filepath = path.join(uploadsDir, path.basename(blog.image));
        deleteIfExists(filepath);
      }
      await blog.deleteOne();
      req.flash('success', 'Blog deleted');
    }
    res.redirect('/dashboard');
  } catch (e) {
    req.flash('error', e.message);
    res.redirect('/dashboard');
  }
});

module.exports = router;
