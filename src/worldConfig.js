export const SERVER_VERSION = 'v13.0';
export const ADMIN_EMAIL = 'mohdzainify@gmail.com';
export const BOSS_LOCK_GRACE_SEC = 10;

export const WORLD_W = 14000;
export const WORLD_H = 10000;
export const WORLD_BORDER = { x: 48, y: 48, w: WORLD_W - 96, h: WORLD_H - 96 };

export const MAINLAND_OFFSET_X = 3200;
export const MAINLAND_OFFSET_Y = 2500;
export const MAINLAND_RECT = { x: 3200, y: 2500, w: 7600, h: 5000 };

export const TOWN_CENTER = { x: 3800 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y };
export const SAFE_ZONE = { x: 2960 + MAINLAND_OFFSET_X, y: 2040 + MAINLAND_OFFSET_Y, w: 1680, h: 920 };
export const TOWN_COURTYARD = { x: 3810 + MAINLAND_OFFSET_X, y: 2320 + MAINLAND_OFFSET_Y, w: 696, h: 384 };
export const PLAZA_FOUNTAIN = {
  x: TOWN_COURTYARD.x + TOWN_COURTYARD.w / 2,
  y: TOWN_COURTYARD.y + TOWN_COURTYARD.h / 2,
};
export const ARENA_ZONE = { x: 3040 + MAINLAND_OFFSET_X, y: 2170 + MAINLAND_OFFSET_Y, w: 620, h: 620 };
export const ARENA_INNER = {
  minX: ARENA_ZONE.x + 20,
  maxX: ARENA_ZONE.x + ARENA_ZONE.w - 52,
  minY: ARENA_ZONE.y + 20,
  maxY: ARENA_ZONE.y + ARENA_ZONE.h - 60,
};
export const ARENA_SPAWN_P1 = { x: ARENA_ZONE.x + 100, y: ARENA_ZONE.y + 290 };
export const ARENA_SPAWN_P2 = { x: ARENA_ZONE.x + ARENA_ZONE.w - 132, y: ARENA_ZONE.y + 290 };
export const DUEL_BOX = { x: 3678 + MAINLAND_OFFSET_X, y: 2450 + MAINLAND_OFFSET_Y, w: 84, h: 100 };
export const AFK_ZONE = { x: 4512 + MAINLAND_OFFSET_X, y: 2064 + MAINLAND_OFFSET_Y, w: 104, h: 82 };
export const SPAWN_POS = { x: PLAZA_FOUNTAIN.x - 16, y: PLAZA_FOUNTAIN.y + 46 };

// Strict progression order (Easiest -> Hardest)
export const BIOME_ORDER = [
  'shattered_highlands', // Tier 1 (Always open from Mainland)
  'venomwood',           // Tier 2 (Requires Stone Golem defeated)
  'hollow_mire',         // Tier 3 (Requires Venomfang defeated)
  'frozen_kingdom',      // Tier 4 (Requires Marsh Witch defeated)
  'ashen_wastes',        // Tier 5 (Requires Forgotten Knight defeated)
];

export const BRIDGES = [
  { id: 'bridge_highlands', regionId: 'shattered_highlands', reqGuardian: null, name: 'Highland Stone Bridge', x: 2900, y: 4880, w: 340, h: 240, dir: 'horizontal', color: '#f97316', deck: '#7c5338', trim: '#fdba74' },
  { id: 'bridge_venomwood', regionId: 'venomwood', reqGuardian: 'guardian_stone_golem', name: 'Venomwood Vine Bridge', x: 8780, y: 2220, w: 240, h: 320, dir: 'vertical', color: '#22c55e', deck: '#3f5a2b', trim: '#86efac' },
  { id: 'bridge_mire', regionId: 'hollow_mire', reqGuardian: 'guardian_venomfang', name: 'Hollow Mire Timber Bridge', x: 5000, y: 7460, w: 240, h: 320, dir: 'vertical', color: '#a855f7', deck: '#4a325c', trim: '#d8b4fe' },
  { id: 'bridge_frozen', regionId: 'frozen_kingdom', reqGuardian: 'guardian_marsh_witch', name: 'Glacial Ice Bridge', x: 5000, y: 2220, w: 240, h: 320, dir: 'vertical', color: '#38bdf8', deck: '#648da8', trim: '#bae6fd' },
  { id: 'bridge_ashen', regionId: 'ashen_wastes', reqGuardian: 'guardian_forgotten_knight', name: 'Obsidian Lava Bridge', x: 10760, y: 4880, w: 340, h: 240, dir: 'horizontal', color: '#ef4444', deck: '#3f2222', trim: '#fca5a5' },
];

