// // controllers/authController.js
// const fs = require("fs");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");

// const User = require("../models/User");
// const Embedding = require("../models/Embedding");
// const AuthLog = require("../models/AuthLog");

// const { getEmbedding, upsertEmbedding, searchEmbedding } = require("../services/flaskService");

// const VOICE_SIMILARITY_THRESHOLD = Number(process.env.VOICE_SIMILARITY_THRESHOLD || 0.75);
// const USE_MEMORY_UPLOADS = process.env.USE_MEMORY_UPLOADS === "true"; // if you switch multer storage

// const signToken = (user) =>
//   jwt.sign(
//     { sub: user._id, email: user.email, role: user.role },
//     process.env.JWT_SECRET,
//     { expiresIn: process.env.JWT_EXPIRE || "24h" }
//   );

// function safeUnlink(p) {
//   try { if (p && fs.existsSync(p)) fs.unlinkSync(p); } catch (_) {}
// }

// // ---------------- REGISTER ----------------
// exports.register = async (req, res) => {
//   // Multer: req.file either has .path (disk) or .buffer (memory)
//   const localPath = req?.file?.path ? req.file.path.replace(/\\/g, "/") : null;
//   const buffer = req?.file?.buffer || null;

//   try {
//     const { name, email, password } = req.body;
//     if (!name || !email || !password)
//       return res.status(400).json({ error: "Name, email and password are required." });

//     const exists = await User.findOne({ email });
//     if (exists) return res.status(409).json({ error: "Email already registered." });

//     const passwordHash = await bcrypt.hash(password, 12);
//     const user = await User.create({ name, email, passwordHash });

//     // Optional voice enrollment on signup
//     if (req.file) {
//       // 1) get embedding from Flask
//       const embedding = await getEmbedding(buffer || localPath, req.file?.originalname || "voice.wav");

//       // 2) store in Mongo
//       const embeddingDoc = await Embedding.create({ userId: user._id, vector: embedding });

//       // 3) save embeddingId on user
//       user.embeddingId = embeddingDoc._id;
//       await user.save();

//       // 4) upsert into FAISS index, key = embeddingDoc._id (string)
//       await upsertEmbedding(String(embeddingDoc._id), embedding);
//     }

//     const token = signToken(user);
//     return res.status(201).json({
//       message: "Registered successfully",
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         embeddingId: user.embeddingId || null,
//       },
//     });
//   } catch (err) {
//     console.error("Register error:", err);
//     return res.status(500).json({ error: "Internal server error" });
//   } finally {
//     if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
//   }
// };

// // ---------------- LOGIN ----------------
// exports.login = async (req, res) => {
//   const localPath = req?.file?.path ? req.file.path.replace(/\\/g, "/") : null;
//   const buffer = req?.file?.buffer || null;

//   try {
//     const { email, password } = req.body;
//     if (!email || !password)
//       return res.status(400).json({ error: "Email and password required." });

//     const user = await User.findOne({ email });
//     if (!user) return res.status(404).json({ error: "User not found." });

//     const ok = await bcrypt.compare(password, user.passwordHash);
//     if (!ok) return res.status(401).json({ error: "Invalid credentials." });

//     // If no voice provided -> plain password login
//     if (!req.file) {
//       const token = signToken(user);
//       return res.json({
//         message: "Login successful (password only)",
//         token,
//         user: { id: user._id, name: user.name, email: user.email, role: user.role },
//       });
//     }

//     // Voice verification:
//     const queryEmbedding = await getEmbedding(buffer || localPath, req.file?.originalname || "voice.wav");

//     // If the user has no enrolled embedding yet, reject (or you can allow and enroll here)
//     if (!user.embeddingId) {
//       return res.status(400).json({ error: "No voice profile enrolled for this user." });
//     }

//     const matches = await searchEmbedding(queryEmbedding, 1);
//     const best = matches[0];

//     // Defensive defaults
//     let similarity = 0;
//     let matchedId = null;
//     let result = "fail";

//     if (best && typeof best.score === "number" && best.embeddingId) {
//       similarity = Number(best.score);
//       matchedId = best.embeddingId;

//       // Check it belongs to THIS user and crosses threshold
//       const isOwner = String(matchedId) === String(user.embeddingId);
//       if (isOwner && similarity >= VOICE_SIMILARITY_THRESHOLD) {
//         result = "success";
//       }
//     }

