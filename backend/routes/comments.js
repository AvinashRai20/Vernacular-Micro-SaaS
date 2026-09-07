const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

router.get('/post/:postId', async(req, res) => {
    try {
        const comments = await Comment.find({ postId: req.params.postId })
            .populate('userId', 'name profilePic')
            .sort({ createdAt: 1 });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching comments' });
    }
});

router.post('/post/:postId', protect, async(req, res) => {
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment text is required' });
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const comment = await Comment.create({
            postId: post._id,
            userId: req.user._id,
            parentId: req.body.parentId || null,
            text
        });
        const recipientId = req.body.parentId ?
            (await Comment.findById(req.body.parentId)).userId :
            post.userId;
        if (recipientId.toString() !== req.user._id.toString()) {
            await Notification.create({
                userId: recipientId,
                actorId: req.user._id,
                type: req.body.parentId ? 'reply' : 'comment',
                postId: post._id,
                commentId: comment._id,
                message: `${req.user.name} ${req.body.parentId ? 'replied to your comment' : 'commented on your post'}`
            });
        }
        res.status(201).json(await comment.populate('userId', 'name profilePic'));
    } catch (error) {
        res.status(500).json({ message: 'Server error creating comment' });
    }
});

router.post('/:id/like', protect, async(req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });
        const index = comment.likes.findIndex(id => id.toString() === req.user._id.toString());
        if (index >= 0) comment.likes.splice(index, 1);
        else comment.likes.push(req.user._id);
        await comment.save();
        res.json({ liked: index < 0, likeCount: comment.likes.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating comment like' });
    }
});

router.delete('/:id', protect, async(req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });
        if (comment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this comment' });
        }
        await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentId: comment._id }] });
        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting comment' });
    }
});

module.exports = router;