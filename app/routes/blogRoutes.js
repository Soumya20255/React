const express = require('express');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { createBlog, getBlogs, getBlog, updateBlog, deleteBlog } = require('../controllers/blogController');

const router = express.Router();

router.post('/', protect, upload.single('image'), createBlog);
router.get('/', getBlogs);
router.get('/:id', getBlog);
router.put('/:id', protect, upload.single('image'), updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;
