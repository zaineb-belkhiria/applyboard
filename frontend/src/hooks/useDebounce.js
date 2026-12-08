import { useEffect, useState } from "react";

// Returns the value only once it has stopped changing for `delay` ms.
// Typing "siemens" sends ONE request, not 7 (one per letter).
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // a new letter cancels the previous timer
  }, [value, delay]);

  return debounced;
}