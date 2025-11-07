import { useState } from 'react';
import VoiceModal from './VoiceModal';
import axios from 'axios';
import PropTypes from 'prop-types';

// Simple popup modal component
function InfoPopup({ message, type = "info", onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-40">
      <div className="bg-white p-6 rounded-lg shadow-lg text-center">
        <div style={{
          color: type === "success" ? "#28a745" : type === "error" ? "#d00000" : "#194182",
          fontWeight: "bold",
          fontSize: "1.1rem"
        }}>{message}</div>
        <button className="mt-4 px-4 py-2 rounded bg-blue-600 text-white"
          onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

InfoPopup.propTypes = {
  message: PropTypes.string.isRequired,
  type: PropTypes.string,
  onClose: PropTypes.func.isRequired
};

function AdminVoiceLoginModal({ closeModal, navigate, showPopup}) {
  const [email, setEmail] = useState('');
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [popup, setPopup] = useState(null); // {message, type}

  return (
    <>
      {popup && (
        <InfoPopup
          message={popup.message}
          type={popup.type}
          onClose={() => setPopup(null)}
        />
      )}
      {showVoiceModal ? (
        <VoiceModal
          onClose={closeModal}
          onVoiceSubmit={async (audioBlob) => {
            const formData = new FormData();
            formData.append("email", email);
            formData.append("voiceSample", audioBlob, "voice.wav");
            try {
              const res = await axios.post("http://localhost:5001/api/auth/voice-login", formData);
              const data = res.data;
              if (data.success && data.user.role === 'admin') {
                localStorage.setItem("user", JSON.stringify(data.user));
                setPopup({message: "Admin login successful!", type: "success"});
                setTimeout(() => {
                    closeModal();   
                  navigate("/admin-dashboard");
                }, 1500);
              } else {
                showPopup(data.error || "Voice authentication failed or not an admin.", "error");
                setTimeout(() => {
                  setPopup(null);
                  closeModal();
                }, 1800);
              }
            } catch (e) {
              setPopup({message: `Error: ${e?.response?.data?.error || e.message}`, type: "error"});
              setTimeout(() => {
                setPopup(null);
                closeModal();
              }, 1800);
            }
          }}
          phrase="Please say: My voice is my password"
          actionLabel="Voice Login"
        />
      ) : (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-xs">
            <h3 className="text-lg font-bold mb-2 text-center">Admin Voice Login</h3>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded mb-4"
              placeholder="Enter registered admin email"
            />
            <button
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              onClick={() => setShowVoiceModal(true)}
              disabled={!email}
            >
              Continue to Voice Verification
            </button>
            <button
              className="w-full bg-gray-200 mt-2 text-gray-800 py-2 rounded"
              onClick={closeModal}
            >
              Cancel
            </button>

          </div>

        </div>
      )}
    </>
  );
}

AdminVoiceLoginModal.propTypes = {
  closeModal: PropTypes.func.isRequired,
  navigate: PropTypes.func.isRequired,
  showPopup: PropTypes.func.isRequired
};

export default AdminVoiceLoginModal;
