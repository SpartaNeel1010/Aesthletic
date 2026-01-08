import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCartCount } from '../store/slices/cartSlice';
import logo from '../assets/logo.png';

function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const cartCount = useSelector(selectCartCount);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="container-custom">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img 
              src={logo} 
              alt="Aesthletic Logo" 
              className="h-10 w-10 object-contain"
            />
            <span className="text-2xl logo-text">
              AESTHLETIC
            </span>
          </Link>

          {/* Search and Actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-10 pr-4 py-2 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </div>
            </form>

            {/* Admin Button */}
            {isAdmin && (
              <Link 
                to="/admin"
                className="px-4 py-2 bg-black text-white text-sm font-semibold hover:bg-gray-800 transition-colors rounded"
              >
                Admin
              </Link>
            )}

            {/* Account */}
            <Link 
              to={isAuthenticated ? '/account' : '/login'}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <User size={22} />
            </Link>

            {/* Cart */}
            <Link 
              to="/cart"
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-200">
            {/* Admin Button for Mobile */}
            {isAdmin && (
              <Link 
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="mb-4 px-4 py-2 bg-black text-white text-sm font-semibold hover:bg-gray-800 transition-colors rounded text-center inline-block"
              >
                Admin Dashboard
              </Link>
            )}
            
            <form onSubmit={handleSearch} className="md:hidden">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 focus:outline-none focus:border-black transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </div>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;

