import { useState, useEffect, useCallback } from 'react';
import { obtenerResponsivas } from '../services/responsivas';

export function useResponsivas(filtros = {}) {
  const [responsivas, setResponsivas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await obtenerResponsivas(filtros);
      setResponsivas(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filtros)]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { responsivas, loading, error, recargar: cargar };
}
