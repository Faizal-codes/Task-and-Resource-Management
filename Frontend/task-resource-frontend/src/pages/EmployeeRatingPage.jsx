import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Star, MessageSquare, Calendar, User, AlertCircle, CheckCircle } from 'lucide-react';

function EmployeeRatingsPage() {
  const { user } = useContext(AuthContext);
  const [ratings, setRatings] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRatingsAndTasks();
  }, [user?.id]);

  const fetchRatingsAndTasks = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);

      const [ratingsRes, tasksRes] = await Promise.all([
        api.get(`/task-ratings/employee/${user.id}`).catch(() => ({ data: [] })),
        api.get('/tasks').catch(() => ({ data: [] }))
      ]);

      setRatings(ratingsRes.data || []);
      setTasks(tasksRes.data || []);
    } catch (err) {
      console.error('Error fetching ratings/tasks:', err);
      setError('Failed to load ratings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Merge rating with task details
  const enrichedRatings = ratings.map(rating => {
    const task = tasks.find(t => t.id === rating.taskId) || {};
    return { ...rating, task };
  });

  const getRatingColor = (rating) => {
    if (rating >= 8) return 'text-green-600 bg-green-100';
    if (rating >= 6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': return 'bg-green-100 text-green-800';
      case 'InProgress': return 'bg-yellow-100 text-yellow-800';
      case 'ToDo': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Ratings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-6">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Performance Ratings</h1>
            <p className="text-gray-600 mt-1">Feedback and ratings from managers on completed tasks</p>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Star size={20} className="text-yellow-500" />
            <span className="text-sm">Total Ratings: {ratings.length}</span>
          </div>
        </div>

        {ratings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Star size={64} className="mx-auto text-gray-300 mb-6" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">No Ratings Yet</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              You haven't received any performance ratings yet. Complete tasks to get feedback from your manager!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {enrichedRatings.map((rating, index) => (
              <div
                key={rating.id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300 border border-gray-100"
              >
                {/* Header: Rating + Manager */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-black font-bold text-lg ${getRatingColor(rating.rating)}`}>
                      {rating.rating}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Star size={18} className="text-yellow-500" fill="currentColor" />
                        {rating.rating}/10
                      </h3>
                      <p className="text-sm text-gray-600">
                        Rated by <span className="font-medium text-gray-900">{rating.managerName}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <p>{new Date(rating.createdAt).toLocaleDateString()}</p>
                    <p>{new Date(rating.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>

                {/* Task Card */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-5 mb-4 border border-blue-100">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">{rating.task?.title || 'Unknown Task'}</h4>
                    <div className="flex gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(rating.task?.priority)}`}>
                        {rating.task?.priority || 'N/A'}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(rating.task?.status)}`}>
                        {rating.task?.status || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-3">{rating.task?.description || 'No description available.'}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Due: {rating.task?.dueDate ? new Date(rating.task.dueDate).toLocaleDateString() : 'No due date'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User size={16} />
                      <span>Assigned to: {rating.task?.assigneeName || 'You'}</span>
                    </div>
                    {rating.task?.resourceNames && (
                      <div className="flex items-center gap-2">
                        <CheckCircle size={16} />
                        <span>Resources: {rating.task.resourceNames}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manager's Comment */}
                {rating.comments ? (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start gap-3">
                      <MessageSquare size={18} className="text-gray-500 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 mb-1">Manager's Feedback</p>
                        <p className="text-gray-700 italic">"{rating.comments}"</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 text-center text-gray-500">
                    <MessageSquare size={18} className="mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">No comments provided.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployeeRatingsPage;