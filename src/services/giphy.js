import { http } from './http';

// La API key viene del archivo .env (VITE_GIPHY_KEY), nunca escrita en el código
const API_KEY = import.meta.env.VITE_GIPHY_KEY;

// Documentación: https://developers.giphy.com/docs/api/endpoint#search
export const searchGifs = async ({ q, limit = 25, offset = 0, rating = 'g', lang = 'es', signal }) => {
  if (!API_KEY || API_KEY.startsWith('PEGA_AQUI')) {
    throw new Error('Falta la API key de GIPHY: crea el archivo .env con VITE_GIPHY_KEY=tu_clave y reinicia la app.');
  }

  const params = { api_key: API_KEY, q, limit, offset, rating, lang };
  return http('/gifs/search', { params, signal });
};
