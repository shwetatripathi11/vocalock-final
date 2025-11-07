import express from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';
import http from 'http';
import User from '../models/User.js';
import path from 'path';
import { fileURLToPath } from 'url';
import Embedding from '../models/Embedding.js';
import AuthLog from '../models/AuthLog.js';
import LivenessLog from '../models/LivenessLog.js'; 



function cosineSimilarity(a, b) {
  const dot = a.map((x, i) => x * b[i]).reduce((sum, v) => sum + v, 0);
  const normA = Math.sqrt(a.map(x => x * x).reduce((sum, v) => sum + v, 0));
  const normB = Math.sqrt(b.map(x => x * x).reduce((sum, v) => sum + v, 0));
  return dot / (normA * normB);
}


// ES module __dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer configuration for profile image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads/'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploads = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});


const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_production';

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

// ==========================================
// GET CHALLENGE PHRASE ENDPOINT
// ==========================================
router.post('/get-challenge', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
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

    console.log(`📝 Generated challenge for ${email}: "${challengePhrase}"`);

    return res.json({
      success: true,
      challenge: challengePhrase,
      expiresIn: 300 // seconds
    });

  } catch (error) {
    console.error('❌ Get challenge error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate challenge'
    });
  }
});

// ==========================================
// REGISTER ENDPOINT
// ==========================================
router.post('/register', upload.single('voiceSample'), async (req, res) => {
  try {
     // 🟢 Fix: Always lower-case & trim email everywhere.
     const firstname = req.body.firstname;
     const lastname = req.body.lastname;
     const email = req.body.email?.trim().toLowerCase();
     const phone = req.body.phone;
     const role = req.body.role;
     const voiceFile = req.file;
 

    console.log('📝 Registration attempt:', { firstname, lastname, email, phone, role });

    if (!firstname || !lastname || !email || !phone || !role) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }

    if (!voiceFile) {
      return res.status(400).json({
        success: false,
        error: 'Voice sample is required'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      try { fs.unlinkSync(voiceFile.path); } catch (e) {}
      return res.status(409).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    console.log('📁 Voice file saved at:', voiceFile.path);

    const form = new FormData();
    form.append('voiceSample', fs.createReadStream(voiceFile.path), {
      filename: 'voice.wav',
      contentType: 'audio/wav'
    });

    console.log('🎤 Sending voice to Flask /embed endpoint...');

    const flaskEmbedResp = await axios.post('http://127.0.0.1:7001/embed', form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity,
      timeout: 60000,
    });

    const embedding = flaskEmbedResp.data?.embedding;
    if (!Array.isArray(embedding) || embedding.length === 0) {
      throw new Error('Invalid embedding from Flask');
    }

    console.log('✅ Voice embedding generated. Length:', embedding.length);

    const newUser = await User.create({
      firstname,
      lastname,
      email,
      phone,
      role,
      isApproved: true,
      isActive: true  
    });
    await AuthLog.create({
      userId: newUser._id,
      result: "success",
      similarity: null,
      threshold: null,
      loginTime: new Date(),
      createdAt: new Date(),
      embeddingId: null,
      cosineSimilarity: null,
      embeddingMatchedWith: null
    });
    
    console.log('✅ User created:', newUser._id);
    // This line is MANDATORY for login to work:
    await Embedding.create({ userId: newUser._id, vector: embedding })
      .then(doc => console.log('✅ Embedding doc:', doc))
      .catch(err => { console.error('❌ Embedding save error:', err); });
    console.log('✅ Embedding saved to MongoDB');

    await axios.post('http://127.0.0.1:7001/faiss/upsert', {
      embeddingId: newUser._id.toString(),
      embedding: embedding
    }, { timeout: 60000 });

    console.log('✅ Stored in FAISS');

    try { fs.unlinkSync(voiceFile.path); } catch (e) {}

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        firstname: newUser.firstname,
        lastname: newUser.lastname,
        role: newUser.role,
        isApproved: newUser.isApproved
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error.message);
    if (req.file?.path) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    return res.status(500).json({
      success: false,
      error: 'Voice processing failed',
      detail: error.message
    });
  }
});

// // ========== SECURE VOICE LOGIN ENDPOINT ==========
// router.post('/voice-login', upload.single('voiceSample'), async (req, res) => {
//   try {
//     const email = req.body?.email ? req.body.email.trim().toLowerCase() : null;
//     const voiceFile = req.file;
//     console.log(`[${new Date().toISOString()}] /voice-login for email:`, email);

