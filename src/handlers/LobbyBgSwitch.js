/**
 * Lobby background configuration for the 1.69.1 client.
 *
 * Confirmed client-side resources:
 *   14610 -> BACKGROUND_3D_OBJECTS_2
 *            IPCooperation/Hoodedkiller/Lobby_showBG_Hoodedkiller
 *   14609 -> BACKGROUND_3D_OBJECTS
 *            UI/Background/Lobby_snowBG_Hurricane
 *
 * The client also contains Config/LobbyBgSwitch (resource 5034) and the
 * LobbyBgSwitchData shape: region, iID, resource.  This handler exposes that
 * data through the server without changing any existing match/lobby logic.
 *
 * IMPORTANT: endpoint_map.json did not contain a verified wire endpoint for
 * LobbyBgSwitch in this server build. Therefore this module is intentionally
 * additive and does not overwrite an existing command. If the client is
 * configured to call one of these names, the response is ready; otherwise
 * the embedded client config remains authoritative.
 */
'use strict';

const DEFAULT = Object.freeze({
  region: process.env.SERVER_REGION || 'ME',
  iID: 14610,
  resource: 'BACKGROUND_3D_OBJECTS_2'
});

function envBool(value, fallback) {
  if (value == null || value === '') return fallback;
  return /^(1|true|yes|on)$/i.test(String(value));
}

function getLobbyBgConfig(requestedRegion = (process.env.SERVER_REGION || 'ME')) {
  envBool(process.env.LOBBY_BG_ENABLED, true);
  const region = String(process.env.LOBBY_BG_REGION || DEFAULT.region).trim() || DEFAULT.region;
  const requested = String(requestedRegion || region).trim().toUpperCase();
  const iID = Number.parseInt(process.env.LOBBY_BG_ID || DEFAULT.iID, 10);
  const resource = String(process.env.LOBBY_BG_RESOURCE || DEFAULT.resource).trim() || DEFAULT.resource;

  // Keep the public HTTP config deterministic for RU. If disabled, return the
  // same shape but with the configured default; the client still receives a
  // valid JSON document rather than an HTML/404 response.
  return {
    region: requested || region,
    iID: Number.isFinite(iID) ? iID : DEFAULT.iID,
    resource
  };
}

function handler(_reqObj, ctx) {
  const cfg = getLobbyBgConfig(ctx && ctx.req && ctx.req.query && ctx.req.query.region);
  ctx.logger.info(
    `[lobby-bg] region=${cfg.region} iID=${cfg.iID} resource=${cfg.resource} enabled=${cfg.enabled}`
  );
  return { lobby_bg: cfg };
}

const endpoints = [
  'GetLobbyBgSwitch',
  'LobbyBgSwitch',
  'GetLobbyBGSwitch'
];

module.exports = {
  getLobbyBgConfig,
  endpoints: endpoints.map((endpoint) => ({
    endpoint,
    reqType: 'Empty',
    resType: 'LobbyBgSwitchRes',
    handler
  }))
};
