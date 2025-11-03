import { useEffect, useState, useContext } from 'react';
import { api } from '../api/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import AuthContext from '../contexts/AuthContext';

export default function AdminHome() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalProjects: 0,
    runningProjects: 0,
    completedProjects: 0,
    totalEmployees: 0,
    totalManagers: 0,
    totalClients: 0,
    totalTasks: 0,
    tasksCompleted: 0,
    tasksInProgress: 0,
    tasksTodo: 0,
    projectsDueSoon: 0,
    totalResources: 0,
    availableResources: 0
  });
  const [projectsDueSoon, setProjectsDueSoon] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [usersRes, projectsRes, tasksRes, resourcesRes] = await Promise.all([
        api.get('/users').catch(() => ({ data: [] })),
        api.get('/projects').catch(() => ({ data: [] })),
        api.get('/tasks').catch(() => ({ data: [] })),
        api.get('/resources').catch(() => ({ data: [] }))
      ]);

      const users = usersRes.data;
      const projects = projectsRes.data;
      const tasks = tasksRes.data;
      const resources = resourcesRes.data;

      // Calculate user counts by role (backend stores roles as numbers: 0=Admin, 1=Manager, 2=Employee, 3=Client)
      const totalEmployees = users.filter(u => u.role === 2 || u.role === 'Employee').length;
      const totalManagers = users.filter(u => u.role === 1 || u.role === 'Manager').length;
      const totalClients = users.filter(u => u.role === 3 || u.role === 'Client').length;

      // Calculate project counts by status
      const runningProjects = projects.filter(p => p.status === 'Ongoing').length;
      const completedProjects = projects.filter(p => p.status === 'Completed').length;

      // Calculate task counts by status
      const tasksCompleted = tasks.filter(t => t.status === 'Done').length;
      const tasksInProgress = tasks.filter(t => t.status === 'InProgress').length;
      const tasksTodo = tasks.filter(t => t.status === 'ToDo').length;

      // Find projects due within a week
      const oneWeekFromNow = new Date();
      oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
      
      const dueSoon = projects.filter(p => {
        if (!p.endDate) return false;
        const endDate = new Date(p.endDate);
        return endDate <= oneWeekFromNow && p.status !== 'Completed';
      });

      // Calculate resource availability (backend uses: Available, InUse, Reserved)
      const availableResources = resources.filter(r => r.availabilityStatus === 'Available').length;

      setStats({
        totalProjects: projects.length,
        runningProjects,
        completedProjects,
        totalEmployees,
        totalManagers,
        totalClients,
        totalTasks: tasks.length,
        tasksCompleted,
        tasksInProgress,
        tasksTodo,
        projectsDueSoon: dueSoon.length,
        totalResources: resources.length,
        availableResources
      });

      setProjectsDueSoon(dueSoon);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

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

  // Chart data
  const projectStatusData = [
    { name: 'Planned', value: stats.totalProjects - stats.runningProjects - stats.completedProjects, color: '#3B82F6' },
    { name: 'Running', value: stats.runningProjects, color: '#F59E0B' },
    { name: 'Completed', value: stats.completedProjects, color: '#10B981' }
  ];

  const taskStatusData = [
    { name: 'To Do', value: stats.tasksTodo, color: '#6B7280' },
    { name: 'In Progress', value: stats.tasksInProgress, color: '#F59E0B' },
    { name: 'Done', value: stats.tasksCompleted, color: '#10B981' }
  ];

  const userRoleData = [
    { name: 'Employees', value: stats.totalEmployees, color: '#3B82F6' },
    { name: 'Managers', value: stats.totalManagers, color: '#8B5CF6' },
    { name: 'Clients', value: stats.totalClients, color: '#F59E0B' }
  ];

  const weeklyData = [
    { name: 'Week 1', projects: Math.floor(stats.totalProjects * 0.2), tasks: Math.floor(stats.totalTasks * 0.3) },
    { name: 'Week 2', projects: Math.floor(stats.totalProjects * 0.4), tasks: Math.floor(stats.totalTasks * 0.5) },
    { name: 'Week 3', projects: Math.floor(stats.totalProjects * 0.6), tasks: Math.floor(stats.totalTasks * 0.7) },
    { name: 'Week 4', projects: stats.totalProjects, tasks: stats.totalTasks }
  ];

  return (
    <div className="space-y-8">
      {/* <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.name || 'Admin'}! Here's your system overview.</p>
      </div> */}

            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-blue-100">Here's your task overview and recent activity.</p>
      </div>
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Projects</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalProjects}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">{stats.completedProjects} completed</span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-blue-600 font-medium">{stats.runningProjects} running</span>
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">{stats.tasksCompleted} done</span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-yellow-600 font-medium">{stats.tasksInProgress} in progress</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalEmployees + stats.totalManagers + stats.totalClients}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
<svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
  <circle cx="16" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197" />
</svg>

            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-600 font-medium">{stats.totalEmployees} employees</span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-purple-600 font-medium">{stats.totalManagers} managers</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resources</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalResources}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">{stats.availableResources} available</span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-red-600 font-medium">{stats.totalResources - stats.availableResources} allocated</span>
          </div>
        </div>
      </div>

      {/* Projects Due Soon Alert */}
      {stats.projectsDueSoon > 0 && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                <strong>{stats.projectsDueSoon} project(s)</strong> have deadlines within the next week:
              </p>
              <ul className="mt-2 text-sm text-red-600">
                {projectsDueSoon.slice(0, 3).map(project => (
                  <li key={project.id}>• {project.name} - Due: {new Date(project.endDate).toLocaleDateString()}</li>
                ))}
                {projectsDueSoon.length > 3 && <li>• ... and {projectsDueSoon.length - 3} more</li>}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Project Status Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status Distribution</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={projectStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {projectStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Status Distribution</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={taskStatusData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* User Role Distribution */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Role Distribution</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={userRoleData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {userRoleData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Activity Trend */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Overview</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="projects" stroke="#3B82F6" fillOpacity={1} fill="url(#colorProjects)" />
              <Area type="monotone" dataKey="tasks" stroke="#10B981" fillOpacity={1} fill="url(#colorTasks)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
