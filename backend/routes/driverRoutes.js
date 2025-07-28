const express = require('express');
const Driver = require('../models/Driver');
const router = express.Router();

// Driver registration
router.post('/register', async (req, res) => {
    const { name, licenseNumber, carModel, carPlate, phone, password } = req.body;

    try {
        const driver = new Driver({ name, licenseNumber, carModel, carPlate, phone, password });
        await driver.save();
        res.status(201).send('Driver registered successfully');
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Driver login
router.post('/login', async (req, res) => {
    const { phone, password } = req.body;

    try {
        const driver = await Driver.findOne({ phone, password });
        if (driver) {
            res.status(200).send('Driver login successful');
        } else {
            res.status(401).send('Invalid credentials');
        }
    } catch (error) {
        res.status(500).send(error.message);
    }
});

module.exports = router;
