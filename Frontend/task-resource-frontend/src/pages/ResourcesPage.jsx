import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { Eye, Edit, Plus, X } from 'lucide-react';

function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [newResource, setNewResource] = useState({ name: '', quantity: 1, availabilityStatus: 'Available' });
  const [editResource, setEditResource] = useState({ id: null, name: '', quantity: 1 });

  const fetchResources = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resources');
      setResources(res.data || []);
    } catch (err) {
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResources(); }, []);

  const createResource = async (e) => {
    e.preventDefault();
    try {
      await api.post('/resources', { ...newResource, type: 'Equipment' });
      setNewResource({ name: '', quantity: 1, availabilityStatus: 'Available' });
      setCreateOpen(false);
      await fetchResources();
    } catch (err) { console.error(err); }
  };

  const openView = (r) => {
    setSelected(r);
    setViewOpen(true);
  };

  const openEdit = (r) => {
    setSelected(r);
    setEditResource({ id: r.id, name: r.name, quantity: r.quantity ?? 1 });
    setEditOpen(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const r = selected;
      const dto = {
        id: r.id,
        name: editResource.name,
        type: 'Equipment',
        quantity: editResource.quantity,
        inUse: r.inUse ?? 0,
        available: r.available ?? Math.max(0, (editResource.quantity || 0) - (r.inUse || 0)),
        createdById: r.createdById,
        availabilityStatus: r.availabilityStatus || 'Available'
      };
      await api.put(`/resources/${r.id}`, dto);
      setEditOpen(false);
      setSelected(null);
      await fetchResources();
    } catch (err) { console.error(err); }
  };

  const getStatusBadge = (status) => {
    const base = 'px-2 py-1 rounded-full text-xs font-medium';
    if (status === 'Available') return base + ' bg-green-100 text-green-700';
    if (status === 'InUse') return base + ' bg-yellow-100 text-yellow-700';
    return base + ' bg-gray-100 text-gray-700';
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
          <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
            onClick={() => setCreateOpen(true)}
          >
            <Plus size={20} />
            Add Resource
          </button>
        </div>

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
                    <td className="px-6 py-4 text-sm text-gray-700 font-medium">{resource.name}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(resource.type)}`}>
                        {resource.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{resource.quantity ?? '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{resource.inUse ?? 0}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{resource.available ?? Math.max(0, (resource.quantity || 0) - (resource.inUse || 0))}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={getStatusBadge(resource.availabilityStatus)}>
                        {resource.availabilityStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openView(resource)} className="p-1 text-gray-600 hover:text-gray-800" title="View">
                          <Eye size={18} />
                        </button>
                        <button onClick={() => openEdit(resource)} className="p-1 text-blue-600 hover:text-blue-800" title="Edit">
                          <Edit size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* === UNIFIED MODAL BASE === */}
      {(createOpen || viewOpen || editOpen) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl p-8 transform transition-all duration-300 scale-100">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {createOpen ? 'Create Resource' : viewOpen ? 'Resource Details' : 'Edit Resource'}
              </h2>
              <button
                onClick={() => {
                  setCreateOpen(false);
                  setViewOpen(false);
                  setEditOpen(false);
                  setSelected(null);
                  setEditResource({ id: null, name: '', quantity: 1 });
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Create Form */}
            {createOpen && (
              <form onSubmit={createResource} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    value={newResource.name}
                    onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter the name of Resource"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    value={newResource.quantity}
                    onChange={(e) => setNewResource({ ...newResource, quantity: parseInt(e.target.value) || 1 })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={newResource.availabilityStatus}
                    onChange={(e) => setNewResource({ ...newResource, availabilityStatus: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Available">Available</option>
                    <option value="InUse">In Use</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setCreateOpen(false)} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                    <Plus size={18} /> Create
                  </button>
                </div>
              </form>
            )}

            {/* View Details */}
            {viewOpen && selected && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">ID</label>
                    <p className="text-xl font-semibold text-gray-900 mt-1">{selected.id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Type</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${getTypeColor(selected.type)}`}>
                      {getTypeIcon(selected.type)} {selected.type}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <p className="text-xl font-semibold text-gray-900 mt-1">{selected.name}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                    <p className="text-xl font-semibold text-gray-900 mt-1">{selected.quantity ?? '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">In Use</label>
                    <p className="text-xl font-semibold text-gray-900 mt-1">{selected.inUse ?? 0}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Available</label>
                    <p className="text-xl font-semibold text-gray-900 mt-1">
                      {selected.available ?? Math.max(0, (selected.quantity || 0) - (selected.inUse || 0))}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${getStatusBadge(selected.availabilityStatus).split(' ').slice(1).join(' ')}`}>
                      {selected.availabilityStatus}
                    </span>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => { setViewOpen(false); openEdit(selected); }}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <Edit size={18} /> Edit
                  </button>
                </div>
              </div>
            )}

            {/* Edit Form */}
            {editOpen && selected && (
              <form onSubmit={saveEdit} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    value={editResource.name}
                    onChange={(e) => setEditResource({ ...editResource, name: e.target.value })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    value={editResource.quantity}
                    onChange={(e) => setEditResource({ ...editResource, quantity: parseInt(e.target.value) || 1 })}
                    className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setEditOpen(false)} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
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

export default ResourcesPage;