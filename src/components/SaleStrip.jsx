import { useEffect, useState } from 'react';
import api from '../utils/api';

function SaleStrip() {
  const [settings, setSettings] = useState(null);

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

  if (!settings || !settings.saleEnabled) {
    return null;
  }

  return (
    <div className="bg-black text-white py-2 text-center text-sm font-medium">
      {settings.saleStripText}
    </div>
  );
}

export default SaleStrip;

