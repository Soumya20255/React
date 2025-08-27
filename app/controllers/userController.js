const User = require('../models/User');
const Blog = require('../models/Blog');
const { deleteIfExists } = require('../utils/deleteFile');
const path = require('path');

const uploadsDir = path.join(__dirname, '../../uploads');

// GET all users with their blogs (for admin)
exports.getAllUsers = async (req, res) => {
  try {
    // Fetch all users excluding passwords and populate blogs
    const users = await User.find()
      .select('-password')
      .populate({
        path: 'blogs',
        match: { isDeleted: false },
        options: { sort: { createdAt: -1 } }
      })
      .lean();

    res.render('admin/users', { users });
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/dashboard');
  }
};

// DELETE a user and all their blogs (for admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('blogs');
    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/users');
    }

    // Delete all blogs of the user
    if (user.blogs && user.blogs.length > 0) {
      for (const blog of user.blogs) {
        if (blog.image) {
          const filepath = path.join(uploadsDir, path.basename(blog.image));
          deleteIfExists(filepath);
        }
        await blog.deleteOne();
      }
    }

    // Delete user profile image if exists
    if (user.profileImage) {
      const filepath = path.join(uploadsDir, path.basename(user.profileImage));
      deleteIfExists(filepath);
    }

    // Delete user
    await user.deleteOne();

    req.flash('success', 'User and their blogs deleted successfully');
    res.redirect('/users');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/users');
  }
};
