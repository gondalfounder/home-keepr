const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Mock database for orders
const orders = [];

// API: Create a booking
app.post('/api/book', (req, res) => {
  const { duration, tasks, mode, scheduledTime, locality, address, customerName, phone, paymentMethod } = req.body;

  if (!duration || !locality || !phone) {
    return res.status(400).json({ error: 'Please provide all required booking details.' });
  }

  // Calculate pricing
  const durationMap = {
    '30m': { title: '30 Minutes', price: '₹249' },
    '1h': { title: '1 Hour', price: '₹399' },
    '1.5h': { title: '1.5 Hours', price: '₹549' },
    '2h': { title: '2 Hours', price: '₹699' },
    '3h': { title: '3 Hours', price: '₹999' }
  };

  const selectedSlot = durationMap[duration] || { title: duration, price: '₹399' };
  const orderId = 'HK-' + Math.floor(100000 + Math.random() * 900000);

  // Mock assigned verified Pro from local hub
  const pros = [
    { name: 'Sunita Devi', rating: '4.95', jobs: 520, distance: '1.1 km away', badge: 'Identity & Police Verified' },
    { name: 'Kavita Sharma', rating: '4.92', jobs: 480, distance: '0.8 km away', badge: 'Identity & Police Verified' },
    { name: 'Anita Kumari', rating: '4.98', jobs: 610, distance: '1.4 km away', badge: 'Top Rated Pro' },
    { name: 'Rekha Verma', rating: '4.89', jobs: 390, distance: '1.2 km away', badge: 'Identity & Police Verified' }
  ];
  const assignedPro = pros[Math.floor(Math.random() * pros.length)];

  const order = {
    id: orderId,
    createdAt: new Date().toISOString(),
    status: mode === 'instant' ? 'Dispatched (Arriving in 12 mins)' : 'Confirmed & Scheduled',
    duration: selectedSlot.title,
    tasks: tasks || ['General Chores'],
    mode: mode || 'instant',
    scheduledTime: scheduledTime || 'Immediate (15-min ETA)',
    locality,
    address,
    customerName: customerName || 'Valued Customer',
    phone,
    paymentMethod: paymentMethod || 'Cash on Delivery (COD)',
    totalPrice: selectedSlot.price,
    assignedPro,
    safetyPin: Math.floor(1000 + Math.random() * 9000)
  };

  orders.push(order);

  res.json({
    success: true,
    message: 'Booking placed successfully!',
    order
  });
});

// API: Get order status
app.get('/api/order/:orderId', (req, res) => {
  const order = orders.find(o => o.id === req.params.orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ order });
});

// API: Locality request
app.post('/api/locality-request', (req, res) => {
  const { city, area, email, phone } = req.body;
  res.json({
    success: true,
    message: `Thank you! We have logged your request for ${area || city}. We will notify you once Home Keepr launches in your sector.`
  });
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
