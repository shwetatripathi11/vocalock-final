// import  { useState } from "react";
// import VoiceModal from "../../components/VoiceModal";
// import { useNavigate } from "react-router-dom";
// import PropTypes from 'prop-types';



// function InfoPopup({ message, type = "info", onClose }) {
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-40">
//       <div className="bg-white p-6 rounded-lg shadow-lg text-center">
//         <div style={{
//           color: type === "success" ? "#28a745" : type === "error" ? "#d00000" : "#194182",
//           fontWeight: "bold",
//           fontSize: "1.1rem"
//         }}>{message}</div>
//         <button className="mt-4 px-4 py-2 rounded bg-blue-600 text-white"
//           onClick={onClose}>Close</button>
//       </div>
//     </div>
//   );
// }
// InfoPopup.propTypes = {
//   message: PropTypes.string.isRequired,
//   type: PropTypes.string,
//   onClose: PropTypes.func.isRequired,
// };


// export default function Login() {
//   const [form, setForm] = useState({ email: "" });
//   const [showModal, setShowModal] = useState(false);
//   const navigate = useNavigate();
//   const [popup, setPopup] = useState(null); // {message, type}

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
//     setForm({ ...form, email: form.email.trim().toLowerCase() });
//     setShowModal(true);
//   };

//   // This is triggered after recording
//   const handleVoiceSubmit = async (audioBlob) => {
//   try {
//     console.log("🔐 Attempting voice login for:", form.email);
      
//     const formData = new FormData();
//     formData.append("voiceSample", audioBlob, "voice.wav");
//     formData.append("email", form.email);

//     const res = await fetch("http://localhost:5001/api/auth/voice-login", {
//       method: "POST",
//       body: formData,
//     });

//     const data = await res.json();
//     console.log("Login response:", data);
    
//     if (res.ok && data.success && data.token && data.user) {
//      localStorage.setItem("token", data.token); // already hai
//      localStorage.setItem("user", JSON.stringify(data.user)); // already hai
//      localStorage.setItem("email", data.user.email); 
//      localStorage.setItem("role", data.user.role);
//      // ✅ Close modal first
//      setShowModal(false);// <-- YEH ADD KARO
//      setPopup({ message: "✅ Logged in successfully with voice!", type: "success" });
//      //console.log("✅ Login successful, role:", data.user.role);
//     // ✅ Navigate based on role
//      setTimeout(() => {
//           // Store user data
//           localStorage.setItem("isApproved", "true");
          
//           // Role-based redirect
//           if (data.user.role === "admin") {
//             localStorage.setItem("user", JSON.stringify(data.user));
//             setShowModal(false);
//             setPopup({ message: "✅ Logged in successfully with voice!", type: "success" });
//             setTimeout(() => {
//             navigate("/admin-dashboard");
//             }, 500);

//           } else if (data.user.role === "employee") {
//             console.log("Redirecting to employee dashboard...");
//             navigate("/userdashboard");
//           } else if (data.user.role === "user") {
//             console.log("Redirecting to user dashboard...");
//             navigate("/dashboard");
//           } else {
//             console.log("Unknown role, redirecting to home...");
//             navigate("/");
//           }
//         }, 500);
        
//     } else {
//         // Show detailed error
//         const detail = data.similarity !== undefined && data.threshold !== undefined
//           ? ` (similarity: ${Number(data.similarity).toFixed(3)} / threshold: ${Number(data.threshold).toFixed(3)})`
//           : "";
        
//         setPopup({ message: "❌ Login failed: " + (data.error || data.message || "Unknown error") + detail, type: "error" }); 
//         setShowModal(false);
//       }
//     } catch (error) {
//       console.error("❌ Error during login:", error);
//       setPopup({ message: "Something went wrong. Please try again. Check console for details.", type: "error" });
//       setShowModal(false);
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
//             value={form.email}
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
//           Do not have an account?{" "}
//           <span
//             onClick={() => navigate("/signup")}
//             className="text-blue-600 cursor-pointer hover:underline"
//           >
//             Register here
//           </span>
//         </p>
//       </div>

//       {showModal && (
//         <VoiceModal
//           onClose={() => setShowModal(false)}
//           onVoiceSubmit={handleVoiceSubmit}
//           phrase="Please say: My voice is my password"
//           actionLabel="Submit & Login"
//         />
//       )}
//       {popup && (
//   <InfoPopup
//     message={popup.message}
//     type={popup.type}
//     onClose={() => setPopup(null)}
//   />
// )}

//     </div>
    
//   );
// }


import  { useState } from "react";
import VoiceModal from "../../components/VoiceModal";
import { useNavigate } from "react-router-dom";
import PropTypes from 'prop-types';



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
  onClose: PropTypes.func.isRequired,
};


