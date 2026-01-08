import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, X, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUrl';

function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    compareAtPrice: '',
    tags: [],
    collectionIds: [],
    sizes: [
      { label: 'S', stock: 0 },
      { label: 'M', stock: 0 },
      { label: 'L', stock: 0 },
      { label: 'XL', stock: 0 }
    ],
    isActive: true
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    fetchCollections();
    if (isEdit) {
      fetchProduct();
    }
  }, [id]);

  const fetchCollections = async () => {
    try {
      const response = await api.get('/collections');
      setCollections(response.data);
    } catch (error) {
      toast.error('Failed to fetch collections');
    }
  };

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/admin/products/${id}`);
      const product = response.data;
      
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        compareAtPrice: product.compareAtPrice || '',
        tags: product.tags || [],
        collectionIds: product.collectionIds.map(c => c._id),
        sizes: product.sizes,
        isActive: product.isActive
      });
      setExistingImages(product.images);
    } catch (error) {
      toast.error('Failed to fetch product');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSizeChange = (index, value) => {
    const newSizes = [...formData.sizes];
    newSizes[index].stock = parseInt(value) || 0;
    setFormData({ ...formData, sizes: newSizes });
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(t => t !== tag)
    });
  };

  const handleCollectionToggle = (collectionId) => {
    const newCollections = formData.collectionIds.includes(collectionId)
      ? formData.collectionIds.filter(id => id !== collectionId)
      : [...formData.collectionIds, collectionId];
    
    setFormData({ ...formData, collectionIds: newCollections });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setNewImages([...newImages, ...files]);
  };

  const handleRemoveNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price) {
      toast.error('Please fill in required fields');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('compareAtPrice', formData.compareAtPrice || '');
      formDataToSend.append('tags', JSON.stringify(formData.tags));
      formDataToSend.append('collectionIds', JSON.stringify(formData.collectionIds));
      formDataToSend.append('sizes', JSON.stringify(formData.sizes));
      formDataToSend.append('isActive', formData.isActive);
      
      if (isEdit) {
        formDataToSend.append('existingImages', JSON.stringify(existingImages));
      }

      newImages.forEach(file => {
        formDataToSend.append('images', file);
      });

      if (isEdit) {
        await api.patch(`/admin/products/${id}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Product updated');
      } else {
        await api.post('/admin/products', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Product created');
      }

      navigate('/admin/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Link to="/admin/products" className="flex items-center gap-2 text-sm font-semibold mb-6 hover:underline">
        <ArrowLeft size={16} />
        Back to Products
      </Link>

      <h1 className="text-3xl font-black mb-8">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h1>

      <form onSubmit={handleSubmit} className="max-w-4xl">
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Basic Info */}
          <div>
            <label className="block font-semibold mb-2">Product Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-2">Price *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="input-field"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">Compare at Price</label>
              <input
                type="number"
                name="compareAtPrice"
                value={formData.compareAtPrice}
                onChange={handleChange}
                className="input-field"
                min="0"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block font-semibold mb-2">Tags</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="input-field flex-1"
                placeholder="Add a tag..."
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 font-semibold transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span key={index} className="px-3 py-1 bg-black text-white text-sm flex items-center gap-2">
                  {tag}
                  <button type="button" onClick={() => handleRemoveTag(tag)}>
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div>
            <label className="block font-semibold mb-2">Collections</label>
            <div className="flex flex-wrap gap-2">
              {collections.map((collection) => (
                <button
                  key={collection._id}
                  type="button"
                  onClick={() => handleCollectionToggle(collection._id)}
                  className={`px-4 py-2 border-2 font-semibold transition-colors ${
                    formData.collectionIds.includes(collection._id)
                      ? 'border-black bg-black text-white'
                      : 'border-gray-300 hover:border-black'
                  }`}
                >
                  {collection.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="block font-semibold mb-2">Sizes & Stock</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {formData.sizes.map((size, index) => (
                <div key={index}>
                  <label className="block text-sm mb-1 font-medium">{size.label}</label>
                  <input
                    type="number"
                    value={size.stock}
                    onChange={(e) => handleSizeChange(index, e.target.value)}
                    className="input-field"
                    min="0"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="block font-semibold mb-2">Product Images</label>
            
            {/* Existing Images */}
            {isEdit && existingImages.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Current Images:</p>
                <div className="grid grid-cols-4 gap-4">
                  {existingImages.map((image, index) => (
                    <div key={index} className="relative aspect-square bg-gray-100">
                      <img
                        src={getImageUrl(image.url)}
                        alt={`Product ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Images Preview */}
            {newImages.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">New Images:</p>
                <div className="grid grid-cols-4 gap-4">
                  {newImages.map((file, index) => (
                    <div key={index} className="relative aspect-square bg-gray-100">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`New ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNewImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:border-0 file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-5 h-5"
            />
            <label htmlFor="isActive" className="font-semibold">Product is Active</label>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary py-3 px-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
            </button>
            <Link to="/admin/products" className="btn-secondary py-3 px-8">
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;

