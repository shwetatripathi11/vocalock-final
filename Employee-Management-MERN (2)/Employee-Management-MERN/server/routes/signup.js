// server/routes/signup.js
import express from 'express';
import multer from 'multer';
import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';
import { Employees } from '../models/Employees.js';
import Embedding from '../models/cdac/Embedding.js';


const router = express.Router();
const upload = multer({ dest: 'uploads/' }); // temporary folder for voice files

router.post('/', upload.single('voiceSample'), async (req, res) => {
  try {
    const { firstname, lastname, email, phone, role } = req.body;
    const voiceFile = req.file;

    if (!voiceFile) return res.status(400).json({ message: 'Voice file is required' });

    // Step 1️⃣ Save employee without password
    const newEmployee = new Employees({
      firstname,
      lastname,
      email,
      phone,
      job: 'TBD',
      currentsalary: 0,
      isApproved: false,
      image: null,
      role: role || 'user',
      dateOfJoining: new Date().toISOString().split('T')[0],
    });
    await newEmployee.save();

    // Step 2️⃣ Send voice to Flask model
    const form = new FormData();
    // FIXED (original filename pass karo)
    console.log('voiceFile:', voiceFile);

    form.append(
      'voiceSample',
       fs.createReadStream(voiceFile.path),
      { filename: voiceFile.originalname } 
    );


    const flaskResponse = await axios.post('http://127.0.0.1:7001/embed', form, {
      headers: { ...form.getHeaders() },
      timeout: 30000,
    });

    const embeddingVector = flaskResponse.data?.embedding;
    if (!Array.isArray(embeddingVector) || embeddingVector.length !== 256) {
      fs.unlinkSync(voiceFile.path);
      return res.status(500).json({ message: 'Invalid embedding from model' });
    }

    // Step 3️⃣ Save embedding in MongoDB
    await Embedding.create({
      userId: newEmployee._id,
      vector: embeddingVector,
    });

    // Step 4️⃣ Clean up
    fs.unlinkSync(voiceFile.path);

    res.status(201).json({
      message: 'Voice signup successful! Waiting for approval.',
      employee: newEmployee,
    });
  } catch (error) {
    console.error('Error during signup:', error);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {}
    }
    res.status(500).json({ message: 'Signup failed', error: error.message });
  }
});

export { router as signup };
