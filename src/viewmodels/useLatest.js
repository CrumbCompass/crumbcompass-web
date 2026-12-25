import { useCallback, useRef } from 'react';

// For loads that can overlap: `const isLatest = start()` before the request, and only use
// the answer while isLatest() is true. An older answer that comes late is dropped.
export const useLatest = () => {
  const last = useRef(0);
  return useCallback(() => {
    last.current += 1;
    const mine = last.current;
    return () => mine === last.current;
  }, []);
};
