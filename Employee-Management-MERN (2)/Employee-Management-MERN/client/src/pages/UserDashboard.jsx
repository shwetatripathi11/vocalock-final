import { useEffect, useState, useCallback } from 'react';
import { FaEdit, FaCalendarAlt, FaMoneyBillWave, FaCog,FaSuitcase } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import './UserDashboard.css';
import Salarycomp from './salarycomp/salarycomp';
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css"; 
import axios from "axios";

// --- Modified tabLabels: added Leave Request ---
const tabLabels = [
  { label: "Attendance", icon: <FaCalendarAlt />, key: "attendance" },
  { label: "Salary",     icon: <FaMoneyBillWave />, key: "salary" },
  { label: "Leave Request", icon: <FaSuitcase />, key: "leave" },
  { label: "Settings",   icon: <FaCog />,         key: "settings" }
];

const UserDashboard = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState(0); // 0: Attendance, 1: Salary, 2: Leave, 3: Settings
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [selectedAttendanceDetails, setSelectedAttendanceDetails] = useState(null);
  const [leaveDate, setLeaveDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveMsg, setLeaveMsg] = useState('');
  const [myLeaves, setMyLeaves] = useState([]);

  // --- Fetch user's leave requests ---
  useEffect(() => {
    if (!userData) return;
    fetch(`http://localhost:5001/api/leaves/my/${encodeURIComponent(userData.email)}`)
      .then(res => res.json())
      .then(setMyLeaves);
  }, [userData, leaveMsg]);

  useEffect(() => {
    async function autoMarkAttendance() {
      const now = new Date();
      const hour = now.getHours();
      let status = "present";
      if (hour < 8) status = "early";
      else if (hour >= 8 && hour <= 9) status = "present";
      else status = "late";
      await axios.post("http://localhost:5001/api/attendance/mark", {
        email: localStorage.getItem("email"),
        date: now.toISOString().substring(0, 10),
        status,
        markedBy: "auto"
      });
    }
    autoMarkAttendance();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const email = localStorage.getItem('email');
    if (!token || !userStr) {
      navigate('/login');
      return;
    }
    try {
      const user = JSON.parse(userStr);
      const imageUrl =
        user.image && user.image !== '/uploads/default-avatar.png'
          ? `http://localhost:5001${user.image}`
          : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd" width="100" height="100"/><text fill="%23999" x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="40">👤</text></svg>';
      setUserData({
        firstname: user.firstname || 'User',
        lastname: user.lastname || '',
        email: user.email || email,
        phone: user.phone || 'Not available',
        job: 'Not assigned',
        dateOfJoining: 'Not available',
        image: imageUrl,
      });
      if (user.role === 'admin') {
        navigate("/admin-dashboard");
      }
    } catch {
      navigate('/login');
    }
  }, [navigate]);

  const submitLeaveRequest = async () => {
    if (!leaveDate) return setLeaveMsg("Please select a leave date.");
    if (!leaveReason.trim()) return setLeaveMsg("Please specify a reason.");
    setLeaveMsg("");
    const res = await fetch('http://localhost:5001/api/leaves/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employeeEmail: userData.email,
        employeeName: userData.firstname + " " + userData.lastname,
        date: leaveDate,
        reason: leaveReason
      })
    });
    if (res.ok) setLeaveMsg("Leave request sent!");
    else setLeaveMsg("Failed to send leave request.");
    setLeaveDate(""); setLeaveReason("");
  };

  const fetchAttendanceMarks = useCallback(async () => {
    if (!userData) return;
    const now = new Date();
    const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const endDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-31`;
    const res = await fetch('http://localhost:5001/api/attendance/get', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: userData.email,
        startDate,
        endDate,
      }),
    });
    const data = await res.json();
    if (data.success && (data.records || data.attendance)) {
      const recordsArr = data.records || data.attendance;
      const marks = {};
      recordsArr.forEach(r => {
        marks[new Date(r.date).toDateString()] = r;
      });
      setAttendanceRecords(marks);
    }
  }, [userData]);

  useEffect(() => { fetchAttendanceMarks(); }, [fetchAttendanceMarks]);

  // Attendance marking, calendar, tiles remain unchanged
  const markDay = async (date, type) => {
    if (!editMode) {
      alert("Enable Edit Mode to change attendance!"); return;
    }
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const selected = new Date(date); selected.setHours(0, 0, 0, 0);
    if (selected > today) {
      alert("Cannot mark attendance for future dates!"); return;
    }
    if (!userData) return;
    try {
      const res = await fetch('http://localhost:5001/api/attendance/mark', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userData.email,
          date: date.toISOString().split('T')[0],
          status: type,
          markedBy: userData.email
        }),
      });
      const data = await res.json();
      if (data.success) await fetchAttendanceMarks();
      else alert("Failed to save attendance: " + data.message);
    } catch (err) { alert("Error marking attendance: " + err); }
  };

  const handleCalendarClick = (date) => {
    setSelectedDate(date);
    setSelectedAttendanceDetails(attendanceRecords[date.toDateString()] ?? null);
  };

  const tileClassName = ({ date, view }) => {
    if (view !== "month") return null;
    const rec = attendanceRecords[date.toDateString()];
    if (!rec) return null;
    if (rec.status === "present") return "cal-present";
    if (rec.status === "absent") return "cal-absent";
    if (rec.status === "late") return "cal-late";
    if (rec.status === "leave") return "cal-leave";
    return null;
  };

  const attendanceList = Object.values(attendanceRecords);
  const presentCount = attendanceList.filter(r => r.status === "present").length;
  const absentCount = attendanceList.filter(r => r.status === "absent").length;
  const lateCount = attendanceList.filter(r => r.status === "late").length;
  const leaveCount = attendanceList.filter(r => r.status === "leave").length;
  const totalDays = presentCount + absentCount + lateCount + leaveCount || 1;
  const presentPercent = Math.round((presentCount / totalDays) * 100);
  const absentPercent = Math.round((absentCount / totalDays) * 100);
  const latePercent = Math.round((lateCount / totalDays) * 100);
  const leavePercent = Math.round((leaveCount / totalDays) * 100);

  const handleLogout = () => {
    localStorage.clear(); window.location.href = '/login';
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-heading">Employee Dashboard</div>
      {userData ? (
        <>
          {/* -------- Profile Section -------- */}
          <div className="profile-section">
            <div className="profile-picture">
              <img
                src={userData.image}
                alt="Profile"
                onError={e => {
                  e.target.src =
                    'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd" width="100" height="100"/><text fill="%23999" x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="40">👤</text></svg>';
                }}
              />
            </div>
            <div className="profile-details">
              <div className="user-header">
                <h1>{userData.firstname} {userData.lastname}</h1>
                <span className="edit-icon" onClick={() => navigate('/edit-information')}>
                  <FaEdit title="Edit" />
                </span>
              </div>
              <div><strong>Email:</strong> {userData.email}</div>
              <div><strong>Phone:</strong> {userData.phone}</div>
              <div><strong>Job:</strong> {userData.job}</div>
              <div><strong>Date of Joining:</strong> {userData.dateOfJoining}</div>
            </div>
          </div>
          {/* -------- Tabs Section -------- */}
          <div className="tabs-section">
            <div className="tabs">
              {tabLabels.map((t, idx) => (
                <button
                  className={activeTab === idx ? "tab active" : "tab"}
                  onClick={() => setActiveTab(idx)}
                  key={t.key}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            <div className="tab-content">
              {/* -------- Attendance Tab -------- */}
              {activeTab === 0 && (
                <div>
                  {/* Attendance Tab original code remains as it is */}
                  <div style={{ margin: "15px 0" }}>
                    <button onClick={() => setEditMode(!editMode)}>
                      {editMode ? "Disable Edit Mode" : "Edit Attendance"}
                    </button>
                  </div>
                  <div style={{ marginTop: 30, marginBottom: 20 }}>
                    <Calendar
                      onClickDay={handleCalendarClick}
                      tileClassName={tileClassName}
                      showNavigation={true}
                    />
                    {selectedAttendanceDetails && (
                      <div className="attendance-details-modal" style={{
                        marginTop: 10, background: "#f2f2f2", borderRadius: 10, padding: 12
                      }}>
                        <div><b>Status:</b> {selectedAttendanceDetails.status || '-'}</div>
                        <div><b>Check-In:</b> {selectedAttendanceDetails.checkInTime || '-'}</div>
                        <div><b>Check-Out:</b> {selectedAttendanceDetails.checkOutTime || '-'}</div>
                        <div><b>Note:</b> {selectedAttendanceDetails.notes || '-'}</div>
                        <div><b>Marked By:</b> {selectedAttendanceDetails.markedBy || '-'}</div>
                      </div>
                    )}
                    <div className="attendance-summary-row">
                      <div className="summary present">{presentCount}({presentPercent}%)</div>
                      <div className="summary absent">{absentCount}({absentPercent}%)</div>
                      <div className="summary late">{lateCount}({latePercent}%)</div>
                      <div className="summary leave">{leaveCount}({leavePercent}%)</div>
                    </div>
                  </div>
                  {/* Mark buttons */}
                  {editMode && selectedDate && (
                    <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                      <button className="mark-btn-present" onClick={() => markDay(selectedDate, 'present')}>Mark Present</button>
                      <button className="mark-btn-absent"  onClick={() => markDay(selectedDate, 'absent')}>Mark Absent</button>
                      <button className="mark-btn-late"    onClick={() => markDay(selectedDate, 'late')}>Mark Late</button>
                      <button className="mark-btn-leave"    onClick={() => markDay(selectedDate, 'leave')}>Mark Leave</button>
                    </div>
                  )}
                </div>
              )}
              {/* -------- Salary Tab -------- */}
              {activeTab === 1 && (
                <div>
                  <div className="salary-dashboard-heading">Salary Dashboard</div>
                  <Salarycomp email={userData.email} />
                </div>
              )}
              {/* -------- Leave Request Tab -------- */}
              {activeTab === 2 && (
                <div>
                  {/* --- Leave Request Section --- */}
                  <div className="leave-request-box" style={{
                    background: "#fff", border: "1px solid #eee", borderRadius: "10px", padding: "18px",
                    maxWidth: 400, margin: "35px auto 10px auto"
                  }}>
                    <h4>Leave Request</h4>
                    <input type="date" value={leaveDate} style={{ marginBottom: 8, width: "100%" }} onChange={e => setLeaveDate(e.target.value)} />
                    <textarea value={leaveReason} style={{ marginBottom: 8, width: "100%" }}
                      onChange={e => setLeaveReason(e.target.value)} placeholder="Reason for leave" rows={3} />
                    <button className="btn" onClick={submitLeaveRequest}>Submit Leave Request</button>
                    <div style={{ color: "crimson", marginTop: 6, minHeight: 18 }}>{leaveMsg}</div>
                  </div>
                  {/* --- Leave History Section --- */}
                  <div className="leave-history-box" style={{ margin: "24px auto", maxWidth: 480 }}>
                    <h4>My Leave Requests</h4>
                    <table style={{ width: "100%", background: "#fff", borderRadius: 8 }}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Reason</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myLeaves.map(l => (
                          <tr key={l._id}>
                            <td>{l.date}</td>
                            <td>{l.reason}</td>
                            <td
                              style={{
                                color:
                                  l.status === "approved"
                                    ? "#27ae60"
                                    : l.status === "rejected"
                                      ? "#c0392b"
                                      : "#f1c40f",
                                fontWeight: "bold"
                              }}
                            >
                              {l.status.charAt(0).toUpperCase() + l.status.slice(1)}
                            </td>
                          </tr>
                        ))}
                        {myLeaves.length === 0 && <tr><td colSpan={3} style={{color:'#aaa'}}>No previous leave requests.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {/* -------- Settings Tab -------- */}
              {activeTab === 3 && (
                <div className="settings-section">
                  <button className="btn" onClick={() => navigate('/reset-password')}>Reset Password</button>
                  <button className="btn" onClick={() => navigate('/edit-information')}>Edit Information</button>
                  <button className="btn logout" onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default UserDashboard;
