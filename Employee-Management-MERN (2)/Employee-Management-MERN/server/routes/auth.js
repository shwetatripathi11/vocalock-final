// server/routes/auth.js
import express from 'express';
import FormData from 'form-data';
import multer from 'multer';
import fs from 'fs';
import axios from 'axios';
import Embedding from '../models/cdac/Embedding.js';
import { Employees } from '../models/Employees.js';
import jwt from "jsonwebtoken";
import AuthLog from "../models/AuthLog.js"; // adjust path if needed

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_production';
const router = express.Router();

// Multer setup for voice file upload
const upload = multer({ dest: 'uploads/' });

// ==========================================
// CHALLENGE PHRASES FOR REPLAY ATTACK PREVENTION
// ==========================================
const CHALLENGE_PHRASES = [
  "The quick brown fox jumps over the lazy dog",
  "My voice is my password verify me",
  "Say the number seven four two nine",
  "Please repeat rainbow sunshine and mountain",
  "Speak these words: apple banana and orange",
  "Repeat after me: technology security authentication",
  "Say the phrase: quantum computing and artificial intelligence",
  "Please speak: innovation creativity and collaboration",
  "Repeat these words: digital transformation cloud computing",
  "Say: machine learning neural networks deep learning",
  "Please repeat: voice recognition biometric authentication",
  "Speak these words: cybersecurity data protection privacy",
  "Say the phrase: agile development continuous integration",
  "Repeat after me: user experience design thinking",
  "Please speak: blockchain distributed ledger technology"
];

// In-memory store for active challenges (key: email, value: { phrase, expiresAt })
// In production, use Redis or similar for distributed systems
const activeChallenges = new Map();

// Cleanup expired challenges every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [email, challenge] of activeChallenges.entries()) {
    if (challenge.expiresAt < now) {
      activeChallenges.delete(email);
    }
  }
}, 5 * 60 * 1000);

// Helper function for cosine similarity
function cosineSimilarity(a, b) {
  const dot = a.map((x, i) => x * b[i]).reduce((sum, v) => sum + v, 0);
  const normA = Math.sqrt(a.map(x => x * x).reduce((sum, v) => sum + v, 0));
  const normB = Math.sqrt(b.map(x => x * x).reduce((sum, v) => sum + v, 0));
  return dot / (normA * normB);
}