export const REGIONS = {
  shattered_highlands: {
    id: 'shattered_highlands',
    name: 'The Shattered Highlands',
    tier: 1,
    reqGuardian: null,
    hazard: 'falling_rocks',
    bounds: [{ x: 160, y: 2600, w: 2780, h: 4800 }],
    guardianId: 'guardian_stone_golem',
    gemId: 'ancient_core',
    gate: { x: 930, y: 4440, w: 36, h: 1120, axis: 'vertical', blockSide: 'west' },
    arena: { x: 220, y: 4500, w: 700, h: 1000, spawnX: 540, spawnY: 5000 },
    objectives: [
      { id: 'sh_tower_1', kind: 'watchtower', label: 'North Watchtower', x: 2080, y: 3420, guardCount: 4 },
      { id: 'sh_tower_2', kind: 'watchtower', label: 'Central Watchtower', x: 1620, y: 5000, guardCount: 5 },
      { id: 'sh_tower_3', kind: 'watchtower', label: 'South Watchtower', x: 2080, y: 6580, guardCount: 4 },
    ],
  },
  venomwood: {
    id: 'venomwood',
    name: 'The Venomwood',
    tier: 2,
    reqGuardian: 'guardian_stone_golem',
    hazard: 'poison_pools',
    bounds: [{ x: 7200, y: 160, w: 6640, h: 2100 }],
    guardianId: 'guardian_venomfang',
    gemId: 'venom_core',
    gate: { x: 12440, y: 180, w: 36, h: 2060, axis: 'vertical', blockSide: 'east' },
    arena: { x: 12520, y: 480, w: 1240, h: 1440, spawnX: 13160, spawnY: 1200 },
    objectives: [
      { id: 'vw_nest_1', kind: 'web_nest', label: 'Western Web Nest', x: 8300, y: 1120, guardCount: 4 },
      { id: 'vw_nest_2', kind: 'web_nest', label: 'Canopy Web Nest', x: 10050, y: 780, guardCount: 5 },
      { id: 'vw_nest_3', kind: 'web_nest', label: 'Matriarch Web Core', x: 11650, y: 1360, guardCount: 5 },
    ],
  },
  hollow_mire: {
    id: 'hollow_mire',
    name: 'The Hollow Mire',
    tier: 3,
    reqGuardian: 'guardian_venomfang',
    hazard: 'magical_fog',
    bounds: [{ x: 160, y: 7740, w: 6640, h: 2100 }],
    guardianId: 'guardian_marsh_witch',
    gemId: 'cursed_essence',
    gate: { x: 1560, y: 7760, w: 36, h: 2060, axis: 'vertical', blockSide: 'west' },
    arena: { x: 240, y: 8060, w: 1280, h: 1440, spawnX: 840, spawnY: 8800 },
    objectives: [
      { id: 'hm_shrine_1', kind: 'cursed_shrine', label: 'East Village Shrine', x: 5650, y: 8780, guardCount: 4 },
      { id: 'hm_shrine_2', kind: 'cursed_shrine', label: 'Sunken Shrine', x: 4450, y: 8260, guardCount: 4 },
      { id: 'hm_shrine_3', kind: 'cursed_shrine', label: 'Mistwatch Shrine', x: 3350, y: 9240, guardCount: 5 },
      { id: 'hm_shrine_4', kind: 'cursed_shrine', label: 'Outer Coven Shrine', x: 2280, y: 8680, guardCount: 5 },
    ],
  },
  frozen_kingdom: {
    id: 'frozen_kingdom',
    name: 'The Frozen Kingdom',
    tier: 4,
    reqGuardian: 'guardian_marsh_witch',
    hazard: 'slippery_ice',
    bounds: [{ x: 160, y: 160, w: 6640, h: 2100 }],
    guardianId: 'guardian_forgotten_knight',
    gemId: 'frost_shard',
    gate: { x: 1560, y: 180, w: 36, h: 2060, axis: 'vertical', blockSide: 'west' },
    arena: { x: 240, y: 480, w: 1280, h: 1440, spawnX: 840, spawnY: 1200 },
    objectives: [
      { id: 'fk_gate_1', kind: 'frozen_gate', label: 'First Ice Gate', x: 5400, y: 1180, guardCount: 5 },
      { id: 'fk_gate_2', kind: 'frozen_gate', label: 'Second Citadel Gate', x: 3900, y: 1180, guardCount: 5 },
      { id: 'fk_gate_3', kind: 'frozen_gate', label: 'Royal Castle Gate', x: 2400, y: 1180, guardCount: 6 },
    ],
  },
  ashen_wastes: {
    id: 'ashen_wastes',
    name: 'The Ashen Wastes',
    tier: 5,
    reqGuardian: 'guardian_forgotten_knight',
    hazard: 'heat_zones',
    bounds: [
      { x: 11060, y: 2600, w: 2780, h: 5180 },
      { x: 7200, y: 7740, w: 6640, h: 2100 },
    ],
    guardianId: 'guardian_marsh_devourer',
    gemId: 'primordial_heart',
    gate: { x: 11080, y: 7940, w: 2720, h: 36, axis: 'horizontal', blockSide: 'south' },
    arena: { x: 11240, y: 8060, w: 2400, h: 1580, spawnX: 12450, spawnY: 8860 },
    objectives: [
      { id: 'aw_obelisk_1', kind: 'corrupted_obelisk', label: 'North Ash Obelisk', x: 12050, y: 5520, guardCount: 5 },
      { id: 'aw_obelisk_2', kind: 'corrupted_obelisk', label: 'Caldera Rim Obelisk', x: 12950, y: 6680, guardCount: 5 },
      { id: 'aw_obelisk_3', kind: 'corrupted_obelisk', label: 'West Lava Obelisk', x: 8650, y: 8780, guardCount: 5 },
      { id: 'aw_obelisk_4', kind: 'corrupted_obelisk', label: 'Devourer Gate Obelisk', x: 10350, y: 8650, guardCount: 6 },
    ],
  },
};

