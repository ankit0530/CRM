const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

const admin = {
  email: "bsi@businesspark.com",
  password: "admin@1234"
};

router.post("/login", (req, res) => {
  try {
    const { email, password } = req.body;

    if (email === admin.email && password === admin.password) {
      const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "2h" });
      res.json({ token });
    } else {
      res.status(401).json({ error: "Invalid email or password" });
    }
  } catch (err) {
    console.error("❌ Login error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