//     if (!email || !voiceFile)
//       return res.status(400).json({ success: false, error: 'Email and voice required' });

//     const user = await User.findOne({ email });
//     if (!user) {
//       console.log('User not found in DB for email:', email);
//       try { fs.unlinkSync(voiceFile.path); } catch { }
//       return res.status(404).json({ success: false, error: 'User not found' });
//     }
//     console.log('User found:', user.email, user._id);
    
//     if (user && user.isActive === false) {
//       // Clean up if needed for file uploads (voiceFile), or remove this if not needed
//       if (req.file && req.file.path) { try { fs.unlinkSync(req.file.path); } catch {} }
//       return res.status(403).json({
//         success: false,
//         error: "Account is inactive. Contact admin."
//       });
//     }
    

//     if (!user.isApproved) {
//       try { fs.unlinkSync(voiceFile.path); } catch { }
//       return res.status(403).json({ success: false, error: 'Account not approved yet' });
//     }
     
//      // Fetch saved embedding(s) for this user only!
//     const userEmbeddings = await Embedding.find({ userId: user._id }).sort({ createdAt: -1 });
//     if (!userEmbeddings || !userEmbeddings.length) {
//        try { fs.unlinkSync(voiceFile.path); } catch { }
//        return res.status(404).json({ success: false, error: 'No voice embedding registered for this user' });
//      }
   
    
//     // Get login attempt's embedding using Flask
//     const form = new FormData();
//     form.append('voiceSample', fs.createReadStream(voiceFile.path), { filename: 'voice.wav', contentType: 'audio/wav' });
//     const flaskResp = await axios.post('http://127.0.0.1:7001/embed', form, {
//       headers: form.getHeaders(),
//       maxBodyLength: Infinity,
//       timeout: 60000,
//     });
//     const attemptEmbedding = flaskResp.data?.embedding;
//     if (!Array.isArray(attemptEmbedding)) throw new Error('Invalid embedding');

   

//     // Best similarity (supports multiple enrollments)
//     let maxSimilarity = -1;
//     let matchedEmbeddingId = null;
//     for (let emb of userEmbeddings) {
//       const sim = cosineSimilarity(emb.vector, attemptEmbedding);
//       if (sim > maxSimilarity) {
//         maxSimilarity = sim;
//         matchedEmbeddingId = emb._id;  // <--- Track this!
//       }
//     }

//     const threshold = parseFloat(process.env.VOICE_SIMILARITY_THRESHOLD || 0.70);

//     try { fs.unlinkSync(voiceFile.path); } catch { }
//     // Log the attempt for dashboard later
//    await AuthLog.create({
//     userId: user._id,
//     result: (maxSimilarity >= threshold) ? "success" : "fail",
//     similarity: maxSimilarity,
//     threshold: threshold,
//     loginTime: new Date(),
//     createdAt: new Date(),
//     embeddingId: matchedEmbeddingId,
//     cosineSimilarity: maxSimilarity, // Or another calc if you distinguish
//     embeddingMatchedWith: matchedEmbeddingId // Same as above, or your match result// if you're using only first/single embedding
//    });
//     if (maxSimilarity >= threshold) {
//       const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
//       return res.json({
//         success: true,
//         message: 'Voice authentication successful',
//         token,
//         user: {
//           id: user._id,
//           email: user.email,
//           firstname: user.firstname,
//           lastname: user.lastname,
//           role: user.role
//         },
//         similarity: maxSimilarity
//       });
//     } else {
//       return res.status(401).json({
//         success: false,
//         error: 'Voice did not match with your registered voice.',
//         similarity: maxSimilarity,
//         threshold
//       });
//     }
//   } catch (error) {
//     console.error('❌ Voice login error:', error.message);
//     if (req.file?.path) { try { fs.unlinkSync(req.file.path); } catch { } }
//     return res.status(500).json({ success: false, error: error.message || 'Voice authentication failed' });
//   }
// });
  
// // ==========================================
// // LIVENESS (SPEECH TO TEXT CHALLENGE) ENDPOINT
// // ==========================================
// router.post('/liveness-check', upload.single('voiceSample'), async (req, res) => {
//   try {
//     const { email, challengePhrase } = req.body;
//     const voiceFile = req.file;

//     if (!email || !voiceFile || !challengePhrase)
//       return res.status(400).json({ success: false, error: 'Email, voice and challengePhrase required' });

