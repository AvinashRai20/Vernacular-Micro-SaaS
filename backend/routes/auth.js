const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT Helper
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async(req, res) => {
    const { name, email, password, role } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Set role. Let's allow role in body to make developer testing of admin functions easier
        const userRole = role === 'admin' ? 'admin' : 'user';

        const user = await User.create({
            name,
            email,
            password,
            role: userRole
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePic: user.profilePic,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error, please try again' });
    }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async(req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.comparePassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePic: user.profilePic,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error, please try again' });
    }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Public
router.post('/logout', (req, res) => {
    res.status(200).json({ message: 'Successfully logged out' });
});

// @desc    Simulate Forgot Password (Generate temporary code)
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', async(req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'No user registered with this email address' });
        }

        // Mock code generation for simplicity and local demonstration
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

        // In production we would email it, here we return it to make simulation simple
        res.status(200).json({
            message: 'Simulation: Password reset code generated!',
            resetCode: resetCode,
            note: 'In a real environment, this code would be sent to the user email. Enter this code to proceed.'
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Server error, please try again' });
    }
});

// @desc    Simulate Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
router.post('/reset-password', async(req, res) => {
    const { email, code, newPassword } = req.body;

    try {
        if (!email || !code || !newPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Accept any 6 digit code for demonstration
        if (code.length !== 6) {
            return res.status(400).json({ message: 'Invalid verification code format' });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.status(200).json({ message: 'Password has been reset successfully' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Server error, please try again' });
    }
});

module.exports = router;