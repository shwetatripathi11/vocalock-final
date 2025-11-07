// VocaCursorBackend/services/flaskService.js
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

const FLASK_URL = process.env.FLASK_URL || 'http://localhost:7001';

async function getEmbedding(filePathOrBuffer, filename = 'voice.wav') {
  const form = new FormData();
  const targetFileName = filename.endsWith('.wav') ? filename : `${filename}.wav`;

  if (Buffer.isBuffer(filePathOrBuffer)) {
    form.append('voiceSample', filePathOrBuffer, { filename: targetFileName });
  } else {
    form.append('voiceSample', fs.createReadStream(filePathOrBuffer), { filename: targetFileName });
  }

  const headers = form.getHeaders();

  const res = await axios.post(`${FLASK_URL}/embed`, form, {
    headers,
    timeout: 30000,
    maxContentLength: 30 * 1024 * 1024,
    maxBodyLength: 30 * 1024 * 1024,
  });

  if (!res.data || !Array.isArray(res.data.embedding)) {
    throw new Error(`Invalid response from Flask /embed: ${JSON.stringify(res.data)}`);
  }

  return res.data.embedding;
}

async function livenessCheck(filePathOrBuffer, filename = 'voice.wav', expectedPhrase = '') {
  const form = new FormData();
  const targetFileName = filename.endsWith('.wav') ? filename : `${filename}.wav`;

  if (Buffer.isBuffer(filePathOrBuffer)) {
    form.append('voiceSample', filePathOrBuffer, { filename: targetFileName });
  } else {
    form.append('voiceSample', fs.createReadStream(filePathOrBuffer), { filename: targetFileName });
  }
  if (expectedPhrase) form.append('expectedPhrase', expectedPhrase);

  const headers = form.getHeaders();

  const res = await axios.post(`${FLASK_URL}/liveness`, form, {
    headers,
    timeout: 30000,
    maxContentLength: 30 * 1024 * 1024,
    maxBodyLength: 30 * 1024 * 1024,
    validateStatus: () => true,
  });

  return { status: res.status, data: res.data };
}

async function upsertEmbedding(embeddingId, embeddingVector) {
  const res = await axios.post(
    `${FLASK_URL}/faiss/upsert`,
    { embeddingId: String(embeddingId), embedding: embeddingVector },
    { timeout: 15000 }
  );
  if (!res.data || res.data.ok !== true) {
    throw new Error(`Flask /faiss/upsert failed: ${JSON.stringify(res.data)}`);
  }
  return true;
}

async function searchEmbedding(embeddingVector, topK = 1) {
  const res = await axios.post(
    `${FLASK_URL}/faiss/search`,
    { embedding: embeddingVector, topK },
    { timeout: 15000 }
  );
  // expected: { matches: [{ embeddingId, score }], tookMs }
  return res.data?.matches || [];
}

async function health() {
  const res = await axios.get(`${FLASK_URL}/health`, { timeout: 5000 });
  return res.data;
}

module.exports = {
  getEmbedding,
  livenessCheck,
  upsertEmbedding,
  searchEmbedding,
  health,
};
