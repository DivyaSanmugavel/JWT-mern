import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// ---------- MOCK DATABASE (In real app, use MongoDB) ----------
const users = [
  {
    id: 1,
    email: 'john@email.com',
    password: '123456', // In real app, this would be hashed!
    name: 'John Doe'
  },
  {
    id: 2,
    email: 'jane@email.com',
    password: '123456',
    name: 'Jane Smith'
  }
];

// ---------- JWT HELPER FUNCTIONS ----------

// 1. CREATE TOKEN (Sign)

const generateToken = (user) => {
  return jwt.sign(
    { 
      userId: user.id,
      email: user.email,
      name: user.name
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// 2. VERIFY TOKEN (Middleware)
const verifyToken = (req, res, next) => {
  // Get token from header
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify token (MATH, not database!)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user to request
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// ---------- AUTH ROUTES ----------

// 1. LOGIN ROUTE (Create token)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  // Check database (In real app, use bcrypt to compare passwords)
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // Generate JWT Token
  const token = generateToken(user);

  res.json({
    message: 'Login successful',
    token: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

// 2. PROTECTED ROUTE (Verify token)
app.get('/api/profile', verifyToken, (req, res) => {
  // req.user comes from verifyToken middleware
  res.json({
    message: 'Profile accessed successfully',
    user: req.user
  });
});

// 3. PROTECTED ROUTE (Dashboard data)
app.get('/api/dashboard', verifyToken, (req, res) => {
  res.json({
    message: 'Welcome to dashboard!',
    user: req.user,
    stats: {
      posts: 12,
      followers: 345,
      following: 123
    },
    timestamp: new Date().toISOString()
  });
});

// 4. VERIFY TOKEN ROUTE (Check if token is still valid)
app.post('/api/verify-token', verifyToken, (req, res) => {
  res.json({
    valid: true,
    user: req.user
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});