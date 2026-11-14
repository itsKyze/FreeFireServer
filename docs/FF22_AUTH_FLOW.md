# FF22 key auth flow

- kyze.zyron.site is the browser/login UI.
- login.zyron.site is the auth/token API (auth-connect).
- kyze.zyron.site POST /auth/login proxies email/password/key to login.zyron.site /oauth/key/login.
- login.zyron.site validates the key, creates or loads auth.guests + auth.accounts, issues access/refresh tokens and returns the same fbconnect://success fragment format used by the old guest flow.
- The iOS client must have its registered fbconnect URL scheme and navigation delegate configured to return to the game. A web server cannot close an arbitrary WKWebView by itself.
