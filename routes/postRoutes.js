const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// GET all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username profilePic followers')
      .populate('comments.user', 'username profilePic')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE post
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { caption, text } = req.body;
    const postCaption = caption || text;

    if (!postCaption) {
      return res.status(400).json({ message: 'Caption is required' });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const newPost = new Post({
      user: req.user.id,
      caption: postCaption,
      image: imageUrl
    });

    await newPost.save();
    
    const populatedPost = await Post.findById(newPost._id)
      .populate('user', 'username profilePic followers')
      .populate('comments.user', 'username profilePic');
      
    res.status(201).json(populatedPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// LIKE / UNLIKE post
router.put('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const hasLiked = post.likes ? post.likes.includes(req.user.id) : false;

    if (hasLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user.id);
    } else {
      if (!post.likes) post.likes = [];
      post.likes.push(req.user.id);
    }

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// COMMENT on post
router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text is required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({
      user: req.user.id,
      text
    });

    await post.save();
    
    const updatedPost = await Post.findById(req.params.id)
      .populate('user', 'username profilePic followers')
      .populate('comments.user', 'username profilePic');

    res.json(updatedPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;