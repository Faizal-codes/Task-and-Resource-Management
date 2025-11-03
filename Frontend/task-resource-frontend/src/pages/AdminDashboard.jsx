import { useState, useEffect, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';

function AdminDashboard() {
  const { logout } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Admin' });
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    managerId: '',
    startDate: '',
    endDate: '',
  });
  const [newResource, setNewResource] = useState({
    name: '',
    type: 'Equipment',
    quantity: 1,
    availabilityStatus: 'Available',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, projectsRes, resourcesRes] = await Promise.all([
        api.get('/users').catch(() => ({ data: [] })), // Fallback to empty array on 404
        api.get('/projects'),
        api.get('/resources'),
      ]);
      setUsers(usersRes.data);
      // Filter managers from users
      setManagers(usersRes.data.filter(user => user.role === 'Manager'));
      setProjects(projectsRes.data);
      setResources(resourcesRes.data);
    } catch (err) {
      logout(); // Redirect on token expiration (e.g., 401)
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', newUser);
      setNewUser({ name: '', email: '', password: '', role: 'Admin' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', {
        ...newProject,
        startDate: new Date(newProject.startDate).toISOString(),
        endDate: newProject.endDate ? new Date(newProject.endDate).toISOString() : null,
      });
      setNewProject({ name: '', description: '', managerId: 0, startDate: '', endDate: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      await api.post('/resources', newResource);
      setNewResource({ name: '', type: 'Equipment', quantity: 1, availabilityStatus: 'Available' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteResource = async (id) => {
    try {
      await api.delete(`/resources/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-semibold text-black">Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-black">Admin Dashboard</h1>
          <button
            onClick={logout}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
          >
            <span>Logout</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* User Management */}
          <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-black mb-6 border-b pb-2">User Management</h2>
            <div className="max-h-[300px] overflow-y-auto mb-6 scrollbar-thin scrollbar-thumb-gray-300">
              <ul className="space-y-2">
                {users.map((user) => (
                  <li key={user.id} className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-black font-medium">{user.name} 
                      <span className="text-sm text-gray-600 ml-2">({user.role})</span>
                    </span>
                    {user.role !== 'Admin' && (
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="bg-red-100 text-red-600 px-3 py-1 rounded-md hover:bg-red-200 transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="userName" className="block text-sm font-medium text-gray-700">Full Name</label>
                <input
                  id="userName"
                  type="text"
                  placeholder="Enter user's full name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="userEmail" className="block text-sm font-medium text-gray-700">Email Address</label>
                <input
                  id="userEmail"
                  type="email"
                  placeholder="Enter user's email address"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="userPassword" className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  id="userPassword"
                  type="password"
                  placeholder="Enter secure password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="userRole" className="block text-sm font-medium text-gray-700">User Role</label>
                <select
                  id="userRole"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                >
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Employee">Employee</option>
                  <option value="Client">Client</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Create User
              </button>
            </form>
          </div>

          {/* Project Management */}
          <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-black mb-6 border-b pb-2">Project Management</h2>
            <div className="max-h-[300px] overflow-y-auto mb-6 scrollbar-thin scrollbar-thumb-gray-300">
              <ul className="space-y-2">
                {projects.map((project) => (
                  <li key={project.id} className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-black font-medium">{project.name} - {project.managerName || project.managerName === undefined ? project.managerName : ''}</span>
                    <button
                      onClick={() => handleDeleteProject(project.id)}
                      className="bg-red-100 text-red-600 px-3 py-1 rounded-md hover:bg-red-200 transition-colors"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="projectName" className="block text-sm font-medium text-gray-700">Project Name</label>
                <input
                  id="projectName"
                  type="text"
                  placeholder="Enter project name"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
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
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black resize-none h-24"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="projectManager" className="block text-sm font-medium text-gray-700">Project Manager</label>
                <select
                  id="projectManager"
                  value={newProject.managerId}
                  onChange={(e) => setNewProject({ ...newProject, managerId: parseInt(e.target.value) })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input
                    id="startDate"
                    type="date"
                    value={newProject.startDate}
                    onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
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
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Create Project
              </button>
            </form>
          </div>

          {/* Resource Management */}
          <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-black mb-6 border-b pb-2">Resource Management</h2>
            <div className="max-h-[300px] overflow-y-auto mb-6 scrollbar-thin scrollbar-thumb-gray-300">
              <ul className="space-y-2">
                {resources.map((resource) => (
                  <li key={resource.id} className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-black font-medium">{resource.name}</span>
                    <button
                      onClick={() => handleDeleteResource(resource.id)}
                      className="bg-red-100 text-red-600 px-3 py-1 rounded-md hover:bg-red-200 transition-colors"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <form onSubmit={handleCreateResource} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="resourceName" className="block text-sm font-medium text-gray-700">Resource Name</label>
                <input
                  id="resourceName"
                  type="text"
                  placeholder="Enter resource name"
                  value={newResource.name}
                  onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="resourceType" className="block text-sm font-medium text-gray-700">Resource Type</label>
                <select
                  id="resourceType"
                  value={newResource.type}
                  onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                >
                  <option value="Equipment">Equipment</option>
                  <option value="Material">Material</option>
                  <option value="Personnel">Personnel</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="resourceQuantity" className="block text-sm font-medium text-gray-700">Quantity</label>
                <input
                  id="resourceQuantity"
                  type="number"
                  placeholder="Enter quantity"
                  value={newResource.quantity}
                  onChange={(e) => setNewResource({ ...newResource, quantity: parseInt(e.target.value) })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                  required
                  min="1"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="resourceStatus" className="block text-sm font-medium text-gray-700">Availability Status</label>
                <select
                  id="resourceStatus"
                  value={newResource.availabilityStatus}
                  onChange={(e) => setNewResource({ ...newResource, availabilityStatus: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-black"
                >
                  <option value="Available">Available</option>
                  <option value="Allocated">Allocated</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Create Resource
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;