import { useState, useCallback } from 'react';

/** Replaces the original `toggleMenu()` handler on the download page. */
export function useMobileMenu() {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((o) => !o), []);
  return { open, toggle } as const;
}
