import { useState, useEffect, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';

function ClientDashboard() {
  const { logout, user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const projectsRes = await api.get('/projects');
      // Filter projects for this client using ClientId
      const clientProjects = projectsRes.data.filter(project => {
        return project.clientId === user.id;
      });
      setProjects(clientProjects);
      setLoading(false);
    } catch (err) {
      console.error(err);
      logout(); // Redirect on token expiration
    }
  };

  // Redirect to new client dashboard
  if (!loading) {
    return <Navigate to="/client" replace />;
  }

  // Keep the original return for backward compatibility during loading
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Client Dashboard</h1>
        <button
          onClick={logout}
          className="mb-4 bg-red-600 text-white p-2 rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Project Progress</h2>
          {projects.map((project) => (
            <div key={project.id} className="mb-4 p-4 border rounded">
              <h3 className="font-semibold">{project.name}</h3>
              <p>{project.description}</p>
              <div className="mt-2">
                <label>Progress: </label>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-green-500 h-4 rounded-full"
                    style={{ width: project.status === 'Completed' ? '100%' : '50%' }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ClientDashboard;