export const ANCIENT_SEAL_ALTAR = {
  x: 12440,
  y: 4480,
  interactRadius: 115,
  gemOrder: ['ancient_core', 'venom_core', 'cursed_essence', 'frost_shard', 'primordial_heart'],
};

export const HOLLOW_THRONE = {
  gate: { x: 11080, y: 4220, w: 2740, h: 38 },
  arena: { x: 11220, y: 2700, w: 2440, h: 1480, cx: 12440, cy: 3440, radius: 660 },
  portal: { x: 12440, y: 2820, radius: 68 },
};

// 15 Original Biome-Specific Mobs (each has its own unique skin & combat behavior!)
export const BIOME_MOB_DEFS = {
  // Tier 1: Shattered Highlands
  canyon_beetle: { kind: 'beetle', regionId: 'shattered_highlands', tier: 'T1', label: 'Crystal Beetle', maxHp: 45, damage: 7, damageType: 'physical', speed: 84, radius: 17, aggroRange: 250, attackRange: 30, attackCooldown: 1.15, xpReward: 42, coinMin: 4, coinMax: 8 },
  basalt_sentinel: { kind: 'sentinel', regionId: 'shattered_highlands', tier: 'T1', label: 'Basalt Sentinel', maxHp: 85, damage: 11, damageType: 'physical', speed: 58, radius: 22, aggroRange: 260, attackRange: 36, attackCooldown: 1.5, xpReward: 68, coinMin: 7, coinMax: 12 },
  amber_shardling: { kind: 'shardling', regionId: 'shattered_highlands', tier: 'T1', label: 'Amber Shardling', maxHp: 50, damage: 9, damageType: 'magical', speed: 74, radius: 16, aggroRange: 320, attackRange: 210, attackCooldown: 1.75, ranged: true, projKind: 'fire_bolt', xpReward: 55, coinMin: 6, coinMax: 10 },

  // Tier 2: Venomwood
  moss_stalker: { kind: 'stalker', regionId: 'venomwood', tier: 'T2', label: 'Moss Stalker', maxHp: 68, damage: 10, damageType: 'physical', speed: 106, radius: 17, aggroRange: 280, attackRange: 32, attackCooldown: 1.0, webOnHit: true, xpReward: 62, coinMin: 6, coinMax: 11 },
  spore_pod: { kind: 'sporepod', regionId: 'venomwood', tier: 'T2', label: 'Venom Spore Pod', maxHp: 72, damage: 11, damageType: 'magical', speed: 46, radius: 19, aggroRange: 330, attackRange: 220, attackCooldown: 1.85, ranged: true, projKind: 'witch_poison', poisonDps: 3, xpReward: 74, coinMin: 8, coinMax: 13 },
  canopy_widow: { kind: 'widow', regionId: 'venomwood', tier: 'T2', label: 'Canopy Widow', maxHp: 115, damage: 14, damageType: 'physical', speed: 92, radius: 21, aggroRange: 290, attackRange: 38, attackCooldown: 1.15, webOnHit: true, xpReward: 95, coinMin: 10, coinMax: 16 },

  // Tier 3: Hollow Mire
  lantern_wraith: { kind: 'wraith', regionId: 'hollow_mire', tier: 'T3', label: 'Lantern Wraith', maxHp: 88, damage: 14, damageType: 'magical', speed: 88, radius: 17, aggroRange: 320, attackRange: 220, attackCooldown: 1.55, ranged: true, projKind: 'arcane_bolt', xpReward: 92, coinMin: 10, coinMax: 16 },
  bog_husk: { kind: 'husk', regionId: 'hollow_mire', tier: 'T3', label: 'Cursed Bog Husk', maxHp: 140, damage: 16, damageType: 'physical', speed: 66, radius: 21, aggroRange: 270, attackRange: 34, attackCooldown: 1.35, xpReward: 105, coinMin: 11, coinMax: 18 },
  hex_acolyte: { kind: 'acolyte', regionId: 'hollow_mire', tier: 'T3', label: 'Coven Acolyte', maxHp: 96, damage: 15, damageType: 'magical', speed: 78, radius: 17, aggroRange: 340, attackRange: 240, attackCooldown: 1.7, ranged: true, projKind: 'witch_poison', poisonDps: 4, xpReward: 118, coinMin: 13, coinMax: 20 },

  // Tier 4: Frozen Kingdom
  glacial_wolf: { kind: 'frostwolf', regionId: 'frozen_kingdom', tier: 'T4', label: 'Glacial Direwolf', maxHp: 120, damage: 17, damageType: 'physical', speed: 124, radius: 18, aggroRange: 310, attackRange: 32, attackCooldown: 0.95, xpReward: 122, coinMin: 14, coinMax: 22 },
  rime_halberdier: { kind: 'halberdier', regionId: 'frozen_kingdom', tier: 'T4', label: 'Rime Halberdier', maxHp: 190, damage: 20, damageType: 'physical', speed: 74, radius: 22, aggroRange: 280, attackRange: 42, attackCooldown: 1.35, xpReward: 145, coinMin: 16, coinMax: 25 },
  frostbinder: { kind: 'frostbinder', regionId: 'frozen_kingdom', tier: 'T4', label: 'Cryo Frostbinder', maxHp: 115, damage: 18, damageType: 'magical', speed: 80, radius: 18, aggroRange: 350, attackRange: 250, attackCooldown: 1.65, ranged: true, projKind: 'ice_bolt', xpReward: 152, coinMin: 17, coinMax: 26 },

  // Tier 5: Ashen Wastes
  cinder_imp: { kind: 'cinderimp', regionId: 'ashen_wastes', tier: 'T5', label: 'Cinder Imp', maxHp: 135, damage: 20, damageType: 'magical', speed: 112, radius: 16, aggroRange: 330, attackRange: 220, attackCooldown: 1.35, ranged: true, projKind: 'fire_bolt', xpReward: 165, coinMin: 20, coinMax: 30 },
  charred_knight: { kind: 'charredknight', regionId: 'ashen_wastes', tier: 'T5', label: 'Obsidian Executioner', maxHp: 245, damage: 26, damageType: 'physical', speed: 86, radius: 23, aggroRange: 300, attackRange: 42, attackCooldown: 1.25, xpReward: 205, coinMin: 24, coinMax: 36 },
  pyroclast: { kind: 'pyroclast', regionId: 'ashen_wastes', tier: 'T5', label: 'Ash Pyroclast', maxHp: 290, damage: 24, damageType: 'magical', speed: 62, radius: 26, aggroRange: 340, attackRange: 240, attackCooldown: 1.8, ranged: true, projKind: 'primordial_bolt', xpReward: 230, coinMin: 28, coinMax: 42 },
};