//     // Check if user exists (optional, as challenge may be anonymous if preferred)
//     const user = await User.findOne({ email });
//     if (!user) {
//       try { fs.unlinkSync(voiceFile.path); } catch { }
//       return res.status(404).json({ success: false, error: 'User not found' });
//     }

//     // Confirm or use challenge phrase
//     let expectedPhrase = challengePhrase;
//     const storedChallenge = activeChallenges.get(email);
//     if (storedChallenge && storedChallenge.phrase) {
//       expectedPhrase = storedChallenge.phrase;
//     }

//     // Read audio file buffer
//     const audioBuffer = fs.readFileSync(voiceFile.path);

//     // Send audio and phrase to Flask STT verification
//     const formForSTT = new FormData();
//     formForSTT.append('voiceSample', audioBuffer, { filename: 'voice.wav', contentType: 'audio/wav' });
//     formForSTT.append('expectedPhrase', expectedPhrase);

//     let sttResult = {};
//     try {
//       const sttResp = await axios.post('http://127.0.0.1:7001/verify-speech', formForSTT, {
//         headers: formForSTT.getHeaders(),
//         maxBodyLength: Infinity,
//         timeout: 60000,
//       });
//       sttResult = sttResp.data || {};
//     } catch (sttError) {
//       console.error('❌ STT error in /liveness-check:', sttError);
//       try { fs.unlinkSync(voiceFile.path); } catch { }
//       return res.status(500).json({ success: false, error: 'Speech verification failed', detail: sttError.message });
//     }

//     try { fs.unlinkSync(voiceFile.path); } catch {}
//     // LOG THIS LIVENESS ATTEMPT TO THE DB (this is the key part!)
//     // Make sure the following import is at the top: import LivenessLog from '../models/LivenessLog.js';
//     await LivenessLog.create({
//       userId: user._id,
//       displayedPhrase: expectedPhrase,
//       spokenPhrase: sttResult.text,
//       result: sttResult.match ? 'pass' : 'fail',
//       similarityScore: sttResult.similarity, // or whatever the key is in your sttResult
//       attemptAt: new Date()
//     });

//     return res.json({
//       success: !!sttResult.match, 
//       similarity: sttResult.similarity,
//       recognizedText: sttResult.text,
//       match: sttResult.match,
//       detail: sttResult
//     });

//   } catch (error) {
//     console.error('❌ Liveness check error:', error.message);
//     if (req.file?.path) { try { fs.unlinkSync(req.file.path); } catch { } }
//     return res.status(500).json({ success: false, error: error.message });
//   }
// });
// ========== VOICE LOGIN ENDPOINT - SUPPORTS BOTH SECURE (CHALLENGE-RESPONSE) AND SIMPLE (ADMIN) FLOWS ==========
router.post('/voice-login', upload.single('voiceSample'), async (req, res) => {
  try {
    const email = req.body?.email ? req.body.email.trim().toLowerCase() : null;
    const challengePhrase = req.body?.challengePhrase;
    const voiceFile = req.file;

    console.log(`[${new Date().toISOString()}] /voice-login for email:`, email, 'hasChallenge:', !!challengePhrase);

    if (!email || !voiceFile) {
      return res.status(400).json({ success: false, error: 'Email and voice required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found in DB for email:', email);
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    console.log('User found:', user.email, user._id, 'role:', user.role);

    if (user && user.isActive === false) {
      if (req.file && req.file.path) { try { fs.unlinkSync(req.file.path); } catch {} }
      return res.status(403).json({
        success: false,
        error: "Account is inactive. Contact admin."
      });
    }

    if (!user.isApproved) {
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(403).json({ success: false, error: 'Account not approved yet' });
    }

    // Fetch saved embedding(s) for this user
    const userEmbeddings = await Embedding.find({ userId: user._id }).sort({ createdAt: -1 });
    if (!userEmbeddings || !userEmbeddings.length) {
      try { fs.unlinkSync(voiceFile.path); } catch { }
      return res.status(404).json({ success: false, error: 'No voice embedding registered for this user' });
    }

    // ==========================================
    // DECIDE FLOW: Admin without challenge = Simple flow, Others = Secure flow
    // ==========================================
    const isAdmin = user.role === 'admin';
    const useSecureFlow = challengePhrase || !isAdmin; // Use secure flow if challenge provided OR not admin

    console.log('🔐 Login flow:', { isAdmin, hasChallenge: !!challengePhrase, useSecureFlow });

    let speechMatch = true; // Default to true for simple flow (admin without challenge)
    let speechSimilarity = 1.0; // Default for simple flow
    let audioBuffer;
    let speechRecognizedText = '';
    let originalChallengePhrase = '';

    // ==========================================
    // SECURE FLOW: Challenge-Response + Voice Matching
    // ==========================================
    if (useSecureFlow) {
      if (!challengePhrase) {
        try { fs.unlinkSync(voiceFile.path); } catch { }
        return res.status(400).json({ success: false, error: 'Challenge phrase is required' });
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

      originalChallengePhrase = storedChallenge.phrase;
      const expectedPhrase = originalChallengePhrase.toLowerCase().trim();
      
      // Read file content once (we'll reuse it for both STT and embedding)
      audioBuffer = fs.readFileSync(voiceFile.path);

      // STEP 2: Verify speech-to-text matches challenge
      const formForSTT = new FormData();
      formForSTT.append('voiceSample', audioBuffer, { 
        filename: 'voice.wav', 
        contentType: 'audio/wav' 
      });
      formForSTT.append('expectedPhrase', expectedPhrase);

      try {
        console.log('📤 Sending audio to Flask /verify-speech endpoint...');
        console.log('📝 Expected phrase:', expectedPhrase);
        
        const sttResp = await axios.post('http://127.0.0.1:7001/verify-speech', formForSTT, {
          headers: formForSTT.getHeaders(),
          maxBodyLength: Infinity,
          timeout: 60000,
        });

        console.log('✅ Flask /verify-speech response:', JSON.stringify(sttResp.data, null, 2));

        speechMatch = sttResp.data?.match || false;
        speechSimilarity = sttResp.data?.similarity || 0;
        speechRecognizedText = sttResp.data?.recognizedText || sttResp.data?.text || '';
        
        console.log(`🎤 Speech verification: match=${speechMatch}, similarity=${speechSimilarity}`);
        
        if (!speechMatch) {
          try {
            await LivenessLog.create({
              userId: user._id,
              displayedPhrase: originalChallengePhrase,
              spokenPhrase: speechRecognizedText,
              result: 'fail',
              similarityScore: speechSimilarity,
              attemptAt: new Date()
            });
          } catch (logErr) {
            console.error('❌ Failed to record liveness log (speech mismatch):', logErr.message);
          }
          activeChallenges.delete(email);
          try { fs.unlinkSync(voiceFile.path); } catch { }
          return res.status(401).json({
            success: false,
            error: 'The phrase you spoke does not match the challenge. Please try again.',
            speechSimilarity: speechSimilarity,
            recognizedText: speechRecognizedText,
            expectedPhrase: originalChallengePhrase
          });
        }
      } catch (sttError) {
        console.error('❌ Speech-to-text verification error:');
        console.error('   Error message:', sttError.message);
        console.error('   Error code:', sttError.code);
        console.error('   Response status:', sttError.response?.status);
        console.error('   Response data:', sttError.response?.data);
        
        activeChallenges.delete(email);
        try { fs.unlinkSync(voiceFile.path); } catch { }
        
        let errorMessage = 'Speech verification service unavailable. Please try again.';
        if (sttError.code === 'ECONNREFUSED') {
          errorMessage = 'Flask service is not running. Please start the Flask service on port 7001.';
        } else if (sttError.response?.data?.error) {
          errorMessage = `Speech verification failed: ${sttError.response.data.error}`;
        } else if (sttError.message) {
          errorMessage = `Speech verification error: ${sttError.message}`;
        }
        
        return res.status(500).json({
          success: false,
          error: errorMessage,
          detail: sttError.response?.data || sttError.message
        });
      }
    } else {
      // ==========================================
      // SIMPLE FLOW: Admin without challenge - Voice matching only
      // ==========================================
      console.log('🔐 Using simple flow (admin without challenge)');
      audioBuffer = fs.readFileSync(voiceFile.path);
    }

    // ==========================================
    // STEP 3: Verify voice embedding matches registered voice (BOTH FLOWS)
    // ==========================================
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
    if (!Array.isArray(attemptEmbedding)) throw new Error('Invalid embedding');

    // Best similarity (supports multiple enrollments)
    let maxSimilarity = -1;
    let matchedEmbeddingId = null;
    for (let emb of userEmbeddings) {
      const sim = cosineSimilarity(emb.vector, attemptEmbedding);
      if (sim > maxSimilarity) {
        maxSimilarity = sim;
        matchedEmbeddingId = emb._id;
      }
    }

    const threshold = parseFloat(process.env.VOICE_SIMILARITY_THRESHOLD || 0.70);

    // Clean up challenge (if used) and temp file
    if (useSecureFlow) {
      activeChallenges.delete(email);
    }
    try { fs.unlinkSync(voiceFile.path); } catch { }

    // Log the attempt
    await AuthLog.create({
      userId: user._id,
      result: (maxSimilarity >= threshold && speechMatch) ? "success" : "fail",
      similarity: maxSimilarity,
      threshold: threshold,
      loginTime: new Date(),
      createdAt: new Date(),
      embeddingId: matchedEmbeddingId,
      cosineSimilarity: maxSimilarity,
      embeddingMatchedWith: matchedEmbeddingId
    });

    if (useSecureFlow) {
      try {
        await LivenessLog.create({
          userId: user._id,
          displayedPhrase: originalChallengePhrase,
          spokenPhrase: speechRecognizedText,
          result: speechMatch ? 'pass' : 'fail',
          similarityScore: speechSimilarity,
          attemptAt: new Date()
        });
      } catch (logErr) {
        console.error('❌ Failed to record liveness log:', logErr.message);
      }
    }

    // ==========================================
    // STEP 4: Final authentication check
    // ==========================================
    if (useSecureFlow) {
      // Secure flow: Both speech match AND voice match must pass
      if (speechMatch && maxSimilarity >= threshold) {
        const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({
          success: true,
          message: 'Voice authentication successful',
          token,
          user: {
            id: user._id,
            email: user.email,
            firstname: user.firstname,
            lastname: user.lastname,
            role: user.role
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
    } else {
      // Simple flow (admin): Only voice match required
      if (maxSimilarity >= threshold) {
        const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({
          success: true,
          message: 'Voice authentication successful',
          token,
          user: {
            id: user._id,
            email: user.email,
            firstname: user.firstname,
            lastname: user.lastname,
            role: user.role
          },
          similarity: maxSimilarity
        });
      } else {
        return res.status(401).json({
          success: false,
          error: 'Voice did not match with your registered voice.',
          similarity: maxSimilarity,
          threshold
        });
      }
    }
  } catch (error) {
    console.error('❌ Voice login error:', error.message);
    if (req.file?.path) { try { fs.unlinkSync(req.file.path); } catch { } }
    return res.status(500).json({ success: false, error: error.message || 'Voice authentication failed' });
  }
});

// ===== UPDATE EMPLOYEE PROFILE =====
router.post('/updateemployee', upload.single('image'), async (req, res) => {
  try {
      console.log('📝 Update employee request received');
      console.log('Body:', req.body);
      console.log('File:', req.file);

      const { email, firstname, lastname, phone } = req.body;

      if (!email) {
          return res.status(400).json({ 
              success: false, 
              message: 'Email is required' 
          });
      }

      // Find user by email
      const user = await User.findOne({ email });
      
      if (!user) {
          return res.status(404).json({ 
              success: false, 
              message: 'User not found' 
          });
      }

      // Update user fields
      if (firstname) user.firstname = firstname;
      if (lastname) user.lastname = lastname;
      if (phone) user.phone = phone;
      
      // Update image path if new image was uploaded
      if (req.file) {
          user.image = `/uploads/${req.file.filename}`;
          console.log('✅ Image saved:', user.image);
      }

      // Save updated user
      await user.save();

      console.log('✅ User updated successfully');

      res.json({ 
          success: true, 
          message: 'Profile updated successfully',
          user: {
              id: user._id,
              firstname: user.firstname,
              lastname: user.lastname,
              email: user.email,
              phone: user.phone,
              image: user.image,
              role: user.role
          }
      });

  } catch (error) {
      console.error('❌ Update employee error:', error);
      res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error.message 
      });
  }
});

// ===== GET EMPLOYEE BY EMAIL =====
router.post('/getemployee', async (req, res) => {
  try {
      const { email } = req.body;
      
      if (!email) {
          return res.status(400).json({ 
              success: false, 
              message: 'Email is required' 
          });
      }

      const user = await User.findOne({ email });
      
      if (!user) {
          return res.status(404).json({ 
              success: false, 
              message: 'User not found' 
          });
      }

      res.json({
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          phone: user.phone,
          image: user.image || '/uploads/default-avatar.png'
      });

  } catch (error) {
      console.error('❌ Get employee error:', error);
      res.status(500).json({ 
          success: false, 
          message: 'Server error' 
      });
  }
});




export default router;


