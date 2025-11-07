import { } from 'react';
import { useQuery } from 'react-query';
import { statsAPI } from '../../services/adminApi';
import {
  Users,
  Shield,
  BarChart3,
  CheckCircle,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const Dashboard = () => {
  const { data: systemStats, isLoading, error } = useQuery('systemStats', statsAPI.getSystemStats, {
    onSuccess: (data) => {
      console.log('✅ Dashboard data received:', data);
    },
    onError: (error) => {
      console.error('❌ Dashboard error:', error);
    }
  });

  // Debug logging
  console.log('🔍 Dashboard render:', { 
    isLoading, 
    error, 
    systemStats, 
    token: localStorage.getItem('token') 
  });

  const stats = systemStats?.data?.stats || {};

  const StatCard = ({ title, value, icon: Icon, color, change, changeType }) => (
    <div className="card">
      <div className="card-content">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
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
    </div>
  );

  const RecentActivityCard = ({ title, items, emptyMessage }) => (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
      </div>
      <div className="card-content">
        {items && items.length > 0 ? (
          <div className="space-y-3">
            {items.slice(0, 5).map((item, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {item.name || item.userEmail || item.jobName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : 
                     item.triggeredAt ? formatDistanceToNow(new Date(item.triggeredAt), { addSuffix: true }) : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">{emptyMessage}</p>
        )}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of your VocaLock voice authentication system</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.users?.totalUsers || 0}
          icon={Users}
          color="bg-blue-500"
          change={stats.users?.activeUsers || 0}
          changeType="positive"
        />
        <StatCard
          title="Active Users"
          value={stats.users?.activeUsers || 0}
          icon={CheckCircle}
          color="bg-green-500"
        />
        <StatCard
          title="Total Embeddings"
          value={stats.embeddings?.totalEmbeddings || 0}
          icon={BarChart3}
          color="bg-purple-500"
        />
        <StatCard
          title="Auth Success Rate"
          value={stats.auth?.successRate ? `${stats.auth.successRate}%` : '0%'}
          icon={Shield}
          color="bg-indigo-500"
        />
      </div>

      {/* Additional stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Authentication Logs</p>
              <p className="text-2xl font-bold text-gray-900">{stats.auth?.totalLogs || 0}</p>
              <div className="mt-2 flex justify-center space-x-4 text-sm">
                <span className="text-green-600">{stats.auth?.successCount || 0} success</span>
                <span className="text-red-600">{stats.auth?.failCount || 0} failed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Liveness Attempts</p>
              <p className="text-2xl font-bold text-gray-900">{stats.liveness?.totalAttempts || 0}</p>
              <div className="mt-2 flex justify-center space-x-4 text-sm">
                <span className="text-green-600">{stats.liveness?.passCount || 0} passed</span>
                <span className="text-red-600">{stats.liveness?.failCount || 0} failed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Airflow Jobs</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.airflow?.totalJobs || 0}
              </p>
              <div className="mt-2 flex justify-center space-x-4 text-sm">
                <span className="text-blue-600">{stats.airflow?.runningJobs || 0} running</span>
                <span className="text-green-600">{stats.airflow?.completedJobs || 0} completed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivityCard
          title="Recent Users"
          items={stats.users?.recentUsers || []}
          emptyMessage="No recent user activity"
        />
        <RecentActivityCard
          title="Recent Auth Logs"
          items={stats.auth?.recentAuthLogs || []}
          emptyMessage="No recent authentication activity"
        />
      </div>

      {/* System health */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">System Health</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm font-medium text-gray-900">Database</p>
              <p className="text-xs text-gray-500">Connected</p>
            </div>
            <div className="text-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm font-medium text-gray-900">API Server</p>
              <p className="text-xs text-gray-500">Running</p>
            </div>
            <div className="text-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm font-medium text-gray-900">Authentication</p>
              <p className="text-xs text-gray-500">Active</p>
            </div>
            <div className="text-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm font-medium text-gray-900">Voice Processing</p>
              <p className="text-xs text-gray-500">Ready</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;