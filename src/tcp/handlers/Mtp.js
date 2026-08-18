'use strict';

/**
 * MTP / Anti-Cheat Telemetry Handlers (EProtocol.MTP = 29).
 * Handles client anti-cheat heartbeat / telemetry packets cleanly.
 */

const { EProtocol } = require('../protocol');

async function handleMtpAntiData(reqObj, ctx) {
  // Gracefully acknowledge anti-cheat telemetry packets
  return {};
}

module.exports = [
  {
    protocol: EProtocol.MTP || 29,       // 29
    subcmd: 1,                          // Proto_Proto_RECV_ANTI_DATA
    reqType: null,
    resType: null,
    resCmd: 1,
    handler: handleMtpAntiData
  }
];
