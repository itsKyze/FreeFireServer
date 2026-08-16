const { createBaseApp, finalizeApp } = require('./base');

// live server (port 3000): only the /live version endpoint (ver.php). Its
// server_url response redirects the client to the login server (port 3001).
module.exports = function createLiveApp() {
  const app = createBaseApp();
  const versionRouter = require('../routes/version');
  // Serve the version/update endpoint on BOTH paths: the client requests the
  // bare /ver.php on the live server, and /live/ver.php stays for compatibility.
  app.use('/live', versionRouter);
  app.use(versionRouter);
  return finalizeApp(app, 'live');
};
