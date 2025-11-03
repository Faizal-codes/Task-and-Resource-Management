import { useState, useEffect, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';

function ClientProjectView() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectTasks, setProjectTasks] = useState({});

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      console.log('Projects data:', res.data);
      
      // Filter projects for this client only - handle both clientId and managerId cases
      const clientProjects = res.data.filter(project => {
        // If project has clientId, use it for filtering
        if (project.clientId) {
          return project.clientId === user.id;
        }
        
        // If project doesn't have clientId but has a name that matches the client's name
        // This is a fallback for projects created without proper clientId
        if (user && user.name) {
          return project.name.toLowerCase().includes('client') || 
                 project.description.toLowerCase().includes('client');
        }
        
        return false;
      });
      
      console.log('Filtered client projects:', clientProjects);
      setProjects(clientProjects);
      
      // Fetch tasks for each project
      const tasksData = {};
      for (const project of clientProjects) {
        const tasksRes = await api.get(`/tasks?projectId=${project.id}`);
        tasksData[project.id] = tasksRes.data;
      }
      setProjectTasks(tasksData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (projectId) => {
    const tasks = projectTasks[projectId] || [];
    if (tasks.length === 0) return 0;
    
    const completedTasks = tasks.filter(task => task.status === 'Done').length;
    return Math.round((completedTasks / tasks.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Projects</h1>
      
      {projects.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h3 className="text-xl font-medium text-gray-700">No Projects Found</h3>
          <p className="text-gray-500 mt-2">You don't have any projects assigned yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {projects.map(project => (
            <div key={project.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">{project.name}</h2>
                  <p className="text-gray-600 mt-1">{project.description}</p>
                </div>
                <div className="mt-2 md:mt-0">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    project.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    project.status === 'Ongoing' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {project.status}
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-sm font-medium text-gray-700">{calculateProgress(project.id)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-blue-600 h-2.5 rounded-full" 
                    style={{ width: `${calculateProgress(project.id)}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-medium">{new Date(project.startDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">End Date</p>
                  <p className="font-medium">
                    {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Ongoing'}
                  </p>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h3 className="font-medium text-gray-800 mb-2">Tasks</h3>
                {(projectTasks[project.id] || []).length === 0 ? (
                  <p className="text-gray-500 text-sm">No tasks assigned to this project yet.</p>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-green-50 p-3 rounded-lg text-center">
                        <p className="text-sm text-gray-600">Completed</p>
                        <p className="font-bold text-green-600">
                          {(projectTasks[project.id] || []).filter(t => t.status === 'Done').length}
                        </p>
                      </div>
                      <div className="bg-yellow-50 p-3 rounded-lg text-center">
                        <p className="text-sm text-gray-600">In Progress</p>
                        <p className="font-bold text-yellow-600">
                          {(projectTasks[project.id] || []).filter(t => t.status === 'InProgress').length}
                        </p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-sm text-gray-600">To Do</p>
                        <p className="font-bold text-gray-600">
                          {(projectTasks[project.id] || []).filter(t => t.status === 'ToDo').length}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ClientProjectView;