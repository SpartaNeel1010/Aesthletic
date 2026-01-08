import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/imageUrl';

function ProductCard({ product, showDiscount = false }) {
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <Link to={`/product/${product.slug}`} className="group">
      <div className="relative overflow-hidden bg-gray-100 aspect-square mb-3">
        {product.images && product.images.length > 0 ? (
          <img
            src={getImageUrl(product.images[0].url)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
        
        {showDiscount && hasDiscount && (
          <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 text-xs font-bold">
            -{discountPercent}%
          </div>
        )}
      </div>

      <h3 className="font-semibold text-sm mb-1 group-hover:underline">
        {product.name}
      </h3>

      <div className="flex items-center gap-2">
        <span className="font-bold">₹{product.price}</span>
        {hasDiscount && (
          <span className="text-sm text-gray-400 line-through">
            ₹{product.compareAtPrice}
          </span>
        )}
      </div>
    </Link>
  );
}

export default ProductCard;

