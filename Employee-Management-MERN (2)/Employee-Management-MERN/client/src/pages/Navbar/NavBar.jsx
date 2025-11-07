import { useState, useEffect } from 'react'; 
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaUserShield } from 'react-icons/fa';
import './navbar.css';
import AdminVoiceLoginModal from '../../components/AdminVoiceLoginModal';
import PropTypes from "prop-types";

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

const NavBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    setUserEmail(localStorage.getItem('email'));  
  }, [location]);

  useEffect(() => {
    setShowAdminModal(false);
  }, [location.pathname]);

  function handleAdminIconClick() {
    setShowAdminModal(true);
  }

  function showPopup(message, type = "info") {
    setPopup({ message, type });
  }
  
  const isLoginPage = location.pathname === '/login';
  const isSignupPage = location.pathname === '/signup';
  const isHomePage = location.pathname === '/home' || location.pathname === '/';

  return (
    <div className="navbar-container" 
      style={{
        width: "100%",
        background: "#111",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 40px",
        minHeight: "56px",
        position: "relative",
        boxSizing: "border-box"
      }}>
      <div className="navbar-brand" style={{ color: "#fff", fontWeight: "bold", fontSize: "1.2rem" }}>
        Employee Management System
      </div>
      <div 
        className="navbar-links"
        style={{
          display: 'flex',
          gap: '30px',
          alignItems: 'center'
        }}
      >
        {(userEmail || isLoginPage || isSignupPage || isHomePage) && (
          <Link to='/home' className="link-text" style={{
            background: "#fff",
            borderRadius: "8px",
            padding: "8px 22px",
            fontWeight: "bold",
            color: "#222",
            textDecoration: "none"
          }}>
            Home
          </Link>
        )}
        {/* Signup shown on home page if NOT logged-in */}
        {!userEmail && isHomePage && (
          <Link to="/signup" className="link-text" style={{
            background: "#fff",
            borderRadius: "8px",
            padding: "8px 22px",
            fontWeight: "bold",
            color: "#222",
            textDecoration: "none"
          }}>
            Signup
          </Link>
        )}
        {/* Signup shown ONLY on login page if NOT logged-in */}
        {!userEmail && isLoginPage && (
          <Link to="/signup" className="link-text" style={{
            background: "#fff",
            borderRadius: "8px",
            padding: "8px 22px",
            fontWeight: "bold",
            color: "#222",
            textDecoration: "none"
          }}>
            Signup
          </Link>
        )}
        {/* Login shown ONLY if NOT logged-in, and not already on login page or home */}
        {!userEmail && !isLoginPage && !isHomePage && (
          <Link to="/login" className="link-text" style={{
            background: "#fff",
            borderRadius: "8px",
            padding: "8px 22px",
            fontWeight: "bold",
            color: "#222",
            textDecoration: "none"
          }}>
            Login
          </Link>
        )}
        {/* Admin Icon always at right */}
        <FaUserShield
          size={28}
          style={{
            cursor: "pointer",
            color: "#2563eb",
            display: "flex",
            alignItems: "center"
          }}
          title="Admin Login"
          onClick={handleAdminIconClick}
        />
      </div>
      {showAdminModal && (
        <AdminVoiceLoginModal
        closeModal={() => setShowAdminModal(false)}
        navigate={navigate}  
        showPopup={showPopup}                   // <-- CORRECT WAY!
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
};

export default NavBar;
