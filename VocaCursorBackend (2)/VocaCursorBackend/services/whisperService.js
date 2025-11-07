const fs = require('fs');
const axios = require('axios');

const WHISPER_URL = process.env.WHISPER_URL || 'http://localhost:8000';

function toBase64FromPathOrBuffer(filePathOrBuffer) {
	if (Buffer.isBuffer(filePathOrBuffer)) {
		return filePathOrBuffer.toString('base64');
	}
	const fileBuffer = fs.readFileSync(filePathOrBuffer);
	return fileBuffer.toString('base64');
}

async function livenessCheckWhisper(filePathOrBuffer, expectedPhrase = '') {
	const audioBase64 = toBase64FromPathOrBuffer(filePathOrBuffer);

	const res = await axios.post(
		`${WHISPER_URL}/transcribe`,
		{ audioBase64, expectedPhrase },
		{ timeout: 60000, validateStatus: () => true }
	);

	// Whisper app returns: { detected_language, raw_transcript, normalized_transcript, expected, match_score, status, message }
	const data = res.data || {};
	const status = String(data.status || '').toLowerCase();
	const phraseMatch = status === 'pass';
	const ok = status === 'pass' || status === 'retry';

	return {
		status: res.status,
		data: {
			ok,
			phraseMatch,
			matchScore: data.match_score,
			status: data.status,
			message: data.message,
			detectedLanguage: data.detected_language,
			rawTranscript: data.raw_transcript,
			normalizedTranscript: data.normalized_transcript,
			expectedNormalized: data.expected,
		},
	};
}

module.exports = {
	livenessCheckWhisper,
};


