import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Minus, Plus, X, ShoppingBag } from 'lucide-react';
import { selectCartItems, selectCartTotal, updateCartItem, removeFromCart } from '../store/slices/cartSlice';
import { getImageUrl } from '../utils/imageUrl';

function Cart() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);

  const handleUpdateQuantity = (productId, size, newQuantity) => {
    if (newQuantity < 1) return;
    dispatch(updateCartItem({ productId, size, quantity: newQuantity }));
  };

  const handleRemoveItem = (productId, size) => {
    dispatch(removeFromCart({ productId, size }));
  };

  const shippingCost = cartTotal >= 500 ? 0 : 50;
  const total = cartTotal + shippingCost;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-12">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto mb-4 text-gray-300" />
          <h1 className="text-3xl font-black mb-2">YOUR CART IS EMPTY</h1>
          <p className="text-gray-600 mb-6">Add some products to get started</p>
          <Link to="/" className="btn-primary inline-block">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="container-custom">
        <h1 className="text-4xl font-black mb-8">SHOPPING CART</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-4 p-4 border-2 border-gray-200"
              >
                {/* Image */}
                <div className="w-24 h-24 bg-gray-100 flex-shrink-0">
                  {item.image && (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1">
                  <h3 className="font-bold mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">Size: {item.size}</p>
                  <p className="font-bold">₹{item.price}</p>
                </div>

                {/* Quantity Controls */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => handleRemoveItem(item.productId, item.size)}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <X size={20} />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.size, item.quantity - 1)}
                      className="w-8 h-8 border border-gray-300 flex items-center justify-center hover:border-black transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.size, item.quantity + 1)}
                      className="w-8 h-8 border border-gray-300 flex items-center justify-center hover:border-black transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="border-2 border-gray-200 p-6 sticky top-24">
              <h2 className="text-2xl font-black mb-6">ORDER SUMMARY</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">₹{cartTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold">
                    {shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}
                  </span>
                </div>
                {cartTotal < 500 && (
                  <p className="text-sm text-gray-500">
                    Add ₹{500 - cartTotal} more for free shipping
                  </p>
                )}
              </div>

              <div className="border-t-2 border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold">Total</span>
                  <span className="text-2xl font-black">₹{total}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn-primary w-full py-4 text-center block">
                Proceed to Checkout
              </Link>

              <Link
                to="/"
                className="block text-center mt-4 text-sm font-semibold hover:underline"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;

