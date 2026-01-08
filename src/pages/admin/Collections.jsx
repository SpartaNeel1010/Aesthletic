import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUrl';

function Collections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tagline: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [hoverImageFile, setHoverImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      const response = await api.get('/collections');
      setCollections(response.data);
    } catch (error) {
      toast.error('Failed to fetch collections');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (collection) => {
    setEditingId(collection._id);
    setFormData({
      name: collection.name,
      description: collection.description || '',
      tagline: collection.tagline || ''
    });
    setImageFile(null);
    setHoverImageFile(null);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this collection?')) {
      return;
    }

    try {
      await api.delete(`/admin/collections/${id}`);
      toast.success('Collection deleted');
      fetchCollections();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete collection');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error('Collection name is required');
      return;
    }

    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('tagline', formData.tagline);
      
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }
      
      if (hoverImageFile) {
        formDataToSend.append('hoverImage', hoverImageFile);
      }

      if (editingId) {
        await api.patch(`/admin/collections/${editingId}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Collection updated');
      } else {
        await api.post('/admin/collections', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Collection created');
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ name: '', description: '', tagline: '' });
      setImageFile(null);
      setHoverImageFile(null);
      fetchCollections();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save collection');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: '', description: '', tagline: '' });
    setImageFile(null);
    setHoverImageFile(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black">Collections</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Collection
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">
            {editingId ? 'Edit Collection' : 'New Collection'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-semibold mb-2">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">Tagline</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder='e.g., "9-5 is the Real Test Match."'
                className="input-field"
              />
              <p className="text-sm text-gray-500 mt-1">Optional catchy phrase displayed on collection page</p>
            </div>

            <div>
              <label className="block font-semibold mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                className="input-field"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">Main Image *</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:border-0 file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800"
              />
              <p className="text-sm text-gray-500 mt-1">This is the default image shown for the collection</p>
            </div>

            <div>
              <label className="block font-semibold mb-2">Hover Image *</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setHoverImageFile(e.target.files[0])}
                className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:border-0 file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800"
              />
              <p className="text-sm text-gray-500 mt-1">This image appears when users hover over the collection</p>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Saving...' : (editingId ? 'Update' : 'Create')}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary px-6 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Collections List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
          </div>
        ) : collections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {collections.map((collection) => (
              <div key={collection._id} className="border-2 border-gray-200 overflow-hidden">
                <div className="grid grid-cols-2 gap-1 bg-gray-100">
                  <div className="aspect-video bg-gray-200">
                    {collection.image ? (
                      <img
                        src={getImageUrl(collection.image)}
                        alt={`${collection.name} - Main`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                        Main Image
                      </div>
                    )}
                  </div>
                  <div className="aspect-video bg-gray-300">
                    {collection.hoverImage ? (
                      <img
                        src={getImageUrl(collection.hoverImage)}
                        alt={`${collection.name} - Hover`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                        Hover Image
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-1">{collection.name}</h3>
                  {collection.tagline && (
                    <p className="text-sm text-gray-800 italic mb-2">"{collection.tagline}"</p>
                  )}
                  {collection.description && (
                    <p className="text-sm text-gray-600 mb-3">{collection.description}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(collection)}
                      className="flex-1 py-2 border-2 border-black hover:bg-black hover:text-white transition-colors font-semibold flex items-center justify-center gap-2"
                    >
                      <Edit size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(collection._id)}
                      className="flex-1 py-2 border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-colors font-semibold flex items-center justify-center gap-2"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No collections found</p>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={20} />
              Add Your First Collection
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Collections;

