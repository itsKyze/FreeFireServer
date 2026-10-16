'use strict';

const TS = (s) => Math.floor(new Date(s.replace(' ', 'T') + 'Z').getTime() / 1000);

// The client uses reward_level=0 for the single main/Grand Prize and
// reward_level=1 for the other displayed jackpot rewards.
function makeItems(ids, jackpot) {
  return ids.map((item_id, i) => ({
    item_id,
    repeated_item_id: 0,
    repeated_item_num: 0,
    item_type: 1,
    item_num: 1,
    reward_level: i === 0 ? 1 : 0,
    drop_up_ratio: i === 0 ? 1 : 2,
    is_drop_up_buffed: i === 0,
    id: i + 1,
    item_duration: 0,
    rare_item: i === 0 ? 1 : 5,
    is_show: true,
    jackpot
  }));
}

const CHESTS = [
  // Assassin's Creed / special Jackpot
  {
    chest_id: 16, priority: 912, coin_type: 2,
    start_time: '2026-10-07 00:00:00', end_time: '2026-12-31 23:59:59',
    chest_name: '', exchange_itemid: [0],
    once_price: 9999, ten_price: 99999, once_num: 1, ten_num: 5, color_id: 1,
    show_model_male: 102000019, show_model_female: 101000018,
    chest_sub_id: 4614, open_priority_switch: 715, forge_tab_id: 88555,
    drop_probability_switch: false, show_type: [0], multi_once_price: [0],
    price_one_type: [0], independent_entrance_type: 0,
    jackpot: 88555,
    items: [     
      204000103, 
      906032009, 
      905032006, 
      906032008, 
      905032005,
      203001310, 
      204000932, 
      205000849, 
      211001270,
      906000025, 
      906000044,      
      901000197, 
      901000198,
      904000024
    ]
  }
];

for (const c of CHESTS) {
  c.start_time_stamp = TS(c.start_time);
  c.end_time_stamp = TS(c.end_time);
  c.item_list_with_jackpot = [{
    items: makeItems(c.items, c.jackpot),
    jackpot: c.jackpot
  }];
}

module.exports = { CHESTS };
