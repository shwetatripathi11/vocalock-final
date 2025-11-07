// // // import { useState } from "react";
// // // import VoiceModal from "../../components/VoiceModal";
// // // import { useNavigate } from "react-router-dom";
// // // import AdminVoiceLoginModal from "../../components/AdminVoiceLoginModal";



// // // export default function Signup() {
// // //   const [form, setForm] = useState({
// // //     firstname: "",
// // //     lastname: "",
// // //     email: "",
// // //     phone: "",
// // //     role: "employee"
// // //   });
// // //   const [showModal, setShowModal] = useState(false);
// // //   const navigate = useNavigate();
// // //   const [showAdminModal, setShowAdminModal] = useState(false);

  

// // //   const handleChange = (e) => {
// // //     setForm({ ...form, [e.target.name]: e.target.value });
// // //   };

// // //   const openModal = (e) => {
// // //     e.preventDefault();
// // //     if (!form.firstname || !form.lastname || !form.email || !form.phone || !form.role) {
// // //       alert("Please fill all fields before continuing.");
// // //       return;
// // //     }
// // //     setShowModal(true);
// // //   };

// // //   const handleVoiceSubmit = async (audioBlob) => {
// // //     try {
// // //       console.log("📤 Attempting signup for:", form.email);
      
// // //       const formDataToSend = new FormData();
// // //       formDataToSend.append("firstname", form.firstname);
// // //       formDataToSend.append("lastname", form.lastname);
// // //       formDataToSend.append("email", form.email);
// // //       formDataToSend.append("phone", form.phone);
// // //       formDataToSend.append("role", form.role);
// // //       formDataToSend.append("voiceSample", audioBlob, "voice.wav");

// // //       const res = await fetch("http://localhost:5001/api/auth/register", {
// // //         method: "POST",
// // //         body: formDataToSend,
// // //       });

// // //       const data = await res.json();
// // //       console.log("📥 Signup response:", data);

// // //       if (res.ok && data.success) {
// // //         alert("✅ Signup successful!");
// // //         setShowModal(false);
// // //         navigate("/login");
// // //       } else {
// // //         alert("❌ Signup failed: " + (data.error || data.message || "Unknown error"));
// // //         setShowModal(false);
// // //       }
// // //     } catch (error) {
// // //       console.error("❌ Error during signup:", error);
// // //       alert("Something went wrong. Please try again.");
// // //       setShowModal(false);
// // //     }
// // //   };

// // //   return (
// // //     <div className="min-h-screen bg-gray-100 flex items-center justify-center">
// // //       <div className="bg-white shadow-md rounded-xl p-8 w-full max-w-md">
// // //         <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
// // //           Create Your Account
// // //         </h2>
        

// // //         <form onSubmit={openModal}>
// // //           <input
// // //             type="text"
// // //             name="firstname"
// // //             placeholder="First Name"
// // //             value={form.firstname}
// // //             className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
// // //             onChange={handleChange}
// // //             required
// // //           />
// // //           <input
// // //             type="text"
// // //             name="lastname"
// // //             placeholder="Last Name"
// // //             value={form.lastname}
// // //             className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
// // //             onChange={handleChange}
// // //             required
// // //           />
// // //           <input
// // //             type="email"
// // //             name="email"
// // //             placeholder="Email"
// // //             value={form.email}
// // //             className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
// // //             onChange={handleChange}
// // //             required
// // //           />
// // //           <input
// // //             type="tel"
// // //             name="phone"
// // //             placeholder="Phone"
// // //             value={form.phone}
// // //             className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
// // //             onChange={handleChange}
// // //             required
// // //           />
// // //           <select
// // //             name="role"
// // //             value={form.role}
// // //             onChange={handleChange}
// // //             required
// // //             className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
// // //           >
// // //             <option value="">Select Role</option>
// // //             <option value="user">User</option>
// // //             <option value="employee">Employee</option>
// // //             <option value="admin">Admin</option>
// // //           </select>

// // //           <button
// // //             type="submit"
// // //             className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
// // //           >
// // //             Continue to Voice Verification
// // //           </button>
// // //         </form>
  
// // //         <p className="text-sm text-center text-gray-600 mt-4">
// // //           Already registered?{" "}
// // //           <span
// // //             onClick={() => navigate("/login")}
// // //             className="text-blue-600 cursor-pointer hover:underline"
// // //           >
// // //             Login here
// // //           </span>
// // //         </p>
        
        
// // //       </div>

// // //       {showModal && (
// // //         <VoiceModal
// // //           onClose={() => setShowModal(false)}
// // //           onVoiceSubmit={handleVoiceSubmit}
// // //           phrase="Please say: My voice is my password"
// // //           actionLabel="Submit & Register"
// // //         />
// // //       )}
// // //       {showAdminModal && (
// // //   <AdminVoiceLoginModal
// // //     closeModal={() => setShowAdminModal(false)}
// // //     navigate={navigate}
// // //   />
// // // )}

// // //     </div>
// // //   );
// // // }

// import { useState } from "react";
// import VoiceModal from "../../components/VoiceModal";
// import { useNavigate } from "react-router-dom";
// import AdminVoiceLoginModal from "../../components/AdminVoiceLoginModal";



