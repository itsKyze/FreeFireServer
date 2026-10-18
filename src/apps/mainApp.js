const { createBaseApp, finalizeApp } = require('./base');
const createProtocolRouter = require('../protocol/router');
const { AUTH_COMMANDS } = require('../protocol/authCommands');
const { getLobbyBgConfig } = require('../handlers/LobbyBgSwitch');

// main server (port 3002): the AES/protobuf router for every NON-auth endpoint,
// plus the legacy JSON /api routes. The protocol router is mounted at '/' FIRST
// (before /api and before any body parser) so its express.raw() owns the raw
// game-protocol bodies; it calls next() for anything it doesn't match (auth
// commands, /api, /health).
module.exports = function createMainApp() {
  const app = createBaseApp();

  // Lobby background configuration is a plain HTTP GET endpoint, not a
  // protobuf command. The 1.69.1 client/test script requests this before
  // entering the lobby: /Config/LobbyBgSwitch?region=RU
  app.get('/Config/LobbyBgSwitch', (req, res) => {
    const defaultReg = process.env.SERVER_REGION || 'ME';
    const cfg = getLobbyBgConfig(String(req.query.region || defaultReg));
    app.locals.logger?.info?.(
      `[lobby-bg-http] region=${cfg.region} iID=${cfg.iID} resource=${cfg.resource}`
    );
    res.status(200).type('text/csv').send('region,iID,resource\n' + cfg.region + ',' + cfg.iID + ',' + cfg.resource + '\n');
  });

  app.use('/', createProtocolRouter({ filter: (cmd) => !AUTH_COMMANDS.has(cmd) }));
  app.use('/api', require('../routes/index'));
  return finalizeApp(app, 'main');
};
