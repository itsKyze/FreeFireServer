'use strict';

module.exports = function registerMiscRoutes(app) {
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'login-server' });
  });

  // Redirect the root to the frontend keys/dashboard page
  app.get('/', (req, res) => {
    res.redirect('/keys');
  });
};
