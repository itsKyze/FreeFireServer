import { useState, useCallback } from 'react';

/**
 * Replaces the original inline `togglePassVisibility()` / `togglePass()`
 * handlers that flipped an <input type="password"> to type="text" and
 * swapped the eye-icon SVG path.
 */
export function useTogglePassword(initialVisible = false) {
  const [visible, setVisible] = useState(initialVisible);
  const toggle = useCallback(() => setVisible((v) => !v), []);
  return { visible, toggle, inputType: visible ? 'text' : 'password' } as const;
}
