// import React, { useState } from "react";
// import VoiceModal from "../components/VoiceModal";
// import { useNavigate } from "react-router-dom";

// export default function Login() {
//   const [form, setForm] = useState({ email: "" });
//   const [showModal, setShowModal] = useState(false);
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };
  

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!form.email) {
//       alert("Please enter your email.");
//       return;
//     }
//     // After email is entered → open voice modal
//     setShowModal(true);
//   };

//   // This is triggered after recording
//   const handleVoiceAuth = async (audioBlob) => {
//     try {
//       const formDataToSend = new FormData();
//       formDataToSend.append("email", form.email);
//       formDataToSend.append("voiceSample", audioBlob, "voice.wav");

//       const res = await fetch("http://localhost:5001/api/auth/login", {
//         method: "POST",
//         body: formDataToSend,
//       });

//       const data = await res.json();

//       if (res.ok) {
//         alert("✅ Logged in successfully with voice!");
//         localStorage.setItem("token", data.token);
//         navigate("/dashboard");
//       } else {
//         const detail = data.similarity !== undefined && data.threshold !== undefined
//           ? ` (similarity: ${Number(data.similarity).toFixed(3)} / threshold: ${Number(data.threshold).toFixed(3)})`
//           : "";
//         alert("❌ Login failed: " + (data.error || data.message || "Unknown error") + detail);
//       }
//     } catch (error) {
//       console.error("Error during login:", error);
//       alert("Something went wrong. Please try again.");
//     }
//   };


//   return (
//     <div className="min-h-screen bg-gray-100 flex items-center justify-center">
//       <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
//         <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
//           Login to Your Account
//         </h2>

//         <form onSubmit={handleSubmit}>
//           <input
//             type="email"
//             name="email"
//             placeholder="Email"
//             className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
//             onChange={handleChange}
//             required
//           />

//           <button
//             type="submit"
//             className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
//           >
//             Continue with Voice Authentication
//           </button>
//         </form>

//         <p className="text-sm text-center text-gray-600 mt-4">
//           Don’t have an account?{" "}
//           <span
//             onClick={() => navigate("/")}
//             className="text-blue-600 cursor-pointer hover:underline"
//           >
//             Register here
//           </span>
//         </p>
//       </div>

//       {showModal && (
//         <VoiceModal
//           onClose={() => setShowModal(false)}
//           onVoiceSubmit={handleVoiceAuth}
//           phrase="Please say: My voice is my password"
//           actionLabel="Submit & Login"
//         />
//       )}
//     </div>
//   );
// }



import React, { useState } from "react";
import VoiceModal from "../components/VoiceModal";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "" });
  const [showModal, setShowModal] = useState(false);
  const [challengePhrase, setChallengePhrase] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email) {
      alert("Please enter your email.");
      return;
    }

    // Fetch challenge phrase from backend
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/auth/get-challenge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: form.email }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setChallengePhrase(data.challenge);
        setShowModal(true); // Open voice modal with challenge
      } else {
        alert("❌ Failed to get challenge: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error fetching challenge:", error);
      alert("❌ Cannot connect to server. Please check if the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // This is triggered after recording
  const handleVoiceAuth = async (audioBlob) => {
    if (!challengePhrase) {
      alert("❌ No challenge phrase available. Please try again.");
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("email", form.email);
      formDataToSend.append("challengePhrase", challengePhrase);
      formDataToSend.append("voiceSample", audioBlob, "voice.wav");

      const res = await fetch("http://localhost:8000/api/auth/voice-login", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await res.json();

      if (res.ok && data.success) {
        alert("✅ Logged in successfully with voice!");
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard");
      } else {
        const detail = data.similarity !== undefined && data.threshold !== undefined
          ? ` (voice similarity: ${Number(data.similarity).toFixed(3)} / threshold: ${Number(data.threshold).toFixed(3)})`
          : "";
        const speechDetail = data.speechSimilarity !== undefined
          ? ` (speech similarity: ${Number(data.speechSimilarity).toFixed(3)})`
          : "";
        alert("❌ Login failed: " + (data.error || data.message || "Unknown error") + detail + speechDetail);
      }
    } catch (error) {
      console.error("Error during login:", error);
      alert("Something went wrong. Please try again.");
    }
  };


  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Login to Your Account
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Getting Challenge..." : "Continue with Voice Authentication"}
          </button>
        </form>

        <p className="text-sm text-center text-gray-600 mt-4">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-blue-600 cursor-pointer hover:underline"
          >
            Register here
          </span>
        </p>
      </div>

      {showModal && challengePhrase && (
        <VoiceModal
          onClose={() => {
            setShowModal(false);
            setChallengePhrase("");
          }}
          onVoiceSubmit={handleVoiceAuth}
          phrase={challengePhrase}
          actionLabel="Submit & Login"
        />
      )}
    </div>
  );
}