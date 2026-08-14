'use strict';

// Literal-path routes registered ahead of any parameterized catch-alls so
// they win the match.
module.exports = function registerMiscRoutes(app) {
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'connect-server' });
  });

  app.get('/app/info/get', (req, res) => {
    res.status(200).json({ status: 0, client_log: false });
  });

  // Forward /dialog/oauth to login-server where the OAuth page & pairing handler live
  app.get(['/dialog/oauth', '/v:version/dialog/oauth'], (req, res) => {
    const host = req.hostname;
    const loginPort = process.env.AUTH_LOGIN_PUBLIC_PORT || process.env.AUTH_LOGIN_PORT || 25565;
    const targetUrl = `http://${host}:${loginPort}${req.originalUrl}`;
    return res.redirect(targetUrl);
  });
};
