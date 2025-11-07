import "./AdminDashboard.css";
import { useNavigate, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaCalendarAlt,FaToggleOn, FaToggleOff, FaPlus, FaUser, FaUsers, FaClipboardCheck, FaChartBar, FaCheckCircle, FaShieldAlt, FaMicrophone, FaDatabase, FaPlug, FaUnlock, FaMoneyCheckAlt } from "react-icons/fa";
import ManageSalaries from "./ManageSalaries";
import AddSalary from "./AddSalary";
import PropTypes from "prop-types";
import { useRef } from "react";

function AnalyticsModal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(0,0,0,0.32)",
      zIndex: 2000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <div style={{
        background: "#fff",
        borderRadius: "18px",
        boxShadow: "0 4px 32px #2221",
        minWidth: 390,
        minHeight: 90,
        maxWidth: "94vw",
        padding: "32px",
        position: "relative"
      }}>
        <button
          style={{
            position: "absolute",
            right: 21,
            top: 17,
            fontSize: 22,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#444"
          }}
          onClick={onClose}
          aria-label="Close"
        >×</button>
        <div style={{ fontWeight: 600, fontSize: 22, marginBottom: 13 }}>{title}</div>
        <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function TotalUsersModalContent({ users, totalCount , setSelectedUserId }) {
  const [page, setPage] = useState(1);
  const usersPerPage = 10;
  const totalPages = Math.ceil(users.length / usersPerPage);
  const listRef = useRef();

  const pageUsers = users.slice((page - 1) * usersPerPage, page * usersPerPage);
  //const [ setSelectedUserId] = useState(null);
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [page]);

  return (
    <div style={{ minWidth: 380, maxWidth: 540, paddingTop: 12 }}>
      <div style={{
        fontWeight: 800, fontSize: "2rem",
        letterSpacing: ".01em", marginBottom: 0,
        textAlign: "left", marginLeft: 8
      }}>
        Total Users
      </div>
      <div style={{
        textAlign: "center", margin: "5px 0 16px 0",
        fontWeight: 700, fontSize: "2.5rem", color: "#194182"
      }}>
        {totalCount}
        <span style={{
          fontSize: "1.15rem",
          color: "#444",
          fontWeight: 500,
          marginLeft: 7,
        }}>
          users registered
        </span>
      </div>
      <div
        ref={listRef}
        style={{
          maxHeight: "52vh",
          minHeight: Math.min(pageUsers.length * 39, 400),
          overflowY: 'auto', // SCROLL ONLY HERE
          borderRadius: 7,
          border: "1.5px solid #f6f7fb",
          background: "#fafdff",
          marginBottom: 18,
          padding: "0 3px"
        }}
      >
        {pageUsers.map((u, idx) => (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 13,
              padding: "12px 0 9px 0",
              borderBottom: "1px solid #eceefd",
              fontSize: 16.2,
              fontWeight: 600,
              textTransform: "capitalize"
            }}
            key={u._id || idx}
          >
            <FaUser color="#194182" size={18} />
            <span style={{ flex: 1 }}>{u.firstname} {u.lastname}</span>
            <span style={{
              color: "#b0b0b0",
              fontWeight: 600,
              fontSize: 16,
              textTransform: "none"
            }}>
              {u.email}
              <button
  style={{ marginLeft: 12, padding: '2px 14px', fontSize: 14, borderRadius: 4, border: '1px solid #194182', background: '#fafdff', color: '#194182', cursor: 'pointer' }}
  onClick={() => setSelectedUserId(u._id)}
>
  View Auth Logs
</button>

            </span>
          </div>
        ))}
      </div>
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(pg => (
            <button
              key={pg}
              style={{
                fontWeight: 700,
                background: pg === page ? "#194182" : "#eaeaea",
                color: pg === page ? "#fff" : "#222",
                border: "none",
                borderRadius: 5,
                margin: "0 4px",
                padding: "3px 12px",
                cursor: "pointer",
                fontSize: 15
              }}
              onClick={() => setPage(pg)}
              aria-label={`Go to page ${pg}`}
            >
              {pg}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

TotalUsersModalContent.propTypes = {
  users: PropTypes.array.isRequired,
  totalCount: PropTypes.number.isRequired,
  setSelectedUserId: PropTypes.func.isRequired,
};

function ActiveUsersModalContent({ users, updateUserStatus }) {
  return (
    <div style={{ minWidth: 380, maxWidth: 540, paddingTop: 12 }}>
      <div style={{
        fontWeight: 800, fontSize: "2rem", letterSpacing: ".01em", marginBottom: 16, textAlign: "left", marginLeft: 8
      }}>
        Active &amp; Inactive Users
      </div>
      <div style={{ maxHeight: "52vh", overflowY: "auto", borderRadius: 7, border: "1.5px solid #f6f7fb", background: "#fafdff", marginBottom: 18, padding: "0 3px" }}>
        {users.map((u, idx) => (
          <div key={u._id || idx} style={{ display: "flex", alignItems: "center", gap: 13, padding: "12px 0 9px 0", borderBottom: "1px solid #eceefd", fontSize: 16.2, fontWeight: 600, textTransform: "capitalize" }}>
            <FaUser color={u.isActive ? "#194182" : "#aaa"} size={18} />
            <span style={{ flex: 1 }}>
              {u.firstname} {u.lastname} <span style={{ color: "#a0b8ea", fontWeight: 400, marginLeft: 8, fontSize: "0.98em" }}>{u.email}</span>
            </span>
            <span style={{ color: u.isActive ? "#28a745" : "#c71b23", fontWeight: 700, marginRight: 13 }}>
              {u.isActive ? "Active" : "Inactive"}
            </span>
            <span
              title={u.isActive ? "Make Inactive" : "Make Active"}
              onClick={() => updateUserStatus(u._id, !u.isActive)}
              style={{ cursor: "pointer" }}
            >
              {u.isActive
                ? <FaToggleOn color="#28a745" size={24} />
                : <FaToggleOff color="#bbb" size={24} />
              }
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
ActiveUsersModalContent.propTypes = {
  users: PropTypes.array.isRequired,
  updateUserStatus: PropTypes.func.isRequired
};
// 🚩 1. NEW STATE for analytics
const analyticsCardStyle = {
  background: "#fff",
  borderRadius: "16px",
  boxShadow: "0 2px 6px rgba(0,0,0,0.07)",
  padding: "17px 19px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 180,
  minHeight: 76,
  fontSize: 18
};


// --- LEAVE REQUEST ADMIN VIEW ---
function PendingLeaveRequests() {
  const [pendingLeaves, setPendingLeaves] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5001/api/leaves/pending')
      .then(r => r.json())
      .then(setPendingLeaves);
  }, []);
  

  const handleLeave = async (requestId, action) => {
    await fetch('http://localhost:5001/api/leaves/handle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, action })
    });
    setPendingLeaves(pendingLeaves.filter(l => l._id !== requestId));
  };

  return (
    <div style={{ maxWidth: 640, margin: "32px auto" }}>
      <h2 style={{ margin: "24px 0 10px 0" }}>Pending Leave Requests</h2>
      {pendingLeaves.length < 1 && <div style={{ color: "#aaa" }}>No pending leave requests.</div>}
      {pendingLeaves.length > 0 && (
        <table className="pending-leaves-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Date</th>
              <th>Reason</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingLeaves.map(l => (
              <tr key={l._id}>
                <td>{l.employeeName} ({l.employeeEmail})</td>
                <td>{l.date}</td>
                <td>{l.reason}</td>
                <td>
                  <button style={{background:"#28b463",color:"#fff",border:"none",borderRadius:5,padding:"5px 14px",marginRight:7}}
                    onClick={()=>handleLeave(l._id,"approved")}>Approve</button>
                  <button style={{background:"#cb4335",color:"#fff",border:"none",borderRadius:5,padding:"5px 14px"}}
                    onClick={()=>handleLeave(l._id,"rejected")}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();


  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [totalEmbeddings, setTotalEmbeddings] = useState(0);
  const [authStats, setAuthStats] = useState({ total: 0, success: 0, failed: 0 });
  const [livenessStats, setLivenessStats] = useState({ total: 0, passed: 0, failed: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentAuthLogs, setRecentAuthLogs] = useState([]);
  const [health, setHealth] = useState({});

  const [allUsers, setAllUsers] = useState([]);

  const [selectedCard, setSelectedCard] = useState(null);
   // Just after other useState hooks, add:
  const [embeddingsList, setEmbeddingsList] = useState([]); // For all user embeddings
  const [userAuthLogs, setUserAuthLogs] = useState([]);     // For selected user's Auth Logs
  const [selectedUserId ,setSelectedUserId] = useState(null);
  const [authLogsList, setAuthLogsList] = useState([]);
  const [livenessLogsList, setLivenessLogsList] = useState([]);

  const [selectedUserLogs, setSelectedUserLogs] = useState([]);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const formatPercentFromDecimal = (value) => {
    if (typeof value !== 'number') {
      return '—';
    }
    return `${(value * 100).toFixed(1)}%`;
  };

  useEffect(() => {
    fetch('http://localhost:5001/api/employees/active-count')
      .then(res => res.json())
      .then(data => setActiveUsers(data.count));
}, []);

  useEffect(() => {
    fetch('http://localhost:5001/api/users/count').then(res => res.json()).then(data => setTotalUsers(data.count));
    fetch('http://localhost:5001/api/users/active-count').then(res => res.json()).then(data => setActiveUsers(data.count));
    fetch('http://localhost:5001/api/embeddings/count').then(res => res.json()).then(data => setTotalEmbeddings(data.count));
    fetch('http://localhost:5001/api/auth-logs/stats').then(res => res.json()).then(data => setAuthStats(data));
    fetch('http://localhost:5001/api/liveness/stats').then(res => res.json()).then(data => setLivenessStats(data));
    fetch('http://localhost:5001/api/users/recent').then(res => res.json()).then(data => setRecentUsers(data));
    fetch('http://localhost:5001/api/auth-logs/recent').then(res => res.json()).then(data => setRecentAuthLogs(data));
    fetch('http://localhost:5001/api/health').then(res => res.json()).then(data => setHealth(data));
    fetch('http://localhost:5001/api/users/all').then(res => res.json()).then(data => setAllUsers(data));
    fetch('http://localhost:5001/api/embeddings/all').then(res => res.json()).then(data => setEmbeddingsList(data));
    //fetch(`http://localhost:5001/api/auth-logs/user/${selectedUserId}`).then(res => res.json()).then(data => setUserAuthLogs(data));
    fetch('http://localhost:5001/api/auth-logs/all')
      .then(res => res.json())
      .then(data => setAuthLogsList(data.logs || []));
    fetch('http://localhost:5001/api/liveness-logs/all')
      .then(res => res.json())
      .then(data => setLivenessLogsList(data.logs || []));
  }, []);

  useEffect(() => {
    if(selectedUserId) {
      fetch(`http://localhost:5001/api/auth-logs/user/${selectedUserId}`)
        .then(res => res.json())
        .then(data => setUserAuthLogs(data));
    }
  }, [selectedUserId]);
  
  // Handle Active/Inactive toggle and update the dashboard card immediately!
  const handleUpdateUserStatus = async (userId, newStatus) => {
    await fetch(`http://localhost:5001/api/users/${userId}/toggle-status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: newStatus })
    });
    // Refresh all users for modal/list
    fetch('http://localhost:5001/api/users/all')
      .then(res => res.json())
      .then(data => setAllUsers(data));
    // Refresh the active users count for the dashboard card
    fetch('http://localhost:5001/api/employees/active-count')
      .then(res => res.json())
      .then(data => setActiveUsers(data.count));
  };

  const viewAuthLogs = (userId) => {
    fetch(`http://localhost:5001/api/authlogs/${userId}`)
      .then(res => res.json())
      .then(data => {
        setSelectedUserLogs(data.logs || []);
        setShowLogsModal(true);
      });
  };
  
  if (!user || user.role !== "admin") return <Navigate to="/login" />;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      {/* Sidebar */}
      <aside style={{
        width: 250,
        background: "#23272f",
        color: "#fff",
        height: "calc(100vh - 64px)",
        position: "fixed",
        left: 0,
        top: 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        zIndex: 10,
        borderTopRightRadius: 24,
        borderBottomRightRadius: 24,
        boxShadow: "2px 0 8px #ddd"
      }}>
        <div style={{
          width: "100%",
          textAlign: "center",
          fontWeight: "bold",
          fontSize: 22,
          letterSpacing: 1,
          margin: "38px 0 38px 0"
        }}>
          Admin Dashboard
        </div>
        {/* Sidebar Nav */}
        <ul style={{
          listStyle: "none",
          padding: 0,
          width: "100%"
        }}>
          <li className="sidebar-link" style={sidebarLinkStyle} onClick={() => navigate('/admin-master-calendar')}>
            <FaCalendarAlt /> <span style={{ marginLeft: 15 }}>Master Calendar</span>
          </li>
          <li className="sidebar-link" style={sidebarLinkStyle} onClick={() => navigate('/manage-employees')}>
            <FaUsers /> <span style={{ marginLeft: 15 }}> Manage Employees</span>
          </li>
          <li className="sidebar-link" style={sidebarLinkStyle} onClick={() => setActiveTab("pending-leaves")}>
            <FaClipboardCheck /> <span style={{ marginLeft: 15 }}>Approve Requests</span>
          </li>
          <li className="sidebar-link" style={sidebarLinkStyle} onClick={() => navigate('/manage-salaries')}>
            <FaMoneyCheckAlt /><span style={{ marginLeft: 15 }}> Manage Salaries</span>
          </li>
          <li className={`sidebar-link ${activeTab === 'addsalary' ? 'active' : ''}`}
              style={sidebarLinkStyle}
              onClick={() => setActiveTab('addsalary')}>
            <FaPlus /> <span style={{ marginLeft: 15 }}>Add Salary</span>
          </li>
        </ul>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: "40px", marginLeft: 250 }}>
        <h1 style={{ marginBottom: 32 }}>Welcome, Admin!</h1>
        {/* 🚩 3. NEW: MODERN ANALYTICS CARDS SECTION */}
        <div className="dashboard-analytics" style={{ display: 'flex', gap: '22px', flexWrap: 'wrap', marginBottom: '44px' }}>
  <div className="dashboard-card" style={analyticsCardStyle} onClick={() => setSelectedCard("totalUsers")}>
    <FaUser size={36} color="#194182" /><div>Total Users<br/><b>{totalUsers}</b></div>
  </div>
  <div className="dashboard-card" style={analyticsCardStyle} onClick={() => setSelectedCard("activeUsers")}>
    <FaCheckCircle size={36} color="#28a745" /><div>Active Users<br/><b>{activeUsers}</b></div>
  </div>
  <div className="dashboard-card" style={analyticsCardStyle} onClick={() => setSelectedCard("totalEmbeddings")}>
    <FaChartBar size={36} color="#B86FFF" /><div>Total Embeddings<br/><b>{totalEmbeddings}</b></div>
  </div>
  <div className="dashboard-card" style={analyticsCardStyle} onClick={() => setSelectedCard("authSuccess")}>
    <FaShieldAlt size={36} color="#5828FF" /><div>Auth Success<br/><b>{Math.round((authStats.success/(authStats.total||1))*100)}%</b></div>
  </div>
  <div className="dashboard-card" style={analyticsCardStyle} onClick={() => setSelectedCard("liveness")}>
    <FaMicrophone size={36} color="#FF9F28" /><div>Liveness Attempts<br/><b>{livenessStats.total}</b></div>
  </div>
</div>
<AnalyticsModal
  open={!!selectedCard}
  onClose={() => setSelectedCard(null)}
  title={
    selectedCard === "totalUsers" ? "" :
    selectedCard === "activeUsers" ? "Active Users" :
    selectedCard === "totalEmbeddings" ? "Total Embeddings" :
    selectedCard === "authSuccess" ? "Authentication Stats" :
    selectedCard === "liveness" ? "Liveness Stats" 
    : ""
  }
>
{selectedCard === "totalUsers" && (
 <TotalUsersModalContent 
 users={allUsers} 
 totalCount={allUsers.length} 
 setSelectedUserId={setSelectedUserId}
 viewAuthLogs={viewAuthLogs} // <-- ADD THIS PROP
/>

)}

{selectedCard === "activeUsers" && (
  <ActiveUsersModalContent
    users={allUsers}
    updateUserStatus={handleUpdateUserStatus}
  />
)}

  {selectedCard === "totalEmbeddings" && (
    <div>

      <b>Recent Embeddings</b>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12 }}>
        <thead>
          <tr style={{ background: "#f4f6fb" }}>
            <th style={{ textAlign: 'left', padding: '8px' }}>User</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Email</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Vector Size</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Created At</th>
          </tr>
        </thead>
        <tbody>
          {embeddingsList.length === 0 && (
            <tr>
              <td colSpan={4} style={{ padding: '12px', textAlign: 'center' }}>No embeddings found.</td>
            </tr>
          )}
          {embeddingsList.map((emb) => (
            <tr key={emb._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px' }}>{emb.userId?.firstname} {emb.userId?.lastname}</td>
              <td style={{ padding: '8px' }}>{emb.userId?.email}</td>
              <td style={{ padding: '8px' }}>{Array.isArray(emb.vector) ? `${emb.vector.length} dimensions` : '—'}</td>
              <td style={{ padding: '8px' }}>{emb.createdAt ? new Date(emb.createdAt).toLocaleString() : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
  {selectedCard === "authSuccess" && (
    <div>
      <b>Authentication Stats</b>
      <ul style={{margin:"7px 0", padding:"0 0 0 14px"}}>
        <li>Total Auth logs: {authStats.total}</li>
        <li>Success: {authStats.success}</li>
        <li>Failed: {authStats.failed}</li>
        <li>Success Rate: {Math.round((authStats.success/(authStats.total||1))*100)}%</li>
      </ul>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f4f6fb' }}>
            <th style={{ textAlign: 'left', padding: '8px' }}>User</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Email</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Result</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Similarity</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Login Time</th>
          </tr>
        </thead>
        <tbody>
          {authLogsList.length === 0 && (
            <tr>
              <td colSpan={5} style={{ padding: '12px', textAlign: 'center' }}>No authentication logs found.</td>
            </tr>
          )}
          {authLogsList.map((log) => (
            <tr key={log._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px' }}>{log.userId?.firstname} {log.userId?.lastname}</td>
              <td style={{ padding: '8px' }}>{log.userId?.email}</td>
              <td style={{ padding: '8px', color: log.result === 'success' ? 'green' : 'red', fontWeight: 600 }}>{log.result}</td>
              <td style={{ padding: '8px' }}>{typeof log.similarity === 'number' ? formatPercentFromDecimal(log.similarity) : '—'}</td>
              <td style={{ padding: '8px' }}>{log.loginTime ? new Date(log.loginTime).toLocaleString() : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
  {selectedCard === "liveness" && (
    <div>
      <b>Liveness Stats</b>
      <ul style={{margin:"7px 0", padding:"0 0 0 14px"}}>
        <li>Total Attempts: {livenessStats.total}</li>
        <li>Passed: {livenessStats.passed}</li>
        <li>Failed: {livenessStats.failed}</li>
        <li>Pass Rate: {Math.round((livenessStats.passed/(livenessStats.total||1))*100)}%</li>
      </ul>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f4f6fb' }}>
            <th style={{ textAlign: 'left', padding: '8px' }}>User</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Displayed Phrase</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Spoken Phrase</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Result</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Similarity</th>
            <th style={{ textAlign: 'left', padding: '8px' }}>Attempt Time</th>
          </tr>
        </thead>
        <tbody>
          {livenessLogsList.length === 0 && (
            <tr>
              <td colSpan={6} style={{ padding: '12px', textAlign: 'center' }}>No liveness logs found.</td>
            </tr>
          )}
          {livenessLogsList.map((log) => (
            <tr key={log._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px' }}>{log.userId?.firstname} {log.userId?.lastname}</td>
              <td style={{ padding: '8px' }}>{log.displayedPhrase || '—'}</td>
              <td style={{ padding: '8px' }}>{log.spokenPhrase || '—'}</td>
              <td style={{ padding: '8px', color: log.result === 'pass' ? 'green' : 'red', fontWeight: 600 }}>{log.result}</td>
              <td style={{ padding: '8px' }}>{typeof log.similarityScore === 'number' ? formatPercentFromDecimal(log.similarityScore) : '—'}</td>
              <td style={{ padding: '8px' }}>{log.attemptAt ? new Date(log.attemptAt).toLocaleString() : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</AnalyticsModal>
 {/* --- NEW MODAL ADDED AT THE END --- */}
 {showLogsModal && (
          <div className="modal">
            <h3>User Auth Logs</h3>
            {selectedUserLogs.length === 0 ? (
              <div>No logs found for this user.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Login Time</th>
                    <th>Result</th>
                    <th>Similarity</th>
                    <th>Threshold</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUserLogs.map(log => (
                    <tr key={log._id}>
                      <td>{new Date(log.loginTime).toLocaleString()}</td>
                      <td>{log.result}</td>
                      <td>{log.similarity}</td>
                      <td>{log.threshold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <button onClick={() => setShowLogsModal(false)}>Close</button>
          </div>
        )}
        {/* --- END NEW MODAL --- */}

<AnalyticsModal
  open={!!selectedUserId}
  onClose={() => setSelectedUserId(null)}
  title={
    userAuthLogs.length > 0
      ? `Auth Logs: ${userAuthLogs[0].userId?.firstname ?? ''} ${userAuthLogs[0].userId?.lastname ?? ''} (${userAuthLogs[0].userId?.email ?? ''})`
      : "User Auth Logs"
  }
>
  {!userAuthLogs.length && <div>No logs found for this user.</div>}
  {userAuthLogs.length > 0 && (
    <table style={{ width: "100%", marginTop: 8 }}>
      <thead>
        <tr>
          <th>Status</th>
          <th>Date/Time</th>
          <th>Similarity</th>
          <th>Threshold</th>
        </tr>
      </thead>
      <tbody>
        {userAuthLogs.map((log) => (
          <tr key={log._id}>
            <td style={{ color: log.result === "success" ? "green" : "red" }}>{log.result}</td>
            <td>{log.loginTime && new Date(log.loginTime).toLocaleString()}</td>
            <td>{log.similarity?.toFixed(3) ?? "–"}</td>
            <td>{log.threshold ?? "–"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )}
</AnalyticsModal>



        <div style={{ display: 'flex', gap: '22px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <div style={{ background: '#fff', padding: '18px', borderRadius: 11, boxShadow: "0 1px 2px #eee", minWidth: 180 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Recent Users</div>
            {recentUsers.map(u => (
              <div key={u._id} style={{marginBottom:6}}><FaUser style={{marginRight:7}} /> {u.firstname} {u.lastname} ({u.email})</div>
            ))}
          </div>
          <div style={{ background: '#fff', padding: '18px', borderRadius: 11, boxShadow: "0 1px 2px #eee", minWidth: 180 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Recent Auth Logs</div>
            {recentAuthLogs.map(log => (
              <div key={log._id} style={{ color: log.result === "success" ? "green" : "red", marginBottom:6 }}>
                {log.result === "success" ? <FaCheckCircle style={{marginRight:7}} /> : <FaShieldAlt style={{marginRight:7}} />}
                {log.result} - {new Date(log.loginTime).toLocaleString()}
              </div>
            ))}
          </div>
          <div style={{ background: '#fff', padding: '18px', borderRadius: 11, boxShadow: "0 1px 2px #eee", minWidth: 250 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>System Health</div>
            <div><FaDatabase color={health.database ? "green" : "red"} /> Database {health.database ? "Connected" : "Error"}</div>
            <div><FaPlug color={health.apiServer ? "green" : "red"} /> API Server {health.apiServer ? "Running" : "Down"}</div>
            <div><FaUnlock color={health.authentication ? "green" : "red"} /> Authentication {health.authentication ? "Active" : "Offline"}</div>
            <div><FaMicrophone color={health.voiceProcessing ? "green" : "red"} /> Voice Processing {health.voiceProcessing ? "Ready" : "Unavailable"}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "32px", marginBottom: "40px" }}>
          <div className="dashboard-card" onClick={() => navigate('/manage-employees')} style={{ cursor: "pointer" }}>
            <FaUsers size={32} />
            <div>
              Total Employees<br />
              <b>25</b>
            </div>
          </div>
          <div className="dashboard-card" onClick={() => setActiveTab("pending-leaves")} style={{ cursor: "pointer" }}>
            <FaClipboardCheck size={32} />
            <div>
              Pending Requests<br />
              <b>3</b>
            </div>
          </div>
          <div className="dashboard-card" onClick={() => navigate('/manage-salaries')} style={{ cursor: "pointer" }}>
            <FaMoneyCheckAlt size={32} />
            <div>
              This Month Payroll<br />
              <b>₹1,60,000</b>
            </div>
          </div>
        </div>

        {/* Tabs/Sections */}
        {activeTab === "pending-leaves" && <PendingLeaveRequests />}

        {activeTab === "addsalary" && (
          <div style={{ maxWidth: 480, margin: "24px auto" }}>
            <AddSalary onCancel={() => setActiveTab("")} />
          </div>
        )}
        {activeTab === "salary" && <ManageSalaries />}
      </main>
    </div>
  );
}
 

AnalyticsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  children: PropTypes.node
};



const sidebarLinkStyle = {
  padding: "15px 20px",
  fontSize: 18,
  cursor: "pointer",
  borderRadius: 8,
  margin: "10px 18px",
  display: "flex",
  alignItems: "center",
  transition: "background 0.2s, color 0.2s"
};
