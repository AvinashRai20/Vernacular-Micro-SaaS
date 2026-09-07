const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { protect, admin } = require('../middleware/auth');

// @desc    Get all posts (with search, language & category filters)
// @route   GET /api/posts
// @access  Public
router.get('/', async(req, res) => {
    const { search, language, category, sort = 'recent' } = req.query;
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
    let queryObj = {};

    if (language) {
        queryObj.language = language;
    }

    if (category) {
        queryObj.category = category;
    }

    if (search) {
        queryObj.$or = [
            { title: { $regex: search, $options: 'i' } },
            { content: { $regex: search, $options: 'i' } }
        ];
    }

    try {
        const sortObj = sort === 'popular' ? { likes: -1, views: -1, createdAt: -1 } :
            sort === 'trending' ? { views: -1, likes: -1, createdAt: -1 } :
            sort === 'featured' ? { featured: -1, createdAt: -1 } : { createdAt: -1 };
        const [posts, total] = await Promise.all([
            Post.find(queryObj)
            .populate('userId', 'name email profilePic')
            .sort(sortObj)
            .skip((page - 1) * limit)
            .limit(limit),
            Post.countDocuments(queryObj)
        ]);
        res.json({ posts, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        console.error('Fetch posts error:', error);
        res.status(500).json({ message: 'Server error fetching posts' });
    }
});

router.get('/saved/list', protect, async(req, res) => {
    try {
        const posts = await Post.find({ bookmarks: req.user._id })
            .populate('userId', 'name email profilePic')
            .sort({ updatedAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching saved posts' });
    }
});

// @desc    Get post by ID
// @route   GET /api/posts/:id
// @access  Public
router.get('/:id', async(req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('userId', 'name email profilePic');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.json(post);
    } catch (error) {
        console.error('Fetch single post error:', error);
        res.status(500).json({ message: 'Server error fetching post' });
    }
});

router.get('/history/list', protect, async(req, res) => {
    try {
        const user = await User.findById(req.user._id).populate({
            path: 'viewedPosts.postId',
            populate: { path: 'userId', select: 'name profilePic' }
        });
        res.json((user ? user.viewedPosts || [] : []).sort((a, b) => b.viewedAt - a.viewedAt).map(item => item.postId).filter(Boolean));
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching history' });
    }
});

router.get('/recommendations/list', protect, async(req, res) => {
    try {
        const user = await User.findById(req.user._id).select('viewedPosts');
        const viewedIds = (user ? user.viewedPosts || [] : []).map(item => item.postId);
        const recentViewed = await Post.find({ _id: { $in: viewedIds } }).select('language category');
        const languages = recentViewed.map(post => post.language);
        const categories = recentViewed.map(post => post.category);
        const posts = await Post.find({
            userId: { $ne: req.user._id },
            $or: [{ language: { $in: languages } }, { category: { $in: categories } }]
        }).populate('userId', 'name profilePic').sort({ likes: -1, views: -1 }).limit(6);
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching recommendations' });
    }
});

router.get('/trending-languages', async(req, res) => {
    try {
        const languages = await Post.aggregate([
            { $group: { _id: '$language', posts: { $sum: 1 }, views: { $sum: '$views' }, likes: { $sum: { $size: '$likes' } } } },
            { $sort: { views: -1, likes: -1, posts: -1 } },
            { $limit: 5 }
        ]);
        res.json(languages);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching trending languages' });
    }
});

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
router.post('/', protect, async(req, res) => {
    const { title, content, language, category } = req.body;

    if (!title || !content || !language || !category) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const post = await Post.create({
            title,
            content,
            language,
            category,
            userId: req.user._id
        });

        const populatedPost = await Post.findById(post._id).populate('userId', 'name email profilePic');
        res.status(201).json(populatedPost);
    } catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ message: 'Server error creating post' });
    }
});

router.post('/:id/view', async(req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
        if (!post) return res.status(404).json({ message: 'Post not found' });
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            const token = req.headers.authorization.split(' ')[1];
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const user = await User.findById(decoded.id);
                if (user) {
                    user.viewedPosts = user.viewedPosts.filter(item => item.postId.toString() !== post._id.toString());
                    user.viewedPosts.unshift({ postId: post._id, viewedAt: new Date() });
                    user.viewedPosts = user.viewedPosts.slice(0, 50);
                    await user.save();
                }
            } catch (error) {
                // Anonymous views still count; invalid optional tokens are ignored.
            }
        }
        res.json({ views: post.views });
    } catch (error) {
        res.status(500).json({ message: 'Server error recording view' });
    }
});

router.post('/:id/like', protect, async(req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const index = post.likes.findIndex(id => id.toString() === req.user._id.toString());
        if (index >= 0) post.likes.splice(index, 1);
        else {
            post.likes.push(req.user._id);
            if (post.userId.toString() !== req.user._id.toString()) {
                await Notification.create({ userId: post.userId, actorId: req.user._id, type: 'like', postId: post._id, message: `${req.user.name} liked your post` });
            }
        }
        await post.save();
        res.json({ liked: index < 0, likeCount: post.likes.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating like' });
    }
});

router.post('/:id/bookmark', protect, async(req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const index = post.bookmarks.findIndex(id => id.toString() === req.user._id.toString());
        if (index >= 0) post.bookmarks.splice(index, 1);
        else post.bookmarks.push(req.user._id);
        await post.save();
        res.json({ saved: index < 0, saveCount: post.bookmarks.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating bookmark' });
    }
});

router.post('/:id/report', protect, async(req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        if (post.reports.some(report => report.userId.toString() === req.user._id.toString())) {
            return res.status(400).json({ message: 'You already reported this post' });
        }
        post.reports.push({ userId: req.user._id, reason: req.body.reason || 'Inappropriate content' });
        await post.save();
        res.json({ message: 'Post reported successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error reporting post' });
    }
});

router.patch('/:id/featured', protect, admin, async(req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(req.params.id, { featured: Boolean(req.body.featured) }, { new: true });
        if (!post) return res.status(404).json({ message: 'Post not found' });
        res.json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating featured status' });
    }
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
router.put('/:id', protect, async(req, res) => {
    const { title, content, language, category } = req.body;

    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Verify ownership (or if user is admin)
        if (post.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to edit this post' });
        }

        post.title = title || post.title;
        post.content = content || post.content;
        post.language = language || post.language;
        post.category = category || post.category;

        const updatedPost = await post.save();
        const populatedPost = await Post.findById(updatedPost._id).populate('userId', 'name email profilePic');
        res.json(populatedPost);
    } catch (error) {
        console.error('Update post error:', error);
        res.status(500).json({ message: 'Server error updating post' });
    }
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
router.delete('/:id', protect, async(req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Verify ownership (or admin status)
        if (post.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this post' });
        }

        await Post.findByIdAndDelete(req.params.id);
        await Comment.deleteMany({ postId: req.params.id });
        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({ message: 'Server error deleting post' });
    }
});

module.exports = router;