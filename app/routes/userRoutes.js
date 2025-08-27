const { Router } = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getAllUsers, deleteUser } = require('../controllers/userController');
const { deleteBlog } = require('../controllers/blogController'); // optional if you want separate blog deletion

const router = Router();

// Get all users (admin only)
router.get('/', protect, authorize('admin'), getAllUsers);

// Delete a user along with their blogs (admin only)
router.post('/:id/delete', protect, authorize('admin'), deleteUser);

// Optional: Delete a specific blog directly (admin only)
router.post('/blogs/:id/delete', protect, authorize('admin'), deleteBlog);

module.exports = router;
