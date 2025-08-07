const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  SuiteNO: { type: String, required: true, sparse: true },
  companyName: { type: String, required: true, unique: true },
  email: { type: String, required: true, sparse: true },
  number: { type: String, required: true, sparse: true },
  amount: { type: Number, default: 0 },
  amountDue: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Overdue'],
    default: 'Pending'
  }
}, { timestamps: true });

// ✅ Clear old models
mongoose.models = {}; 

module.exports = mongoose.model('Client', clientSchema);
