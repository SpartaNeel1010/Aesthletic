import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Package, MapPin, User as UserIcon, LogOut } from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

function Account() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      toast.success('Logged out successfully');
      window.location.href = '/';
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <div className="py-12">
      <div className="container-custom">
        <h1 className="text-4xl font-black mb-8">MY ACCOUNT</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Profile */}
          <div className="border-2 border-gray-200 p-6 hover:border-black transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-black text-white rounded-full">
                <UserIcon size={24} />
              </div>
              <h2 className="text-xl font-bold">Profile</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Manage your personal information
            </p>
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">Name:</span> {user?.name}</p>
              <p><span className="font-semibold">Email:</span> {user?.email}</p>
            </div>
          </div>

          {/* Orders */}
          <Link
            to="/account/orders"
            className="border-2 border-gray-200 p-6 hover:border-black transition-colors"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-black text-white rounded-full">
                <Package size={24} />
              </div>
              <h2 className="text-xl font-bold">Orders</h2>
            </div>
            <p className="text-gray-600">
              Track and manage your orders
            </p>
          </Link>

          {/* Addresses */}
          <div className="border-2 border-gray-200 p-6 hover:border-black transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-black text-white rounded-full">
                <MapPin size={24} />
              </div>
              <h2 className="text-xl font-bold">Addresses</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Manage your saved addresses
            </p>
            {user?.addresses && user.addresses.length > 0 ? (
              <p className="text-sm text-gray-500">
                {user.addresses.length} {user.addresses.length === 1 ? 'address' : 'addresses'} saved
              </p>
            ) : (
              <p className="text-sm text-gray-500">No addresses saved</p>
            )}
          </div>
        </div>

        {/* Logout Button */}
        <div className="mt-8">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-6 py-3 border-2 border-black hover:bg-black hover:text-white transition-colors font-semibold"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Account;

