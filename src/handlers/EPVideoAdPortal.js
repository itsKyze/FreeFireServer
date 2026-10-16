/**
 * [1.94.1] EPVideoAdPortal (CSEPVideoAdPortalReq -> CSEPVideoAdPortalRes) 0xeb
 * EPVideoAdPortal  (CSEPVideoAdPortalReq -> CSEPVideoAdPortalRes)
 *
 * Returns the video/trailer URL for the current Elite Pass (Season 47).
 */

'use strict';

function handleEPVideoAdPortal(reqObj, ctx) {
  ctx.logger.info(`[ep] EPVideoAdPortal requested for lang="${reqObj && reqObj.language || ''}"`);
  return {
    video_url: "https://mythicmobile.netlify.app/ABHotUpdates/EP47.mp4"
  };
}

module.exports = {
  endpoint: 'EPVideoAdPortal',
  reqType: 'CSEPVideoAdPortalReq',
  resType: 'CSEPVideoAdPortalRes',
  handler: handleEPVideoAdPortal
};