// Dense patrol packs & vanguard waves along every road & before every Guardian gate
export const BIOME_PATROL_SPAWNS = [
  // Shattered Highlands (extra packs along quarry road & before Stone Golem gate)
  { typeKey: 'canyon_beetle', x: 2650, y: 4920 }, { typeKey: 'canyon_beetle', x: 2560, y: 5110 },
  { typeKey: 'basalt_sentinel', x: 2380, y: 4980 }, { typeKey: 'amber_shardling', x: 2220, y: 4820 },
  { typeKey: 'canyon_beetle', x: 2150, y: 4100 }, { typeKey: 'basalt_sentinel', x: 2100, y: 5850 },
  { typeKey: 'amber_shardling', x: 1850, y: 4650 }, { typeKey: 'basalt_sentinel', x: 1320, y: 4880 },
  { typeKey: 'basalt_sentinel', x: 1260, y: 5140 }, { typeKey: 'amber_shardling', x: 1180, y: 5000 },
  { typeKey: 'canyon_beetle', x: 1140, y: 4720 }, { typeKey: 'canyon_beetle', x: 1140, y: 5280 },

  // Venomwood (dense packs along root trails & before Venomfang gate)
  { typeKey: 'moss_stalker', x: 8820, y: 1850 }, { typeKey: 'spore_pod', x: 8620, y: 1520 },
  { typeKey: 'moss_stalker', x: 9120, y: 1240 }, { typeKey: 'canopy_widow', x: 9480, y: 980 },
  { typeKey: 'spore_pod', x: 10680, y: 1080 }, { typeKey: 'moss_stalker', x: 11120, y: 1240 },
  { typeKey: 'canopy_widow', x: 12050, y: 980 }, { typeKey: 'canopy_widow', x: 12080, y: 1420 },
  { typeKey: 'spore_pod', x: 12220, y: 1200 }, { typeKey: 'moss_stalker', x: 12160, y: 780 },

  // Hollow Mire (haunted boardwalk packs & outer coven vanguard)
  { typeKey: 'lantern_wraith', x: 5220, y: 8120 }, { typeKey: 'bog_husk', x: 5380, y: 8420 },
  { typeKey: 'hex_acolyte', x: 4980, y: 8560 }, { typeKey: 'bog_husk', x: 3920, y: 8740 },
  { typeKey: 'lantern_wraith', x: 2820, y: 8960 }, { typeKey: 'hex_acolyte', x: 2040, y: 8420 },
  { typeKey: 'bog_husk', x: 1880, y: 8780 }, { typeKey: 'bog_husk', x: 1880, y: 9040 },
  { typeKey: 'hex_acolyte', x: 1760, y: 8620 }, { typeKey: 'lantern_wraith', x: 1760, y: 8940 },

  // Frozen Kingdom (royal highway guard patrols between all 3 gates & castle entrance)
  { typeKey: 'glacial_wolf', x: 5280, y: 1760 }, { typeKey: 'glacial_wolf', x: 5480, y: 1520 },
  { typeKey: 'rime_halberdier', x: 4720, y: 1100 }, { typeKey: 'frostbinder', x: 4650, y: 1280 },
  { typeKey: 'glacial_wolf', x: 3250, y: 1080 }, { typeKey: 'rime_halberdier', x: 3180, y: 1290 },
  { typeKey: 'frostbinder', x: 2040, y: 1020 }, { typeKey: 'rime_halberdier', x: 1880, y: 1180 },
  { typeKey: 'rime_halberdier', x: 1880, y: 1360 }, { typeKey: 'frostbinder', x: 1780, y: 1180 },

  // Ashen Wastes (caldera rim packs & volcanic vanguard before Marsh Devourer & Altar)
  { typeKey: 'cinder_imp', x: 11420, y: 5120 }, { typeKey: 'charred_knight', x: 11720, y: 5340 },
  { typeKey: 'pyroclast', x: 12450, y: 6080 }, { typeKey: 'charred_knight', x: 12280, y: 4920 },
  { typeKey: 'cinder_imp', x: 9420, y: 8740 }, { typeKey: 'pyroclast', x: 9850, y: 8680 },
  { typeKey: 'charred_knight', x: 11920, y: 7420 }, { typeKey: 'charred_knight', x: 12880, y: 7420 },
  { typeKey: 'pyroclast', x: 12420, y: 7620 }, { typeKey: 'cinder_imp', x: 12150, y: 7680 },
];

export const GUARDIAN_LOOT = {
  guardian_stone_golem: { coins: 350, xp: 450, gem: 'ancient_core', items: ['golem_plate'], title: 'Earthbreaker' },
  guardian_venomfang: { coins: 500, xp: 680, gem: 'venom_core', items: ['venomfang_daggers'], title: 'Venom Bane' },
  guardian_marsh_witch: { coins: 650, xp: 920, gem: 'cursed_essence', items: ['coven_robes'], title: 'Hexbreaker' },
  guardian_forgotten_knight: { coins: 850, xp: 1200, gem: 'frost_shard', items: ['frostguard_aegis'], title: 'Oathkeeper' },
  guardian_marsh_devourer: { coins: 1100, xp: 1600, gem: 'primordial_heart', items: ['devourer_maul'], title: 'Ash Slayer' },
  primordial_king: { coins: 3000, xp: 5000, gem: null, items: ['primordial_crown', 'kings_blade', 'primordial_staff'], title: 'Sovereign of the Hollow' },
};

export const TELEPORT_POINTS = {
  safe_town: { x: SPAWN_POS.x, y: SPAWN_POS.y, label: 'Safe Town Plaza' },
  shattered_highlands: { x: 2820, y: 4980, label: 'Shattered Highlands' },
  boss_stone_golem: { x: 840, y: 4980, label: 'Stone Golem Arena' },
  venomwood: { x: 8880, y: 2120, label: 'Venomwood' },
  boss_venomfang: { x: 12620, y: 1180, label: 'Venomfang Arena' },
  hollow_mire: { x: 5100, y: 7860, label: 'Hollow Mire' },
  boss_marsh_witch: { x: 1420, y: 8780, label: 'Marsh Witch Coven' },
  frozen_kingdom: { x: 5100, y: 2120, label: 'Frozen Kingdom' },
  boss_forgotten_knight: { x: 1420, y: 1180, label: 'Forgotten Knight Cathedral' },
  ashen_wastes: { x: 11180, y: 4980, label: 'Ashen Wastes' },
  boss_marsh_devourer: { x: 12440, y: 8160, label: 'Marsh Devourer Caldera' },
  ancient_altar: { x: 12440, y: 4620, label: 'Ancient Seal Altar' },
  hollow_throne: { x: 12440, y: 4060, label: 'The Hollow Throne' },
};

