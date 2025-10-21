const express = require('express');
const app = express();

const path = require('path');
const jwt = require('jsonwebtoken');

app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('Body:', req.body);
  }
  next();
});

const PORT = 3000;

const users = [
  {
    id: 1,
    username: 'testuser',
    password: 'password123'
  },
  {
    id: 2,
    username: 'johndoe',
    password: 'securepass'
  }
];

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, err: 'Missing username or password', token: null });
  }

  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    // Token expires in 3 minutes
    const token = jwt.sign({ id: user.id, username: user.username }, 'your_jwt_secret', { expiresIn: '3m' });
    return res.json({ success: true, err: null, token });
  }

  return res.status(401).json({ success: false, err: 'Invalid credentials', token: null });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Middleware to protect API routes
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, err: 'No token provided' });

  jwt.verify(token, 'your_jwt_secret', (err, user) => {
    if (err) return res.status(401).json({ success: false, err: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

// Protected API routes
app.get('/api/dashboard', authenticateToken, (req, res) => {
  res.json({ success: true, data: `Welcome to the dashboard, ${req.user.username}` });
});

app.get('/api/settings', authenticateToken, (req, res) => {
  res.json({ success: true, data: `Settings for ${req.user.username}` });
});

// Serve client-side routes (so pushState URLs work when reloading)
app.get(['/dashboard', '/settings'], (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});