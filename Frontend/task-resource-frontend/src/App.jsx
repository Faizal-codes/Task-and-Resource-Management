import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './components/Toast';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ClientDashboard from './pages/ClientDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ProjectsPage from './pages/ProjectsPage';
import TasksPage from './pages/TasksPage';
import ResourcesPage from './pages/ResourcesPage';
import ManagerLayout from './layouts/ManagerLayout';
import ManagerHome from './pages/ManagerHome';
import AdminLayout from './layouts/AdminLayout';
import AdminHome from './pages/AdminHome';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminProjectsPage from './pages/AdminProjectsPage';
import AdminResourcesPage from './pages/AdminResourcesPage';
import AdminNotificationsPage from './pages/AdminNotificationsPage';
import ManagerNotificationsPage from './pages/ManagerNotificationsPage';
import EmployeeLayout from './layouts/EmployeeLayout';
import EmployeeHome from './pages/EmployeeHome';
import EmployeeAndManagerProfile from './pages/EmployeeAndManagerProfile';
import CommentsPage from './pages/CommentsPage';
import KanbanPage from './pages/employee/KanbanPage';
import EmployeeRatingPage from './pages/EmployeeRatingPage';
import ClientLayout from './layouts/ClientLayout';
import ClientHome from './pages/ClientHome';
import ClientProjectView from './pages/ClientProjectView';
import ManagerRatingPage from './pages/ManagerRatingPage';
import AdminReportsPage from './pages/AdminReportsPage';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

        {/* Admin routes use AdminLayout which includes the sidebar */}
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminHome />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="projects" element={<AdminProjectsPage />} />
          <Route path="resources" element={<AdminResourcesPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
        </Route>

        {/* Employee routes use EmployeeLayout which includes the sidebar */}
        <Route path="/employee" element={<ProtectedRoute role="employee"><EmployeeLayout /></ProtectedRoute>}>
          <Route index element={<EmployeeHome />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="comments" element={<CommentsPage />} />
          <Route path="kanban" element={<KanbanPage />} />
          <Route path="profile" element={<EmployeeAndManagerProfile />} />
          <Route path="task-rating" element={<EmployeeRatingPage />} />
        </Route>

        {/* Legacy routes for backward compatibility */}
        {/* <Route path="/admin-dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>}/> */}
        {/* <Route path="/employee-dashboard" element={<ProtectedRoute role="employee"><EmployeeDashboard /></ProtectedRoute>}/> */}
        {/* Legacy client route for backward compatibility */}
        {/* <Route path="/client-dashboard" element={<ProtectedRoute role="client"><ClientDashboard /></ProtectedRoute>}/> */}
        
        {/* Client routes use ClientLayout which includes the sidebar */}
        <Route path="/client" element={<ProtectedRoute role="client"><ClientLayout /></ProtectedRoute>}>
          <Route index element={<ClientHome />} />
          <Route path="projects" element={<ClientProjectView />} />
        </Route>

        {/* Manager routes use ManagerLayout which includes the sidebar */}
        <Route path="/manager" element={<ProtectedRoute role="manager"><ManagerLayout /></ProtectedRoute>}>
          <Route index element={<ManagerHome />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="notifications" element={<ManagerNotificationsPage />} />
          <Route path="rate" element={<ManagerRatingPage />} />
          <Route path="profile" element={<EmployeeAndManagerProfile />} />
        </Route>

        {/* Redirect root to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;