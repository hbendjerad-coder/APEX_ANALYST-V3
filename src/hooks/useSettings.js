import { useState, useCallback } from 'react';
import settings from '../services/settings.js';

/**
 * Hook: User settings with reactive state.
 */
export function useSettings() {
  const [values, setValues] = useState(() => settings.getAll());

  const update = useCallback((key, value) => {
    settings.set(key, value);
    setValues(settings.getAll());
  }, []);

  const updateMany = useCallback((obj) => {
    settings.setMany(obj);
    setValues(settings.getAll());
  }, []);

  return { values, update, updateMany };
}
