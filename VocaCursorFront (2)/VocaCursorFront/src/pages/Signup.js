import React, { useState } from "react";
import VoiceModal from "../components/VoiceModal";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({ 
    firstname: "", 
    lastname: "", 
    email: "", 
    phone: "" 
  });
  const [showModal, setShowModal] = useState(false);
  const phrase = "My voice is my password";
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openModal = (e) => {
    e.preventDefault();
    if (!form.firstname || !form.lastname || !form.email || !form.phone) {
      alert("Please fill all fields before continuing.");
      return;
    }
    setShowModal(true);
  };

  const handleVoiceSubmit = async (audioBlob) => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", `${form.firstname} ${form.lastname}`);
      formDataToSend.append("email", form.email);
      formDataToSend.append("phone", form.phone);
      formDataToSend.append("role", "admin");
      formDataToSend.append("voiceSample", audioBlob, "voice.wav");

      const res = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Registered successfully with voice!");
        navigate("/login");
      } else {
        console.error("Registration failed:", data);
        alert("❌ Registration failed: " + (data.error || data.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Error during registration:", error);
      if (error.message.includes('Failed to fetch')) {
        alert("❌ Cannot connect to server. Please check if the backend is running.");
      } else if (error.message.includes('NetworkError')) {
        alert("❌ Network error. Please check your internet connection.");
      } else {
        alert("❌ Registration failed: " + error.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white shadow-md rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Create Your Account
        </h2>

        <form>
          <input
            type="text"
            name="firstname"
            placeholder="First Name"
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="lastname"
            placeholder="Last Name"
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />

          <button
            onClick={openModal}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Continue to Voice Verification
          </button>
        </form>

        <p className="text-sm text-center text-gray-600 mt-4">
          Already registered?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-blue-600 cursor-pointer hover:underline"
          >
            Login here
          </span>
        </p>
      </div>

      {showModal && (
        <VoiceModal
          onClose={() => setShowModal(false)}
          onVoiceSubmit={handleVoiceSubmit}
          phrase={phrase}
          actionLabel="Submit & Register"
        />
      )}
    </div>
  );
}
