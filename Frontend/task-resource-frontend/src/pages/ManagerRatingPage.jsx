import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Star, StarIcon, CheckCircle, Clock, User } from 'lucide-react';
import { useToast } from '../components/Toast';

function ManagerRatingPage() {
  const { user } = useContext(AuthContext);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingTasks, setRatingTasks] = useState({});
  const [comments, setComments] = useState({});
  const { showToast } = useToast();

  useEffect(() => {
    fetchCompletedTasks();
  }, []);

  const fetchCompletedTasks = async () => {
    try {
      const response = await api.get('/task-ratings/completed-tasks');
      setCompletedTasks(response.data);
    } catch (error) {
      console.error('Error fetching completed tasks:', error);
      showToast('Failed to fetch completed tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = (taskId, rating) => {
    setRatingTasks(prev => ({
      ...prev,
      [taskId]: rating
    }));
  };

  const handleCommentChange = (taskId, comment) => {
    setComments(prev => ({
      ...prev,
      [taskId]: comment
    }));
  };

  const submitRating = async (task) => {
    const rating = ratingTasks[task.taskId];
    if (!rating || rating < 1 || rating > 10) {
      showToast('Please select a rating between 1 and 10', 'error');
      return;
    }

    try {
      await api.post('/task-ratings', {
        taskId: task.taskId,
        employeeId: task.employeeId,
        rating: rating,
        comments: comments[task.taskId] || ''
      });

      showToast(`Rating submitted successfully for task: ${task.taskTitle}`, 'success');
      
      // Remove the task from the list
      setCompletedTasks(prev => prev.filter(t => t.taskId !== task.taskId));
      
      // Clear the rating and comment for this task
      setRatingTasks(prev => {
        const newRatings = { ...prev };
        delete newRatings[task.taskId];
        return newRatings;
      });
      
      setComments(prev => {
        const newComments = { ...prev };
        delete newComments[task.taskId];
        return newComments;
      });
    } catch (error) {
      console.error('Error submitting rating:', error);
      showToast('Failed to submit rating', 'error');
    }
  };

  const renderStars = (taskId, currentRating) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
          <button
            key={star}
            onClick={() => handleRatingChange(taskId, star)}
            className={`p-1 transition-colors ${
              star <= currentRating
                ? 'text-yellow-400 hover:text-yellow-500'
                : 'text-gray-300 hover:text-gray-400'
            }`}
          >
            <Star size={20} fill={star <= currentRating ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Rate Completed Tasks</h1>
          <div className="text-sm text-gray-600">
            Rate tasks from 1 to 10 based on quality of work
          </div>
        </div>

        {completedTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Tasks to Rate</h3>
            <p className="text-gray-600">All completed tasks have been rated. Check back later for new completed tasks.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {completedTasks.map((task) => (
              <div key={task.taskId} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{task.taskTitle}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <User size={16} className="mr-1" />
                        <span>Employee: {task.employeeName}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock size={16} className="mr-1" />
                        <span>Completed: {new Date(task.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rate the quality of work (1-10):
                    </label>
                    <div className="flex items-center space-x-4">
                      {renderStars(task.taskId, ratingTasks[task.taskId] || 0)}
                      <span className="text-lg font-semibold text-gray-900">
                        {ratingTasks[task.taskId] || 0}/10
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comments (optional):
                    </label>
                    <textarea
                      value={comments[task.taskId] || ''}
                      onChange={(e) => handleCommentChange(task.taskId, e.target.value)}
                      placeholder="Add any comments about the work quality..."
                      className="w-full p-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none h-20"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => submitRating(task)}
                      disabled={!ratingTasks[task.taskId] || ratingTasks[task.taskId] < 1}
                      className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <StarIcon size={20} />
                      Submit Rating
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ManagerRatingPage;

