import { useState, useRef } from "react";
import PropTypes from "prop-types";

const VoiceModal = ({ onClose, onVoiceSubmit, phrase, actionLabel }) => {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        setAudioBlob(blob);
        
        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
      console.log("🎤 Recording started...");
    } catch (error) {
      console.error("❌ Error accessing microphone:", error);
      alert("Could not access microphone. Please grant permission.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      console.log("🛑 Recording stopped.");
    }
  };

  const handleSubmit = () => {
    if (!audioBlob) {
      alert("Please record your voice first!");
      return;
    }
    
    console.log("✅ Submitting audio blob:", audioBlob);
    onVoiceSubmit(audioBlob);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
          Voice Authentication
        </h2>

        <p className="text-blue-600 font-semibold text-center mb-6">
          {phrase || "Please say: My voice is my password"}
        </p>

        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={startRecording}
            disabled={recording}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              recording
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {recording ? "Recording..." : "Start Recording"}
          </button>

          <button
            onClick={stopRecording}
            disabled={!recording}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              !recording
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-red-600 text-white hover:bg-red-700"
            }`}
          >
            Stop Recording
          </button>
        </div>

        {audioBlob && (
          <div className="mb-6">
            <p className="text-green-600 font-semibold text-center mb-2 flex items-center justify-center gap-2">
              <span>✅</span>
              Voice Recorded Successfully!
            </p>
            <audio controls src={URL.createObjectURL(audioBlob)} className="w-full" />
          </div>
        )}

        <button
          onClick={handleSubmit}
          className="w-full bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 transition-all mb-3"
        >
          {actionLabel || "Submit & Register"}
        </button>

        <button
          onClick={onClose}
          className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
VoiceModal.propTypes = {
  onClose: PropTypes.func.isRequired,
  onVoiceSubmit: PropTypes.func.isRequired,
  phrase: PropTypes.string,
  actionLabel: PropTypes.string
};


export default VoiceModal;