//     await AuthLog.create({
//       userId: user._id,
//       embeddingMatchedWith: matchedId,
//       cosineSimilarity: similarity,
//       result,
//       loginTime: new Date(),
//     });

//     if (result !== "success") {
//       return res.status(401).json({
//         error: "Voice verification failed",
//         similarity,
//         threshold: VOICE_SIMILARITY_THRESHOLD,
//       });
//     }

//     const token = signToken(user);
//     return res.json({
//       message: "Login successful",
//       token,
//       user: { id: user._id, name: user.name, email: user.email, role: user.role },
//       similarity,
//     });
//   } catch (err) {
//     console.error("Login error:", err);
//     return res.status(500).json({ error: "Internal server error" });
//   } finally {
//     if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
//   }
// };


// controllers/authController.js
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');           // your user model (User.js)
const Embedding = require('../models/Embedding'); // your embedding model (Embedding.js)
const AuthLog = require('../models/AuthLog');    // create (see below) if missing

const { getEmbedding, upsertEmbedding, searchEmbedding } = require('../services/flaskService');
const { livenessCheckWhisper } = require('../services/whisperService');

const VOICE_THRESHOLD = Number(process.env.VOICE_SIMILARITY_THRESHOLD || 0.75);
const VOICE_MARGIN = Number(process.env.VOICE_MARGIN || 0); // default no grace; set explicitly to use
const USE_MEMORY_UPLOADS = process.env.USE_MEMORY_UPLOADS === 'true';
const ENABLE_LIVENESS = process.env.ENABLE_LIVENESS === 'true';
const EXPECTED_PHRASE = process.env.EXPECTED_PHRASE || '';

const signToken = (user) =>
  jwt.sign({ sub: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '24h',
  });

function safeUnlink(p) {
  try { if (p && fs.existsSync(p)) fs.unlinkSync(p); } catch (_) {}
}

function computeCosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = Number(a[i]);
    const vb = Number(b[i]);
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ---------------- REGISTER ----------------
exports.register = async (req, res) => {
  const localPath = req?.file?.path ? req.file.path.replace(/\\/g, '/') : null;
  const buffer = req?.file?.buffer || null;

  try {
    const { name, email, phone, role } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'Email already registered.' });

    const user = await User.create({ name, email, phone, role: role || 'user' });

    // Voice sample is required for registration
    if (!req.file) {
      return res.status(400).json({ error: 'Voice sample is required for registration.' });
    }

      // call Flask /embed
      const embedding = await getEmbedding(buffer || localPath, req.file?.originalname || 'voice.wav');

      // store embedding in Mongo
      const embeddingDoc = await Embedding.create({ userId: user._id, vector: embedding });

      // attach embeddingId to user
      user.embeddingId = embeddingDoc._id;
      await user.save();

      // upsert into FAISS (embeddingId is the key)
      await upsertEmbedding(String(embeddingDoc._id), embedding);

    const token = signToken(user);
    return res.status(201).json({
      message: 'Registered successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, embeddingId: user.embeddingId || null },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
  }
};

// ---------------- LOGIN ----------------
// exports.login = async (req, res) => {
//   const localPath = req?.file?.path ? req.file.path.replace(/\\/g, '/') : null;
//   const buffer = req?.file?.buffer || null;

//   try {
//     const { email, password } = req.body;
//     if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

//     const user = await User.findOne({ email });
//     if (!user) return res.status(404).json({ error: 'User not found.' });

//     const ok = await bcrypt.compare(password, user.passwordHash);
//     if (!ok) return res.status(401).json({ error: 'Invalid credentials.' });

//     // If no voice sample provided, return password-only login (optional)
//     if (!req.file) {
//       const token = signToken(user);
//       return res.json({ message: 'Login successful (password-only)', token, user: { id: user._id, email: user.email, name: user.name }});
//     }

//     // Voice verification
//     if (!user.embeddingId) {
//       return res.status(400).json({ error: 'No voice profile enrolled for this user.' });
//     }

//     const queryEmbedding = await getEmbedding(buffer || localPath, req.file?.originalname || 'voice.wav');
//     const matches = await searchEmbedding(queryEmbedding, 1);
//     const best = matches[0];

//     let similarity = 0;
//     let matchedId = null;
//     let result = 'fail';

//     if (best && typeof best.score === 'number' && best.embeddingId) {
//       similarity = Number(best.score);
//       matchedId = best.embeddingId;

//       // check ownership and threshold
//       const isOwner = String(matchedId) === String(user.embeddingId);
//       if (isOwner && similarity >= VOICE_THRESHOLD) result = 'success';
//     }

//     // Log the attempt
//     try {
//       await AuthLog.create({
//         userId: user._id,
//         embeddingMatchedWith: matchedId,
//         cosineSimilarity: similarity,
//         result,
//         loginTime: new Date(),
//       });
//     } catch (logErr) {
//       console.warn('Failed to write AuthLog:', logErr);
//     }

//     if (result !== 'success') {
//       return res.status(401).json({ error: 'Voice verification failed', similarity, threshold: VOICE_THRESHOLD });
//     }

//     const token = signToken(user);
//     return res.json({ message: 'Login successful', token, user: { id: user._id, email: user.email, name: user.name }, similarity });
//   } catch (err) {
//     console.error('Login error:', err);
//     return res.status(500).json({ error: 'Internal server error' });
//   } finally {
//     if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
//   }
// };
//===============================================
// exports.login = async (req, res) => {
//   const localPath = req?.file?.path ? req.file.path.replace(/\\/g, '/') : null;
//   const buffer = req?.file?.buffer || null;

//   try {
//     const { email, password } = req.body;
//     if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

//     const user = await User.findOne({ email });
//     if (!user) return res.status(404).json({ error: 'User not found.' });

//     const ok = await bcrypt.compare(password, user.passwordHash);
//     if (!ok) return res.status(401).json({ error: 'Invalid credentials.' });

//     // Password-only login
//     if (!req.file) {
//       const token = signToken(user);
//       return res.json({ message: 'Login successful (password-only)', token, user: { id: user._id, email: user.email, name: user.name }});
//     }

//     if (!user.embeddingId) {
//       return res.status(400).json({ error: 'No voice profile enrolled for this user.' });
//     }

//     // --- Get embedding safely ---
//     let queryEmbedding;
//     try {
//       queryEmbedding = await getEmbedding(buffer || localPath, req.file?.originalname || 'voice.wav');
//     } catch (e) {
//       console.error("Flask embedding error:", e.message);
//       return res.status(502).json({ error: "Voice embedding service unavailable" });
//     }

//     // --- Search FAISS safely ---
//     let matches;
//     try {
//       matches = await searchEmbedding(queryEmbedding, 1);
//     } catch (e) {
//       console.error("Flask search error:", e.message);
//       return res.status(502).json({ error: "Voice search service unavailable" });
//     }

//     if (!matches || !matches.length) {
//       return res.status(401).json({ error: "No voice match found" });
//     }

//     const best = matches[0];
//     let similarity = Number(best.score || 0);
//     const matchedId = best.embeddingId;

//     let result = 'fail';
//     const isOwner = String(matchedId) === String(user.embeddingId.toString());
//     if (isOwner && similarity >= VOICE_THRESHOLD) result = 'success';

//     // Log attempt
//     try {
//       await AuthLog.create({
//         userId: user._id,
//         embeddingMatchedWith: matchedId,
//         cosineSimilarity: similarity,
//         result,
//         loginTime: new Date(),
//       });
//     } catch (logErr) {
//       console.warn('Failed to write AuthLog:', logErr.message);
//     }

//     if (result !== 'success') {
//       return res.status(401).json({ error: 'Voice verification failed', similarity, threshold: VOICE_THRESHOLD });
//     }

//     const token = signToken(user);
//     return res.json({ message: 'Login successful', token, user: { id: user._id, email: user.email, name: user.name }, similarity });

