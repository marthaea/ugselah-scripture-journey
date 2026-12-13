import { useState, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  // Get from local storage then parse stored json or return initialValue
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // The setter keeps the same identity between renders (useCallback), so components can list it
  // in an effect's dependencies without the effect running again on every render. Before this,
  // opening a chapter re-ran its "record this reading" effect in a loop.
  // Updates also build on the latest value, not the value from when the component last rendered.
  const setValue = useCallback((value: T | ((val: T) => T)) => {
    setStoredValue((previous) => {
      const valueToStore = value instanceof Function ? value(previous) : value;
      try {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
      return valueToStore;
    });
  }, [key]);

  return [storedValue, setValue] as const;
}
