import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Ajouter automatiquement le token aux requêtes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('archivage_token');

  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }

  return config;
});

// Gérer les erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.startsWith('/auth/login')) {
      localStorage.removeItem('archivage_token');
      localStorage.removeItem('archivage_user');

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Récupérer un message d'erreur lisible
export const errorMessage = (error) =>
  error.response?.data?.details?.map((d) => `${d.path.join('.')} : ${d.message}`).join(' · ') ||
  error.response?.data?.error ||
  error.response?.data?.message ||
  'Une erreur est survenue.';