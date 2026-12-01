require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const { attachUser } = require('./src/middleware/auth');
const authRoutes = require('./src/routes/auth');
const publicRoutes = require('./src/routes/public');
const bookingRoutes = require('./src/routes/bookings');
const accountRoutes = require('./src/routes/account');
const adminRoutes = require('./src/routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);

// Middleware
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(attachUser);
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api', bookingRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/admin', adminRoutes);

// Legacy fallback for old /api/order/:orderId consumers
app.get('/api/order/:orderId', (req, res) => {
  res.redirect(307, `/api/bookings/${encodeURIComponent(req.params.orderId)}`);
});

// Clean Page Routes
app.get('/account', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'account.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Fallback to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Export app for Vercel serverless & start locally when run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` Home Keepr Web Application is running!`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(` Brand: Home Keepr`);
    console.log(` Tagline: Trusted house help in 15 minutes`);
    console.log(` Primary Colors: #D52A63 & #2ab9d5`);
    console.log(`====================================================`);
  });
}

module.exports = app;
