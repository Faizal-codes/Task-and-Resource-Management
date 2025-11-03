import { useState, useEffect, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';

function ClientHome() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    todoTasks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get projects associated with the client
      const projectsRes = await api.get('/projects');
      
      // Filter projects for this client using ClientId
      const clientProjects = projectsRes.data.filter(project => {
        return project.clientId === user.id;
      });
      
      setProjects(clientProjects);

      // Get tasks for these projects
      let allTasks = [];
      for (const project of clientProjects) {
        const tasksRes = await api.get(`/tasks?projectId=${project.id}`);
        allTasks = [...allTasks, ...tasksRes.data];
      }

      // Calculate statistics
      setStats({
        totalProjects: clientProjects.length,
        totalTasks: allTasks.length,
        completedTasks: allTasks.filter(t => t.status === 'Done').length,
        inProgressTasks: allTasks.filter(t => t.status === 'InProgress').length,
        todoTasks: allTasks.filter(t => t.status === 'ToDo').length
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Calculate completion percentage
  const completionPercentage = stats.totalTasks > 0 
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
    : 0;

  return (
    <div className="container mx-auto px-4">
      {/* <h1 className="text-2xl font-bold text-gray-800 mb-6">Welcome, {user?.name}</h1> */}

            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-blue-100">Track all your projects here.</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Projects</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalProjects}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalTasks}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">{stats.completedTasks} completed</span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-yellow-600 font-medium">{stats.inProgressTasks} in progress</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="text-3xl font-bold text-gray-900">{completionPercentage}%</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Tasks</p>
              <p className="text-3xl font-bold text-gray-900">{stats.todoTasks}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Task Status Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Task Status Distribution</h2>
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-full bg-gray-200 rounded-full h-4 relative overflow-hidden">
            {stats.totalTasks > 0 && (
              <div className="h-4 rounded-full overflow-hidden">
                <div 
                  className="bg-green-500 h-4 absolute top-0" 
                  style={{ width: `${(stats.completedTasks / stats.totalTasks) * 100}%`, borderRadius: '9999px 0 0 9999px' }}
                ></div>
                <div 
                  className="bg-yellow-500 h-4 absolute top-0" 
                  style={{ width: `${(stats.inProgressTasks / stats.totalTasks) * 100}%`, left: `${(stats.completedTasks / stats.totalTasks) * 100}%` }}
                ></div>
                <div 
                  className="bg-gray-400 h-4 absolute top-0" 
                  style={{ width: `${(stats.todoTasks / stats.totalTasks) * 100}%`, left: `${((stats.completedTasks + stats.inProgressTasks) / stats.totalTasks) * 100}%`, borderRadius: '0 9999px 9999px 0' }}
                ></div>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-between text-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
            <span>Completed ({stats.completedTasks})</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-1"></div>
            <span>In Progress ({stats.inProgressTasks})</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-gray-400 rounded-full mr-1"></div>
            <span>To Do ({stats.todoTasks})</span>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Your Projects</h2>
        {projects.length === 0 ? (
          <p className="text-gray-500">No projects assigned yet.</p>
        ) : (
          <div className="space-y-4">
            {projects.slice(0, 3).map(project => (
              <div key={project.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <h3 className="font-semibold text-lg">{project.name}</h3>
                <p className="text-gray-600 text-sm mb-2">{project.description}</p>
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    project.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    project.status === 'Ongoing' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {project.status}
                  </span>
                  <div className="text-sm text-gray-500">
                    {new Date(project.startDate).toLocaleDateString()} - 
                    {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Ongoing'}
                  </div>
                </div>
              </div>
            ))}
            {projects.length > 3 && (
              <div className="text-center">
                <a href="/client/projects" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  View all {projects.length} projects
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ClientHome;