import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { BarChart3, TrendingUp, Users, Award, Star } from 'lucide-react';

function AdminReportsPage() {
  const { user } = useContext(AuthContext);
  const [companySummary, setCompanySummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanySummary();
  }, []);

  const fetchCompanySummary = async () => {
    try {
      const response = await api.get('/task-ratings/company-summary');
      setCompanySummary(response.data);
    } catch (error) {
      console.error('Error fetching company summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 8) return 'text-green-600';
    if (rating >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingBgColor = (rating) => {
    if (rating >= 8) return 'bg-green-100';
    if (rating >= 6) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Company Performance Reports</h1>
          <div className="text-sm text-gray-600">
            Employee performance analytics and ratings
          </div>
        </div>

        {/* Company Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Company Average Rating</p>
                <p className={`text-3xl font-bold ${getRatingColor(companySummary?.companyAverageRating || 0)}`}>
                  {companySummary?.companyAverageRating?.toFixed(1) || '0.0'}
                </p>
                <p className="text-sm text-gray-500">out of 10</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Employees</p>
                <p className="text-3xl font-bold text-gray-900">{companySummary?.totalEmployees || 0}</p>
                <p className="text-sm text-gray-500">with ratings</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Ratings</p>
                <p className="text-3xl font-bold text-gray-900">{companySummary?.totalRatings || 0}</p>
                <p className="text-sm text-gray-500">task ratings</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Employee Performance Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
            Employee Performance Rankings
          </h2>
          
          {companySummary?.employeeRatings?.length === 0 ? (
            <div className="text-center py-8">
              <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Ratings Available</h3>
              <p className="text-gray-600">No employee ratings have been submitted yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                    <th className="px-6 py-4 text-left">Rank</th>
                    <th className="px-6 py-4 text-left">Employee Name</th>
                    <th className="px-6 py-4 text-left">Average Rating</th>
                    <th className="px-6 py-4 text-left">Total Ratings</th>
                    <th className="px-6 py-4 text-left">Total Tasks</th>
                    <th className="px-6 py-4 text-left">Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {companySummary?.employeeRatings?.map((employee, index) => (
                    <tr
                      key={employee.employeeId}
                      className="border-b hover:bg-gray-50 transition-colors duration-200 even:bg-gray-50/50"
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 font-semibold">
                        #{index + 1}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                        {employee.employeeName}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" />
                          <span className={`font-semibold ${getRatingColor(employee.averageRating)}`}>
                            {employee.averageRating.toFixed(1)}
                          </span>
                          <span className="text-gray-500 ml-1">/10</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {employee.totalRatings}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {employee.totalTasks}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRatingBgColor(employee.averageRating)} ${getRatingColor(employee.averageRating)}`}>
                          {employee.averageRating >= 8 ? 'Excellent' : 
                           employee.averageRating >= 6 ? 'Good' : 'Needs Improvement'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Performance Insights */}
        {companySummary?.employeeRatings?.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-6">Performance Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Top Performers</h3>
                <p className="text-blue-700 text-sm">
                  {companySummary.employeeRatings.filter(e => e.averageRating >= 8).length} employees 
                  have an average rating of 8.0 or higher, indicating excellent work quality.
                </p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-900 mb-2">Areas for Improvement</h3>
                <p className="text-yellow-700 text-sm">
                  {companySummary.employeeRatings.filter(e => e.averageRating < 6).length} employees 
                  have ratings below 6.0 and may benefit from additional support or training.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminReportsPage;

