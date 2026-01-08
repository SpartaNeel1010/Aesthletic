import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { addToCart } from '../store/slices/cartSlice';
import { getImageUrl } from '../utils/imageUrl';

function ProductPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/products/${slug}`);
        setProduct(response.data);
        
        // Auto-select first available size
        const availableSize = response.data.sizes.find(s => s.stock > 0);
        if (availableSize) {
          setSelectedSize(availableSize.label);
        }
      } catch (error) {
        console.error('Failed to fetch product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }

    const size = product.sizes.find(s => s.label === selectedSize);
    if (quantity > size.stock) {
      toast.error('Not enough stock available');
      return;
    }

    dispatch(addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0]?.url || '',
      size: selectedSize,
      quantity
    }));

    toast.success('Added to cart!');
  };

  const incrementQuantity = () => {
    const size = product.sizes.find(s => s.label === selectedSize);
    if (size && quantity < size.stock) {
      setQuantity(q => q + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="text-3xl font-bold mb-4">Product not found</h1>
        <Link to="/" className="btn-primary inline-block">
          Back to Home
        </Link>
      </div>
    );
  }

  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className="py-12">
      <div className="container-custom">
        {/* Breadcrumb */}
        <div className="mb-8 text-sm">
          <Link to="/" className="text-gray-600 hover:text-black">Home</Link>
          {product.collectionIds && product.collectionIds.length > 0 && (
            <>
              <span className="mx-2">/</span>
              <Link
                to={`/collections/${product.collectionIds[0].slug}`}
                className="text-gray-600 hover:text-black"
              >
                {product.collectionIds[0].name}
              </Link>
            </>
          )}
          <span className="mx-2">/</span>
          <span className="text-black font-medium">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="mb-4">
              <div className="aspect-square bg-gray-100 overflow-hidden">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={getImageUrl(product.images[selectedImage].url)}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>
            </div>

            {/* Image Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-gray-100 overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-black' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={getImageUrl(image.url)}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-4xl font-black mb-4">{product.name}</h1>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl font-bold">₹{product.price}</span>
              {hasDiscount && (
                <>
                  <span className="text-xl text-gray-400 line-through">
                    ₹{product.compareAtPrice}
                  </span>
                  <span className="bg-red-600 text-white px-3 py-1 text-sm font-bold">
                    -{discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-gray-700 mb-6 leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Size Selection */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="font-semibold">Select Size</label>
                {selectedSize && (
                  <span className="text-sm text-gray-600">
                    {product.sizes.find(s => s.label === selectedSize)?.stock || 0} in stock
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size.label}
                    onClick={() => setSelectedSize(size.label)}
                    disabled={size.stock === 0}
                    className={`px-6 py-3 border-2 font-semibold transition-colors ${
                      selectedSize === size.label
                        ? 'border-black bg-black text-white'
                        : size.stock === 0
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-gray-300 hover:border-black'
                    }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <label className="font-semibold block mb-3">Quantity</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={decrementQuantity}
                  className="w-12 h-12 border-2 border-gray-300 flex items-center justify-center hover:border-black transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                <button
                  onClick={incrementQuantity}
                  className="w-12 h-12 border-2 border-gray-300 flex items-center justify-center hover:border-black transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={!selectedSize || quantity === 0}
              className="btn-primary w-full py-4 text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Add to Cart
            </button>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-2">Tags:</p>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-sm text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductPage;

