const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
    name: String,
    licenseNumber: String,
    carModel: String,
    carPlate: String,
    phone: String,
    password: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Driver', driverSchema);
