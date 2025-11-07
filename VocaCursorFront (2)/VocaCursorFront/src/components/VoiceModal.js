import React from 'react';
import VoiceRecorder from './VoiceRecorder';

export default function VoiceModal({ onClose, onVoiceSubmit, phrase, actionLabel = "Submit" }) {
  const [audioBlob, setAudioBlob] = React.useState(null);

  const handleSubmit = () => {
    if (!audioBlob) {
      alert("Please record your voice before submitting.");
      return;
    }
    onVoiceSubmit(audioBlob);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md text-center">
        <h2 className="text-lg font-semibold mb-2 text-gray-700">🎤 Voice Authentication</h2>
        <p className="text-gray-600 mb-2">Speak this phrase clearly:</p>
        <div className="text-blue-600 font-bold italic mb-4">{phrase}</div>

        <VoiceRecorder onRecordingComplete={(blob) => setAudioBlob(blob)} />

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="text-sm px-4 py-2 border rounded hover:bg-gray-100">Cancel</button>
          <button onClick={handleSubmit} className="text-sm px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
