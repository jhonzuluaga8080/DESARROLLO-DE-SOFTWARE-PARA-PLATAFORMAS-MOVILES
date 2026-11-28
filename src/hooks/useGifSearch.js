import { useCallback, useEffect, useRef, useState } from 'react';
import { searchGifs } from '../services/giphy';
import { HttpError } from '../services/http';

const LIMIT = 25;
const MAX_OFFSET = 5000; // GIPHY no entrega resultados más allá de este offset

// Mensajes entendibles para el usuario
const mensajeError = (e) => {
  if (e instanceof HttpError) {
    if (e.status === 401 || e.status === 403) return 'La API key de GIPHY no es válida.';
    if (e.status === 429) return 'Demasiadas peticiones a GIPHY. Espera un momento e intenta de nuevo.';
    return `Error de GIPHY (${e.status}): ${e.message}`;
  }
  if (e instanceof TypeError) return 'No se pudo conectar. Revisa tu internet.';
  return e.message;
};

// Busca GIFs cada vez que `query` cambia y permite cargar más páginas
export const useGifSearch = (query) => {
  const [gifs, setGifs] = useState([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const controller = useRef(null);

  const fetchPage = useCallback(async (q, pageOffset, append) => {
    controller.current?.abort(); // cancela la petición anterior (evita respuestas fuera de orden)
    const ctrl = new AbortController();
    controller.current = ctrl;

    setLoading(true);
    setError(null);
    try {
      const res = await searchGifs({ q, limit: LIMIT, offset: pageOffset, signal: ctrl.signal });

      setGifs((prev) => {
        if (!append) return res.data;
        const vistos = new Set(prev.map((g) => g.id)); // GIPHY a veces repite GIFs entre páginas
        return [...prev, ...res.data.filter((g) => !vistos.has(g.id))];
      });
      setTotal(res.pagination.total_count);
      setOffset(pageOffset + res.data.length);
      setLoading(false);
    } catch (e) {
      if (e.name === 'AbortError') return; // cancelada a propósito: no es un error
      setError(mensajeError(e));
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      controller.current?.abort();
      setGifs([]);
      setTotal(0);
      setOffset(0);
      setError(null);
      setLoading(false);
      return;
    }
    fetchPage(q, 0, false);
    return () => controller.current?.abort();
  }, [query, fetchPage]);

  const hasMore = gifs.length > 0 && gifs.length < total && offset < MAX_OFFSET;
  const loadMore = () => {
    if (!loading && hasMore) fetchPage(query.trim(), offset, true);
  };

  return { gifs, total, loading, error, hasMore, loadMore };
};
