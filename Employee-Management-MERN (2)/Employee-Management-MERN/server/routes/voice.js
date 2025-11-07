// server/routes/voice.js
import express from 'express';
import multer from 'multer';
import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';
import Embedding from '../models/cdac/Embedding.js';
import { Employees } from '../models/Employees.js';
import jwt from "jsonwebtoken";
// ya agar require syntax ho, to:
// const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;


const router = express.Router();

// Temp upload folder
const upload = multer({ dest: 'uploads/' });

// POST /api/verify-voice
// Expects form-data: voiceFile (file) and optionally email (string)
router.post('/verify-voice', upload.single('voiceFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'voiceFile is required (form-data field name: voiceFile)' });
    }

    // 1) Send the uploaded audio file to Flask embed endpoint
    const filePath = req.file.path;
    const form = new FormData();
    form.append('voiceFile', fs.createReadStream(filePath)); // Flask expects the audio file under this field

    const flaskEmbedResp = await axios.post('http://127.0.0.1:7001/embed', form, {
      headers: { ...form.getHeaders() },
      timeout: 60000,
    });

    const embedding = flaskEmbedResp.data?.embedding;
    if (!Array.isArray(embedding) || embedding.length === 0) {
      // cleanup
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(500).json({ success: false, message: 'Invalid embedding from Flask service' });
    }

    // 2) Query FAISS (Flask) for the nearest embedding(s)
    const searchResp = await axios.post('http://127.0.0.1:7001/faiss/search', {
      embedding,
      topK: 3
    }, { timeout: 60000 });

    const matches = searchResp.data?.matches || [];
    // Example match object expected: { embeddingId: "<mongoId>", score: 0.93 }

    // 3) If we have matches, try to load embedding docs and employee info
    if (matches.length === 0) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(401).json({ success: false, message: 'No matches found' });
    }

    const best = matches[0];
    const threshold = 0.80; // adjust threshold if needed

    if (best.score < threshold) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(401).json({ success: false, message: 'Voice not recognized (score too low)', score: best.score });
    }

    // best.embeddingId should be the userId saved when embedding was stored
    const matchedEmbeddingDoc = await Embedding.findOne({ userId: best.embeddingId }).populate('userId');
    if (!matchedEmbeddingDoc) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(404).json({ success: false, message: 'Matched embedding not found in DB' });
    }

    const employee = matchedEmbeddingDoc.userId;
    if (!employee) {
      try { fs.unlinkSync(filePath); } catch (e) {}
      return res.status(404).json({ success: false, message: 'Linked employee not found' });
    }

    // cleanup
    try { fs.unlinkSync(filePath); } catch (e) {}

    // If employee exists but not approved, we return that state
    if (!employee.isApproved) {
      return res.status(200).json({
        success: true,
        message: 'Match found but user not approved yet',
        isApproved: false,
        user: { _id: employee._id, firstname: employee.firstname, email: employee.email },
        score: best.score
      });
    }

    // success: voice recognized
    return res.status(200).json({
      success: true,
      message: 'Voice recognized',
      isApproved: true,
      user: { _id: employee._id, firstname: employee.firstname, email: employee.email, role: employee.role },
      token: jwt.sign({ id: employee._id }, JWT_SECRET),
      score: best.score
    });

  } catch (error) {
    console.error('Error in /api/verify-voice:', error?.message || error);
    // cleanup file if present
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    return res.status(500).json({ success: false, message: 'Server error', error: error?.message });
  }
});

export default router;
