import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { MessageSquare, Send, Plus } from 'lucide-react';

function CommentsPage() {
  const { user, token } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [comments, setComments] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newComment, setNewComment] = useState({ message: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch tasks assigned to the employee
      const tasksRes = await api.get('/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const myTasks = tasksRes.data.filter(task => task.assigneeId === user?.id);
      setTasks(myTasks);

      // If there are tasks, load comments for the first task by default
      if (myTasks.length > 0 && !selectedTask) {
        setSelectedTask(myTasks[0]);
        await fetchComments(myTasks[0].id);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (taskId) => {
    try {
      const commentsRes = await api.get(`/comments/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComments(commentsRes.data || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
      setComments([]);
    }
  };

  const handleTaskSelect = async (task) => {
    setSelectedTask(task);
    await fetchComments(task.id);
    setNewComment({ message: '' });
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.message.trim() || !selectedTask) return;

    try {
      await api.post('/comments', {
        taskId: selectedTask.id,
        message: newComment.message.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setNewComment({ message: '' });
      await fetchComments(selectedTask.id);
    } catch (err) {
      console.error('Error adding comment:', err);
    }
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
      case 'ToDo': return 'bg-gray-100 text-gray-800';
      case 'InProgress': return 'bg-yellow-100 text-yellow-800';
      case 'Done': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Comments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Task Comments</h1>
          <div className="flex items-center gap-2 text-gray-600">
            <MessageSquare size={20} />
            <span>Communicate with your team</span>
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <MessageSquare size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Tasks Assigned</h3>
            <p className="text-gray-600">You don't have any tasks assigned yet. Contact your manager for task assignments.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Task Selection */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">My Tasks</h3>
                <div className="space-y-3">
                  {tasks.map(task => (
                    <div
                      key={task.id}
                      onClick={() => handleTaskSelect(task)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        selectedTask?.id === task.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-900">{task.title}</h4>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                            {task.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                      <div className="text-xs text-gray-500">
                        Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-6">
                {selectedTask ? (
                  <>
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{selectedTask.title}</h3>
                        <p className="text-sm text-gray-600">Project ID: {selectedTask.projectId}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(selectedTask.priority)}`}>
                          {selectedTask.priority}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedTask.status)}`}>
                          {selectedTask.status}
                        </span>
                      </div>
                    </div>

                    {/* Comments List */}
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Comments ({comments.length})</h4>
                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {comments.length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                            <MessageSquare size={32} className="mx-auto mb-2 text-gray-400" />
                            <p>No comments yet.</p>
                          </div>
                        ) : (
                          comments.map(comment => (
                            <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                                    {comment.authorName ? comment.authorName.charAt(0).toUpperCase() : 'U'}
                                  </div>
                                  <span className="font-medium text-gray-900">
                                    {comment.authorName || 'Unknown User'}
                                  </span>
                                </div>
                                <span className="text-xs text-gray-500">
                                  {new Date(comment.timestamp).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-gray-700">{comment.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Add Comment Form */}
                    <form onSubmit={handleAddComment} className="space-y-4">
                      <div>
                        <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                          Add a comment
                        </label>
                        <textarea
                          id="comment"
                          value={newComment.message}
                          onChange={(e) => setNewComment({ message: e.target.value })}
                          placeholder="Share your thoughts, ask questions, or provide updates..."
                          className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none h-24"
                          required
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                          <Send size={16} />
                          Post Comment
                        </button>
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare size={48} className="mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Task</h3>
                    <p>Choose a task from the left panel to view and add comments.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentsPage;
