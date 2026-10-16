'use strict';

/**
 * Pet Catalog and Utilities for Free Fire 1.70.
 * Unlocks and equips all 28 official pets with max level (7), max skills (level 3),
 * official actions/emotes, and official skins.
 */

const PET_DEFINITIONS = [
  {
    id: 1300000001,
    name: 'Gatinho',
    maxLevel: 7,
    skinIds: [1310000001, 1310000002, 1310000003, 1310000004, 1310000005, 1310000006],
    actionIds: [1309000001, 1309000002, 1309000003, 1309000004, 1309000005, 1309000006],
    skillId: 1315000001
  },
  {
    id: 1300000011,
    name: 'Cachorro Mecânico',
    maxLevel: 7,
    skinIds: [1310000011, 1310000012, 1310000013, 1310000014, 1310000015, 1310000016],
    actionIds: [1309000011, 1309000012, 1309000013, 1309000014, 1309000015, 1309000016],
    skillId: 1315000001
  },
  {
    id: 1300000021,
    name: 'Pantera Noturna',
    maxLevel: 7,
    skinIds: [1310000021, 1310000022, 1310000023, 1310000024, 1310000025, 1310000026, 1310000027],
    actionIds: [1309000021, 1309000022, 1309000023, 1309000024],
    skillId: 1315000001
  },
  {
    id: 1300000031,
    name: 'Detetive Panda',
    maxLevel: 7,
    skinIds: [1310000031, 1310000032, 1310000033, 1310000034, 1310000035, 1310000036, 1310000037, 1310000038, 1310000039, 1310000310],
    actionIds: [1309000031, 1309000032, 1309000033, 1309000034],
    skillId: 1315000002
  },
  {
    id: 1300000041,
    name: 'Shiba',
    maxLevel: 7,
    skinIds: [1310000041, 1310000042, 1310000043, 1310000044, 1310000045, 1310000046, 1310000047, 1310000048],
    actionIds: [1309000041, 1309000042, 1309000043, 1309000044],
    skillId: 1315000003
  },
  {
    id: 1300000051,
    name: 'Raposa Espiritual',
    maxLevel: 7,
    skinIds: [1310000051, 1310000052, 1310000053, 1310000054, 1310000055, 1310000056, 1310000057],
    actionIds: [1309000051, 1309000052, 1309000053, 1309000054],
    skillId: 1315000004
  },
  {
    id: 1300000061,
    name: 'Robô',
    maxLevel: 7,
    skinIds: [1310000061, 1310000062, 1310000063, 1310000064, 1310000065, 1310000066, 1310000067, 1310000068],
    actionIds: [1309000061, 1309000062, 1309000063, 1309000064, 1309000065],
    skillId: 1315000005
  },
  {
    id: 1300000071,
    name: 'Poring',
    maxLevel: 7,
    skinIds: [1310000071, 1310000072, 1310000073, 1310000074],
    actionIds: [1309000071, 1309000072, 1309000073, 1309000074],
    skillId: 1315000006
  },
  {
    id: 1300000081,
    name: 'Lontreta',
    maxLevel: 7,
    skinIds: [1310000081, 1310000082, 1310000083, 1310000084, 1310000085, 1310000086],
    actionIds: [1309000081, 1309000082, 1309000083, 1309000084, 1309000085],
    skillId: 1315000007
  },
  {
    id: 1300000091,
    name: 'Falcão',
    maxLevel: 7,
    skinIds: [1310000091, 1310000092, 1310000093, 1310000094, 1310000095, 1310000096, 1310000097, 1310000098, 1310000099],
    actionIds: [1309000091, 1309000092, 1309000093, 1309000094],
    skillId: 1315000008
  },
  {
    id: 1300000101,
    name: 'Dom Pisante',
    maxLevel: 7,
    skinIds: [1310000100, 1310000101, 1310000102, 1310000103, 1310000104, 1310000105, 1310000106, 1310000107, 1310000108],
    actionIds: [1309000101, 1309000102, 1309000103, 1309000104, 1309000105],
    skillId: 1315000009
  },
  {
    id: 1300000111,
    name: 'Rockie',
    maxLevel: 7,
    skinIds: [1310000111, 1310000112, 1310000113, 1310000114, 1310000115, 1310000116],
    actionIds: [1309000111, 1309000112, 1309000113, 1309000114, 1309000115],
    skillId: 1315000010
  },
  {
    id: 1300000112,
    name: 'Brabuíno',
    maxLevel: 7,
    skinIds: [1310000121, 1310000122, 1310000123, 1310000124, 1310000125],
    actionIds: [1309000121, 1309000122, 1309000123, 1309000124, 1309000125],
    skillId: 1315000011
  },
  {
    id: 1300000113,
    name: 'Drakinho',
    maxLevel: 7,
    skinIds: [1310000131, 1310000132, 1310000133, 1310000134, 1310000135, 1310000136],
    actionIds: [1309000131, 1309000132, 1309000133, 1309000134, 1309000135],
    skillId: 1315000012
  },
  {
    id: 1300000114,
    name: 'Etzin',
    maxLevel: 7,
    skinIds: [1310000141, 1310000142, 1310000143, 1310000144, 1310000145, 1310000146],
    actionIds: [1309000141, 1309000142, 1309000143],
    skillId: 1315000013
  },
  {
    id: 1300000115,
    name: 'Dr. Beanie',
    maxLevel: 7,
    skinIds: [1310000151, 1310000152, 1310000153, 1310000154, 1310000155, 1310000156, 1310000157, 1310000158, 1310000159],
    actionIds: [1309000151, 1309000152, 1309000153],
    skillId: 1315000014
  },
  {
    id: 1300000116,
    name: 'Mestre Trigo',
    maxLevel: 7,
    skinIds: [1310000160, 1310000161, 1310000162, 1310000163, 1310000164, 1310000165, 1310000166, 1310000167],
    actionIds: [1309000161, 1309000162, 1309000163],
    skillId: 1315000015
  },
  {
    id: 1300000117,
    name: 'Agente Salto',
    maxLevel: 7,
    skinIds: [1310000171, 1310000172, 1310000173, 1310000174, 1310000175],
    actionIds: [1309000171, 1309000172, 1309000173],
    skillId: 1315000016
  },
  {
    id: 1300000118,
    name: 'Iéti',
    maxLevel: 7,
    skinIds: [1310000181, 1310000182, 1310000183, 1310000184, 1310000185, 1310000186],
    actionIds: [1309000181, 1309000182, 1309000183],
    skillId: 1315000017
  },
  {
    id: 1300000119,
    name: 'Flash',
    maxLevel: 7,
    skinIds: [1310000191, 1310000192, 1310000193, 1310000194, 1310000195],
    actionIds: [1309000191, 1309000192, 1309000193],
    skillId: 1315000018
  },
  {
    id: 1300000120,
    name: 'Zasil',
    maxLevel: 7,
    skinIds: [1310000201, 1310000202, 1310000203, 1310000204, 1310000205, 1310000206, 1310000207, 1310000208],
    actionIds: [1309000201, 1309000202, 1309000203],
    skillId: 1315000019
  },
  {
    id: 1300000121,
    name: 'Finn',
    maxLevel: 7,
    skinIds: [1310000211, 1310000212, 1310000213, 1310000214],
    actionIds: [1309000211, 1309000212, 1309000213],
    skillId: 1315000020
  },
  {
    id: 1300000122,
    name: 'Hoot',
    maxLevel: 7,
    skinIds: [1310000221, 1310000222, 1310000223, 1310000224],
    actionIds: [1309000221, 1309000222, 1309000223],
    skillId: 1315000021
  },
  {
    id: 1300000123,
    name: 'Presa',
    maxLevel: 7,
    skinIds: [1310000231, 1310000232, 1310000233, 1310000234, 1310000235, 1310000236],
    actionIds: [1309000231, 1309000232, 1309000233],
    skillId: 1315000022
  },
  {
    id: 1300000124,
    name: 'Aevon',
    maxLevel: 7,
    skinIds: [1310000241, 1310000242, 1310000243, 1310000244, 1310000245, 1310000246, 1310000247],
    actionIds: [1309000241, 1309000242, 1309000243],
    skillId: 1315000023
  },
  {
    id: 1300000125,
    name: 'Mandacaru',
    maxLevel: 7,
    skinIds: [1310000251, 1310000252, 1310000253, 1310000254, 1310000255, 1310000256, 1310000257],
    actionIds: [1309000251, 1309000252, 1309000253],
    skillId: 1315000024
  },
  {
    id: 1300000126,
    name: 'Pug',
    maxLevel: 7,
    skinIds: [1310000261, 1310000262, 1310000263, 1310000264, 1310000265],
    actionIds: [1309000261, 1309000262, 1309000263],
    skillId: 1315000024
  },
  {
    id: 1300000127,
    name: 'Dragãozinho',
    maxLevel: 7,
    skinIds: [1310000271],
    actionIds: [1309000271, 1309000272],
    skillId: 1315000024
  }
];

const ALL_SKILLS = [
  1315000001, 1315000002, 1315000003, 1315000004,
  1315000005, 1315000006, 1315000007, 1315000008,
  1315000009, 1315000010, 1315000011, 1315000012,
  1315000013, 1315000014, 1315000015, 1315000016,
  1315000017, 1315000018, 1315000019, 1315000020,
  1315000021, 1315000022, 1315000023, 1315000024
];

function getAllPets(account = {}) {
  const customNames = account.pet_names || {};
  const selectedPet = account.selected_pet;

  return PET_DEFINITIONS.map((p) => {
    const isSelected = !!(selectedPet && selectedPet.id === p.id);
    const skinId = (account.pet_skins && account.pet_skins[p.id]) || p.skinIds[0];
    const skillId = (account.pet_skills && account.pet_skills[p.id]) || p.skillId;
    return {
      id: p.id,
      name: customNames[p.id] || p.name,
      level: 7,
      exp: 99999,
      is_selected: isSelected,
      skin_id: skinId,
      actions: p.actionIds ? [...p.actionIds] : [1, 2, 3, 4],
      skills: skillId ? [{ skill_id: skillId, skill_level: 3 }] : []
    };
  });
}

function getAllPetSkins(account = {}) {
  const skins = [];
  const selectedPet = account.selected_pet;

  for (const p of PET_DEFINITIONS) {
    const activeSkin = (account.pet_skins && account.pet_skins[p.id]) || p.skinIds[0];
    for (const sId of p.skinIds) {
      skins.push({
        pet_id: p.id,
        skin_id: sId,
        is_selected: !!(selectedPet && selectedPet.id === p.id && activeSkin === sId)
      });
    }
  }
  return skins;
}

function getAllPetActions() {
  const actions = [];
  for (const p of PET_DEFINITIONS) {
    for (const aId of p.actionIds) {
      actions.push({
        pet_id: p.id,
        action_id: aId
      });
    }
  }
  return actions;
}

function getAllPetSkills() {
  return ALL_SKILLS.map((skillId) => ({
    skill_id: skillId,
    skill_level: 3
  }));
}

function getSelectedPetInfo(account = {}) {
  const sel = account.selected_pet;
  if (!sel || !sel.id || sel.id === 0) {
    return null;
  }
  const def = PET_DEFINITIONS.find((p) => p.id === sel.id) || PET_DEFINITIONS[0];
  const skinId = Number(sel.skin_id || (account.pet_skins && account.pet_skins[sel.id]) || def.skinIds[0]);
  const skillId = (account.pet_skills && account.pet_skills[sel.id]) || def.skillId;
  return {
    id: sel.id,
    name: (account.pet_names && account.pet_names[sel.id]) || sel.name || def.name,
    level: Number(sel.level || 7),
    exp: 99999,
    is_selected: true,
    skin_id: skinId,
    actions: def.actionIds ? [...def.actionIds] : [1, 2, 3, 4],
    skills: skillId ? [{ skill_id: skillId, skill_level: 3 }] : []
  };
}

module.exports = {
  PET_DEFINITIONS,
  ALL_SKILLS,
  getAllPets,
  getAllPetSkins,
  getAllPetActions,
  getAllPetSkills,
  getSelectedPetInfo
};
