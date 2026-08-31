const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// Search users by name
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const query = req.query.q || '';
    const users = await User.find({
      _id: { $ne: req.user.id },
      username: { $regex: query, $options: 'i' }
    }).select('username email profilePic');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fetch conversation with a specific user
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user.id, recipient: req.params.userId },
        { sender: req.params.userId, recipient: req.user.id }
      ]
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send a message
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { recipientId, text } = req.body;
    if (!text || !recipientId) {
      return res.status(400).json({ message: 'Recipient and message text are required' });
    }

    const newMessage = new Message({
      sender: req.user.id,
      recipient: recipientId,
      text
    });

    await newMessage.save();
    res.status(201).json(newMessage);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;