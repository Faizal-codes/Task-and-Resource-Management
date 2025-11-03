import { useEffect, useState, useContext } from 'react';
import { api } from '../api/api';
import AuthContext from '../contexts/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const { user, token } = useContext(AuthContext);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const checkIfLoggedIn = async () => {
      const meResponse = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const userRole = meResponse.data.role.toLowerCase();
      setTimeout(() => {
        window.location.href = `/${userRole}`;
      }, 100);
    }

    if (token) {
      checkIfLoggedIn();
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/auth/login', { email, password });
      if (!response.data.token) {
        throw new Error('Invalid response from server');
      }
      localStorage.setItem('token', response.data.token);
      const meResponse = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${response.data.token}` }
      });
      const userRole = meResponse.data.role.toLowerCase();
      setTimeout(() => {
        window.location.href = `/${userRole}`;
      }, 100);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      console.error('Login error:', err.response?.data || err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-400 to-blue-300 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="bg-white/95 backdrop-blur-sm p-8 rounded-xl shadow-2xl w-full max-w-md mx-auto transform transition-all hover:scale-[1.01]">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Welcome!</h2>
          <p className="text-sm text-gray-600">Please sign in to your account</p>
        </div>
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-black w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
                placeholder="Enter your email"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-black w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
                placeholder="Enter your password"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transform transition-all active:scale-[0.98] shadow-lg"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
