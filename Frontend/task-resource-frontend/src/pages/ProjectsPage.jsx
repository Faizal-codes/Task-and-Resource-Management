import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Plus, X, CheckCircle, Edit, Trash2 } from 'lucide-react';
import { useToast } from '../components/Toast';

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [selected, setSelected] = useState(null);
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const [newProject, setNewProject] = useState({ name: '', description: '', managerId: user?.id || 0, clientId: '', startDate: '', endDate: '' });

  useEffect(() => {
    fetchProjects();
    fetchClients();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data || []);
    } catch (err) {
      console.error('Error fetching projects:', err);
      setProjects([]);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await api.get('/users');
      // Filter clients from users (role=3)
      setClients(res.data.filter(user => user.role === 3 || user.role === 'Client'));
    } catch (err) {
      console.error('Error fetching clients:', err);
      setClients([]);
    }
  };

  const handleStatusChange = async (projectId, newStatus) => {
    try {
      await api.put(`/projects/${projectId}/status`, { status: newStatus });
      showToast(`Project status updated to ${newStatus}`, 'success');
      fetchProjects();
    } catch (error) {
      if (error.response?.data?.message?.includes('incomplete tasks')) {
        showToast('Cannot mark project as complete. There are incomplete tasks.', 'error');
      } else {
        showToast('Failed to update project status', 'error');
      }
    }
  };

  const handleMarkComplete = async (project) => {
    if (window.confirm(`Are you sure you want to mark "${project.name}" as completed?`)) {
      await handleStatusChange(project.id, 'Completed');
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await api.delete(`/projects/${id}`);
        await fetchProjects();
      } catch (err) {
        console.error('Error deleting project:', err);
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

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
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
                  <th className="px-6 py-4 text-left">ID</th>
                  <th className="px-6 py-4 text-left">Name</th>
                  {/* <th className="px-6 py-4 text-left">Description</th> */}
                  <th className="px-6 py-4 text-left">Manager</th>
                  <th className="px-6 py-4 text-left">Client</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Start</th>
                  <th className="px-6 py-4 text-left">End</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(p => (
                  <tr
                    key={p.id}
                    className="border-b hover:bg-gray-50 cursor-pointer transition-colors duration-200 even:bg-gray-50/50"
                  >
                    <td className="px-6 py-4 text-sm text-gray-700">{p.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 font-medium">{p.name}</td>
                    {/* <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">{p.description}</td> */}
                    <td className="px-6 py-4 text-sm text-gray-700">{p.managerName || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{p.clientName || '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <select
                        value={p.status}
                        onChange={(e) => handleStatusChange(p.id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium border-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(p.status)}`}
                      >
                        <option value="Planned">📋 Planned</option>
                        <option value="Ongoing">🔄 Ongoing</option>
                        <option value="Completed">✅ Completed</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{p.endDate ? new Date(p.endDate).toLocaleDateString() : '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelected(p)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                          title="View Details"
                        >
                          <Edit size={16} />
                        </button>
                        {p.status !== 'Completed' && (
                          <button
                            onClick={() => handleMarkComplete(p)}
                            className="p-1 text-green-600 hover:text-green-800 transition-colors"
                            title="Mark as Complete"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        {/* <button
                          onClick={() => handleDeleteProject(p.id)}
                          className="p-1 text-red-600 hover:text-red-800 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 size={16} />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Card Layout for Mobile */}
        <div className="md:hidden space-y-6">
          {projects.map(p => (
            <div
              key={p.id}
              className="w-full bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">{p.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{p.description}</p>
                </div>
                <select
                  value={p.status}
                  onChange={(e) => handleStatusChange(p.id, e.target.value)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(p.status)}`}
                >
                  <option value="Planned">📋 Planned</option>
                  <option value="Ongoing">🔄 Ongoing</option>
                  <option value="Completed">✅ Completed</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-500 mb-4">
                <div>
                  <span className="font-medium">ID:</span> {p.id}
                </div>
                <div>
                  <span className="font-medium">Manager:</span> {p.managerName || '-'}
                </div>
                <div>
                  <span className="font-medium">Start:</span> {p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}
                </div>
                <div>
                  <span className="font-medium">End:</span> {p.endDate ? new Date(p.endDate).toLocaleDateString() : '-'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelected(p)}
                  className="flex items-center gap-1 px-3 py-1 text-blue-600 hover:text-blue-800 transition-colors text-sm"
                >
                  <Edit size={14} />
                  View Details
                </button>
                {p.status !== 'Completed' && (
                  <button
                    onClick={() => handleMarkComplete(p)}
                    className="flex items-center gap-1 px-3 py-1 text-green-600 hover:text-green-800 transition-colors text-sm"
                  >
                    <CheckCircle size={14} />
                    Mark Complete
                  </button>
                )}
                <button
                  onClick={() => handleDeleteProject(p.id)}
                  className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-800 transition-colors text-sm"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-lg p-6 transform transition-all duration-300 scale-95 animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{selected.create ? 'Create Project' : selected.name}</h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
              >
                <X size={24} />
              </button>
            </div>
            {selected.create ? (
              <form
                onSubmit={async (e) => {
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
                    setSelected(null);
                    await fetchProjects();
                  } catch (err) {
                    console.error(err);
                  }
                }}
                className="space-y-6"
              >
                <input
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  placeholder="Project name"
                  required
                />
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  placeholder="Description"
                  required
                />
                <select
                  value={newProject.clientId}
                  onChange={(e) => setNewProject({ ...newProject, clientId: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                >
                  <option value="">No Client Assigned</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="date"
                    value={newProject.startDate}
                    onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                    required
                  />
                  <input
                    type="date"
                    value={newProject.endDate}
                    onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    <Plus size={20} />
                    Create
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
                      onChange={(e) => handleStatusChange(selected.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-sm font-medium border-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(selected.status)}`}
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
    </div>
  );
}

export default ProjectsPage;