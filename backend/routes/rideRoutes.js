const express = require('express');
const Ride = require('../models/Ride');
const router = express.Router();

// Book a ride
router.post('/book', async (req, res) => {
    const { userId, driverId, pickup, destination, fare } = req.body;

    try {
        const ride = new Ride({ userId, driverId, pickup, destination, fare });
        await ride.save();
        res.status(201).send('Ride booked successfully');
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Get ride history
router.get('/:userId', async (req, res) => {
    try {
        const rides = await Ride.find({ userId: req.params.userId }).populate('driverId');
        res.status(200).json(rides);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

module.exports = router;

