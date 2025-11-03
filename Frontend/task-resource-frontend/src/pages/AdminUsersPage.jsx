import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { Plus, Edit, Trash2, UserPlus, X } from 'lucide-react';
import { useToast } from '../components/Toast';

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [newUser, setNewUser] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'Employee',
    skills: '',
    workExperience: ''
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      console.log(res.data)
      setUsers(res.data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const userData = {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        skills: newUser.skills.trim() || null,
        workExperience: newUser.workExperience ? parseInt(newUser.workExperience) : null
      };
      
      await api.post('/auth/register', userData);
      setNewUser({ name: '', email: '', password: '', role: 'Employee', skills: '', workExperience: '' });
      showToast('User created successfully', 'success');
      setSelected(null);
      await fetchUsers();
    } catch (err) {
      console.error('Error creating user:', err);
      showToast('Failed to create user. Please try again.', 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/users/${id}`);
        showToast('User deleted successfully', 'success');
        await fetchUsers();
      } catch (err) {
        console.error('Error deleting user:', err);
        showToast('Failed to delete user. Please try again.', 'error');
      }
    }
  };

  const getRoleName = (role) => {
    if (typeof role === 'number') {
      switch (role) {
        case 0: return 'Admin';
        case 1: return 'Manager';
        case 2: return 'Employee';
        case 3: return 'Client';
        default: return 'Unknown';
      }
    }
    return role;
  };

  const getRoleColor = (role) => {
    const roleName = getRoleName(role);
    switch (roleName) {
      case 'Admin': return 'bg-red-100 text-red-800';
      case 'Manager': return 'bg-purple-100 text-purple-800';
      case 'Employee': return 'bg-blue-100 text-blue-800';
      case 'Client': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
            onClick={() => setSelected({ create: true })}
          >
            <Plus size={20} />
            Add User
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
                  <th className="px-6 py-4 text-left">Email</th>
                  <th className="px-6 py-4 text-left">Role</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr
                    key={user.id}
                    className="border-b hover:bg-gray-50 cursor-pointer transition-colors duration-200 even:bg-gray-50/50"
                  >
                    <td className="px-6 py-4 text-sm text-gray-700">{user.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 font-medium">{user.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {getRoleName(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelected(user)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                          title="View Details"
                        >
                          <Edit size={16} />
                        </button>
                        {getRoleName(user.role) !== 'Admin' && (
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="p-1 text-red-600 hover:text-red-800 transition-colors"
                            title="Delete User"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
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
          {users.map(user => (
            <div
              key={user.id}
              className="w-full bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                  {getRoleName(user.role)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelected(user)}
                  className="flex items-center gap-1 px-3 py-1 text-blue-600 hover:text-blue-800 transition-colors text-sm"
                >
                  <Edit size={14} />
                  View Details
                </button>
                {getRoleName(user.role) !== 'Admin' && (
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-800 transition-colors text-sm"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 sm:p-6 animate-fade-in z-50">
          <div className="w-full max-w-lg sm:max-w-xl md:max-w-2xl bg-white rounded-xl p-6 sm:p-8 transform transition-all duration-300 scale-95 animate-slide-up max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-100 shadow-2xl">
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 py-2">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                {selected.create ? 'Create New User' : `User Details - ${selected.name}`}
              </h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-200 p-2 rounded-full hover:bg-gray-100"
              >
                <X size={24} />
              </button>
            </div>
            
            {selected.create ? (
              <form onSubmit={handleCreateUser} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="userName" className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input
                    id="userName"
                    type="text"
                    placeholder="Enter user's full name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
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
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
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
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="userRole" className="block text-sm font-medium text-gray-700">User Role</label>
                  <select
                    id="userRole"
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                  >
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                    <option value="Client">Client</option>
                    {/* <option value="Admin">Admin</option> */}
                  </select>
                </div>
                {(newUser.role === 'Employee' || newUser.role === 'Manager') && (
                  <>
                    <div className="space-y-2">
                      <label htmlFor="userSkills" className="block text-sm font-medium text-gray-700">Skills</label>
                      <input
                        id="userSkills"
                        type="text"
                        placeholder="e.g., React, Java, Node.js, DSA (comma-separated)"
                        value={newUser.skills}
                        onChange={(e) => setNewUser({ ...newUser, skills: e.target.value })}
                        className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="userExperience" className="block text-sm font-medium text-gray-700">Work Experience (Years)</label>
                      <input
                        id="userExperience"
                        type="number"
                        min="0"
                        max="50"
                        placeholder="Enter years of experience"
                        value={newUser.workExperience}
                        onChange={(e) => setNewUser({ ...newUser, workExperience: e.target.value })}
                        className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-gray-50"
                      />
                    </div>
                  </>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-md"
                  >
                    <Plus size={20} />
                    Create User
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">User ID</label>
                    <p className="text-lg text-gray-900">{selected.id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(selected.role)}`}>
                      {getRoleName(selected.role)}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <p className="text-lg text-gray-900">{selected.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email Address</label>
                  <p className="text-lg text-gray-900">{selected.email}</p>
                </div>
                {(selected.role === 2 || selected.role === 1) && (
                  <>
<div>
      <label className="block text-sm font-medium text-gray-700">Skills</label>
      <div className="flex flex-wrap gap-2 mt-2">
        {selected.skills && selected.skills.length > 0 ? (
          selected.skills.split(',').map((skill, index) => {
            const colors = [
              'bg-blue-100 text-blue-800',
              'bg-green-100 text-green-800',
              'bg-yellow-100 text-yellow-800',
              'bg-purple-100 text-purple-800',
              'bg-pink-100 text-pink-800',
              'bg-indigo-100 text-indigo-800',
              'bg-teal-100 text-teal-800',
            ];
            const randomColor = colors[index % colors.length]; 
            return (
              <span
                key={index}
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${randomColor}`}
              >
                {skill.trim()}
              </span>
            );
          })
        ) : (
          <p className="text-lg text-gray-900">Not specified</p>
        )}
      </div>
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700">Work Experience</label>
      <p className="text-lg text-gray-900">
        {selected.workExperience != null ? `${selected.workExperience} years` : 'Not specified'}
      </p>
    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsersPage;
