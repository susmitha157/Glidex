const express = require('express');
const User = require('../models/User');
const router = express.Router();

// User registration
router.post('/register', async (req, res) => {
    const { firstName, lastName, email, password, phone } = req.body;

    try {
        const user = new User({ firstName, lastName, email, password, phone });
        await user.save();
        res.status(201).send('User registered successfully');
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// User login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email, password });
        if (user) {
            res.status(200).send('Login successful');
        } else {
            res.status(401).send('Invalid credentials');
        }
    } catch (error) {
        res.status(500).send(error.message);
    }
});

module.exports = router;