// ==========================================
// TEST ENDPOINT - Verify route is accessible
// ==========================================
router.get('/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Auth routes are working!',
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// GET CHALLENGE PHRASE ENDPOINT
// ==========================================
router.post('/get-challenge', async (req, res) => {
  try {
    console.log('📝 [GET-CHALLENGE] Request received:', req.body);
    const { email } = req.body;
    
    if (!email) {
      console.log('❌ [GET-CHALLENGE] No email provided');
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    // Check if user exists in Employees collection
    const emailLower = email.toLowerCase().trim();
    const employee = await Employees.findOne({ email: emailLower });
    
    if (!employee) {
      console.log(`❌ [GET-CHALLENGE] User not found: ${emailLower}`);
      return res.status(404).json({
        success: false,
        error: 'User not found. Please register via the signup page first.',
        message: 'This email is not registered in the system. Please complete registration with voice sample.'
      });
    }

    // Generate random challenge phrase
    const randomIndex = Math.floor(Math.random() * CHALLENGE_PHRASES.length);
    const challengePhrase = CHALLENGE_PHRASES[randomIndex];
    
    // Store challenge with 5-minute expiration
    activeChallenges.set(email, {
      phrase: challengePhrase,
      expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
    });

    console.log(`✅ [GET-CHALLENGE] Generated challenge for ${email}: "${challengePhrase}"`);

    return res.json({
      success: true,
      challenge: challengePhrase,
      expiresIn: 300 // seconds
    });

  } catch (error) {
    console.error('❌ [GET-CHALLENGE] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate challenge',
      details: error.message
    });
  }
});

// ==========================================
// VOICE LOGIN WITH REPLAY ATTACK PREVENTION
// ==========================================
router.post('/voice-login', upload.single('voiceSample'), async (req, res) => {
  try {
    const { email, challengePhrase } = req.body;
    const voiceFile = req.file;

    if (!email || !voiceFile) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and voice required' 
      });
    }

    if (!challengePhrase) {
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(400).json({ 
        success: false, 
        error: 'Challenge phrase is required' 
      });
    }

    // Find employee
    const employee = await Employees.findOne({ email });
    if (!employee) {
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    if (!employee.isApproved) {
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(403).json({ 
        success: false, 
        error: 'Account not approved yet' 
      });
    }

    // STEP 1: Verify challenge phrase exists and hasn't expired
    const storedChallenge = activeChallenges.get(email);
    if (!storedChallenge) {
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(400).json({ 
        success: false, 
        error: 'Challenge expired or not found. Please request a new challenge.' 
      });
    }

    if (storedChallenge.expiresAt < Date.now()) {
      activeChallenges.delete(email);
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(400).json({ 
        success: false, 
        error: 'Challenge expired. Please request a new challenge.' 
      });
    }

    const expectedPhrase = storedChallenge.phrase.toLowerCase().trim();
    
    // Read file content once (we'll reuse it for both STT and embedding)
    const audioBuffer = fs.readFileSync(voiceFile.path);

    // STEP 2: Verify speech-to-text matches challenge
    const formForSTT = new FormData();
    formForSTT.append('voiceSample', audioBuffer, { 
      filename: 'voice.wav', 
      contentType: 'audio/wav' 
    });
    formForSTT.append('expectedPhrase', expectedPhrase);

    let speechMatch = false;
    let speechSimilarity = 0;
    
    try {
      const sttResp = await axios.post('http://127.0.0.1:7001/verify-speech', formForSTT, {
        headers: formForSTT.getHeaders(),
        maxBodyLength: Infinity,
        timeout: 60000,
      });

      speechMatch = sttResp.data?.match || false;
      speechSimilarity = sttResp.data?.similarity || 0;
      
      console.log(`🎤 Speech verification: match=${speechMatch}, similarity=${speechSimilarity}`);
      
      if (!speechMatch) {
        activeChallenges.delete(email); // Remove used challenge
        try { fs.unlinkSync(voiceFile.path); } catch { }
        return res.status(401).json({
          success: false,
          error: 'The phrase you spoke does not match the challenge. Please try again.',
          speechSimilarity: speechSimilarity
        });
      }
    } catch (sttError) {
      console.error('❌ Speech-to-text verification error:', sttError.message);
      // If STT service fails, fail authentication for security
      activeChallenges.delete(email);
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(500).json({
        success: false,
        error: 'Speech verification service unavailable. Please try again.'
      });
    }

    // STEP 3: Verify voice embedding matches registered voice
    const formForEmbedding = new FormData();
    formForEmbedding.append('voiceSample', audioBuffer, { 
      filename: 'voice.wav', 
      contentType: 'audio/wav' 
    });
    
    const flaskResp = await axios.post('http://127.0.0.1:7001/embed', formForEmbedding, {
      headers: formForEmbedding.getHeaders(),
      maxBodyLength: Infinity,
      timeout: 60000,
    });
    const attemptEmbedding = flaskResp.data?.embedding;
    if (!Array.isArray(attemptEmbedding)) {
      activeChallenges.delete(email);
      try { fs.unlinkSync(voiceFile.path); } catch { }
      throw new Error('Invalid embedding');
    }

    // Fetch saved embedding(s) for this user
    const userEmbeddings = await Embedding.find({ userId: employee._id }).sort({ createdAt: -1 });
    if (!userEmbeddings || !userEmbeddings.length) {
      activeChallenges.delete(email);
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(404).json({ 
        success: false, 
        error: 'No voice embedding registered for this user' 
      });
    }

    // Best similarity (supports multiple enrollments)
    let maxSimilarity = -1;
    for (let emb of userEmbeddings) {
      const sim = cosineSimilarity(emb.vector, attemptEmbedding);
      if (sim > maxSimilarity) maxSimilarity = sim;
    }

    const threshold = parseFloat(process.env.VOICE_SIMILARITY_THRESHOLD || 0.70);

    // Clean up challenge and temp file
    activeChallenges.delete(email); // Remove used challenge
    try { fs.unlinkSync(voiceFile.path); } catch { }

    // STEP 4: Both checks must pass - speech match AND voice match
    if (speechMatch && maxSimilarity >= threshold) {
      const token = jwt.sign(
        { 
          id: employee._id, 
          email: employee.email, 
          role: employee.role 
        }, 
        JWT_SECRET, 
        { expiresIn: '7d' }
      );
      
      return res.json({
        success: true,
        message: 'Voice authentication successful',
        token,
        user: {
          id: employee._id,
          email: employee.email,
          firstname: employee.firstname,
          lastname: employee.lastname,
          name: `${employee.firstname} ${employee.lastname}`,
          role: employee.role,
          isApproved: employee.isApproved
        },
        similarity: maxSimilarity,
        speechSimilarity: speechSimilarity
      });
    } else {
      let errorMessage = 'Authentication failed. ';
      if (!speechMatch && maxSimilarity < threshold) {
        errorMessage += 'Both phrase and voice did not match.';
      } else if (!speechMatch) {
        errorMessage += 'The phrase you spoke does not match the challenge.';
      } else {
        errorMessage += 'Voice did not match your registered voice.';
      }
      
      return res.status(401).json({
        success: false,
        error: errorMessage,
        similarity: maxSimilarity,
        speechSimilarity: speechSimilarity,
        threshold
      });
    }
  } catch (error) {
    console.error('❌ Voice login error:', error.message);
    if (req.file?.path) { 
      try { fs.unlinkSync(req.file.path); } catch { } 
    }
    return res.status(500).json({ 
      success: false, 
      error: error.message || 'Voice authentication failed' 
    });
  }
});


router.get('/auth-stats', async (req, res) => {
    try {
      // 1. Get all logs with user (employee) info populated 
      const logs = await AuthLog.find({})
        .sort({ loginTime: -1 })
        .limit(10)
        .populate("userId", "firstname lastname email"); // or employeeId if that's your reference
  
      // 2. Calculate stats
      const totalLogs = await AuthLog.countDocuments();
      const successCount = await AuthLog.countDocuments({ result: 'success' });
      const failCount = await AuthLog.countDocuments({ result: 'fail' });
      const successRate = totalLogs > 0 ? Math.round((successCount / totalLogs) * 100) : 0;
      const failedRate = totalLogs > 0 ? Math.round((failCount / totalLogs) * 100) : 0;
  
      // 3. Respond with all stats and each log's user info
      res.json({
        totalLogs,
        successCount,
        failCount,
        successRate,
        failedRate,
        logs // each log already contains log.result, log.loginTime, log.userId.firstname, etc.
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
export default router;