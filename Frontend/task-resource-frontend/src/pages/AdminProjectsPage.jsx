import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Plus, X, Edit, Trash2, CheckCircle, Brain } from 'lucide-react';
import { useToast } from '../components/Toast';

function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [clients, setClients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    managerId: '',
    clientId: '',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(true);
  const [smartAssignLoading, setSmartAssignLoading] = useState(false);
  const [smartRecommendation, setSmartRecommendation] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes, usersRes] = await Promise.all([
        api.get('/projects').catch(() => ({ data: [] })),
        api.get('/users').catch(() => ({ data: [] }))
      ]);
      console.log(projectsRes.data)
      setProjects(projectsRes.data || []);
      // Filter managers from users (handle both numeric and string roles)
      setManagers(usersRes.data.filter(user => user.role === 1 || user.role === 'Manager'));
      // Filter clients from users (role=3)
      setClients(usersRes.data.filter(user => user.role === 3 || user.role === 'Client'));
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', {
        name: newProject.name,
        description: newProject.description,
        managerId: parseInt(newProject.managerId),
        clientId: newProject.clientId ? parseInt(newProject.clientId) : null,
        startDate: new Date(newProject.startDate).toISOString(),
        endDate: newProject.endDate ? new Date(newProject.endDate).toISOString() : null,
      });
      setNewProject({ name: '', description: '', managerId: '', clientId: '', startDate: '', endDate: '' });
      setSelected(null);
      await fetchData();
    } catch (err) {
      console.error('Error creating project:', err);
    }
  };

  const handleSmartAssign = async () => {
    if (!newProject.name.trim() || !newProject.description.trim()) {
      showToast('Please fill in project title and description to use Smart Assign', 'error');
      return;
    }

    setSmartAssignLoading(true);
    try {
      const response = await api.post('/smart-assignment/recommend-manager', {
        projectTitle: newProject.name,
        projectDescription: newProject.description
      });

      console.log('Smart assignment response:', response.data);
      
      setSmartRecommendation(response.data);
      showToast('Smart assignment recommendation received!', 'success');
    } catch (err) {
      console.error('Error getting smart assignment:', err);
      showToast('Failed to get smart assignment recommendation', 'error');
    } finally {
      setSmartAssignLoading(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await api.delete(`/projects/${id}`);
        await fetchData();
      } catch (err) {
        console.error('Error deleting project:', err);
      }
    }
  };

  const handleMarkComplete = async (project) => {
    if (window.confirm(`Are you sure you want to mark "${project.name}" as completed?`)) {
      try {
        await api.put(`/projects/${project.id}`, {
          ...project,
          status: 'Completed'
        });
        showToast(`Project "${project.name}" marked as completed successfully`, 'success');
        await fetchData();
      } catch (err) {
        console.error('Error updating project:', err);
        // Check if the error is due to incomplete tasks
        if (err.response && err.response.data && err.response.data.includes('task(s) are not yet completed')) {
          showToast('Cannot mark project as complete. Some tasks are not yet completed.', 'errorS');
        } else {
          showToast('Failed to mark project as complete. Please try again.', 'error');
        }
      }
    }
  };

  const handleStatusChange = async (project, newStatus) => {
    try {
      await api.put(`/projects/${project.id}`, {
        ...project,
        status: newStatus
      });
      showToast(`Project status updated to ${newStatus}`, 'success');
      await fetchData();
    } catch (err) {
      console.error('Error updating project status:', err);
      if (err.response && err.response.data && err.response.data.includes('task(s) are not yet completed')) {
        showToast('Cannot mark project as complete. Some tasks are not yet completed.', 'error');
      } else {
        showToast('Failed to update project status. Please try again.', 'error');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Planned': return 'bg-blue-100 text-blue-800';
      case 'Ongoing': return 'bg-yellow-100 text-yellow-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Planned': return '📋';
      case 'Ongoing': return '🔄';
      case 'Completed': return '✅';
      default: return '❓';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Project Management</h1>
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 text-sm sm:text-base"
            onClick={() => setSelected({ create: true })}
          >
            <Plus size={20} />
            Add Project
          </button>
        </div>

        {/* Table for Desktop */}
        <div className="hidden md:block">
          <div className="w-full overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  {/* <th className="px-4 py-3 text-left">Description</th> */}
                  <th className="px-4 py-3 text-left">Manager</th>
                  <th className="px-4 py-3 text-left">Client</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Start Date</th>
                  <th className="px-4 py-3 text-left">End Date</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(project => (
                  <tr
                    key={project.id}
                    className="border-b hover:bg-gray-50 cursor-pointer transition-colors duration-200 even:bg-gray-50/50"
                  >
                    <td className="px-4 py-3 text-sm text-gray-700">{project.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">{project.name}</td>
                    {/* <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{project.description}</td> */}
                    <td className="px-4 py-3 text-sm text-gray-700">{project.managerName || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{project.clientName || '-'}</td>
                    <td className="px-4 py-3 text-sm">
                      <select
                        value={project.status}
                        onChange={(e) => handleStatusChange(project, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium border-none outline-none cursor-pointer ${getStatusColor(project.status)}`}
                      >
                        <option value="Planned">📋 Planned</option>
                        <option value="Ongoing">🔄 Ongoing</option>
                        <option value="Completed">✅ Completed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {project.startDate ? new Date(project.startDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {project.endDate ? new Date(project.endDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelected(project)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                          title="View Details"
                        >
                          <Edit size={16} />
                        </button>
                        {project.status !== 'Completed' && (
                          <button
                            onClick={() => handleMarkComplete(project)}
                            className="p-1 text-green-600 hover:text-green-800 transition-colors"
                            title="Mark as Complete"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="p-1 text-red-600 hover:text-red-800 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Card Layout for Mobile */}
        <div className="md:hidden space-y-4">
          {projects.map(project => (
            <div
              key={project.id}
              className="w-full bg-white rounded-lg shadow-md p-4 sm:p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-3">
                <div className="flex-1">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{project.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                </div>
                <select
                  value={project.status}
                  onChange={(e) => handleStatusChange(project, e.target.value)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border-none outline-none cursor-pointer ${getStatusColor(project.status)}`}
                >
                  <option value="Planned">📋 Planned</option>
                  <option value="Ongoing">🔄 Ongoing</option>
                  <option value="Completed">✅ Completed</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-500 mb-4">
                <div>
                  <span className="font-medium">ID:</span> {project.id}
                </div>
                <div>
                  <span className="font-medium">Manager:</span> {project.managerName || '-'}
                </div>
                <div>
                  <span className="font-medium">Start:</span> {project.startDate ? new Date(project.startDate).toLocaleDateString() : '-'}
                </div>
                <div>
                  <span className="font-medium">End:</span> {project.endDate ? new Date(project.endDate).toLocaleDateString() : '-'}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setSelected(project)}
                  className="flex items-center gap-1 px-3 py-1 text-blue-600 hover:text-blue-800 transition-colors text-sm"
                >
                  <Edit size={14} />
                  View Details
                </button>
                {project.status !== 'Completed' && (
                  <button
                    onClick={() => handleMarkComplete(project)}
                    className="flex items-center gap-1 px-3 py-1 text-green-600 hover:text-green-800 transition-colors text-sm"
                  >
                    <CheckCircle size={14} />
                    Mark Complete
                  </button>
                )}
                <button
                  onClick={() => handleDeleteProject(project.id)}
                  className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-800 transition-colors text-sm"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 sm:p-6 animate-fade-in z-50 overflow-y-auto">
          <div className="w-full max-w-lg sm:max-w-xl md:max-w-2xl bg-white rounded-xl p-6 sm:p-8 shadow-2xl transform transition-all duration-300 scale-95 animate-slide-up max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-100">
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 py-2">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                {selected.create ? 'Create New Project' : `Project Details - ${selected.name}`}
              </h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-200 p-2 rounded-full hover:bg-gray-100"
              >
                <X size={24} />
              </button>
            </div>
            
            {selected.create ? (
              <form onSubmit={handleCreateProject} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="projectName" className="block text-sm font-medium text-gray-700">Project Name</label>
                  <input
                    id="projectName"
                    type="text"
                    placeholder="Enter project name"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="projectDescription" className="block text-sm font-medium text-gray-700">Project Description</label>
                  <textarea
                    id="projectDescription"
                    placeholder="Enter project description"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none h-24 bg-gray-50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="projectManager" className="block text-sm font-medium text-gray-700">Project Manager</label>
                  
                  {/* Smart Assign Button */}
                  <div className="mb-3">
                    <button
                      type="button"
                      onClick={handleSmartAssign}
                      disabled={smartAssignLoading || !newProject.name.trim() || !newProject.description.trim()}
                      className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                    >
                      <Brain size={16} />
                      {smartAssignLoading ? 'Analyzing...' : 'Smart Assign'}
                    </button>
                    {!newProject.name.trim() || !newProject.description.trim() ? (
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
                          setNewProject(prev => ({ ...prev, managerId: smartRecommendation.recommendedManagerId }));
                          setSmartRecommendation(null);
                        }}
                        className="text-xs bg-purple-600 text-white px-2 py-1 rounded hover:bg-purple-700 transition-colors"
                      >
                        Use This Manager
                      </button>
                    </div>
                  )}

                  <select
                    id="projectManager"
                    value={newProject.managerId}
                    onChange={(e) => setNewProject({ ...newProject, managerId: parseInt(e.target.value) })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                    required
                  >
                    <option value="">Select a Manager</option>
                    {managers.map((manager) => (
                      <option key={manager.id} value={manager.id}>
                        {manager.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="projectClient" className="block text-sm font-medium text-gray-700">Project Client (Optional)</label>
                  <select
                    id="projectClient"
                    value={newProject.clientId}
                    onChange={(e) => setNewProject({ ...newProject, clientId: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                  >
                    <option value="">No Client Assigned</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
                    <input
                      id="startDate"
                      type="date"
                      value={newProject.startDate}
                      onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                      className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
                    <input
                      id="endDate"
                      type="date"
                      value={newProject.endDate}
                      onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                      className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-md"
                  >
                    <Plus size={20} />
                    Create Project
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Project ID</label>
                    <p className="text-lg text-gray-900">{selected.id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={selected.status}
                      onChange={(e) => handleStatusChange(selected, e.target.value)}
                      className={`px-3 py-1 rounded-full text-sm font-medium border border-gray-300 outline-none cursor-pointer ${getStatusColor(selected.status)}`}
                    >
                      <option value="Planned">📋 Planned</option>
                      <option value="Ongoing">🔄 Ongoing</option>
                      <option value="Completed">✅ Completed</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Project Name</label>
                  <p className="text-lg text-gray-900">{selected.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <p className="text-lg text-gray-900">{selected.description}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Manager</label>
                  <p className="text-lg text-gray-900">{selected.managerName || 'Not assigned'}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <p className="text-lg text-gray-900">
                      {selected.startDate ? new Date(selected.startDate).toLocaleDateString() : 'Not set'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                    <p className="text-lg text-gray-900">
                      {selected.endDate ? new Date(selected.endDate).toLocaleDateString() : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProjectsPage;