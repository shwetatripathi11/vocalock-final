// server/routes/login.js
import express from 'express';
import FormData from 'form-data';
import multer from 'multer';
import fs from 'fs';
import axios from 'axios';
import Embedding from '../models/cdac/Embedding.js';
import { Employees } from '../models/Employees.js';
import jwt from "jsonwebtoken";
// ya agar require syntax ho, to:
// const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;



const router = express.Router();

// Multer setup for voice file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Voice-based login
router.post('/', upload.single('voiceFile'), async (req, res) => {
  try {
    const voiceFile = req.file; // multer handles the file
    if (!voiceFile) {
      return res.status(400).json({ message: 'Voice file is required.' });
    }

    // Step 1: Generate embedding from Flask
    const formData = new FormData();
    formData.append('voiceSample', fs.createReadStream(voiceFile.path));

    const embedResp = await axios.post('http://127.0.0.1:7001/embed', formData, {
      headers: { ...formData.getHeaders() },
      timeout: 30000,
    });

    const embeddingVector = embedResp.data.embedding;

    if (!embeddingVector || embeddingVector.length !== 256) {
      fs.unlinkSync(voiceFile.path);
      return res.status(500).json({ message: 'Invalid embedding from voice model.' });
    }

    // Step 2: Search for matching embedding
    const searchResp = await axios.post('http://127.0.0.1:7001/faiss/search', {
      embedding: embeddingVector,
      topK: 1
    });

    const bestMatch = searchResp.data.matches[0];
     console.log(`🎤 [Voice Login] User: ${req.body.email || ''} - Score: ${bestMatch?.score}`);

    if (!bestMatch || bestMatch.score < 0.6) {
      fs.unlinkSync(voiceFile.path);
      return res.status(401).json({ message: 'Voice not recognized.' });
    }

    // Step 3: Fetch matched employee
    const matchedEmbedding = await Embedding.findOne({ userId: bestMatch.embeddingId }).populate('userId');

    fs.unlinkSync(voiceFile.path); // cleanup uploaded file

    if (!matchedEmbedding || !matchedEmbedding.userId.isApproved) {
      return res.status(200).json({
        message: 'Waiting for approval.',
        isApproved: false,
        userId: bestMatch.embeddingId
      });
    }

    // Step 4: Login success
    res.status(200).json({
      message: 'Voice login successful.',
      isApproved: true,
      user: {
     _id: matchedEmbedding.userId._id,
     name: matchedEmbedding.userId.name,
     email: matchedEmbedding.userId.email,
     role: matchedEmbedding.userId.role,           // 👈 this provides role in frontend!
     // Aap all necessary fields like mobile, gender, etc. bhi yahi se bhej sakte ho if needed in frontend!
  },
      token: jwt.sign({ id: matchedEmbedding.userId._id }, JWT_SECRET), 
      score: bestMatch.score
    });

  } catch (error) {
    console.error('Error during voice login:', error);
    res.status(500).json({ message: 'Login failed.', error: error.message });
  }
});

export { router as login };
