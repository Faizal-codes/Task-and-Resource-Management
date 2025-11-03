import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Search, Filter, Download, Trash2, X, Brain } from 'lucide-react';
import { useToast } from '../components/Toast';

function TasksPage() {
  const { token, user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [resources, setResources] = useState([]);
  const [allocatedResourceIds, setAllocatedResourceIds] = useState([]); // NEW
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [form, setForm] = useState({ 
    projectId: 0, 
    title: '', 
    description: '', 
    assigneeId: null, 
    priority: 'Low', 
    status: 'ToDo', 
    dueDate: '',
    resourceIds: []
  });
  const [smartAssignLoading, setSmartAssignLoading] = useState(false);
  const [smartRecommendation, setSmartRecommendation] = useState(null);
  const { showToast } = useToast();

  const fetchAll = async () => {
    try {
      const [tRes, pRes, uRes, rRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/projects'),
        api.get('/users/employees').catch(() => ({ data: [] })),
        api.get('/resources').catch(() => ({ data: [] })),
      ]);
      // console.log(tRes);
      setTasks(tRes.data || []);
      setProjects(pRes.data || []);
      // filter employees
      setEmployees((uRes.data || []).filter(u => u.role === 2));
      // filter available resources
      setResources((rRes.data || []).filter(r => r.availabilityStatus === 'Available'));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchTerm, statusFilter, priorityFilter]);

  // NEW: Fetch allocated resources when assignee changes
  useEffect(() => {
    if (form.assigneeId) {
      fetchAllocatedResources();
    } else {
      setAllocatedResourceIds([]);
    }
  }, [form.assigneeId]);

  const fetchAllocatedResources = async () => {
    if (!form.assigneeId) return;
    try {
      const res = await api.get(`/tasks/resources/allocated?assigneeId=${form.assigneeId}`);
      console.log(res.data)
      setAllocatedResourceIds(res.data || []);
    } catch (err) {
      console.error("Failed to fetch allocated resources", err);
      setAllocatedResourceIds([]);
    }
  };

  const filterTasks = () => {
    let filtered = tasks;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (task.assigneeName && task.assigneeName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }

    setFilteredTasks(filtered);
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Title', 'Project', 'Assignee', 'Priority', 'Status', 'Due Date'];
    const csvContent = [
      headers.join(','),
      ...filteredTasks.map(task => [
        task.id,
        `"${task.title}"`,
        `"${projects.find(p => p.id === task.projectId)?.name || task.projectId}"`,
        `"${task.assigneeName || '-'}"`,
        task.priority,
        task.status,
        task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `tasks_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSmartAssign = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      showToast('Please fill in task title and description to use Smart Assign', 'error');
      return;
    }

    setSmartAssignLoading(true);
    try {
      const response = await api.post('/smart-assignment/recommend-employee', {
        projectTitle: form.title,
        projectDescription: form.description
      });

      // console.log('Smart assignment response:', response.data);
      
      setSmartRecommendation(response.data);
      showToast('Smart assignment recommendation received!', 'success');
    } catch (err) {
      console.error('Error getting smart assignment:', err);
      showToast('Failed to get smart assignment recommendation', 'error');
    } finally {
      setSmartAssignLoading(false);
    }
  };

  const submitTask = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (form.dueDate) payload.dueDate = new Date(form.dueDate).toISOString();
      await api.post('/tasks', payload);
      await fetchAll();
      setShowModal(false);
      setForm({ projectId: 0, title: '', description: '', assigneeId: null, priority: 'Low', status: 'ToDo', dueDate: '', resourceIds: [] });
      setSmartRecommendation(null); // Reset recommendation
      setAllocatedResourceIds([]); // Reset
    } catch (err) {
      console.error(err);
    }
  };
  
  const openDeleteConfirm = (task) => {
    setTaskToDelete(task);
    setDeleteConfirmOpen(true);
  };
  
  const deleteTask = async () => {
    try {
      await api.delete(`/tasks/${taskToDelete.id}`);
      setDeleteConfirmOpen(false);
      setTaskToDelete(null);
      await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // NEW: Helper to check if resource is blocked for assignee
  const isResourceBlocked = (resourceId) => {
    return allocatedResourceIds.includes(resourceId);
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <div className="flex items-center gap-4">
            {user.role === "Manager" && (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:bg-green-700 transition-all duration-300"
            >
              Add Task
            </button>
            )}
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 bg-gray-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:bg-gray-700 transition-all duration-300"
            >
              <Download size={20} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Search and Filter Controls */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="relative">
              <Filter size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
              >
                <option value="all">All Status</option>
                <option value="ToDo">To Do</option>
                <option value="InProgress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div className="relative">
              <Filter size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
              >
                <option value="all">All Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="flex items-center justify-end">
              <span className="text-sm text-gray-600">
                Showing {filteredTasks.length} of {tasks.length} tasks
              </span>
            </div>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in p-4 sm:p-6">
            <div className="bg-white rounded-xl p-6 sm:p-8 w-full max-w-lg sm:max-w-xl md:max-w-2xl transform transition-all duration-300 scale-95 animate-slide-up max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-green-500 scrollbar-track-gray-100">
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 py-2">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Create Task</h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setAllocatedResourceIds([]);
                    setForm({ ...form, assigneeId: null, resourceIds: [] });
                  }}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-200 p-2 rounded-full hover:bg-gray-100"
                >
                  Close
                </button>
              </div>
              <form onSubmit={submitTask} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="taskProject" className="block text-sm font-medium text-gray-700">Project</label>
                  <select
                    id="taskProject"
                    required
                    value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: parseInt(e.target.value) })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                  >
                    <option value={0}>Select Project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="taskTitle" className="block text-sm font-medium text-gray-700">Title</label>
                  <input
                    id="taskTitle"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                    placeholder="Enter task title"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="taskDescription" className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    id="taskDescription"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                    placeholder="Enter task description"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="taskAssignee" className="block text-sm font-medium text-gray-700">Assignee</label>
                  
                  {/* Smart Assign Button */}
                  <div className="mb-3">
                    <button
                      type="button"
                      onClick={handleSmartAssign}
                      disabled={smartAssignLoading || !form.title.trim() || !form.description.trim()}
                      className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                    >
                      <Brain size={16} />
                      {smartAssignLoading ? 'Analyzing...' : 'Smart Assign'}
                    </button>
                    {!form.title.trim() || !form.description.trim() ? (
                      <p className="text-xs text-gray-500 mt-1">Fill in title and description to use Smart Assign</p>
                    ) : null}
                  </div>

                  {/* Smart Recommendation Display */}
                  {smartRecommendation && (
                    <div className="mb-3 p-3 sm:p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Brain size={16} className="text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">AI Recommendation</span>
                      </div>
                      <p className="text-sm text-purple-700 mb-2">
                        <strong>Recommended:</strong> {smartRecommendation.recommendedManagerName}
                      </p>
                      <p className="text-xs text-purple-600 mb-2">{smartRecommendation.reasoning}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setForm(prev => ({ ...prev, assigneeId: smartRecommendation.recommendedManagerId }));
                          setSmartRecommendation(null);
                        }}
                        className="text-xs bg-purple-600 text-white px-2 py-1 rounded hover:bg-purple-700 transition-colors"
                      >
                        Use This Assignee
                      </button>
                    </div>
                  )}

                  <select
                    id="taskAssignee"
                    value={form.assigneeId || ''}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value) : null;
                      setForm({ ...form, assigneeId: val, resourceIds: [] }); // Reset resources
                    }}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                  >
                    <option value="">Assign to</option>
                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="taskPriority" className="block text-sm font-medium text-gray-700">Priority</label>
                    <select
                      id="taskPriority"
                      value={form.priority}
                      onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="taskStatus" className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      id="taskStatus"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                    >
                      <option value="ToDo">ToDo</option>
                      <option value="InProgress">InProgress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="taskDueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
                  <input
                    id="taskDueDate"
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 bg-gray-50"
                  />
                </div>
                
                {/* Resource Assignment */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Assign Resources (Optional)</label>
                  {!form.assigneeId ? (
                    <p className="text-sm text-gray-500 italic">Select an assignee first to assign resources</p>
                  ) : resources.length === 0 ? (
                    <p className="text-sm text-gray-500">No available resources</p>
                  ) : (
                    <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-2">
                      {resources.map(resource => {
                        const blocked = isResourceBlocked(resource.id);
                        return (
                          <label
                            key={resource.id}
                            className={`flex items-center space-x-2 p-1 rounded ${
                              blocked ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={form.resourceIds.includes(resource.id)}
                              disabled={blocked || !form.assigneeId}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setForm({ ...form, resourceIds: [...form.resourceIds, resource.id] });
                                } else {
                                  setForm({ ...form, resourceIds: form.resourceIds.filter(id => id !== resource.id) });
                                }
                              }}
                              className="rounded"
                            />
                            <span className="text-sm text-gray-700 flex-1">
                              {resource.name} ({resource.type}) - Available: {resource.available}/{resource.quantity}
                            </span>
                            {blocked && (
                              <span className="text-xs text-red-600 italic">
                                This user has already taken this resource
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {form.resourceIds.length > 0 && (
                    <p className="text-xs text-green-600">
                      {form.resourceIds.length} resource(s) selected
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-700 transition-colors duration-200 shadow-md"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                <th className="px-6 py-4 text-left">ID</th>
                <th className="px-6 py-4 text-left">Title</th>
                <th className="px-6 py-4 text-left">Project</th>
                <th className="px-6 py-4 text-left">Assignee</th>
                <th className="px-6 py-4 text-left">Priority</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-left">Resources</th>
                <th className="px-6 py-4 text-left">Due Date</th>
                {user.role === "Manager" && <th className="px-6 py-4 text-left">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(t => (
                <tr
                  key={t.id}
                  className="border-b hover:bg-gray-50 transition-colors duration-200 even:bg-gray-50/50"
                >
                  <td className="px-6 py-4 text-sm text-gray-700">{t.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{t.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{projects.find(p => p.id === t.projectId)?.name || t.projectId}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{t.assigneeName || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{t.priority}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{t.status}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {t.resourceNames ? (
                      <div className="flex flex-wrap gap-1">
                        {t.resourceNames.split(',').map((name, idx) => (
                          <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {name.trim()}
                          </span>
                        ))}
                      </div>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</td>
                  {user.role === "Manager" && (
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => openDeleteConfirm(t)}
                        className="p-1 text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Confirm Delete</h3>
              <button onClick={() => setDeleteConfirmOpen(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <p className="mb-4">Are you sure you want to delete this task? This action cannot be undone.</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={deleteTask}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TasksPage;