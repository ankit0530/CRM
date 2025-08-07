exports.loginAdmin = (req, res) => {
  const { username, password } = req.body;

  // For demo (replace with DB lookup)
  if (username === 'admin' && password === 'admin1234') {
    res.json({ message: 'Login successful' });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
};
