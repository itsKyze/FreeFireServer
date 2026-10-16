'use strict';

function handler(reqObj, ctx) {
  ctx.logger.info('[gacha] GetGachaSpecialExchangeDesc');
  return { chest_special_exchange_descs: [] };
}

module.exports = {
  endpoint: 'GetGachaSpecialExchangeDesc',
  reqType: 'CSGetGachaSpecialExchangeDescReq',
  resType: 'CSGetGachaSpecialExchangeDescRes',
  handler
};
