/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { useNavigate, Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  Users,
  Shield,
  CheckCircle,
  Database,
  Clock,
  TrendingUp,
  Activity
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../contexts/AdminAuthContext';

const UnifiedDashboard = () => {
  const [employeeStats, setEmployeeStats] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showJobPopup, setShowJobPopup] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [salary, setSalary] = useState(0);
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Fetch employee management stats
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const fetchEmployeeStats = async () => {
      try {
        const response = await fetch('http://localhost:5001/employee-stats', {

          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setEmployeeStats(data.data);
        }
      } catch (error) {
        console.error('Error fetching employee stats:', error);
      }
    };

    fetchEmployeeStats();
  }, [isAuthenticated]);

  // Fetch pending requests
  const fetchPendingRequests = async () => {
    try {
      const adminEmail = localStorage.getItem('email');
      const response = await fetch("http://localhost:5001/getemployee/pending", {

        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminemail: adminEmail }),
      });

      if (response.ok) {
        const data = await response.json();
        setPendingRequests(data);
      }
    } catch (error) {
      console.error("Error fetching pending requests:", error);
    }
  };

  // Fetch all employees
  const fetchAllEmployees = async () => {
    try {
      const adminEmail = localStorage.getItem('email');
      const response = await fetch("http://localhost:5001/getemployee/all", {

        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminemail: adminEmail }),
      });

      if (response.ok) {
        const data = await response.json();
        const filteredEmployees = data.filter(employee => employee.email !== adminEmail);
        setAllEmployees(filteredEmployees);
      }
    } catch (error) {
      console.error("Error fetching all employees:", error);
    }
  };

  // Fetch user data
  const fetchUserData = async () => {
    try {
      const adminEmail = localStorage.getItem('email');
      const response = await fetch('http://localhost:5001/employee-stats', {

        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: adminEmail }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  // Load data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchPendingRequests();
      fetchAllEmployees();
      fetchUserData();
    }
  }, [isAuthenticated]);

  // Handle employee approval
  const handleApprove = async (email, job, salary) => {
    try {
      const adminEmail = localStorage.getItem('email');
      const response = await fetch("http://localhost:5001/getemployee/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminemail: adminEmail, email, job, salary }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setPendingRequests((prev) =>
          prev.filter((request) => request.email !== email)
        );
        fetchAllEmployees(); // Refresh employee list
        setShowJobPopup(false);
        setJobTitle('');
        setSalary(0);
      } else {
        alert(data.message || "Failed to approve request.");
      }
    } catch (error) {
      console.error("Error approving request:", error);
      alert("Failed to approve request.");
    }
  };

  // Handle employee rejection
  const handleReject = async (email) => {
    try {
      const adminEmail = localStorage.getItem('email');
      const response = await fetch("http://localhost:5001/getemployee/reject", {

        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminemail: adminEmail, email }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setPendingRequests((prev) =>
          prev.filter((request) => request.email !== email)
        );
      } else {
        alert(data.message || "Failed to reject request.");
      }
    } catch (error) {
      console.error("Error rejecting request:", error);
      alert("Failed to reject request.");
    }
  };

  // Open approval popup
  const openJobPopup = (email) => {
    setSelectedEmployee(email);
    setShowJobPopup(true);
  };

  // Close approval popup
  const closeJobPopup = () => {
    setShowJobPopup(false);
    setJobTitle('');
    setSalary(0);
  };

  // Handle employee deletion
  const handleDeleteEmployee = async (email) => {
    if (!window.confirm(`Are you sure you want to delete ${email}? This action cannot be undone.`)) {
      return;
    }

    try {
      const adminEmail = localStorage.getItem('email');
      const response = await fetch("http://localhost:5001/getemployee/remove", {

        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminemail: adminEmail, email }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        fetchAllEmployees(); // Refresh employee list
      } else {
        alert(data.message || "Failed to delete employee.");
      }
    } catch (error) {
      console.error("Error deleting employee:", error);
      alert("Failed to delete employee.");
    }
  };

  // Fetch CDAC admin stats
  const { data: systemStats, isLoading } = useQuery('systemStats', async () => {
    const response = await fetch('http://localhost:5001/admin/system-stats', {

      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch system stats');
    return response.json();
  }, {
    enabled: isAuthenticated,
    retry: 1
  });

  const StatCard = ({ title, value, icon: Icon, color, change, changeType, subtitle }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
          {change && (
            <p className={`text-sm ${changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
              {changeType === 'positive' ? '+' : ''}{change}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  const RecentActivity = ({ title, items, emptyMessage }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {items && items.length > 0 ? (
        <div className="space-y-3">
          {items.slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700">{item.name || item.email || item.title}</span>
              </div>
              <span className="text-xs text-gray-500">
                {item.date ? formatDistanceToNow(new Date(item.date), { addSuffix: true }) : 'Recently'}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">{emptyMessage}</p>
      )}
    </div>
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 bg-gray-300 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Complete System Management & Analytics</p>
          
          {/* User Profile Section */}
          {userData && (
            <div className="mt-6 bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full overflow-hidden">
                  <img 
                    src={`http://localhost:5001${userData.image}`}
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {userData.firstname} {userData.lastname}
                  </h3>
                  <p className="text-gray-600">{userData.email}</p>
                  <p className="text-sm text-gray-500">
                    {userData.job || 'Not assigned'} • {userData.role}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="mt-6 flex space-x-1 bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'approvals'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pending Requests ({pendingRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('employees')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'employees'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              User Management ({allEmployees.length})
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              System Analytics
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* System Overview Stats */}
        <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">System Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
                  title="Total Users"
                  value={(employeeStats?.totalEmployees || 0) + (systemStats?.stats?.users?.totalUsers || 0)}
              icon={Users}
              color="bg-blue-500"
                  subtitle="All system users"
            />
            <StatCard
                  title="Active Users"
              value={employeeStats?.approvedEmployees || 0}
              icon={CheckCircle}
              color="bg-green-500"
                  subtitle="Approved & active"
            />
            <StatCard
                  title="Pending Requests"
              value={employeeStats?.pendingApproval || 0}
              icon={Clock}
              color="bg-yellow-500"
              subtitle="Awaiting approval"
            />
            <StatCard
                  title="System Admins"
              value={employeeStats?.adminUsers || 0}
              icon={Shield}
              color="bg-purple-500"
                  subtitle="Administrators"
            />
          </div>
        </div>

            {/* Advanced Analytics */}
        <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Advanced Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
                  title="Voice Embeddings"
                  value={systemStats?.stats?.embeddings?.totalEmbeddings || 0}
                  icon={Database}
              color="bg-indigo-500"
                  subtitle="Stored embeddings"
            />
            <StatCard
                  title="Auth Attempts"
                  value={systemStats?.stats?.auth?.totalLogs || 0}
              icon={Activity}
              color="bg-orange-500"
                  subtitle="Authentication logs"
            />
            <StatCard
              title="Success Rate"
                  value={`${systemStats?.stats?.auth?.successRate || 0}%`}
              icon={TrendingUp}
              color="bg-green-500"
                  subtitle="Auth success rate"
                />
                <StatCard
                  title="System Health"
                  value="98%"
                  icon={Shield}
                  color="bg-teal-500"
                  subtitle="Overall system status"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity
                title="Recent Users"
            items={employeeStats?.recentEmployees || []}
                emptyMessage="No recent user activity"
          />
          <RecentActivity
                title="System Activity"
                items={systemStats?.stats?.auth?.recentLogs || []}
                emptyMessage="No recent system activity"
              />
            </div>
          </>
        )}

        {/* Pending Requests Tab */}
        {activeTab === 'approvals' && (
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Pending Requests</h2>
              <button
                onClick={fetchPendingRequests}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Refresh
              </button>
            </div>
            
            {pendingRequests.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending requests</h3>
                <p className="text-gray-500">All employee requests have been processed.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingRequests.map((request) => (
                      <tr key={request.email} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <img
                           src={`http://localhost:5001${request.image}`}

                            alt={`Profile of ${request.firstname}`}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {request.firstname} {request.lastname}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {request.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {request.phone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => openJobPopup(request.email)}
                            className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(request.email)}
                            className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-colors"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* User Management Tab */}
        {activeTab === 'employees' && (
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
              <button
                onClick={fetchAllEmployees}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Refresh
              </button>
            </div>
            
            {allEmployees.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
                <p className="text-gray-500">No employees have been registered yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date of Joining</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {allEmployees.map((employee) => (
                      <tr key={employee.email} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <img
                            src={`http://localhost:5001${employee.image}`}
                            alt={`Profile of ${employee.firstname}`}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {employee.firstname} {employee.lastname}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {employee.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            employee.role === 'admin' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {employee.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {employee.job || 'Not assigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            employee.isApproved 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {employee.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {employee.dateOfJoining || 'Not available'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => openJobPopup(employee.email)}
                            className="bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600 transition-colors text-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteEmployee(employee.email)}
                            className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-colors text-xs"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* System Analytics Tab */}
        {activeTab === 'analytics' && (
          <>
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">System Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Voice Embeddings"
                  value={systemStats?.stats?.embeddings?.totalEmbeddings || 0}
                  icon={Database}
                  color="bg-indigo-500"
                  subtitle="Stored embeddings"
                />
                <StatCard
                  title="Auth Attempts"
                  value={systemStats?.stats?.auth?.totalLogs || 0}
                  icon={Activity}
                  color="bg-orange-500"
                  subtitle="Authentication logs"
                />
                <StatCard
                  title="Success Rate"
                  value={`${systemStats?.stats?.auth?.successRate || 0}%`}
                  icon={TrendingUp}
                  color="bg-green-500"
                  subtitle="Auth success rate"
                />
                <StatCard
                  title="System Health"
                  value="98%"
                  icon={Shield}
                  color="bg-teal-500"
                  subtitle="Overall system status"
          />
        </div>
            </div>

            {/* Advanced Management Features */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Management Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                  to="/admin/embedding-stats"
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-3">
                    <Database className="h-6 w-6 text-teal-500" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Voice Analytics</h3>
                      <p className="text-sm text-gray-600">View voice embedding statistics</p>
                    </div>
                  </div>
                </Link>
                <Link
                  to="/admin/auth-logs"
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-3">
                    <Activity className="h-6 w-6 text-orange-500" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Auth Logs</h3>
                      <p className="text-sm text-gray-600">Monitor authentication activity</p>
                    </div>
                  </div>
                </Link>
                <Link
                  to="/admin/liveness-logs"
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-6 w-6 text-indigo-500" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Liveness Logs</h3>
                      <p className="text-sm text-gray-600">View liveness detection logs</p>
                    </div>
                  </div>
                </Link>
                <Link
                  to="/admin/airflow-jobs"
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-3">
                    <Clock className="h-6 w-6 text-red-500" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Background Jobs</h3>
                      <p className="text-sm text-gray-600">Monitor system jobs</p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </>
        )}


        {/* Approval Popup */}
        {showJobPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={closeJobPopup}>
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Approve Employee</h2>
                <button
                  onClick={closeJobPopup}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Email:</strong> {selectedEmployee}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter job title"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Starting Salary
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Enter starting salary"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={closeJobPopup}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleApprove(selectedEmployee, jobTitle, salary)}
                  className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                >
                  Approve
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// PropTypes for components
const StatCard = ({ title, value, icon: Icon, color, change, changeType, subtitle }) => (
  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        {change && (
          <p className={`text-sm ${changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
            {changeType === 'positive' ? '+' : ''}{change}
          </p>
        )}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  </div>
);

const RecentActivity = ({ title, items, emptyMessage }) => (
  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
    {items && items.length > 0 ? (
      <div className="space-y-3">
        {items.slice(0, 5).map((item, index) => (
          <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">{item.name || item.email || item.title}</span>
            </div>
            <span className="text-xs text-gray-500">
              {item.date ? formatDistanceToNow(new Date(item.date), { addSuffix: true }) : 'Recently'}
            </span>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-gray-500 text-sm">{emptyMessage}</p>
    )}
  </div>
);

// PropTypes
StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.elementType.isRequired,
  color: PropTypes.string.isRequired,
  change: PropTypes.string,
  changeType: PropTypes.string,
  subtitle: PropTypes.string
};

RecentActivity.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.array,
  emptyMessage: PropTypes.string.isRequired
};

export default UnifiedDashboard;
