import axios from 'axios';

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const client = axios.create({ baseURL: `${API_URL}/api`, timeout: 10 * 60 * 1000 });

// Turns any failure into a message that is safe to show to users.
export function errorMessage(err) {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === 'ECONNABORTED') return 'The request took too long. Try a smaller image.';
  if (!err.response) return 'Cannot reach the server. Check that the backend is running.';
  return 'Something went wrong. Please try again.';
}

export const assetUrl = (path) => (path ? `${API_URL}${path}` : null);

export const getHealth = () => client.get('/health', { timeout: 5000 }).then((r) => r.data);
export const getStats = () => client.get('/stats').then((r) => r.data);
export const getHistory = () => client.get('/history').then((r) => r.data);

export const enhanceImage = (file, onProgress) => {
  const form = new FormData();
  form.append('image', file);
  return client
    .post('/enhance', form, {
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })
    .then((r) => r.data);
};
