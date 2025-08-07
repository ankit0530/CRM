const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const connectDB = require('./config/db');

const clientRoutes = require('./routes/clientRoutes');
const adminRoutes = require('./routes/adminRoutes');
const verifyToken = require('./middlewares/authMiddleware');
const nodemailer = require('nodemailer'); // ✅ Add nodemailer

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Connect to MongoDB
connectDB();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ PROTECT FRONTEND HTML ACCESS
app.use((req, res, next) => {
  const publicPaths = ['/login.html', '/api/admin/login'];

  if (publicPaths.includes(req.path) || req.path.startsWith('/api/admin')) {
    return next();
  }

  const token = req.headers.authorization || req.query.token;
  if (!token) {
    return res.redirect('/login.html');
  }

  try {
    const jwt = require('jsonwebtoken');
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.redirect('/login.html');
  }
});

// ✅ Serve static files from parent directory (CRM/)
const staticPath = path.join(__dirname, '..');
app.use(express.static(staticPath));

// ✅ Serve index.html on root path
app.get('/', (req, res) => {
  res.sendFile(path.join(staticPath, 'index.html'));
});

// ✅ API Routes
app.use('/api/clients', clientRoutes);
app.use('/api/admin', adminRoutes);

// ✅ Send Email Reminder Route
app.post('/api/send-reminder', async (req, res) => {
  const { email, company, amountDue } = req.body;

  if (!email || !company || !amountDue) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Payment Reminder - ${company}`,
    text: `Dear ${company},\n\nThis is a gentle reminder that you have an outstanding payment of ₹${amountDue}.\n\nPlease make the payment at the earliest.\n\nThank you.\n\nBSI Business Park`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Reminder sent successfully' });
  } catch (error) {
    console.error('Error sending reminder:', error);
    res.status(500).json({ message: 'Failed to send reminder' });
  }
});

// ✅ Start Server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
