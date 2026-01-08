import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

function CollectionsStrip() {
  const [collections, setCollections] = useState([]);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const response = await api.get('/collections');
        setCollections(response.data);
      } catch (error) {
        console.error('Failed to fetch collections:', error);
      }
    };

    fetchCollections();
  }, []);

  if (collections.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-50 border-b border-gray-200">
      <div className="container-custom">
        <nav className="flex items-center justify-center gap-8 py-3 overflow-x-auto">
          {collections.map((collection) => (
            <Link
              key={collection._id}
              to={`/collections/${collection.slug}`}
              className="text-sm font-semibold hover:text-gray-600 transition-colors uppercase whitespace-nowrap"
            >
              {collection.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default CollectionsStrip;

