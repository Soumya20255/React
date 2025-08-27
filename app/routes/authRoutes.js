const express = require('express');
const { register, login, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.post('/register', upload.single('profileImage'), register); // Public
router.post('/login', login); // Public
router.get('/logout', protect, logout); // Protected

module.exports = router;
