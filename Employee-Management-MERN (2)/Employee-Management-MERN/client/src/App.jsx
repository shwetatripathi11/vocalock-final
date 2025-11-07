// import React from 'react'
import NavBar from './pages/Navbar/NavBar'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

import { QueryClient, QueryClientProvider } from 'react-query'
import { AuthProvider } from './contexts/AdminAuthContext'
import './App.css'

//import AddSalary from './pages/AddSalary';

import Login from './pages/Login/Login'
import Signup from './pages/Signup/Signup'
import WaitingApproval from './pages/Waiting/WaitingApproval'
import UserDashboard from "./pages/UserDashboard.jsx";
import AttendanceManagement from './pages/AttendanceManagement/AttendanceManagement'; 
import Edit from './pages/Edit/Edit'
import Reset from './pages/Reset Password/Reset'
import Leavereq from './pages/LeaveReq/leavereq'
import AdminDashboard from './pages/AdminDashboard';
import AdminMasterCalendar from './pages/AdminMasterCalendar';
import ManageEmployees from './pages/ManageEmployees';
import ManageSalaries from './pages/ManageSalaries';
import ApproveRequests from './pages/ApproveRequests';
import Home from './pages/Home/Home';
// ...other imports


// CDAC Admin imports
//import AdminLogin from './pages/admin-cdac/Login'
//import UnifiedDashboard from './pages/admin-cdac/UnifiedDashboard'
//import AdminUsers from './pages/admin-cdac/Users'
//import AdminAirflowJobs from './pages/admin-cdac/AirflowJobs'
//import AdminAuthLogs from './pages/admin-cdac/AuthLogs'
//import AdminEmbeddingStats from './pages/admin-cdac/EmbeddingStats'
//import AdminLivenessLogs from './pages/admin-cdac/LivenessLogs'  

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})


function App () {
 
  return (
    <QueryClientProvider client={queryClient}>
      
        <Router>
         <AuthProvider>
          <NavBar/>
          <Routes>
          {/* USER Dashboard */}

          <Route path="/home" element={<Home />} />

          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path='/signup' element={<Signup/>} />
          <Route path="/userdashboard" element={<ProtectedUser><UserDashboard /></ProtectedUser>} />
          <Route path="/attendance-management" element={<AttendanceManagement />} /> 
          <Route path="/admin-dashboard" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
          <Route path='/waiting-approval' element={<WaitingApproval/>} />
          <Route path='/edit-information' element={<Edit/>} />

         


          <Route path='/leave-req' element={<Leavereq/>} />
          <Route path='/reset-password' element={<Reset />} />

          {/*<Route path='/admin/dashboard' element={<UserDashboard/>} />*/}
          <Route path="/admin-master-calendar" element={<AdminMasterCalendar />} />
          <Route path="/manage-employees" element={<ManageEmployees />} />
          <Route path="/manage-salaries" element={<ManageSalaries />} />
        <Route path="/approve-requests" element={<ApproveRequests />} />
        <Route path="*" element={<div>Route fallback hit!</div>} />

          {/* CDAC Admin Routes */}
          {/*<Route path='/admin/login' element={<AdminLogin/>} />*/}
          
          {/*<Route path='/admin/users' element={<AdminUsers/>} />
          <Route path='/admin/airflow-jobs' element={<AdminAirflowJobs/>} />
          <Route path='/admin/auth-logs' element={<AdminAuthLogs/>} />
          <Route path='/admin/embedding-stats' element={<AdminEmbeddingStats/>} />
          <Route path='/admin/liveness-logs' element={<AdminLivenessLogs/>} /> */}
          
          </Routes>
          </AuthProvider>
        </Router>
      
    </QueryClientProvider>
  )
}
import PropTypes from "prop-types";
ProtectedAdmin.propTypes = { children: PropTypes.node };
ProtectedUser.propTypes = { children: PropTypes.node };

function ProtectedAdmin({ children }) {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  return user && user.role === "admin" ? children : <Navigate to="/login" />;
}
function ProtectedUser({ children }) {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  return user && (user.role === "employee" || user.role === "user") ? children : <Navigate to="/login" />;
}

export default App;