import { useCallback, useEffect, useRef, useState } from 'react';
import { keysService } from '@/services/keysService';
import type { DiscordUser, KeyFlowState } from '@/types';

const CACHE_STATE_KEY = 'euxiss_cached_state';
const CACHE_USER_KEY = 'euxiss_cached_user';
const BLOG_REDIRECT_KEY = 'euxiss_blog_redirected';

interface KeysFlowData {
  state: KeyFlowState;
  user: DiscordUser | null;
  keyCode: string | null;
  statusMessage: string;
}

const DEFAULT_STATUS = 'Preparing your access key...';

/**
 * Faithful port of the original inline script on keys/index.html:
 * renderState(), showUserInfo(), claimKey(), and the async init() IIFE
 * that reads /api/keys/session, handles the blog-verification redirect,
 * and polls /api/keys/verify.
 */
export function useKeysFlow() {
  const [data, setData] = useState<KeysFlowData>(() => {
    // Hydrate synchronously from the same localStorage cache the original
    // page read before its first paint.
    try {
      const cachedState = localStorage.getItem(CACHE_STATE_KEY) as KeyFlowState | null;
      const cachedUser = JSON.parse(localStorage.getItem(CACHE_USER_KEY) || 'null') as DiscordUser | null;
      if (cachedUser) {
        return {
          state: cachedState || 'pending',
          user: cachedUser,
          keyCode: null,
          statusMessage: DEFAULT_STATUS,
        };
      }
    } catch {
      // ignore malformed cache
    }
    return { state: 'unauthenticated', user: null, keyCode: null, statusMessage: DEFAULT_STATUS };
  });

  const retryTimeout = useRef<ReturnType<typeof setTimeout>>();

  const claimKey = useCallback(async () => {
    setData((d) => ({ ...d, statusMessage: 'Verifying your key...' }));
    try {
      const res = await keysService.verify();
      if (res.key) {
        localStorage.setItem(CACHE_STATE_KEY, 'verified');
        sessionStorage.removeItem(BLOG_REDIRECT_KEY);
        setData((d) => ({ ...d, state: 'verified', keyCode: res.key!, user: res.user ?? d.user }));
      } else if (res.reason === 'too_fast' && res.remaining && res.remaining > 0) {
        retryTimeout.current = setTimeout(claimKey, (res.remaining + 1) * 1000);
      } else {
        setData((d) => ({
          ...d,
          statusMessage: res.message || 'Please complete the verification link to claim your key.',
        }));
      }
    } catch {
      setData((d) => ({
        ...d,
        statusMessage: 'Please complete the verification link to claim your key.',
      }));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const session = await keysService.getSession();
        if (cancelled) return;

        if (!session.authenticated) {
          localStorage.removeItem(CACHE_USER_KEY);
          localStorage.removeItem(CACHE_STATE_KEY);
          setData({ state: 'unauthenticated', user: null, keyCode: null, statusMessage: DEFAULT_STATUS });
          return;
        }

        if (session.user) localStorage.setItem(CACHE_USER_KEY, JSON.stringify(session.user));

        // 1. Key already issued — show it directly.
        if (session.key) {
          localStorage.setItem(CACHE_STATE_KEY, 'verified');
          sessionStorage.removeItem(BLOG_REDIRECT_KEY);
          setData((d) => ({ ...d, state: 'verified', keyCode: session.key!, user: session.user ?? d.user }));
          return;
        }

        // 2. First-time link with a blog URL — redirect once for verification.
        if (session.blogUrl && !session.routeCompleted && !sessionStorage.getItem(BLOG_REDIRECT_KEY)) {
          sessionStorage.setItem(BLOG_REDIRECT_KEY, '1');
          window.location.href = session.blogUrl;
          return;
        }

        // 3. Returned from the blog: mark the route complete, then claim.
        setData((d) => ({ ...d, state: 'pending', user: session.user ?? d.user }));

        if (!session.routeCompleted) {
          try {
            await keysService.markComplete();
            if (!cancelled) await claimKey();
          } catch {
            if (!cancelled) {
              setData((d) => ({
                ...d,
                statusMessage: 'Please complete the verification link to claim your key.',
              }));
            }
          }
        } else {
          await claimKey();
        }
      } catch {
        // Leave current (hydrated) state, matching original behavior.
      }
    })();

    return () => {
      cancelled = true;
      if (retryTimeout.current) clearTimeout(retryTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return data;
}