export default function Login() {
  const [form, setForm] = useState({ email: "" });
  const [showModal, setShowModal] = useState(false);
  const [challengePhrase, setChallengePhrase] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [popup, setPopup] = useState(null); // {message, type}

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email) {
      alert("Please enter your email.");
      return;
    }

    // Fetch challenge phrase from backend before showing voice modal
    setLoading(true);
    try {
      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      // Call VocaCursorBackend directly (central auth service)
      const res = await fetch("http://localhost:5001/api/auth/get-challenge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: form.email }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${res.status}`);
      }

      const data = await res.json();

      if (data.success) {
        setChallengePhrase(data.challenge);
        setShowModal(true); // Open voice modal with challenge
      } else {
        setPopup({ 
          message: "❌ Failed to get challenge: " + (data.error || "Unknown error"), 
          type: "error" 
        });
      }
    } catch (error) {
      console.error("Error fetching challenge:", error);
      if (error.name === 'AbortError' || error.message.includes('aborted')) {
        setPopup({ 
          message: "❌ Request timeout after 10 seconds. VocaCursorBackend is not responding on port 5001. Please start VocaCursorBackend server.", 
          type: "error" 
        });
      } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setPopup({ 
          message: "❌ Cannot connect to server. Please check if VocaCursorBackend is running on port 5001.", 
          type: "error" 
        });
      } else {
        setPopup({ 
          message: "❌ Error: " + error.message, 
          type: "error" 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // This is triggered after recording
  const handleVoiceSubmit = async (audioBlob) => {
  try {
    if (!challengePhrase) {
      setPopup({ 
        message: "❌ No challenge phrase available. Please try again.", 
        type: "error" 
      });
      return;
    }

    console.log("🔐 Attempting voice login for:", form.email);
    console.log("📝 Challenge phrase:", challengePhrase);
      
    const formData = new FormData();
    formData.append("voiceSample", audioBlob, "voice.wav");
    formData.append("email", form.email);
    formData.append("challengePhrase", challengePhrase); // ✅ Send challenge phrase

    // Call VocaCursorBackend directly (central auth service)
    const res = await fetch("http://localhost:5001/api/auth/voice-login", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    console.log("Login response:", data);
    
    if (res.ok && data.success && data.token && data.user) {
     localStorage.setItem("token", data.token); // already hai
     localStorage.setItem("user", JSON.stringify(data.user)); // already hai
     localStorage.setItem("email", data.user.email); 
     localStorage.setItem("role", data.user.role);
     // ✅ Close modal first
     setShowModal(false);// <-- YEH ADD KARO
     setPopup({ message: "✅ Logged in successfully with voice!", type: "success" });
     //console.log("✅ Login successful, role:", data.user.role);
    // ✅ Navigate based on role
     setTimeout(() => {
          // Store user data
          localStorage.setItem("isApproved", "true");
          
          // Role-based redirect
          if (data.user.role === "admin") {
            localStorage.setItem("user", JSON.stringify(data.user));
            setShowModal(false);
            setPopup({ message: "✅ Logged in successfully with voice!", type: "success" });
            setTimeout(() => {
            navigate("/admin-dashboard");
            }, 500);

          } else if (data.user.role === "employee") {
            console.log("Redirecting to employee dashboard...");
            navigate("/userdashboard");
          } else if (data.user.role === "user") {
            console.log("Redirecting to user dashboard...");
            navigate("/dashboard");
          } else {
            console.log("Unknown role, redirecting to home...");
            navigate("/");
          }
        }, 500);
        
    } else {
        // Show detailed error with both voice and speech similarity
        const voiceDetail = data.similarity !== undefined && data.threshold !== undefined
          ? ` (voice similarity: ${Number(data.similarity).toFixed(3)} / threshold: ${Number(data.threshold).toFixed(3)})`
          : "";
        const speechDetail = data.speechSimilarity !== undefined
          ? ` (speech similarity: ${Number(data.speechSimilarity).toFixed(3)})`
          : "";
        
        setPopup({ 
          message: "❌ Login failed: " + (data.error || data.message || "Unknown error") + voiceDetail + speechDetail, 
          type: "error" 
        }); 
        setShowModal(false);
        setChallengePhrase(""); // Clear challenge on failure
      }
    } catch (error) {
      console.error("❌ Error during login:", error);
      setPopup({ message: "Something went wrong. Please try again. Check console for details.", type: "error" });
      setShowModal(false);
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
            value={form.email}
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
          Do not have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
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
            setChallengePhrase(""); // Clear challenge when modal closes
          }}
          onVoiceSubmit={handleVoiceSubmit}
          phrase={challengePhrase} // ✅ Use dynamic challenge phrase
          actionLabel="Submit & Login"
        />
      )}
      {popup && (
  <InfoPopup
    message={popup.message}
    type={popup.type}
    onClose={() => setPopup(null)}
  />
)}

    </div>
    
  );
}