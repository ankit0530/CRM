const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const authMiddleware = require("../middlewares/authMiddleware");
const sendReminderEmail = require("../utils/mailer");


// 🔐 Protect all routes
router.use(authMiddleware);

// ➕ Add single client
router.post('/', async (req, res) => {
  try {
    const newClient = new Client(req.body);
    await newClient.save();
    res.status(201).json(newClient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ➕➕ Add multiple clients (bulk)
router.post('/bulk', async (req, res) => {
  try {
    const newClients = await Client.insertMany(req.body);
    res.status(201).json(newClients);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 📥 Get all clients
router.get('/', async (req, res) => {
  try {
    const clients = await Client.find();
    res.status(200).json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ❌ Delete a client by ID
router.delete('/:id', async (req, res) => {
  try {
    const deletedClient = await Client.findByIdAndDelete(req.params.id);
    if (!deletedClient) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.status(200).json({ message: 'Client deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 💰 Update payment info for a client
router.put('/pay/:id', async (req, res) => {
  try {
    const { amountDue, paymentStatus } = req.body;
    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      { amountDue, paymentStatus },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




const nodemailer = require("nodemailer");
require("dotenv").config();

// 📧 Send reminder to all DUE clients (bulk)
router.post("/reminder/bulk", async (req, res) => {
  try {
    const dueClients = await Client.find({ paymentStatus: "Due" });

    if (dueClients.length === 0) {
      return res.status(200).json({ message: "No due clients found." });
    }

    let successCount = 0;
    for (const client of dueClients) {
      const message = `Dear ${client.companyName}, your payment of ₹${client.amountDue} is still pending. Kindly pay at the earliest.`;
      const subject = "Payment Due Reminder - BSI Business Park";

      const sent = await sendReminderEmail(client.email, subject, message);
      if (sent) successCount++;
    }

    res.status(200).json({
      message: `Reminders sent to ${successCount} of ${dueClients.length} due clients.`,
    });
  } catch (error) {
    console.error("Bulk reminder error:", error);
    res.status(500).json({ message: "Failed to send bulk reminders." });
  }
});

// 📧 Send reminder to a single DUE client ✅ FIXED ROUTE HERE
router.post("/reminder/:id", async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    if (client.amountDue <= 0) {
      return res.status(400).json({ message: "Client has no due payment" });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Create mail content
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: client.email,
      subject: `Payment Reminder - ${client.company}`,
      text: `Dear ${client.company},\n\nThis is a friendly reminder that you have ₹${client.amountDue} due, Please make the payment at your earliest convenience.\n\nThank you,\nBSI Business Park`,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    console.log(`📧 Reminder sent to ${client.email} for ₹${client.amountDue}`);

    res.status(200).json({ message: `Reminder sent to ${client.email}` });
  } catch (error) {
    console.error("❌ Error sending reminder:", error.message);
    res.status(500).json({ message: "Failed to send reminder" });
  }
});


module.exports = router;
