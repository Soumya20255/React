const Blog = require('../models/Blog');
const { deleteIfExists } = require('../utils/deleteFile');
const path = require('path');

const uploadsDir = path.join(__dirname, '../../uploads');

exports.createBlog = async (req, res) => {
  try {
    const blog = await Blog.create({
      title: req.body.title,
      content: req.body.content,
      image: req.file ? `/uploads/${req.file.filename}` : null,
      author: req.user._id
    });
    req.flash('success', 'Blog created');
    res.status(201).json(blog);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getBlogs = async (req, res) => {
  const blogs = await Blog.find({ isDeleted: false }).populate('author', 'name email');
  res.json(blogs);
};

exports.getBlog = async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate('author', 'name email');
  if (!blog || blog.isDeleted) return res.status(404).json({ message: 'Blog not found' });
  res.json(blog);
};

exports.updateBlog = async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog || blog.isDeleted) return res.status(404).json({ message: 'Blog not found' });

  const isOwner = blog.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Forbidden' });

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
  res.json(blog);
};

exports.deleteBlog = async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ message: 'Blog not found' });

  const isOwner = blog.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Forbidden' });

  if (isOwner && !isAdmin) {
    blog.isDeleted = true; // soft delete
    await blog.save();
    req.flash('success', 'Blog moved to trash');
    return res.json({ message: 'Soft deleted' });
  }

  // admin: hard delete
  if (blog.image) {
    const filepath = path.join(uploadsDir, path.basename(blog.image));
    deleteIfExists(filepath);
  }
  await blog.deleteOne();
  req.flash('success', 'Blog deleted');
  res.json({ message: 'Deleted' });
};
