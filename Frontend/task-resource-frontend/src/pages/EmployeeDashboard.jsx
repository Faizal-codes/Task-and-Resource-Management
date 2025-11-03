import { useState, useEffect, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';

function EmployeeDashboard() {
  const { logout, token } = useContext(AuthContext); // Assuming token is provided by AuthContext
  const [tasks, setTasks] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({ taskId: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch the current user to get userId
      const meResponse = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userId = meResponse.data.id;

      // Fetch tasks assigned to the employee
      const tasksRes = await api.get('/tasks', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const filteredTasks = tasksRes.data.filter((task) => task.assigneeId === userId);
      setTasks(filteredTasks);

      // Fetch comments for the first task if tasks exist
      if (filteredTasks.length > 0) {
        const commentsRes = await api.get(`/comments/${filteredTasks[0].id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setComments(commentsRes.data);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message;
      setError(errorMessage);
      console.error('Fetch error:', errorMessage);
      // Only logout on 401 Unauthorized (token expired or invalid)
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus }, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status');
      console.error('Update error:', err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.taskId || !newComment.message.trim()) {
      setError('Please select a task and enter a comment');
      return;
    }
    try {
      await api.post(
        '/comments',
        { ...newComment, taskId: parseInt(newComment.taskId) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewComment({ taskId: newComment.taskId, message: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
      console.error('Comment error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-700">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Employee Dashboard</h1>
          <button
            onClick={logout}
            className="bg-red-600 text-white p-2 rounded hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">My Tasks</h2>
          {tasks.length === 0 ? (
            <p className="text-gray-600">No tasks assigned.</p>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="p-4 mb-4 border rounded">
                    <h3 className="font-semibold">{task.title}</h3>
                    <p>{task.description}</p>
                    <div className="text-sm text-gray-500">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}</div>
                <div className="flex items-center gap-2 mt-2">
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                    className="p-2 border rounded flex-grow"
                  >
                    <option value="ToDo">To Do</option>
                    <option value="InProgress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                  <button
                    onClick={() => handleUpdateTaskStatus(task.id, 'Done')}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition flex items-center"
                  >
                    Complete
                  </button>
                </div>
                <div className="mt-2">
                  <h4 className="font-semibold">Comments</h4>
                  <ul className="space-y-2">
                    {comments
                      .filter((comment) => comment.taskId === task.id)
                      .map((comment) => (
                        <li key={comment.id} className="py-1 border-b pb-2">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-medium text-sm text-blue-600">{comment.authorName || 'Unknown User'}</span>
                            <span className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</span>
                          </div>
                          <p>{comment.message}</p>
                        </li>
                      ))}
                  </ul>
                  <form onSubmit={handleAddComment} className="mt-2 space-y-2">
                    <input
                      type="hidden"
                      value={task.id}
                      onChange={(e) =>
                        setNewComment({ ...newComment, taskId: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Add a comment"
                      value={newComment.message}
                      onChange={(e) =>
                        setNewComment({ ...newComment, message: e.target.value })
                      }
                      className="w-full p-2 border rounded"
                      required
                    />
                    <button
                      type="submit"
                      className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 transition"
                    >
                      Add Comment
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;