export function rectContains(r, x, y, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export function isPointInMainland(x, y, pad = 0) {
  return rectContains(MAINLAND_RECT, x, y, pad);
}

export function isPointInSafeZone(x, y, pad = 0) {
  return rectContains(SAFE_ZONE, x, y, pad);
}

export function isPointInAfkZone(x, y) {
  return rectContains(AFK_ZONE, x, y, 0);
}

export function isPointInDuelBox(x, y, pad = 0) {
  return rectContains(DUEL_BOX, x, y, pad);
}

export function getRegionAt(x, y) {
  if (rectContains(HOLLOW_THRONE.arena, x, y, 20)) return 'hollow_throne';
  for (const reg of Object.values(REGIONS)) {
    if (reg.bounds.some((b) => rectContains(b, x, y, 0))) return reg.id;
  }
  for (const br of BRIDGES) {
    if (rectContains(br, x, y, 0)) return br.regionId;
  }
  if (isPointInMainland(x, y, 0)) return 'mainland';
  return null;
}

export function isPointInWalkableLand(x, y) {
  if (isPointInMainland(x, y, 0)) return true;
  if (BRIDGES.some((b) => rectContains(b, x, y, 0))) return true;
  for (const reg of Object.values(REGIONS)) {
    if (reg.bounds.some((b) => rectContains(b, x, y, 0))) return true;
  }
  return false;
}

export function getRequiredGuardianLabel(guardianId) {
  const names = {
    guardian_stone_golem: 'Corrupted Stone Golem (Shattered Highlands)',
    guardian_venomfang: 'Venomfang Spider (Venomwood)',
    guardian_marsh_witch: 'Marsh Witch (Hollow Mire)',
    guardian_forgotten_knight: 'Forgotten Knight (Frozen Kingdom)',
    guardian_marsh_devourer: 'Marsh Devourer (Ashen Wastes)',
  };
  return names[guardianId] || guardianId;
}

export function checkPlayerBiomeUnlock(regionId, defeatedGuardiansSet, isAdminBypass = false) {
  if (isAdminBypass) return { ok: true, reason: '' };
  const reg = REGIONS[regionId];
  if (!reg || !reg.reqGuardian) return { ok: true, reason: '' };
  if (defeatedGuardiansSet?.has(reg.reqGuardian)) return { ok: true, reason: '' };
  return {
    ok: false,
    reason: `Locked! Defeat ${getRequiredGuardianLabel(reg.reqGuardian)} first!`,
  };
}
