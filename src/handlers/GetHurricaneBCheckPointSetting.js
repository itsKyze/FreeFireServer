'use strict';

const H = require('./_hurricaneB');

// A non-empty, protocol-valid board is required by the client renderer.
// The exact production board is not present in the supplied server archive,
// so this is a deterministic fallback board rather than an invented network
// response with empty arrays.
function boardFor(levelId) {
  const id = Number(levelId) || 1;
  const size = 7;
  const lines = [];

  for (let y = 0; y < size; y += 1) {
    const cells = [];
    for (let x = 0; x < size; x += 1) {
      // 0 = empty; use a few valid HurricaneB elements from COW.proto.
      let value = 0;
      if (y === 0 || y === size - 1 || x === 0 || x === size - 1) value = 5; // Wall1
      if (x === 3 && y === 3) value = 4; // Diamond
      if (x === 2 && y === 2) value = 1; // Fire
      if (x === 4 && y === 2) value = 2; // Wind
      if (x === 2 && y === 4) value = 3; // Thunder
      cells.push(value);
    }
    lines.push({ line_id: y + 1, cells_value: cells });
  }

  return {
    level_id: id,
    map_lines: lines
  };
}

function configFor(levelId) {
  const id = Number(levelId) || 1;
  return {
    level_id: id,
    ele_lines: [
      { line_id: 1, cells_value: [0, 1, 2, 3, 4, 5, 0] },
      { line_id: 2, cells_value: [0, 5, 0, 0, 0, 5, 0] },
      { line_id: 3, cells_value: [0, 0, 1, 2, 3, 0, 0] }
    ]
  };
}

function randomFor(levelId) {
  const id = Number(levelId) || 1;
  return {
    level_id: id,
    elements: [
      { element_id: 1, probability: 25 },
      { element_id: 2, probability: 25 },
      { element_id: 3, probability: 25 },
      { element_id: 4, probability: 25 }
    ],
    targets: [
      { id: 1, number: 1 },
      { id: 2, number: 1 },
      { id: 3, number: 1 }
    ],
    steps_required_1: 3,
    steps_required_2: 5,
    total_steps: 8
  };
}

function handler(reqObj, ctx) {
  H.requireHurricaneAccount(ctx);
  const ids = Array.isArray(reqObj?.level_ids)
    ? reqObj.level_ids.map(Number).filter(Number.isSafeInteger)
    : [1, 2, 3, 4];
  const unique = [...new Set(ids)].slice(0, 16);
  const levelIds = unique.length ? unique : [1, 2, 3, 4];

  return {
    maps_shape: levelIds.map(boardFor),
    maps_config: levelIds.map(configFor),
    random_descs: levelIds.map(randomFor)
  };
}

module.exports = {
  endpoint: 'GetHurricaneBCheckPointSetting',
  reqType: 'CSGetHurricaneBCheckPointSettingReq',
  resType: 'CSGetHurricaneBCheckPointSettingRes',
  handler
};
