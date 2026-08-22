import { useMemo } from 'react';

export type StrengthLabel = '' | 'Weak' | 'Good' | 'Strong';

export interface PasswordStrength {
  score: number;
  label: StrengthLabel;
  color: string;
}

/**
 * Faithful port of the original `checkStrength(val)` scoring:
 * - length > 5           → +33
 * - has uppercase/digit  → +33
 * - has symbol AND len>8 → +34
 */
export function usePasswordStrength(value: string): PasswordStrength {
  return useMemo(() => {
    let score = 0;
    if (value.length > 5) score += 33;
    if (/[A-Z]/.test(value) || /[0-9]/.test(value)) score += 33;
    if (/[^A-Za-z0-9]/.test(value) && value.length > 8) score += 34;

    if (score === 0) return { score, label: '', color: 'transparent' };
    if (score < 40) return { score, label: 'Weak', color: 'var(--danger)' };
    if (score < 70) return { score, label: 'Good', color: '#fbbf24' };
    return { score, label: 'Strong', color: 'var(--cyan)' };
  }, [value]);
}
