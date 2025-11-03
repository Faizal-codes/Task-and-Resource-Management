import { useEffect, useState, useContext } from 'react';
import { api } from '../api/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { Clock, CheckCircle, AlertCircle, Users, FolderKanban, TrendingUp, Calendar } from 'lucide-react';
import AuthContext from '../contexts/AuthContext';

export default function ManagerHome() {
  const { user, token } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [resources, setResources] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes, tasksRes, resourcesRes, usersRes] = await Promise.all([
        api.get('/projects', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/tasks', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/resources', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/users', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      setProjects(projectsRes.data || []);
      setTasks(tasksRes.data || []);
      setResources(resourcesRes.data || []);
      setEmployees((usersRes.data || []).filter(u => u.role === 2 || u.role === 'Employee'));
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const myProjects = projects.filter(p => p.managerId === user?.id);
  const myTasks = tasks.filter(t => myProjects.some(p => p.id === t.projectId));
  const completedTasks = myTasks.filter(t => t.status === 'Done').length;
  const inProgressTasks = myTasks.filter(t => t.status === 'InProgress').length;
  const pendingTasks = myTasks.filter(t => t.status === 'ToDo').length;
  const overdueTasks = myTasks.filter(t => {
    if (!t.dueDate || t.status === 'Done') return false;
    const dueDate = new Date(t.dueDate);
    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);
    return dueDate <= sevenDaysFromNow;
  }).length;
  
  const activeProjects = myProjects.filter(p => p.status === 'Ongoing').length;
  const completedProjects = myProjects.filter(p => p.status === 'Completed').length;
  const plannedProjects = myProjects.filter(p => p.status === 'Planned').length;

  // Resource calculations per resource
  const resourceData = resources.map(r => ({
    name: r.name,
    available: r.quantity - r.inUse,
    inUse: r.inUse,
    total: r.quantity
  }));

  const taskStatusData = [
    { name: 'Completed', value: completedTasks, color: '#10B981' },
    { name: 'In Progress', value: inProgressTasks, color: '#F59E0B' },
    { name: 'Pending', value: pendingTasks, color: '#6B7280' }
  ];

  const projectStatusData = [
    { name: 'Active', value: activeProjects, color: '#3B82F6' },
    { name: 'Completed', value: completedProjects, color: '#10B981' },
    { name: 'Planned', value: plannedProjects, color: '#8B5CF6' }
  ];

  // Calculate monthly task data based on actual tasks
  const getMonthlyTaskData = () => {
    const today = new Date();
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    
    // Create a map to count tasks by week
    const tasksByWeek = {};
    weeks.forEach(week => tasksByWeek[week] = 0);
    
    // Count tasks due in the next 30 days by week
    myTasks.forEach(task => {
      if (!task.dueDate || task.status === 'Done') return;
      const dueDate = new Date(task.dueDate);
      const daysFromToday = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysFromToday >= 0 && daysFromToday < 30) {
        const weekIndex = Math.floor(daysFromToday / 7); // Group by week (0-6 days is Week 1, etc.)
        const weekName = weeks[weekIndex] || weeks[weeks.length - 1]; // Fallback to last week
        tasksByWeek[weekName]++;
      }
    });
    
    // Convert to array format needed for chart
    return weeks.map(week => ({
      name: week,
      tasks: tasksByWeek[week]
    }));
  };
  
  const monthlyData = getMonthlyTaskData();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-blue-100">Here's your task overview and recent activity.</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Projects</p>
              <p className="text-3xl font-bold text-gray-900">{activeProjects}</p>
            </div>
            <FolderKanban className="h-8 w-8 text-blue-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">{myProjects.length} total projects</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
              <p className="text-3xl font-bold text-gray-900">{completedTasks}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">{myTasks.length} total tasks</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-gray-900">{inProgressTasks}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">{pendingTasks} pending</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue Tasks</p>
              <p className="text-3xl font-bold text-gray-900">{overdueTasks}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Need attention</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Task Status Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center space-x-6 mt-4">
            {taskStatusData.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm text-gray-600">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Project Status Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatusData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Activity and Resource Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Task Due Dates</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="tasks" stroke="#3B82F6" fillOpacity={1} fill="url(#colorTasks)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Status */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resource Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="available" fill="#10B981" name="Available" />
                <Bar dataKey="inUse" fill="#F59E0B" name="In Use" />
                <Bar dataKey="total" fill="#6B7280" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Projects</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Project Name</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Tasks</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Progress</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">End Date</th>
              </tr>
            </thead>
            <tbody>
              {myProjects.slice(0, 5).map(project => {
                const projectTasks = myTasks.filter(t => t.projectId === project.id);
                const completedProjectTasks = projectTasks.filter(t => t.status === 'Done').length;
                const progress = projectTasks.length > 0 ? (completedProjectTasks / projectTasks.length) * 100 : 0;
                
                return (
                  <tr key={project.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{project.name}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        project.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        project.status === 'Ongoing' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{projectTasks.length}</td>
                    <td className="py-3 px-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500 mt-1">{Math.round(progress)}%</span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'No deadline'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}