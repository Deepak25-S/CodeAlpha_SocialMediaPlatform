const Post = require('../models/Post');

exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username profilePic')
      .populate('comments.user', 'username')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';
    const post = new Post({
      caption: req.body.caption,
      image: imagePath,
      user: req.user.id
    });
    await post.save();
    
    const populatedPost = await Post.findById(post._id).populate('user', 'username profilePic');
    res.status(201).json(populatedPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const likedIndex = post.likes.indexOf(req.user.id);
    if (likedIndex === -1) {
      post.likes.push(req.user.id);
    } else {
      post.likes.splice(likedIndex, 1);
    }
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ user: req.user.id, text: req.body.text });
    await post.save();
    
    const updatedPost = await Post.findById(req.params.id)
      .populate('user', 'username profilePic')
      .populate('comments.user', 'username');
    res.json(updatedPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};