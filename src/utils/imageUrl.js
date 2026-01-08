/**
 * Get the full image URL
 * Handles both legacy local paths (/uploads/...) and new GCS URLs
 * @param {string} url - The image URL from the database
 * @returns {string} - The full image URL
 */
export const getImageUrl = (url) => {
  if (!url) return '';
  
  // If URL is already a full URL (starts with http:// or https://), return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // Otherwise, it's a legacy local path, prepend API_URL
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
  return `${API_URL}${url}`;
};

