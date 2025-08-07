// mailer.js
require("dotenv").config();
const nodemailer = require("nodemailer");

// create transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// send reminder email to client
function sendReminderEmail(to, companyName, amountDue) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: `Payment Reminder for ${companyName}`,
    text: `Dear ${companyName},\n\nThis is a kind reminder that your payment of ₹${amountDue} is still pending.\n\nPlease clear your dues at the earliest.\n\nThank you,\nBSI Business Park`,
  };

  return new Promise((resolve, reject) => {
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log("❌ Error sending email:", error.message);
        return reject(error);
      }
      console.log("✅ Email sent successfully:", info.response);
      resolve(info);
    });
  });
}

module.exports = sendReminderEmail;
