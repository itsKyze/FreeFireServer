'use strict';

const { requireAccount } = require('./_shared');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const now = Math.floor(Date.now() / 1000);
  const configured = Array.isArray(account.new_vault_items) ? account.new_vault_items : [];
  return {
    new_vault_items: configured.map((x) => ({
      item_id: Number(x.item_id || 0),
      show_type: Number(x.show_type || 0),
      tag: Number(x.tag || 0),
      start_timestamp: Number(x.start_timestamp || now),
      end_timestamp: Number(x.end_timestamp || now + 86400),
      is_go_pos_uesd: !!x.is_go_pos_uesd,
      go_pos_type: Number(x.go_pos_type || 0),
      go_pos: Number(x.go_pos || 0),
      sub_go_pos: String(x.sub_go_pos || ''),
      button_name: String(x.button_name || '')
    }))
  };
}

module.exports = {
  endpoint: 'GetNewVaultItemDesc',
  reqType: null,
  resType: 'CSGetNewVaultItemDescRes',
  handler
};
