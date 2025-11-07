import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';
import User from '../models/cdac/User.js';
import usersRouter from './users.js'; // mounts admin user management routes

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_production';

// Multer for file uploads
const upload = multer({ dest: 'uploads/' });

// mount users routes (endpoints will be /admin/...)
router.use('/', usersRouter);

// Register (creates user with hashed password)
// Register (for voice-based signup - no password needed)
router.post('/register', upload.single('voiceSample'), async (req, res) => {
  try {
    console.log('Registration request body:', req.body);
    console.log('Uploaded file:', req.file);
    
    const { firstname, lastname, name, email, phone, role } = req.body;
    
    // Accept either (firstname + lastname) OR combined name
    const fullName = name || `${firstname || ''} ${lastname || ''}`.trim();
    
    if (!fullName || !email || !phone) {
      return res.status(400).json({ 
        error: 'Missing fields',
        required: ['name (or firstname+lastname)', 'email', 'phone'],
        received: { name: fullName, email, phone }
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Voice sample is required' });
    }

    // Check if user already exists
    const exists = await User.findOne({ email });
    if (exists) {
      // Clean up uploaded file
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(409).json({ error: 'User already exists with this email' });
    }

    // Send voice file to Flask for embedding
    const filePath = req.file.path;
    const form = new FormData();
    form.append('voiceFile', fs.createReadStream(filePath));

    try {
      const flaskEmbedResp = await axios.post('http://127.0.0.1:7001/embed', form, {
        headers: { ...form.getHeaders() },
        timeout: 60000,
      });

      const embedding = flaskEmbedResp.data?.embedding;
      if (!Array.isArray(embedding) || embedding.length === 0) {
        try { fs.unlinkSync(filePath); } catch (e) {}
        return res.status(500).json({ error: 'Failed to generate voice embedding' });
      }

      // Store embedding in FAISS
      const user = await User.create({ 
        name: fullName, 
        email, 
        phone,
        role: role || 'user',
        isApproved: false // Needs admin approval
      });

      await axios.post('http://127.0.0.1:7001/faiss/add', {
        embeddingId: user._id.toString(),
        embedding
      }, { timeout: 60000 });

      // Clean up uploaded file
      try { fs.unlinkSync(filePath); } catch (e) {}

      return res.status(201).json({ 
        success: true,
        message: 'Registration successful! Waiting for admin approval.',
        user: { 
          id: user._id, 
          email: user.email, 
          name: user.name 
        } 
      });

    } catch (flaskError) {
      console.error('Flask service error:', flaskError);
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(500).json({ error: 'Voice processing service unavailable' });
    }

  } catch (err) {
    console.error('Register error:', err);
    if (req.file && req.file.path) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    return res.status(500).json({ error: 'Server error during registration' });
  }
});


// Login (compare with passwordHash)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Voice-only login endpoint
router.post('/voice-login', upload.single('voiceFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Voice file is required' });
    }

    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Send voice file to Flask for embedding
    const filePath = req.file.path;
    const form = new FormData();
    form.append('voiceFile', fs.createReadStream(filePath));

    const flaskEmbedResp = await axios.post('http://127.0.0.1:7001/embed', form, {
      headers: { ...form.getHeaders() },
      timeout: 60000,
    });

    const embedding = flaskEmbedResp.data?.embedding;
    if (!Array.isArray(embedding) || embedding.length === 0) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(500).json({ error: 'Invalid embedding from Flask service' });
    }

    // Search for matching voice in FAISS
    const searchResp = await axios.post('http://127.0.0.1:7001/faiss/search', {
      embedding,
      topK: 3
    }, { timeout: 60000 });

    const matches = searchResp.data?.matches || [];
    if (matches.length === 0) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(401).json({ error: 'No voice matches found' });
    }

    const best = matches[0];
    const threshold = 0.80;

    if (best.score < threshold) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(401).json({ 
        error: 'Voice not recognized', 
        similarity: best.score,
        threshold: threshold 
      });
    }

    // Cleanup
    try { fs.unlinkSync(filePath); } catch (e) {}

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Voice authentication successful',
      token,
      user: { 
        id: user._id, 
        email: user.email, 
        name: user.name,
        role: user.role 
      },
      similarity: best.score
    });

  } catch (error) {
    console.error('Voice login error:', error);
    // Cleanup file if present
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    return res.status(500).json({ error: 'Server error during voice authentication' });
  }
});

export default router;