import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Bell, Send, Plus, Eye, EyeOff, Filter } from 'lucide-react';

function ManagerNotificationsPage() {
  const { user, token } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all'); // all, sent, received
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'ProjectUpdate',
    receiverId: '',
    projectId: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const [notificationsRes, usersRes, projectsRes] = await Promise.all([
        api.get(`/notifications?filter=${filter === 'all' ? '' : filter}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        api.get('/users', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        api.get('/projects', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      console.log('Fetched Notifications:', notificationsRes.data);
      console.log('Fetched Users:', usersRes.data);
      setNotifications(notificationsRes.data || []);
      // Filter admins from users (handle both numeric and string roles)
      setAdmins((usersRes.data || []).filter(u => u.role === 0 || u.role === 'Admin'));
      setProjects(projectsRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!newNotification.title.trim() || !newNotification.message.trim() || !newNotification.receiverId) return;

    try {
      await api.post('/notifications', {
        ...newNotification,
        receiverId: parseInt(newNotification.receiverId),
        projectId: newNotification.projectId ? parseInt(newNotification.projectId) : null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNewNotification({
        title: '',
        message: '',
        type: 'ProjectUpdate',
        receiverId: '',
        projectId: ''
      });
      setShowModal(false);
      await fetchData();
    } catch (err) {
      console.error('Error sending notification:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchData();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchData();
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'ProjectUpdate': return 'bg-blue-100 text-blue-800';
      case 'TaskAssignment': return 'bg-green-100 text-green-800';
      case 'ResourceAllocation': return 'bg-purple-100 text-purple-800';
      case 'General': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Unread': return 'bg-red-100 text-red-800';
      case 'Read': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-600" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="p-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Notifications</option>
                <option value="sent">Sent</option>
                <option value="received">Received</option>
              </select>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
            >
              <Plus size={20} />
              Send Notification
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {filter === 'all' ? 'All Notifications' : 
               filter === 'sent' ? 'Sent Notifications' : 'Received Notifications'}
            </h3>
            {filter === 'received' && notifications.some(n => n.status === 'Unread') && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Eye size={16} />
                Mark All as Read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Bell size={48} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Notifications</h3>
              <p>
                {filter === 'all' ? 'No notifications found.' :
                 filter === 'sent' ? 'You haven\'t sent any notifications yet.' :
                 'You don\'t have any received notifications.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    notification.status === 'Unread' 
                      ? 'border-blue-200 bg-blue-50' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(notification.type)}`}>
                          {notification.type}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(notification.status)}`}>
                          {notification.status}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-2">{notification.message}</p>
                      <div className="text-sm text-gray-500">
                        <div className="flex items-center gap-4">
                          <span>
                            <strong>From:</strong> {notification.senderName}
                          </span>
                          <span>
                            <strong>To:</strong> {notification.receiverName}
                          </span>
                          {notification.projectName && (
                            <span>
                              <strong>Project:</strong> {notification.projectName}
                            </span>
                          )}
                          <span>
                            <strong>Sent:</strong> {new Date(notification.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    {notification.status === 'Unread' && filter === 'received' && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="flex items-center gap-1 px-3 py-1 text-blue-600 hover:text-blue-800 transition-colors text-sm"
                      >
                        <Eye size={14} />
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Send Notification Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in p-4 sm:p-6">
          <div className="bg-white rounded-xl p-6 sm:p-8 w-full max-w-lg sm:max-w-xl md:max-w-2xl transform transition-all duration-300 scale-95 animate-slide-up max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-green-500 scrollbar-track-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Send Notification</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
              >
                Close
              </button>
            </div>
            
            <form onSubmit={handleSendNotification} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                <input
                  id="title"
                  type="text"
                  placeholder="Enter notification title"
                  value={newNotification.title}
                  onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                <textarea
                  id="message"
                  placeholder="Enter notification message"
                  value={newNotification.message}
                  onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none h-24"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
                  <select
                    id="type"
                    value={newNotification.type}
                    onChange={(e) => setNewNotification({ ...newNotification, type: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  >
                    <option value="ProjectUpdate">Project Update</option>
                    <option value="TaskAssignment">Task Assignment</option>
                    <option value="ResourceAllocation">Resource Allocation</option>
                    <option value="General">General</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="receiver" className="block text-sm font-medium text-gray-700">Send To Admin</label>
                  <select
                    id="receiver"
                    value={newNotification.receiverId}
                    onChange={(e) => setNewNotification({ ...newNotification, receiverId: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                    required
                  >
                    <option value="">Select an Admin</option>
                    {admins.map(admin => (
                      <option key={admin.id} value={admin.id}>
                        {admin.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="project" className="block text-sm font-medium text-gray-700">Related Project (Optional)</label>
                <select
                  id="project"
                  value={newNotification.projectId}
                  onChange={(e) => setNewNotification({ ...newNotification, projectId: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                >
                  <option value="">Select a Project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  <Send size={20} />
                  Send Notification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagerNotificationsPage;