// export default function Signup() {
//   const [form, setForm] = useState({
//     firstname: "",
//     lastname: "",
//     email: "",
//     phone: "",
//     role: "employee"
//   });
//   const [showModal, setShowModal] = useState(false);
//   const navigate = useNavigate();
//   const [showAdminModal, setShowAdminModal] = useState(false);

  

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const openModal = (e) => {
//     e.preventDefault();
//     if (!form.firstname || !form.lastname || !form.email || !form.phone || !form.role) {
//       alert("Please fill all fields before continuing.");
//       return;
//     }
//     setShowModal(true);
//   };

//   const handleVoiceSubmit = async (audioBlob) => {
//     try {
//       console.log("📤 Attempting signup for:", form.email);
      
//       const formDataToSend = new FormData();
//       formDataToSend.append("firstname", form.firstname);
//       formDataToSend.append("lastname", form.lastname);
//       formDataToSend.append("email", form.email);
//       formDataToSend.append("phone", form.phone);
//       formDataToSend.append("role", form.role);
//       formDataToSend.append("voiceSample", audioBlob, "voice.wav");

//       const res = await fetch("http://localhost:5001/api/auth/register", {
//         method: "POST",
//         body: formDataToSend,
//       });

//       const data = await res.json();
//       console.log("📥 Signup response:", data);

//       if (res.ok && data.success) {
//         alert("✅ Signup successful!");
//         setShowModal(false);
//         navigate("/login");
//       } else {
//         alert("❌ Signup failed: " + (data.error || data.message || "Unknown error"));
//         setShowModal(false);
//       }
//     } catch (error) {
//       console.error("❌ Error during signup:", error);
//       alert("Something went wrong. Please try again.");
//       setShowModal(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex items-center justify-center">
//       <div className="bg-white shadow-md rounded-xl p-8 w-full max-w-md">
//         <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
//           Create Your Account
//         </h2>
        

//         <form onSubmit={openModal}>
//           <input
//             type="text"
//             name="firstname"
//             placeholder="First Name"
//             value={form.firstname}
//             className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
//             onChange={handleChange}
//             required
//           />
//           <input
//             type="text"
//             name="lastname"
//             placeholder="Last Name"
//             value={form.lastname}
//             className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
//             onChange={handleChange}
//             required
//           />
//           <input
//             type="email"
//             name="email"
//             placeholder="Email"
//             value={form.email}
//             className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
//             onChange={handleChange}
//             required
//           />
//           <input
//             type="tel"
//             name="phone"
//             placeholder="Phone"
//             value={form.phone}
//             className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
//             onChange={handleChange}
//             required
//           />
//           <select
//             name="role"
//             value={form.role}
//             onChange={handleChange}
//             required
//             className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
//           >
//             <option value="">Select Role</option>
//             <option value="user">User</option>
//             <option value="employee">Employee</option>
//             <option value="admin">Admin</option>
//           </select>

//           <button
//             type="submit"
//             className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
//           >
//             Continue to Voice Verification
//           </button>
//         </form>
  
//         <p className="text-sm text-center text-gray-600 mt-4">
//           Already registered?{" "}
//           <span
//             onClick={() => navigate("/login")}
//             className="text-blue-600 cursor-pointer hover:underline"
//           >
//             Login here
//           </span>
//         </p>
        
        
//       </div>

//       {showModal && (
//         <VoiceModal
//           onClose={() => setShowModal(false)}
//           onVoiceSubmit={handleVoiceSubmit}
//           phrase="Please say: My voice is my password"
//           actionLabel="Submit & Register"
//         />
//       )}
//       {showAdminModal && (
//   <AdminVoiceLoginModal
//     closeModal={() => setShowAdminModal(false)}
//     navigate={navigate}
//   />
// )}

//     </div>
//   );
// }

import { useState } from "react";
import VoiceModal from "../../components/VoiceModal";
import { useNavigate } from "react-router-dom";
import AdminVoiceLoginModal from "../../components/AdminVoiceLoginModal";

export default function Signup() {
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    role: "employee" // ✅ default role (no dropdown)
  });
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const [showAdminModal, setShowAdminModal] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openModal = (e) => {
    e.preventDefault();

    // ✅ Added security checks for phone and email
    if (!form.firstname || !form.lastname || !form.email || !form.phone) {
      alert("Please fill all fields before continuing.");
      return;
    }

    // ✅ Validate phone number (must be exactly 10 digits)
    if (!/^\d{10}$/.test(form.phone)) {
      alert("Phone number must be exactly 10 digits.");
      return;
    }

    // ✅ Validate email format (must contain '@' and a domain)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    setShowModal(true);
  };

  const handleVoiceSubmit = async (audioBlob) => {
    try {
      console.log("📤 Attempting signup for:", form.email);

      const formDataToSend = new FormData();
      formDataToSend.append("firstname", form.firstname);
      formDataToSend.append("lastname", form.lastname);
      formDataToSend.append("email", form.email);
      formDataToSend.append("phone", form.phone);
      formDataToSend.append("role", form.role);
      formDataToSend.append("voiceSample", audioBlob, "voice.wav");

      const res = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await res.json();
      console.log("📥 Signup response:", data);

      if (res.ok && data.success) {
        alert("✅ Signup successful!");
        setShowModal(false);
        navigate("/login");
      } else {
        alert("❌ Signup failed: " + (data.error || data.message || "Unknown error"));
        setShowModal(false);
      }
    } catch (error) {
      console.error("❌ Error during signup:", error);
      alert("Something went wrong. Please try again.");
      setShowModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white shadow-md rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Create Your Account
        </h2>

        <form onSubmit={openModal}>
          <input
            type="text"
            name="firstname"
            placeholder="First Name"
            value={form.firstname}
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="lastname"
            placeholder="Last Name"
            value={form.lastname}
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone (10 digits)"
            value={form.phone}
            className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2"
            onChange={handleChange}
            required
          />

          {/* ❌ Removed dropdown for role selection (employee is default) */}

          <button
            type="submit"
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
          phrase="Please say: My voice is my password"
          actionLabel="Submit & Register"
        />
      )}
      {showAdminModal && (
        <AdminVoiceLoginModal
          closeModal={() => setShowAdminModal(false)}
          navigate={navigate}
        />
      )}
    </div>
  );
}


