const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');

// @desc    Get all posts (with search, language & category filters)
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res) => {
  const { search, language, category } = req.query;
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
    const posts = await Post.find(queryObj)
      .populate('userId', 'name email profilePic')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error('Fetch posts error:', error);
    res.status(500).json({ message: 'Server error fetching posts' });
  }
});

// @desc    Get post by ID
// @route   GET /api/posts/:id
// @access  Public
router.get('/:id', async (req, res) => {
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

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
router.post('/', protect, async (req, res) => {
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

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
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
router.delete('/:id', protect, async (req, res) => {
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
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Server error deleting post' });
  }
});

module.exports = router;
