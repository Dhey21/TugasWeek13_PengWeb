import { useEffect, useState } from 'react';

// Mengembalikan nilai yang "tertunda": baru berubah setelah user berhenti mengetik selama `delay` ms
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
