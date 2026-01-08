import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';

function CollectionPage() {
  const { slug } = useParams();
  const [collection, setCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    sort: 'popularity',
    minPrice: '',
    maxPrice: '',
    productType: '',
    size: '',
    color: ''
  });
  const [settings, setSettings] = useState(null);
  const [availableFilters, setAvailableFilters] = useState({
    types: [],
    sizes: [],
    colors: []
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/admin/settings');
        setSettings(response.data);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };

    fetchSettings();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.sort) params.append('sort', filters.sort);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.productType) params.append('productType', filters.productType);
        if (filters.size) params.append('size', filters.size);
        if (filters.color) params.append('color', filters.color);

        const response = await api.get(`/collections/${slug}/products?${params.toString()}`);
        setCollection(response.data.collection);
        setProducts(response.data.products);

        // Extract available filter options from products
        const types = new Set();
        const sizes = new Set();
        const colors = new Set();

        response.data.products.forEach(product => {
          // Extract product types from tags
          product.tags?.forEach(tag => types.add(tag));
          // Extract available sizes
          product.sizes?.forEach(size => {
            if (size.stock > 0) sizes.add(size.label);
          });
          // Extract colors/variants from tags (assuming color tags)
          product.tags?.forEach(tag => {
            if (['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Navy', 'Grey', 'Pink'].some(color => 
              tag.toLowerCase().includes(color.toLowerCase())
            )) {
              colors.add(tag);
            }
          });
        });

        setAvailableFilters({
          types: Array.from(types),
          sizes: Array.from(sizes).sort(),
          colors: Array.from(colors)
        });
      } catch (error) {
        console.error('Failed to fetch collection:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="text-3xl font-bold">Collection not found</h1>
      </div>
    );
  }

  return (
    <div>
      {/* Collection Header with Tagline */}
      <section className="bg-white py-12 border-b">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">{collection.name}</h1>
          {collection.tagline && (
            <p className="text-xl md:text-2xl text-gray-700 italic mt-4">
              "{collection.tagline}"
            </p>
          )}
          {collection.description && (
            <p className="text-base text-gray-600 max-w-2xl mx-auto mt-4">
              {collection.description}
            </p>
          )}
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-gray-200 py-6 bg-white sticky top-20 z-30">
        <div className="container-custom">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Left side filters */}
            <div className="flex flex-wrap gap-3 items-center">
              {/* Product Type */}
              {availableFilters.types.length > 0 && (
                <div className="relative">
                  <select
                    value={filters.productType}
                    onChange={(e) => handleFilterChange('productType', e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded px-4 pr-10 py-2 text-sm focus:outline-none focus:border-black cursor-pointer"
                  >
                    <option value="">Product Type</option>
                    {availableFilters.types.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" size={16} />
                </div>
              )}

              {/* Size */}
              {availableFilters.sizes.length > 0 && (
                <div className="relative">
                  <select
                    value={filters.size}
                    onChange={(e) => handleFilterChange('size', e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded px-4 pr-10 py-2 text-sm focus:outline-none focus:border-black cursor-pointer"
                  >
                    <option value="">Size</option>
                    {availableFilters.sizes.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" size={16} />
                </div>
              )}

              {/* Colour/Variant */}
              {availableFilters.colors.length > 0 && (
                <div className="relative">
                  <select
                    value={filters.color}
                    onChange={(e) => handleFilterChange('color', e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded px-4 pr-10 py-2 text-sm focus:outline-none focus:border-black cursor-pointer"
                  >
                    <option value="">Colour/Variant</option>
                    {availableFilters.colors.map(color => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" size={16} />
                </div>
              )}

              {/* Price Range */}
              <div className="relative">
                <select
                  value={
                    filters.minPrice === '' && filters.maxPrice === '' ? '' :
                    filters.minPrice === '0' && filters.maxPrice === '500' ? '0-500' :
                    filters.minPrice === '500' && filters.maxPrice === '1000' ? '500-1000' :
                    filters.minPrice === '1000' && filters.maxPrice === '2000' ? '1000-2000' :
                    filters.minPrice === '2000' && filters.maxPrice === '' ? '2000-' :
                    'custom'
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '') {
                      handleFilterChange('minPrice', '');
                      handleFilterChange('maxPrice', '');
                    } else if (value === '0-500') {
                      handleFilterChange('minPrice', '0');
                      handleFilterChange('maxPrice', '500');
                    } else if (value === '500-1000') {
                      handleFilterChange('minPrice', '500');
                      handleFilterChange('maxPrice', '1000');
                    } else if (value === '1000-2000') {
                      handleFilterChange('minPrice', '1000');
                      handleFilterChange('maxPrice', '2000');
                    } else if (value === '2000-') {
                      handleFilterChange('minPrice', '2000');
                      handleFilterChange('maxPrice', '');
                    }
                  }}
                  className="appearance-none bg-white border border-gray-300 rounded px-4 pr-10 py-2 text-sm focus:outline-none focus:border-black cursor-pointer"
                >
                  <option value="">Price Range</option>
                  <option value="0-500">Under ₹500</option>
                  <option value="500-1000">₹500 - ₹1000</option>
                  <option value="1000-2000">₹1000 - ₹2000</option>
                  <option value="2000-">Above ₹2000</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" size={16} />
              </div>
            </div>

            {/* Right side - Sort */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="hidden sm:inline">Sort:</span>
                <div className="relative">
                  <select
                    value={filters.sort}
                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded px-4 pr-10 py-2 text-sm focus:outline-none focus:border-black cursor-pointer"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" size={16} />
                </div>
              </div>
            </div>
          </div>

          {/* Active filters display */}
          {(filters.productType || filters.size || filters.color || filters.minPrice || filters.maxPrice) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.productType && (
                <button
                  onClick={() => handleFilterChange('productType', '')}
                  className="px-3 py-1 bg-black text-white text-sm rounded-full flex items-center gap-2 hover:bg-gray-800"
                >
                  {filters.productType}
                  <span className="text-lg">×</span>
                </button>
              )}
              {filters.size && (
                <button
                  onClick={() => handleFilterChange('size', '')}
                  className="px-3 py-1 bg-black text-white text-sm rounded-full flex items-center gap-2 hover:bg-gray-800"
                >
                  Size: {filters.size}
                  <span className="text-lg">×</span>
                </button>
              )}
              {filters.color && (
                <button
                  onClick={() => handleFilterChange('color', '')}
                  className="px-3 py-1 bg-black text-white text-sm rounded-full flex items-center gap-2 hover:bg-gray-800"
                >
                  {filters.color}
                  <span className="text-lg">×</span>
                </button>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <button
                  onClick={() => {
                    handleFilterChange('minPrice', '');
                    handleFilterChange('maxPrice', '');
                  }}
                  className="px-3 py-1 bg-black text-white text-sm rounded-full flex items-center gap-2 hover:bg-gray-800"
                >
                  Price: {filters.minPrice || '0'} - {filters.maxPrice || '∞'}
                  <span className="text-lg">×</span>
                </button>
              )}
              <button
                onClick={() => setFilters({ sort: 'popularity', minPrice: '', maxPrice: '', productType: '', size: '', color: '' })}
                className="px-3 py-1 text-sm text-gray-600 underline hover:text-black"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="container-custom">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  showDiscount={settings?.saleEnabled}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-gray-600">No products found in this collection.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default CollectionPage;

