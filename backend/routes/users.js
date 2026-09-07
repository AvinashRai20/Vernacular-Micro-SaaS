const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const User = require('../models/User');
const Post = require('../models/Post');
const { protect, admin } = require('../middleware/auth');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        cb(
            null,
            `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`
        );
    }
});

const upload = multer({
    storage,
    fileFilter(req, file, cb) {
        const filetypes = /jpg|jpeg|png/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Images only (jpg/jpeg/png)!'));
        }
    }
});

// @desc    Get user profile & post stats
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', protect, async(req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        // Calculate total posts count
        const postCount = await Post.countDocuments({ userId: req.user._id });
        // Fetch recent posts
        const recentPosts = await Post.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            user,
            postCount,
            recentPosts
        });
    } catch (error) {
        console.error('Fetch profile error:', error);
        res.status(500).json({ message: 'Server error fetching profile' });
    }
});

// @desc    Update user profile (Name, Profile Pic)
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, upload.single('profilePic'), async(req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.name = req.body.name || user.name;

        if (req.file) {
            // If user had an existing custom profile pic, delete the old file
            if (user.profilePic && !user.profilePic.startsWith('http')) {
                const oldPath = path.join(__dirname, '..', user.profilePic);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            user.profilePic = `uploads/${req.file.filename}`;
        }

        // Handle password change if provided
        if (req.body.password && req.body.newPassword) {
            const isMatch = await user.comparePassword(req.body.password);
            if (!isMatch) {
                return res.status(400).json({ message: 'Incorrect current password' });
            }
            user.password = req.body.newPassword;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            profilePic: updatedUser.profilePic
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: error.message || 'Server error updating profile' });
    }
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
router.get('/', protect, admin, async(req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Server error fetching user list' });
    }
});

// @desc    Delete user & all user's posts
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async(req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Delete profile pic file if exists
        if (user.profilePic && !user.profilePic.startsWith('http')) {
            const picPath = path.join(__dirname, '..', user.profilePic);
            if (fs.existsSync(picPath)) {
                fs.unlinkSync(picPath);
            }
        }

        // Delete all user's posts
        await Post.deleteMany({ userId: req.params.id });

        // Delete user
        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'User and associated posts deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ message: 'Server error deleting user' });
    }
});

module.exports = router;