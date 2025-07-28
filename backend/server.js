const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    });

// Schemas & Models
const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const driverDetailsSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    license: { type: String, required: true, unique: true },
    carMake: { type: String, required: true },
    carModel: { type: String, required: true },
    carYear: { type: Number, required: true },
    seats: { type: Number, required: true },
    startLocation: { type: String, required: true },
    destination: { type: String, required: true }
}, { collection: 'driverDetails' });

const adminSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true }
});

const User = mongoose.model('User', userSchema);
const DriverDetails = mongoose.model('DriverDetails', driverDetailsSchema);
const Admin = mongoose.model('Admin', adminSchema);

// Middleware for Token Verification
const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid token" });

        req.user = user;
        console.log("✅ Verified User:", user);  // Debug log
        next();
    });
};

// User Signup (no role input)
app.post('/api/signup', async (req, res) => {
    try {
        const { firstName, lastName, phone, password } = req.body;

        if (!firstName || !lastName || !phone || !password)
            return res.status(400).json({ error: 'All fields are required' });

        if (await User.findOne({ phone }))
            return res.status(400).json({ error: 'Phone number already exists!' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ firstName, lastName, phone, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: 'User registered successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// User Login
app.post('/api/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password)
            return res.status(400).json({ error: 'Phone and password are required' });

        const user = await User.findOne({ phone });
        if (!user || !(await bcrypt.compare(password, user.password)))
            return res.status(400).json({ error: 'Invalid credentials' });

        const token = jwt.sign(
            { id: user._id, phone: user.phone, role: user.role || 'user' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token, userId: user._id, role: user.role || 'user' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin Login
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password)
            return res.status(400).json({ error: 'Username and password are required' });

        const admin = await Admin.findOne({ username });
        if (!admin || !(await bcrypt.compare(password, admin.password)))
            return res.status(400).json({ error: 'Invalid credentials' });

        const token = jwt.sign(
            { id: admin._id, username: admin.username, role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token, role: 'admin' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Save/Update Driver Details (protected)
app.post('/api/driver/details', verifyToken, async (req, res) => {
    try {
        if (req.user.role !== 'driver')
            return res.status(403).json({ error: 'Access denied. Only drivers can submit details.' });

        const { license, carMake, carModel, carYear, seats, startLocation, destination } = req.body;

        if (!license || !carMake || !carModel || !carYear || !seats || !startLocation || !destination)
            return res.status(400).json({ error: 'All fields are required' });

        let driverDetails = await DriverDetails.findOne({ userId: req.user.id });

        if (!driverDetails) {
            driverDetails = new DriverDetails({
                userId: req.user.id,
                license,
                carMake,
                carModel,
                carYear,
                seats,
                startLocation,
                destination
            });
        } else {
            driverDetails.license = license;
            driverDetails.carMake = carMake;
            driverDetails.carModel = carModel;
            driverDetails.carYear = carYear;
            driverDetails.seats = seats;
            driverDetails.startLocation = startLocation;
            driverDetails.destination = destination;
        }

        await driverDetails.save();
        res.status(200).json({ message: 'Driver details saved successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Protected Route Example
app.get('/api/protected', verifyToken, (req, res) => {
    res.json({ message: `Welcome, ${req.user.role}! You have access.` });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
