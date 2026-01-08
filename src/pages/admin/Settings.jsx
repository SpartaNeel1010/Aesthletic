import { useEffect, useState } from 'react';
import { Plus, X, ChevronUp, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUrl';

function Settings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bannerForm, setBannerForm] = useState({
    imageUrl: '',
    headline: '',
    ctaText: 'Shop Now',
    ctaLink: '/collections/all',
    enabled: true
  });
  const [bannerImageFile, setBannerImageFile] = useState(null);
  const [showBannerForm, setShowBannerForm] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/admin/settings');
      setSettings(response.data);
    } catch (error) {
      toast.error('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaleSettingsChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleSaveSaleSettings = async () => {
    setSaving(true);
    try {
      await api.patch('/admin/settings', {
        saleEnabled: settings.saleEnabled,
        saleStripText: settings.saleStripText,
        globalSalePercentage: settings.globalSalePercentage
      });
      toast.success('Sale settings updated');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleAddBanner = async () => {
    if (!bannerForm.headline) {
      toast.error('Headline is required');
      return;
    }

    let imageUrl = bannerForm.imageUrl;

    // Upload image if file selected
    if (bannerImageFile) {
      try {
        const formData = new FormData();
        formData.append('files', bannerImageFile);
        const response = await api.post('/admin/uploads', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = response.data.urls[0];
      } catch (error) {
        toast.error('Failed to upload image');
        return;
      }
    }

    if (!imageUrl) {
      toast.error('Image is required');
      return;
    }

    const newBanner = {
      ...bannerForm,
      imageUrl,
      order: settings.heroBanners.length
    };

    try {
      await api.patch('/admin/settings', {
        heroBanners: [...settings.heroBanners, newBanner]
      });
      
      toast.success('Banner added');
      setShowBannerForm(false);
      setBannerForm({
        imageUrl: '',
        headline: '',
        ctaText: 'Shop Now',
        ctaLink: '/collections/all',
        enabled: true
      });
      setBannerImageFile(null);
      fetchSettings();
    } catch (error) {
      toast.error('Failed to add banner');
    }
  };

  const handleRemoveBanner = async (index) => {
    if (!confirm('Remove this banner?')) return;

    try {
      const newBanners = settings.heroBanners.filter((_, i) => i !== index);
      await api.patch('/admin/settings', {
        heroBanners: newBanners
      });
      
      toast.success('Banner removed');
      fetchSettings();
    } catch (error) {
      toast.error('Failed to remove banner');
    }
  };

  const handleToggleBanner = async (index) => {
    const newBanners = [...settings.heroBanners];
    newBanners[index].enabled = !newBanners[index].enabled;

    try {
      await api.patch('/admin/settings', {
        heroBanners: newBanners
      });
      
      toast.success('Banner updated');
      fetchSettings();
    } catch (error) {
      toast.error('Failed to update banner');
    }
  };

  const handleReorderBanner = async (index, direction) => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= settings.heroBanners.length) return;

    const newBanners = [...settings.heroBanners];
    [newBanners[index], newBanners[newIndex]] = [newBanners[newIndex], newBanners[index]];
    
    // Update order values
    newBanners.forEach((banner, i) => {
      banner.order = i;
    });

    try {
      await api.patch('/admin/settings', {
        heroBanners: newBanners
      });
      
      fetchSettings();
    } catch (error) {
      toast.error('Failed to reorder banner');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  return (
    <div>
      <h1 className="text-3xl font-black mb-8">Site Settings</h1>

      <div className="space-y-8">
        {/* Sale Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-6">Sale Mode</h2>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="saleEnabled"
                checked={settings.saleEnabled}
                onChange={(e) => handleSaleSettingsChange('saleEnabled', e.target.checked)}
                className="w-5 h-5"
              />
              <label htmlFor="saleEnabled" className="font-semibold">
                Enable Sale Mode
              </label>
            </div>

            <div>
              <label className="block font-semibold mb-2">Sale Strip Text</label>
              <input
                type="text"
                value={settings.saleStripText}
                onChange={(e) => handleSaleSettingsChange('saleStripText', e.target.value)}
                className="input-field"
                placeholder="Save Min 50% on all orders and get free shipping"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">Global Sale Percentage (optional)</label>
              <input
                type="number"
                value={settings.globalSalePercentage}
                onChange={(e) => handleSaleSettingsChange('globalSalePercentage', e.target.value)}
                className="input-field"
                min="0"
                max="100"
              />
            </div>

            <button
              onClick={handleSaveSaleSettings}
              disabled={saving}
              className="btn-primary px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Sale Settings'}
            </button>
          </div>
        </div>

        {/* Hero Banners */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Hero Banners</h2>
            {!showBannerForm && (
              <button
                onClick={() => setShowBannerForm(true)}
                className="btn-primary flex items-center gap-2 px-4 py-2"
              >
                <Plus size={18} />
                Add Banner
              </button>
            )}
          </div>

          {/* Add Banner Form */}
          {showBannerForm && (
            <div className="bg-gray-50 p-4 rounded mb-6 border-2 border-gray-200">
              <h3 className="font-bold mb-4">New Banner</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold mb-2 text-sm">Banner Image *</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBannerImageFile(e.target.files[0])}
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:border-0 file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2 text-sm">Headline *</label>
                  <input
                    type="text"
                    value={bannerForm.headline}
                    onChange={(e) => setBannerForm({ ...bannerForm, headline: e.target.value })}
                    className="input-field"
                    placeholder="NEW COLLECTION DROP"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-2 text-sm">CTA Text</label>
                    <input
                      type="text"
                      value={bannerForm.ctaText}
                      onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-2 text-sm">CTA Link</label>
                    <input
                      type="text"
                      value={bannerForm.ctaLink}
                      onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleAddBanner}
                    className="btn-primary px-6 py-2"
                  >
                    Add Banner
                  </button>
                  <button
                    onClick={() => {
                      setShowBannerForm(false);
                      setBannerForm({
                        imageUrl: '',
                        headline: '',
                        ctaText: 'Shop Now',
                        ctaLink: '/collections/all',
                        enabled: true
                      });
                      setBannerImageFile(null);
                    }}
                    className="btn-secondary px-6 py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Banners List */}
          <div className="space-y-4">
            {settings.heroBanners && settings.heroBanners.length > 0 ? (
              settings.heroBanners.map((banner, index) => (
                <div
                  key={index}
                  className={`border-2 p-4 rounded ${
                    banner.enabled ? 'border-gray-200' : 'border-gray-300 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="w-32 h-20 bg-gray-100 flex-shrink-0">
                      <img
                        src={getImageUrl(banner.imageUrl)}
                        alt={banner.headline}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold mb-1">{banner.headline}</h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {banner.ctaText} → {banner.ctaLink}
                      </p>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleBanner(index)}
                          className={`text-sm px-3 py-1 rounded font-semibold ${
                            banner.enabled
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {banner.enabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleReorderBanner(index, 'up')}
                        disabled={index === 0}
                        className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronUp size={20} />
                      </button>
                      <button
                        onClick={() => handleReorderBanner(index, 'down')}
                        disabled={index === settings.heroBanners.length - 1}
                        className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronDown size={20} />
                      </button>
                      <button
                        onClick={() => handleRemoveBanner(index)}
                        className="p-1 hover:bg-red-50 text-red-600 rounded"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-600 text-center py-8">No banners added yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;

