/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AttendanceManagement.css';


const AttendanceManagement = () => {
    const navigate = useNavigate();
    const [isAdmin, setIsAdmin] = useState(false);
    const [users, setUsers] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            navigate('/login');
            return;
        }
    
        // Yeh line, sabse pehle variable declare karne ke baad hi use karo!
        let user;
        try {
            user = JSON.parse(userStr);
        } catch {
            navigate('/login');
            return;
        }
    
        setIsAdmin(user.role === 'admin');
        if (user.role !== 'admin') {
            navigate('/userdashboard');
            return;
        }
    
        fetchAllUsersAttendance();
    }, [selectedDate]);
    

    const fetchAllUsersAttendance = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`http://localhost:5001/api/attendance/all?date=${selectedDate}`);

            
            if (!response.ok) {
                throw new Error('Failed to fetch attendance data');
            }

            const data = await response.json();
            console.log('✅ Users attendance loaded:', data);
            setUsers(data.users);
        } catch (err) {
            console.error('❌ Error fetching attendance:', err);
            setError('Failed to load attendance data');
        } finally {
            setLoading(false);
        }
    };

    const markAttendance = async (email, status) => {
        try {
            const adminEmail = localStorage.getItem('email');
            
            const response = await fetch('http://localhost:5001/api/attendance/mark', {

                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    date: selectedDate,
                    status,
                    markedBy: adminEmail
                })
            });
            

            if (!response.ok) {
                throw new Error('Failed to mark attendance');
            }await fetchAllUsersAttendance();

            const data = await response.json();
            console.log('✅ Attendance marked:', data);
            
            setSuccess(`Marked ${email} as ${status}`);
            setTimeout(() => setSuccess(''), 3000);

            fetchAllUsersAttendance();
        } catch (err) {
            console.error('❌ Error marking attendance:', err);
            setError('Failed to mark attendance');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'present': return '#4CAF50';
            case 'absent': return '#f44336';
            case 'late': return '#FF9800';
            case 'leave': return '#2196F3';
            default: return '#9E9E9E';
        }
    };

    return (
        <div className="attendance-management">
            <div className="header">
                <h1>📋 Attendance Management</h1>
                <button onClick={() => navigate('/userdashboard')} className="back-btn">
                    ← Back to Dashboard
                </button>
                {isAdmin && (
                    <button
                        style={{
                            background: "#009688",
                            color: "white",
                            padding: "10px 20px",
                            borderRadius: "7px",
                            margin: "5px",
                            fontWeight: "bold",
                            cursor: "pointer"
                        }}
                        onClick={() => navigate("/admin-master-calendar")}>
                        View Master Calendar
                    </button>
                )}
            </div>

            <div className="date-selector">
                <label>Select Date:</label>
                <input 
                    type="date" 
                    value={selectedDate} 
                    onChange={handleDateChange}
                    max={new Date().toISOString().split('T')[0]}
                />
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {loading ? (
                <div className="loading">Loading users...</div>
            ) : (
                <div className="users-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id}>
                                    <td>{user.firstname} {user.lastname}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={`role-badge ${user.role}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <span 
                                            className="status-badge"
                                            style={{ backgroundColor: getStatusColor(user.status) }}
                                        >
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="actions">
                                        <button 
                                            className="btn-present"
                                            onClick={() => markAttendance(user.email, 'present')}
                                        >
                                            ✓ Present
                                        </button>
                                        <button 
                                            className="btn-absent"
                                            onClick={() => markAttendance(user.email, 'absent')}
                                        >
                                            ✗ Absent
                                        </button>
                                        <button 
                                            className="btn-late"
                                            onClick={() => markAttendance(user.email, 'late')}
                                        >
                                            ⏰ Late
                                        </button>
                                        <button 
                                            className="btn-leave"
                                            onClick={() => markAttendance(user.email, 'leave')}
                                        >
                                            📅 Leave
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {users.length === 0 && !loading && (
                        <div className="no-users">No users found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AttendanceManagement;
