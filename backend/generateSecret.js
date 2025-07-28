// generateToken.js
const jwt = require('jsonwebtoken');
const secret = 'your-very-secure-secret';  // You can use an env variable here

const payload = { userId: 12345 };  // Example payload
const token = jwt.sign(payload, secret, { expiresIn: '1h' });

console.log('Generated JWT:', token);
