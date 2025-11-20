const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const User = require('../models/User');
dotenv.config();

// @route   POST api/auth/register
router.post('/register', async (req, res) => {
  const { username, password, role, securityQuestion, securityAnswer } = req.body;

  try {
    let user = await User.findOne({ username });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    // Hash the answer so even database admins can't see it
    const hashedAnswer = await bcrypt.hash(securityAnswer.toLowerCase().trim(), salt);

    user = new User({
      username,
      password: hashedPassword,
      role,
      securityQuestion,
      securityAnswer: hashedAnswer
    });

    await user.save();
    res.status(201).json({ msg: 'User registered successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    let user = await User.findOne({ username });
    
    // Auto-create Admin if missing (with default security question)
    if (username === 'admin' && password === 'admin') {
        if (!user) {
            const salt = await bcrypt.genSalt(10);
            const hashPass = await bcrypt.hash('admin', salt);
            const hashAns = await bcrypt.hash('admin', salt);
            user = new User({
                username: 'admin', password: hashPass, role: 'Admin',
                securityQuestion: 'Default', securityAnswer: hashAns
            });
            await user.save();
        }
    } else {
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const payload = { user: { id: user.id, role: user.role, username: user.username } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
        if (err) throw err;
        res.json({ token, role: user.role, username: user.username, id: user.id });
    });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/get-question
router.post('/get-question', async (req, res) => {
    const { username } = req.body;
    try {
        const user = await User.findOne({ username });
        if(!user) return res.status(404).json({ msg: 'User not found' });
        res.json({ question: user.securityQuestion });
    } catch (err) { res.status(500).send('Server Error'); }
});

// @route   POST api/auth/reset-password
router.post('/reset-password', async (req, res) => {
    const { username, securityAnswer, newPassword } = req.body;
    try {
        const user = await User.findOne({ username });
        if(!user) return res.status(404).json({ msg: 'User not found' });

        const isMatch = await bcrypt.compare(securityAnswer.toLowerCase().trim(), user.securityAnswer);
        if(!isMatch) return res.status(400).json({ msg: 'Incorrect Security Answer' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ msg: 'Password Reset Successful!' });
    } catch (err) { res.status(500).send('Server Error'); }
});

module.exports = router;