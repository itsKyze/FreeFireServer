
'use strict';

function handler() {
  const end = 1868929199;
  const start = 1553050800;
  const image = 'OB17/Installment/Tutorial2BR_pt.png';
  return {
    advert_items: [1, 2, 3].map((n) => ({
      id: 20190711 + n,
      type: 25,
      sort_id: n,
      language: 'default',
      advertisment_url: image,
      ad_start_time: start,
      ad_end_time: end,
      go_pos: n
    }))
  };
}

module.exports = {
  endpoint: 'GetAdvert',
  reqType: 'CSGetAdvertReq',
  resType: 'CSGetAdvertRes',
  handler
};