//   } catch (err) {
//     console.error('Login error:', err);
//     return res.status(500).json({ error: 'Internal server error' });
//   } finally {
//     if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
//   }
// };
// ---------------- LOGIN ----------------
exports.login = async (req, res) => {
  const localPath = req?.file?.path ? req.file.path.replace(/\\/g, '/') : null;
  const buffer = req?.file?.buffer || null;

  try {
    console.log('Voice-only login attempt initiated');
    const email = req.body?.email;

    if (!email) {
      console.log('Error: Email required for login');
      return res.status(400).json({ error: 'Email is required.' });
    }

    console.log(`Looking for user with email: ${email}`);
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Error: User not found for email: ${email}`);
      return res.status(404).json({ error: 'User not found.' });
    }

    console.log(`User found: ${user.email}`);

    // Voice sample is required for login
    if (!req.file) {
      console.log('Error: Voice sample required for login');
      return res.status(400).json({ error: 'Voice sample is required for authentication.' });
    }

    console.log('Voice sample received, checking if user has voice profile');
    if (!user.embeddingId) {
      console.log(`Error: User ${user.email} does not have voice profile enrolled`);
      return res.status(400).json({ error: 'No voice profile enrolled for this user.' });
    }

    console.log('Getting voice embedding from Flask service');
    const queryEmbedding = await getEmbedding(buffer || localPath, req.file?.originalname || 'voice.wav');
    
    console.log('Searching for voice matches in FAISS');
    const matches = await searchEmbedding(queryEmbedding, 5);
    
    if (!matches || matches.length === 0) {
      console.log('Error: No voice matches found');
      return res.status(401).json({ error: 'No voice matches found' });
    }

    const best = matches[0];
    const similarity = Number(best.score || 0);
    const threshold = VOICE_THRESHOLD;

    console.log(`Best match similarity: ${similarity}, threshold: ${threshold}`);

    // Check if the match belongs to this user
    let isOwner = String(best.embeddingId) === String(user.embeddingId);
      if (!isOwner) {
        try {
        const em = await Embedding.findById(best.embeddingId).select('userId');
          if (em) isOwner = String(em.userId) === String(user._id);
        } catch (_) {}
      }

    if (!isOwner) {
      console.log('Error: Voice match does not belong to this user');
      return res.status(401).json({ error: 'Voice authentication failed - not your voice' });
    }

    if (similarity < threshold) {
      console.log(`Error: Voice similarity ${similarity} below threshold ${threshold}`);
      return res.status(401).json({
        error: 'Voice verification failed',
        similarity,
        threshold 
      });
    }

    console.log('Voice authentication successful!');
    const token = signToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email, name: user.name },
      similarity,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
  }
};

// ---------------- DEBUG VOICE ---------------- 
exports.debugVoice = async (req, res) => {
  const localPath = req?.file?.path ? req.file.path.replace(/\\/g, '/') : null;
  const buffer = req?.file?.buffer || null;

  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email required for debug.' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (!req.file) {
      return res.status(400).json({ error: 'Voice sample required for debug.' });
    }

    if (!user.embeddingId) {
      return res.status(400).json({ error: 'No voice profile enrolled for this user.' });
    }

    // Get query embedding
    const queryEmbedding = await getEmbedding(buffer || localPath, req.file?.originalname || 'voice.wav');
    
    // Get FAISS matches
    const matches = await searchEmbedding(queryEmbedding, 5);
    
    // Get user's stored embedding
    const userEmbeddingDoc = await Embedding.findById(user.embeddingId).select('vector');
    const directSimilarity = userEmbeddingDoc && Array.isArray(userEmbeddingDoc.vector) 
      ? computeCosineSimilarity(queryEmbedding, userEmbeddingDoc.vector) 
      : -1;

    // Check ownership of FAISS matches
    const ownedMatches = [];
    for (const m of matches || []) {
      if (!m || typeof m.score !== 'number' || !m.embeddingId) continue;
      
      let isOwner = String(m.embeddingId) === String(user.embeddingId);
      if (!isOwner) {
        try {
          const em = await Embedding.findById(m.embeddingId).select('userId');
          if (em) isOwner = String(em.userId) === String(user._id);
        } catch (_) {}
      }
      
      ownedMatches.push({
        embeddingId: m.embeddingId,
        score: m.score,
        isOwner
      });
    }

    return res.json({
      user: {
        id: user._id,
        email: user.email,
        embeddingId: user.embeddingId
      },
      faissMatches: ownedMatches,
      directSimilarity,
      threshold: VOICE_THRESHOLD,
      queryEmbeddingLength: queryEmbedding?.length || 0,
      userEmbeddingLength: userEmbeddingDoc?.vector?.length || 0
    });

  } catch (err) {
    console.error('Debug voice error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (!USE_MEMORY_UPLOADS) safeUnlink(localPath);
  }
};
