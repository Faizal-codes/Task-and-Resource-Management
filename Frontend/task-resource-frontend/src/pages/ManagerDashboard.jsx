import { useState, useEffect, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';

function ManagerDashboard() {
  const { logout } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [resources, setResources] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [newTask, setNewTask] = useState({
    projectId: 0,
    title: '',
    description: '',
    assigneeId: null,
    priority: 'Low',
    status: 'ToDo',
    dueDate: '',
  });
  const [newAllocation, setNewAllocation] = useState({ taskId: 0, resourceId: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes, tasksRes, resourcesRes, employeesRes] = await Promise.all([
        api.get('/projects').catch(() => ({ data: [] })), // Fallback to empty array on error
        api.get('/tasks').catch(() => ({ data: [] })),
        api.get('/resources').catch(() => ({ data: [] })),
        api.get('/users/employees').catch(() => ({ data: [] })), // Changed to use employees endpoint
      ]);
      setProjects(projectsRes.data);
      setTasks(tasksRes.data);
      setResources(resourcesRes.data);
      // Filter only employees from users
      setEmployees(employeesRes.data.filter(user => user.role === 'Employee'));
    } catch (err) {
      logout(); // Redirect on token expiration
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', {
        ...newTask,
        dueDate: new Date(newTask.dueDate).toISOString(),
      });
      setNewTask({
        projectId: 0,
        title: '',
        description: '',
        assigneeId: null,
        priority: 'Low',
        status: 'ToDo',
        dueDate: '',
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAllocation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/allocations', newAllocation);
      setNewAllocation({ taskId: 0, resourceId: 0 });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Manager Dashboard</h1>
        <button
          onClick={logout}
          className="mb-4 bg-red-600 text-white p-2 rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Projects */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">My Projects</h2>
            <ul>
              {projects.map((project) => (
                <li key={project.id} className="py-2 border-b">
                  {project.name}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <a href="/manager/projects" className="bg-blue-600 text-white px-3 py-2 rounded">Manage Projects</a>
            </div>
          </div>

          {/* Tasks (Simple Kanban) */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Tasks</h2>
            <div className="mb-4">
              <a href="/manager/tasks" className="bg-green-600 text-white px-3 py-2 rounded">Open Tasks</a>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <h3 className="font-semibold">ToDo</h3>
                {tasks.filter(t => t.status === 'ToDo').map(t => (
                  <div key={t.id} className="p-2 bg-gray-200 rounded mb-2">{t.title}</div>
                ))}
              </div>
              <div>
                <h3 className="font-semibold">InProgress</h3>
                {tasks.filter(t => t.status === 'InProgress').map(t => (
                  <div key={t.id} className="p-2 bg-yellow-200 rounded mb-2">{t.title}</div>
                ))}
              </div>
              <div>
                <h3 className="font-semibold">Done</h3>
                {tasks.filter(t => t.status === 'Done').map(t => (
                  <div key={t.id} className="p-2 bg-green-200 rounded mb-2">{t.title}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Resource Allocation */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Resource Allocation</h2>
            <div className="mt-2">
              <a href="/manager/resources" className="bg-purple-500 text-white px-3 py-2 rounded">Open Resources</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerDashboard;