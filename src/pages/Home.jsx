import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { getImageUrl } from '../utils/imageUrl';

function Home() {
  const [settings, setSettings] = useState(null);
  const [collections, setCollections] = useState([]);
  const [products, setProducts] = useState([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, collectionsRes, productsRes] = await Promise.all([
          api.get('/admin/settings'),
          api.get('/collections'),
          api.get('/products?limit=8')
        ]);

        setSettings(settingsRes.data);
        setCollections(collectionsRes.data);
        setProducts(productsRes.data.products);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };

    fetchData();
  }, []);

  // Auto-rotate carousel
  useEffect(() => {
    if (!settings?.heroBanners?.length) return;

    const activeBanners = settings.heroBanners.filter(b => b.enabled);
    if (activeBanners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % activeBanners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [settings]);

  if (!settings) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  const activeBanners = settings.heroBanners?.filter(b => b.enabled) || [];
  const currentBanner = activeBanners[currentBannerIndex];

  const nextBanner = () => {
    setCurrentBannerIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const prevBanner = () => {
    setCurrentBannerIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  const featuredCollections = collections.slice(0, 3);

  return (
    <div>
      {/* Hero Banner Carousel */}
      {activeBanners.length > 0 && (
        <section className="relative bg-gray-900 text-white overflow-hidden">
          <div className="h-[600px] relative">
            {currentBanner && (
              <>
                <img
                  src={getImageUrl(currentBanner.imageUrl)}
                  alt={currentBanner.headline}
                  className="absolute inset-0 w-full h-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30" />
                
                <div className="relative container-custom h-full flex items-center">
                  <div className="max-w-2xl">
                    <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
                      {currentBanner.headline}
                    </h1>
                    <Link
                      to={currentBanner.ctaLink}
                      className="inline-block bg-white text-black px-8 py-4 font-bold text-lg hover:bg-gray-200 transition-colors"
                    >
                      {currentBanner.ctaText}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Carousel Controls */}
          {activeBanners.length > 1 && (
            <>
              <button
                onClick={prevBanner}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 p-3 rounded-full backdrop-blur-sm transition-all"
              >
                <ChevronLeft size={28} />
              </button>
              <button
                onClick={nextBanner}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 p-3 rounded-full backdrop-blur-sm transition-all"
              >
                <ChevronRight size={28} />
              </button>

              {/* Indicators */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
                {activeBanners.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentBannerIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentBannerIndex
                        ? 'bg-white w-8'
                        : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* Our Specialty */}
      {collections.length > 0 && (
        <section className="py-20 bg-gray-50">
          <div className="container-custom">
            <h2 className="text-4xl font-black text-center mb-16 tracking-wider">
              OUR SPECIALTY
            </h2>
            
            {/* Desktop: Single Row with horizontal scroll */}
            <div className="hidden md:flex md:flex-nowrap md:justify-center md:items-center md:gap-8 md:overflow-x-auto md:pb-4">
              {collections.slice(0, 5).map((collection) => (
                <Link
                  key={collection._id}
                  to={`/collections/${collection.slug}`}
                  className="group flex flex-col items-center flex-shrink-0"
                >
                  <div className="w-44 h-44 rounded-full overflow-hidden bg-white shadow-lg group-hover:shadow-2xl transition-all duration-300 group-hover:scale-105 relative">
                    {collection.image ? (
                      <>
                        <img
                          src={getImageUrl(collection.image)}
                          alt={collection.name}
                          className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0 absolute inset-0"
                        />
                        {collection.hoverImage && (
                          <img
                            src={getImageUrl(collection.hoverImage)}
                            alt={`${collection.name} - Hover`}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <span className="text-gray-400 text-base font-bold">
                          {collection.name.substring(0, 2)}
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className="mt-5 text-sm font-bold uppercase tracking-wider text-gray-800 text-center max-w-[180px]">
                    {collection.name}
                  </h3>
                </Link>
              ))}
            </div>

            {/* Mobile: 3-2 Pattern */}
            <div className="md:hidden">
              {/* First row: 3 items */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                {collections.slice(0, 3).map((collection) => (
                  <Link
                    key={collection._id}
                    to={`/collections/${collection.slug}`}
                    className="group flex flex-col items-center"
                  >
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-white shadow-lg group-active:shadow-2xl transition-all duration-300 group-active:scale-105 relative">
                      {collection.image ? (
                        <>
                          <img
                            src={getImageUrl(collection.image)}
                            alt={collection.name}
                            className="w-full h-full object-cover transition-opacity duration-300 group-active:opacity-0 absolute inset-0"
                          />
                          {collection.hoverImage && (
                            <img
                              src={getImageUrl(collection.hoverImage)}
                              alt={`${collection.name} - Hover`}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200">
                          <span className="text-gray-400 text-xs font-bold">
                            {collection.name.substring(0, 2)}
                          </span>
                        </div>
                      )}
                    </div>
                    <h3 className="mt-3 text-[10px] font-bold uppercase tracking-wider text-gray-800 text-center max-w-[100px] leading-tight">
                      {collection.name}
                    </h3>
                  </Link>
                ))}
              </div>

              {/* Second row: 2 items (centered) */}
              {collections.length > 3 && (
                <div className="grid grid-cols-2 gap-6 max-w-[60%] mx-auto">
                  {collections.slice(3, 5).map((collection) => (
                    <Link
                      key={collection._id}
                      to={`/collections/${collection.slug}`}
                      className="group flex flex-col items-center"
                    >
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-white shadow-lg group-active:shadow-2xl transition-all duration-300 group-active:scale-105 relative">
                        {collection.image ? (
                          <>
                            <img
                              src={getImageUrl(collection.image)}
                              alt={collection.name}
                              className="w-full h-full object-cover transition-opacity duration-300 group-active:opacity-0 absolute inset-0"
                            />
                            {collection.hoverImage && (
                              <img
                                src={getImageUrl(collection.hoverImage)}
                                alt={`${collection.name} - Hover`}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200">
                            <span className="text-gray-400 text-xs font-bold">
                              {collection.name.substring(0, 2)}
                            </span>
                          </div>
                        )}
                      </div>
                      <h3 className="mt-3 text-[10px] font-bold uppercase tracking-wider text-gray-800 text-center max-w-[100px] leading-tight">
                        {collection.name}
                      </h3>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Shop by Category */}
      {featuredCollections.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container-custom">
            <h2 className="text-4xl font-black text-center mb-12">
              SHOP BY CATEGORY
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCollections.map((collection) => (
                <Link
                  key={collection._id}
                  to={`/collections/${collection.slug}`}
                  className="group relative h-96 overflow-hidden bg-gray-100"
                >
                  {collection.image && (
                    <>
                      <img
                        src={getImageUrl(collection.image)}
                        alt={collection.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300 absolute inset-0 group-hover:opacity-0"
                      />
                      {collection.hoverImage && (
                        <img
                          src={getImageUrl(collection.hoverImage)}
                          alt={`${collection.name} - Hover`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </>
                  )}
                  <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all" />
                  <div className="absolute inset-0 flex items-end p-6">
                    <h3 className="text-white text-2xl font-black uppercase">
                      {collection.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Products */}
      <section className="py-20 bg-gray-50">
        <div className="container-custom">
          <h2 className="text-4xl font-black text-center mb-12">
            ALL PRODUCTS
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                showDiscount={settings.saleEnabled}
              />
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/search" className="btn-primary inline-block">
              View All Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

