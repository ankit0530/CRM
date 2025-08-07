const Client = require('../models/clientModel');

// ✅ CREATE CLIENT (with duplicate checks)
exports.createClient = async (req, res) => {
  try {
    const {
      SuiteNO,
      companyName,
      email,
      number,
      amount,
      amountDue,
      paymentStatus
    } = req.body;

    // 🔎 Check for duplicate TicketID, GST Number, or Company Name
    const duplicate = await Client.findOne({
      $or: [
        { SuiteNO },
        { companyName }
      ]
    });

    if (duplicate) {
      return res.status(400).json({ error: "Duplicate entry: SuiteNO, or Company Name already exists." });
    }

    const newClient = new Client({
      SuiteNO,
      companyName,
      email,
      number,
      amount,
      amountDue,
      paymentStatus
    });

    await newClient.save();
    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong while creating client.' });
  }
};

// ✅ UPDATE CLIENT
exports.updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedClient = await Client.findByIdAndUpdate(id, req.body, { new: true });
    res.status(200).json(updatedClient);
  } catch (error) {
    res.status(500).json({ error: 'Error updating client' });
  }
};

// ✅ DELETE CLIENT
exports.deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedClient = await Client.findByIdAndDelete(id);
    if (!deletedClient) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.status(200).json({ message: 'Client deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting client' });
  }
};
