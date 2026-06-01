const express = require('express');
const router = express.Router();

// Import các controller functions
const { register, login } = require('../controllers/authController');

// Điều phối request tới controller tương ứng
router.post('/register', register);
router.post('/login', login);

module.exports = router;