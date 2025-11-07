// import React, { useRef, useState } from 'react';

// export default function VoiceRecorder({ onRecordingComplete }) {
//   const mediaRecorderRef = useRef(null);
//   const [recording, setRecording] = useState(false);
//   const [audioUrl, setAudioUrl] = useState(null);

//   const startRecording = async () => {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     mediaRecorderRef.current = new MediaRecorder(stream);

//     const audioChunks = [];
//     mediaRecorderRef.current.ondataavailable = (event) => {
//       audioChunks.push(event.data);
//     };

//     mediaRecorderRef.current.onstop = () => {
//       const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
//       const url = URL.createObjectURL(audioBlob);
//       setAudioUrl(url);
//       onRecordingComplete(audioBlob);
//     };

//     mediaRecorderRef.current.start();
//     setRecording(true);
//   };

//   const stopRecording = () => {
//     mediaRecorderRef.current.stop();
//     setRecording(false);
//   };

//   return (
//     <div className="mt-4">
//       {!recording ? (
//         <button onClick={startRecording} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">🎙️ Start Recording</button>
//       ) : (
//         <button onClick={stopRecording} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">🛑 Stop Recording</button>
//       )}

//       {audioUrl && (
//         <div className="mt-4">
//           <p className="text-sm text-gray-500">🎧 Preview:</p>
//           <audio controls src={audioUrl} className="mt-1" />
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useRef, useState } from "react";
import audioBufferToWav from "audiobuffer-to-wav";

export default function VoiceRecorder({ onRecordingComplete }) {
  const mediaRecorderRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);

  const MIN_SECONDS = 2.5; // enforce minimum speech duration
  const AUTO_SECONDS = 3.0; // auto stop after ~3s for consistency
  const TARGET_SAMPLE_RATE = 16000; // 16 kHz mono

  async function resampleToMono16k(audioBuffer) {
    // Downmix to mono
    const numChannels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const tmp = new Float32Array(length);
    for (let ch = 0; ch < numChannels; ch++) {
      const data = audioBuffer.getChannelData(ch);
      for (let i = 0; i < length; i++) tmp[i] += data[i];
    }
    for (let i = 0; i < length; i++) tmp[i] /= numChannels;

    // Create a mono buffer at source rate
    const ctx = new AudioContext({ sampleRate: audioBuffer.sampleRate });
    const monoSrc = ctx.createBuffer(1, length, audioBuffer.sampleRate);
    monoSrc.copyToChannel(tmp, 0);

    // Resample using OfflineAudioContext to 16kHz
    const duration = monoSrc.duration;
    const offline = new OfflineAudioContext(1, Math.ceil(duration * TARGET_SAMPLE_RATE), TARGET_SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = monoSrc;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();

    // Normalize peak to avoid very low amplitudes
    const channel = rendered.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < channel.length; i++) peak = Math.max(peak, Math.abs(channel[i]));
    if (peak > 0) {
      const gain = 0.99 / peak;
      for (let i = 0; i < channel.length; i++) channel[i] *= gain;
    }

    return rendered;
  }

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: "audio/webm" });

    const audioChunks = [];
    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunks.push(event.data);
    };

    mediaRecorderRef.current.onstop = async () => {
      const webmBlob = new Blob(audioChunks, { type: "audio/webm" });
      const arrayBuffer = await webmBlob.arrayBuffer();

      // Decode webm → raw PCM
      const audioCtx = new AudioContext();
      const decoded = await audioCtx.decodeAudioData(arrayBuffer);

      // Enforce minimum duration
      if (decoded.duration < MIN_SECONDS) {
        alert(`Recording too short. Please record at least ${MIN_SECONDS} seconds.`);
        setRecording(false);
        return;
      }

      // Resample to mono 16kHz and normalize
      const resampled = await resampleToMono16k(decoded);

      // Convert PCM → WAV (16k mono)
      const wavBuffer = audioBufferToWav(resampled);
      const wavBlob = new Blob([wavBuffer], { type: "audio/wav" });

      // Create preview + pass WAV blob back
      const url = URL.createObjectURL(wavBlob);
      setAudioUrl(url);
      onRecordingComplete(wavBlob);
    };

    mediaRecorderRef.current.start();
    setRecording(true);

    // Auto-stop after fixed duration
    setTimeout(() => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        setRecording(false);
      }
    }, Math.floor(AUTO_SECONDS * 1000));
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  return (
    <div className="mt-4">
      {!recording ? (
        <button
          onClick={startRecording}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          🎙️ Start Recording
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          🛑 Stop Recording
        </button>
      )}

      {audioUrl && (
        <div className="mt-4">
          <p className="text-sm text-gray-500">🎧 Preview:</p>
          <audio controls src={audioUrl} className="mt-1" />
        </div>
      )}
    </div>
  );
}
