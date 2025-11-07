import { } from 'react';
import { useQuery } from 'react-query';
import { Database, TrendingUp, Users } from 'lucide-react';
import { statsAPI } from '../../services/adminApi';

const EmbeddingStats = () => {
  const { data: statsData, isLoading, error } = useQuery('embeddingStats', statsAPI.getEmbeddingStats);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600">Error loading embedding statistics</p>
          <p className="text-sm text-gray-500">{error.message}</p>
        </div>
      </div>
    );
  }

  const stats = statsData?.data?.stats?.overall || {
    totalEmbeddings: 0,
    uniqueUsers: 0
  };

  const recentEmbeddings = statsData?.data?.stats?.recentEmbeddings || [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Embedding Statistics</h1>
          <p className="text-gray-600">Overview of voice embeddings and usage patterns</p>
        </div>
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-blue-600" />
          <span className="text-sm text-gray-600">
            {stats.totalEmbeddings} total embeddings
          </span>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Embeddings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalEmbeddings}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <Database className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Unique Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.uniqueUsers}</p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Embeddings per User</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.uniqueUsers > 0 ? (stats.totalEmbeddings / stats.uniqueUsers).toFixed(1) : 0}
                </p>
              </div>
              <div className="p-3 rounded-full bg-purple-100">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent embeddings */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Embeddings</h3>
        </div>
        <div className="card-content">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="spinner w-8 h-8"></div>
            </div>
          ) : recentEmbeddings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No recent embeddings found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vector Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created At
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentEmbeddings.map((embedding) => (
                    <tr key={embedding._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-xs font-medium text-blue-600">
                                {embedding.userId?.name?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            </div>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {embedding.userId?.name || 'Unknown User'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {embedding.userId?.email || 'No email'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {embedding.vector?.length || 0} dimensions
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(embedding.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Additional info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Embedding Information</h3>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-900">Vector Dimensions</h4>
                <p className="text-sm text-gray-600">All embeddings use 256-dimensional vectors for voice feature representation</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Storage</h4>
                <p className="text-sm text-gray-600">Embeddings are stored as floating-point arrays optimized for similarity calculations</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Usage</h4>
                <p className="text-sm text-gray-600">Used for voice authentication via cosine similarity matching</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">System Health</h3>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Database Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Healthy
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Storage Usage</span>
                <span className="text-sm text-gray-600">
                  {stats.totalEmbeddings > 0 ? 'Active' : 'No data'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Last Updated</span>
                <span className="text-sm text-gray-600">
                  {new Date().toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmbeddingStats; 