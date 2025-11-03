import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { Plus, Edit, Trash2, Eye, X } from 'lucide-react';
import { useToast } from '../components/Toast';

function AdminResourcesPage() {
  const [resources, setResources] = useState([]);
  const [selected, setSelected] = useState(null);
  const [newResource, setNewResource] = useState({ name: '', quantity: 1, availabilityStatus: 'Available' });
  const [editResource, setEditResource] = useState({ id: null, name: '', quantity: 1 });
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const { showToast } = useToast();

  useEffect(() => { fetchResources(); }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resources');
      setResources(res.data || []);
    } catch (err) {
      console.error(err);
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      await api.post('/resources', { ...newResource, type: 'Equipment' }); // Hardcoded
      showToast('Resource created successfully', 'success');
      setNewResource({ name: '', quantity: 1, availabilityStatus: 'Available' });
      setSelected(null);
      await fetchResources();
    } catch (err) {
      showToast('Failed to create resource.', 'error');
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    try {
      await api.delete(`/resources/${id}`);
      showToast('Resource deleted', 'success');
      setSelected(null);
      await fetchResources();
    } catch (err) {
      showToast('Failed to delete.', 'error');
    }
  };

  const openView = (r) => {
    setSelected(r);
    setIsEditMode(false);
  };

  const openEdit = (r) => {
    setSelected(r);
    setEditResource({ id: r.id, name: r.name, quantity: r.quantity ?? 1 });
    setIsEditMode(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const r = selected;
      const dto = {
        id: r.id,
        name: editResource.name,
        type: r.type, // preserve original type
        quantity: editResource.quantity,
        inUse: r.inUse ?? 0,
        available: Math.max(0, (editResource.quantity || 0) - (r.inUse || 0)),
        createdById: r.createdById,
        availabilityStatus: r.availabilityStatus || 'Available'
      };
      await api.put(`/resources/${r.id}`, dto);
      showToast('Resource updated', 'success');
      setIsEditMode(false);
      setSelected(null);
      await fetchResources();
    } catch (err) {
      showToast('Update failed.', 'error');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Human': return 'bg-purple-100 text-purple-800';
      case 'Equipment': return 'bg-blue-100 text-blue-800';
      case 'Budget': return 'bg-green-100 text-green-800';
      case 'Other': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'InUse': return 'bg-yellow-100 text-yellow-800';
      case 'Reserved': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Human': return 'People';
      case 'Equipment': return 'Tool';
      case 'Budget': return 'Money';
      case 'Other': return 'Box';
      default: return 'Unknown';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg font-semibold text-black">Loading Resources...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-gray-50 to-white p-6">
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Resource Management</h1>
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
            onClick={() => setSelected({ create: true })}
          >
            <Plus size={20} />
            Add Resource
          </button>
        </div>

        {/* === FULL TABLE – SAME AS MANAGER === */}
        <div className="hidden md:block">
          <div className="w-full overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm font-semibold">
                  <th className="px-6 py-4 text-left">ID</th>
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Type</th>
                  <th className="px-6 py-4 text-left">Quantity</th>
                  <th className="px-6 py-4 text-left">In Use</th>
                  <th className="px-6 py-4 text-left">Available</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {resources.map(resource => (
                  <tr key={resource.id} className="border-b hover:bg-gray-50 transition-colors even:bg-gray-50/50">
                    <td className="px-6 py-4 text-sm text-gray-700">{resource.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-700">{resource.name}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(resource.type)}`}>
                        {resource.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{resource.quantity ?? '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{resource.inUse ?? 0}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {resource.available ?? Math.max(0, (resource.quantity || 0) - (resource.inUse || 0))}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(resource.availabilityStatus)}`}>
                        {resource.availabilityStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openView(resource)} className="p-1 text-gray-600 hover:text-gray-800" title="View">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => openEdit(resource)} className="p-1 text-blue-600 hover:text-blue-800" title="Edit">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDeleteResource(resource.id)} className="p-1 text-red-600 hover:text-red-800" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards – Show In Use & Available */}
        <div className="md:hidden space-y-6">
          {resources.map(resource => (
            <div key={resource.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-semibold text-gray-900">{resource.name}</h3>
              <div className="flex gap-2 mt-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(resource.type)}`}>
                  {resource.type}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(resource.availabilityStatus)}`}>
                  {resource.availabilityStatus}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mt-3">
                <div><strong>ID:</strong> {resource.id}</div>
                <div><strong>Qty:</strong> {resource.quantity || '-'}</div>
                <div><strong>In Use:</strong> {resource.inUse ?? 0}</div>
                <div><strong>Available:</strong> {resource.available ?? Math.max(0, (resource.quantity || 0) - (resource.inUse || 0))}</div>
              </div>
              <div className="flex gap-2 mt-4 flex-wrap">
                <button onClick={() => openView(resource)} className="flex items-center gap-1 px-3 py-1 text-gray-600 hover:text-gray-800 text-sm"><Eye size={14} /> View</button>
                <button onClick={() => openEdit(resource)} className="flex items-center gap-1 px-3 py-1 text-blue-600 hover:text-blue-800 text-sm"><Edit size={14} /> Edit</button>
                <button onClick={() => handleDeleteResource(resource.id)} className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-800 text-sm"><Trash2 size={14} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>


      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl p-8 transform transition-all duration-300 scale-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {selected.create ? 'Create Resource' : isEditMode ? 'Edit Resource' : 'Resource Details'}
              </h2>
              <button
                onClick={() => {
                  setSelected(null);
                  setIsEditMode(false);
                  setEditResource({ id: null, name: '', quantity: 1 });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Create – NO TYPE FIELD */}
            {selected.create && (
              <form onSubmit={handleCreateResource} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    value={newResource.name}
                    onChange={e => setNewResource({ ...newResource, name: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    value={newResource.quantity}
                    onChange={e => setNewResource({ ...newResource, quantity: parseInt(e.target.value) || 1 })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={newResource.availabilityStatus}
                    onChange={e => setNewResource({ ...newResource, availabilityStatus: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Available">Available</option>
                    <option value="InUse">In Use</option>
                    {/* <option value="Reserved">Reserved</option> */}
                  </select>
                </div>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setSelected(null)} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                    <Plus size={18} /> Create
                  </button>
                </div>
              </form>
            )}

            {/* View Details */}
            {!selected.create && !isEditMode && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div><label className="block text-sm font-medium text-gray-700">ID</label><p className="text-xl font-semibold text-gray-900 mt-1">{selected.id}</p></div>
                  <div><label className="block text-sm font-medium text-gray-700">Type</label><span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${getTypeColor(selected.type)}`}>{getTypeIcon(selected.type)} {selected.type}</span></div>
                </div>
                <div><label className="block text-sm font-medium text-gray-700">Name</label><p className="text-xl font-semibold text-gray-900 mt-1">{selected.name}</p></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div><label className="block text-sm font-medium text-gray-700">Quantity</label><p className="text-xl font-semibold text-gray-900 mt-1">{selected.quantity || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-gray-700">In Use</label><p className="text-xl font-semibold text-gray-900 mt-1">{selected.inUse ?? 0}</p></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div><label className="block text-sm font-medium text-gray-700">Available</label><p className="text-xl font-semibold text-gray-900 mt-1">{selected.available ?? Math.max(0, (selected.quantity || 0) - (selected.inUse || 0))}</p></div>
                  <div><label className="block text-sm font-medium text-gray-700">Status</label><span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${getStatusColor(selected.availabilityStatus)}`}>{selected.availabilityStatus}</span></div>
                </div>
                <div className="flex justify-end gap-3">
                  <button onClick={() => openEdit(selected)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"><Edit size={18} /> Edit</button>
                  <button onClick={() => handleDeleteResource(selected.id)} className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"><Trash2 size={18} /> Delete</button>
                </div>
              </div>
            )}

            {/* Edit */}
            {isEditMode && (
              <form onSubmit={saveEdit} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    value={editResource.name}
                    onChange={e => setEditResource({ ...editResource, name: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    value={editResource.quantity}
                    onChange={e => setEditResource({ ...editResource, quantity: parseInt(e.target.value) || 1 })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setIsEditMode(false)} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                    <Edit size={18} /> Save
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminResourcesPage;