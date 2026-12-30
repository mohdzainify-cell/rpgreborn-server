const RATE_WINDOW_MS = 1000;
const MAX_MSGS_PER_SEC = 60;
const MAX_ATTACKS_PER_SEC = 10;
const SPAWN_SHIELD_MS = 3000;
const COMBAT_TAG_MS = 15000;
const QUEST_REFRESH_MS = 20 * 60 * 1000;
const AFK_COIN_INTERVAL_MS = 60 * 1000;
const AFK_COIN_REWARD = 3;
const DUEL_COUNTDOWN_MS = 3000;
const DUEL_LOBBY_TIMEOUT_MS = 60 * 1000;
const DUEL_REQUEUE_COOLDOWN_MS = 4000;
const ARENA_SHRINK_INTERVAL_MS = 60 * 1000;
const ARENA_SHRINK_STEP = 58;
const PET_TARGET_TIMEOUT_MS = 20000;
const MOB_TICK_MS = 100;
const MOB_RESPAWN_MS = 9500;
const MOB_REGEN_MS = 5000;
const SPIDER_WEB_RANGE = 88;
const WITCH_HEAL_COOLDOWN_MS = 14000;
const WITCH_POISON_COOLDOWN_MS = 10500;
const WITCH_BOLT_COOLDOWN_MS = 2900;
const DROP_EXPIRE_MS = 60000;
const SELF_DROP_IGNORE_MS = 2200;
const PICKUP_DIST = 30;
const MAX_BAG_ITEMS = 24;
const HOTBAR_SLOTS = 5;
const MAX_PETS = 5;
const POTION_MAX_STACK = 3;
const POTION_HEAL_AMOUNT = 25;
const SPEED_POTION_MULT = 1.35;
const SPEED_POTION_DURATION_MS = 45000;
const INVIS_POTION_DURATION_MS = 30000;
const STEALTH_SCAN_INTERVAL_MS = 750;
const ARCHER_UNLOCK_LEVEL = 2;
const ARCHER_UNLOCK_COINS = 25;
const WIZARD_UNLOCK_LEVEL = 5;
const WIZARD_UNLOCK_COINS = 100;
const TAMER_UNLOCK_LEVEL = 10;
const TAMER_UNLOCK_COINS = 1000;
const PALADIN_UNLOCK_LEVEL = 15;
const PALADIN_UNLOCK_COINS = 1500;
const PALADIN_SKILL_COOLDOWN_MS = 30000;
const PALADIN_BUFF_DURATION_MS = 6000;
const PALADIN_HEAL_PCT = 0.30;
const ASSASSIN_UNLOCK_LEVEL = 20;
const ASSASSIN_UNLOCK_COINS = 2500;
const ASSASSIN_SKILL_COOLDOWN_MS = 18000;
const ASSASSIN_STEALTH_DURATION_MS = 5000;

const MAX_PLAYERS_PER_SERVER = 40;
const BALANCE_THRESHOLD = 25;
const BASE_SERVERS = ["server-1", "server-2", "server-3", "server-4", "server-5"];
const TEMP_SERVERS = ["server-6", "server-7", "server-8", "server-9", "server-10"];

const HIGHER_MOB_TYPES = new Set([
  "slime_C",
  "spider_D",
  "golem_E",
  "slime_B",
  "spider_C",
  "golem_D",
  "witch_E",
]);

const WORLD_W = 7600;
const WORLD_H = 5000;
const WORLD_BOUNDS = { minX: 48, maxX: WORLD_W - 80, minY: 48, maxY: WORLD_H - 88 };
const TOWN_CENTER = { x: 3800, y: 2500 };
const SAFE_ZONE = { x: 2960, y: 2040, w: 1680, h: 920 };
const ARENA_ZONE = { x: 3040, y: 2170, w: 620, h: 620 };
const ARENA_INNER = {
  minX: ARENA_ZONE.x + 20,
  maxX: ARENA_ZONE.x + ARENA_ZONE.w - 52,
  minY: ARENA_ZONE.y + 20,
  maxY: ARENA_ZONE.y + ARENA_ZONE.h - 60,
};
const ARENA_BASE_SAFE = {
  minX: ARENA_ZONE.x + 18,
  maxX: ARENA_ZONE.x + ARENA_ZONE.w - 18,
  minY: ARENA_ZONE.y + 18,
  maxY: ARENA_ZONE.y + ARENA_ZONE.h - 18,
};
const ARENA_SPAWN_P1 = { x: ARENA_ZONE.x + 100, y: ARENA_ZONE.y + 290 };
const ARENA_SPAWN_P2 = { x: ARENA_ZONE.x + ARENA_ZONE.w - 132, y: ARENA_ZONE.y + 290 };
const DUEL_BOX = { x: 3678, y: 2450, w: 84, h: 100 };
const DUEL_EXIT_P1 = { x: 3786, y: 2478 };
const DUEL_EXIT_P2 = { x: 3840, y: 2478 };
const AFK_ZONE = { x: 4512, y: 2064, w: 104, h: 82 };
const SPAWN_POS = { x: 3984, y: 2556 };

const SOLID_OBSTACLES = [
  { x: ARENA_ZONE.x, y: ARENA_ZONE.y, w: ARENA_ZONE.w, h: ARENA_ZONE.h, isArena: true },
  { x: 4170, y: 2295, w: 96, h: 68 },
  { x: 4370, y: 2295, w: 96, h: 68 },
  { x: 4270, y: 2645, w: 96, h: 64 },
  { x: 3860, y: 2645, w: 84, h: 42 },
  { x: 3014, y: 2124, w: 28, h: 18 },
  { x: 3014, y: 2894, w: 28, h: 18 },
  { x: 4074, y: 2138, w: 28, h: 18 },
  { x: 4524, y: 2888, w: 28, h: 18 },
  { x: 4728, y: 2504, w: 16, h: 16 },
  { x: 1844, y: 1312, w: 28, h: 18 },
  { x: 2544, y: 1272, w: 28, h: 18 },
  { x: 3424, y: 1232, w: 28, h: 18 },
  { x: 4264, y: 1262, w: 28, h: 18 },
  { x: 5164, y: 1332, w: 28, h: 18 },
  { x: 5864, y: 1392, w: 28, h: 18 },
  { x: 1884, y: 2152, w: 28, h: 18 },
  { x: 2524, y: 2092, w: 28, h: 18 },
  { x: 5144, y: 2072, w: 28, h: 18 },
  { x: 5764, y: 2432, w: 28, h: 18 },
  { x: 1804, y: 3152, w: 28, h: 18 },
  { x: 2584, y: 3232, w: 28, h: 18 },
  { x: 5104, y: 3252, w: 28, h: 18 },
  { x: 5824, y: 3292, w: 28, h: 18 },
  { x: 3424, y: 3652, w: 28, h: 18 },
  { x: 4324, y: 3692, w: 28, h: 18 },
  { x: 1180, y: 980, w: 32, h: 24 },
  { x: 1740, y: 840, w: 32, h: 24 },
  { x: 5860, y: 880, w: 32, h: 24 },
  { x: 6360, y: 1140, w: 32, h: 24 },
  { x: 1140, y: 3840, w: 32, h: 24 },
  { x: 1780, y: 4040, w: 32, h: 24 },
  { x: 5840, y: 4000, w: 32, h: 24 },
  { x: 6320, y: 3760, w: 32, h: 24 },
  { x: 2665, y: 2299, w: 24, h: 12 },
  { x: 4926, y: 2260, w: 26, h: 12 },
  { x: 3925, y: 1699, w: 24, h: 12 },
  { x: 3686, y: 3320, w: 26, h: 12 },
];

const GATE_SLIME_SPOTS = [
  { x: 4820, y: 2500 },
  { x: 2780, y: 2500 },
  { x: 3800, y: 1860 },
  { x: 3800, y: 3140 },
];

const RUIN_GOLEM_SPOTS = [
  { x: 2040, y: 2500 },
  { x: 5560, y: 2500 },
  { x: 3800, y: 1120 },
  { x: 3800, y: 3880 },
];

const OUTER_GOLEM_D_SPOTS = [
  { x: 1520, y: 2500 },
  { x: 6080, y: 2500 },
  { x: 3800, y: 640 },
  { x: 3800, y: 4360 },
  { x: 1120, y: 920 },
  { x: 6480, y: 920 },
  { x: 1120, y: 4080 },
  { x: 6480, y: 4080 },
];

const MARSH_WITCH_SPOTS = [
  { x: 1160, y: 2500 },
  { x: 6440, y: 2500 },
  { x: 3800, y: 420 },
  { x: 3800, y: 4580 },
];

const CLASSES = {
  basic_swordsman: { starterWeapon: "wooden_sword", starterArmor: "swordsman_leather" },
  archer: { starterWeapon: "wooden_bow", starterArmor: "archer_leather" },
  wizard: { starterWeapon: "oak_staff", starterArmor: "apprentice_robe" },
  tamer: { starterWeapon: "basic_tamer_staff", starterArmor: "beast_hide" },
  paladin: { starterWeapon: "initiate_mace", starterArmor: "paladin_mail" },
  assassin: { starterWeapon: "iron_daggers", starterArmor: "shadow_garb" },
};

const BASE_TAME_CHANCE = {
  slime_E: 0.50,
  slime_D: 0.34,
  spider_E: 0.30,
  slime_C: 0.24,
  spider_D: 0.22,
  golem_E: 0.20,
  witch_E: 0.18,
  slime_B: 0.15,
  spider_C: 0.14,
  golem_D: 0.12,
};

const ITEM_DEFS = {
  wooden_sword: { type: "weapon", classReq: "basic_swordsman" },
  stone_sword: { type: "weapon", classReq: "basic_swordsman", price: 20, shop: "weapon_shop", unlockLevel: 2 },
  iron_sword: { type: "weapon", classReq: "basic_swordsman", price: 35, shop: "weapon_shop", unlockLevel: 3 },
  obsidian_blade: { type: "weapon", classReq: "basic_swordsman", price: 75, shop: "weapon_shop", unlockLevel: 4 },

  wooden_bow: { type: "weapon", classReq: "archer" },
  reinforced_bow: { type: "weapon", classReq: "archer", price: 20, shop: "weapon_shop", unlockLevel: 3 },
  shredder_bow: { type: "weapon", classReq: "archer", price: 45, shop: "weapon_shop", pierceCount: 1, unlockLevel: 4 },
  viper_longbow: { type: "weapon", classReq: "archer", price: 75, shop: "weapon_shop", pierceCount: 2, unlockLevel: 5 },

  oak_staff: { type: "weapon", classReq: "wizard", element: "arcane" },
  ember_staff: { type: "weapon", classReq: "wizard", element: "fire", price: 25, shop: "weapon_shop", unlockLevel: 6 },
  tide_staff: { type: "weapon", classReq: "wizard", element: "water", price: 45, shop: "weapon_shop", unlockLevel: 7 },
  storm_staff: { type: "weapon", classReq: "wizard", element: "lightning", price: 75, shop: "weapon_shop", unlockLevel: 8 },

  basic_tamer_staff: { type: "weapon", classReq: "tamer", tameBonus: 0.0 },
  beastmaster_staff: { type: "weapon", classReq: "tamer", tameBonus: 0.18, price: 180, shop: "weapon_shop", unlockLevel: 11 },
  mythic_tamer_staff: { type: "weapon", classReq: "tamer", tameBonus: 0.35, price: 400, shop: "weapon_shop", unlockLevel: 12 },
  sovereign_staff: { type: "weapon", classReq: "tamer", tameBonus: 0.50, price: 650, shop: "weapon_shop", unlockLevel: 13 },

  initiate_mace: { type: "weapon", classReq: "paladin", element: "holy" },
  consecrated_blade: { type: "weapon", classReq: "paladin", element: "holy", price: 220, shop: "weapon_shop", unlockLevel: 16 },
  radiant_hammer: { type: "weapon", classReq: "paladin", element: "holy", price: 460, shop: "weapon_shop", unlockLevel: 17 },
  seraphim_greatsword: { type: "weapon", classReq: "paladin", element: "holy", price: 750, shop: "weapon_shop", unlockLevel: 18 },

  // Assassin Weapons (LVL 20 starter, then LVL 21, 22, 23)
  iron_daggers: { type: "weapon", classReq: "assassin" },
  venom_fangs: { type: "weapon", classReq: "assassin", price: 320, shop: "weapon_shop", unlockLevel: 21 },
  nightblade_daggers: { type: "weapon", classReq: "assassin", price: 580, shop: "weapon_shop", unlockLevel: 22 },
  eclipse_twins: { type: "weapon", classReq: "assassin", price: 920, shop: "weapon_shop", unlockLevel: 23 },

  swordsman_leather: { type: "armor", classReq: "basic_swordsman", bonusHp: 0, speedMult: 1 },
  archer_leather: { type: "armor", classReq: "archer", bonusHp: 0, speedMult: 1 },
  apprentice_robe: { type: "armor", classReq: "wizard", bonusHp: 0, speedMult: 1 },
  beast_hide: { type: "armor", classReq: "tamer", bonusHp: 10, speedMult: 1 },
  paladin_mail: { type: "armor", classReq: "paladin", bonusHp: 30, speedMult: 1 },
  shadow_garb: { type: "armor", classReq: "assassin", bonusHp: 0, speedMult: 1.05 },

  chainmail_vest: { type: "armor", classReq: "basic_swordsman", price: 35, shop: "armoury", unlockLevel: 2, bonusHp: 0, speedMult: 1 },
  knight_plate: { type: "armor", classReq: "basic_swordsman", price: 65, shop: "armoury", unlockLevel: 3, bonusHp: 20, speedMult: 1 },
  dragonscale_plate: { type: "armor", classReq: "basic_swordsman", price: 120, shop: "armoury", unlockLevel: 4, bonusHp: 40, speedMult: 1 },

  scout_tunic: { type: "armor", classReq: "archer", price: 35, shop: "armoury", unlockLevel: 3, bonusHp: 0, speedMult: 1.12 },
  windstrider_cloak: { type: "armor", classReq: "archer", price: 65, shop: "armoury", unlockLevel: 4, bonusHp: 0, speedMult: 1.22 },
  shadowleaf_mantle: { type: "armor", classReq: "archer", price: 120, shop: "armoury", unlockLevel: 5, bonusHp: 0, speedMult: 1.28 },

  scholar_mantle: { type: "armor", classReq: "wizard", price: 35, shop: "armoury", unlockLevel: 6, bonusHp: 10, speedMult: 1 },
  archmage_vestment: { type: "armor", classReq: "wizard", price: 65, shop: "armoury", unlockLevel: 7, bonusHp: 25, speedMult: 1 },
  celestial_robe: { type: "armor", classReq: "wizard", price: 120, shop: "armoury", unlockLevel: 8, bonusHp: 40, speedMult: 1 },

  stalker_hide: { type: "armor", classReq: "tamer", price: 55, shop: "armoury", unlockLevel: 11, bonusHp: 20, speedMult: 1.05 },
  alpha_harness: { type: "armor", classReq: "tamer", price: 95, shop: "armoury", unlockLevel: 12, bonusHp: 30, speedMult: 1.1 },
  overlord_regalia: { type: "armor", classReq: "tamer", price: 180, shop: "armoury", unlockLevel: 13, bonusHp: 45, speedMult: 1.15 },

  templar_cuirass: { type: "armor", classReq: "paladin", price: 80, shop: "armoury", unlockLevel: 16, bonusHp: 45, speedMult: 1 },
  crusader_aegis: { type: "armor", classReq: "paladin", price: 140, shop: "armoury", unlockLevel: 17, bonusHp: 60, speedMult: 1 },
  seraph_plate: { type: "armor", classReq: "paladin", price: 240, shop: "armoury", unlockLevel: 18, bonusHp: 80, speedMult: 1 },

  // Assassin Armors (LVL 21, 22, 23)
  nightstalker_wrap: { type: "armor", classReq: "assassin", price: 110, shop: "armoury", unlockLevel: 21, bonusHp: 15, speedMult: 1.10 },
  phantom_shroud: { type: "armor", classReq: "assassin", price: 190, shop: "armoury", unlockLevel: 22, bonusHp: 25, speedMult: 1.16 },
  void_cloak: { type: "armor", classReq: "assassin", price: 310, shop: "armoury", unlockLevel: 23, bonusHp: 40, speedMult: 1.22 },

  health_potion: { type: "consumable", effect: "heal", classReq: null, price: 30, shop: "potion_shop", maxStack: POTION_MAX_STACK, healAmount: POTION_HEAL_AMOUNT },
  speed_potion: { type: "consumable", effect: "speed", classReq: null, price: 50, shop: "potion_shop", unlockLevel: 3, maxStack: POTION_MAX_STACK, speedMult: SPEED_POTION_MULT, durationMs: SPEED_POTION_DURATION_MS },
  invisibility_potion: { type: "consumable", effect: "invisibility", classReq: null, price: 100, shop: "potion_shop", unlockLevel: 5, maxStack: POTION_MAX_STACK, durationMs: INVIS_POTION_DURATION_MS },
};

const MOB_TYPES = {
  slime_E: { kind: "slime", tier: "E", label: "[E] Slime", maxHp: 25, damage: 3, xpReward: 10, coinDrop: 1, speed: 42, aggroRadius: 180, attackRange: 38, attackCooldownMs: 1400, radius: 13, minSafeZoneDist: 40 },
  slime_D: { kind: "slime", tier: "D", label: "[D] Slime", maxHp: 55, damage: 6, xpReward: 26, coinDrop: 3, speed: 52, aggroRadius: 215, attackRange: 40, attackCooldownMs: 1300, radius: 16, minSafeZoneDist: 220 },
  slime_C: { kind: "slime", tier: "C", label: "[C] Slime", maxHp: 95, damage: 10, xpReward: 65, coinDrop: 8, speed: 58, aggroRadius: 270, attackRange: 42, attackCooldownMs: 1200, radius: 18, minSafeZoneDist: 820 },
  slime_B: { kind: "slime", tier: "B", label: "[B] Slime", maxHp: 175, damage: 16, xpReward: 160, coinDrop: 22, speed: 64, aggroRadius: 295, attackRange: 44, attackCooldownMs: 1100, radius: 22, minSafeZoneDist: 1300 },
  spider_E: { kind: "spider", tier: "E", label: "[E] Spider", maxHp: 45, damage: 7, xpReward: 40, coinDrop: 6, speed: 68, aggroRadius: 265, attackRange: 42, attackCooldownMs: 1200, radius: 15, minSafeZoneDist: 500, canWeb: true, webHp: 10, webCooldownMs: 60000 },
  spider_D: { kind: "spider", tier: "D", label: "[D] Spider", maxHp: 85, damage: 11, xpReward: 80, coinDrop: 10, speed: 74, aggroRadius: 295, attackRange: 44, attackCooldownMs: 1100, radius: 17, minSafeZoneDist: 840, canWeb: true, webHp: 20, webCooldownMs: 55000 },
  spider_C: { kind: "spider", tier: "C", label: "[C] Spider", maxHp: 150, damage: 17, xpReward: 175, coinDrop: 24, speed: 80, aggroRadius: 315, attackRange: 46, attackCooldownMs: 1000, radius: 19, minSafeZoneDist: 1320, canWeb: true, webHp: 28, webCooldownMs: 48000 },
  golem_E: { kind: "golem", tier: "E", label: "[E] Stone Golem", maxHp: 140, damage: 14, xpReward: 110, coinDrop: 14, speed: 36, aggroRadius: 270, attackRange: 48, attackCooldownMs: 1750, radius: 21, minSafeZoneDist: 820 },
  golem_D: { kind: "golem", tier: "D", label: "[D] Stone Golem", maxHp: 240, damage: 22, xpReward: 220, coinDrop: 30, speed: 40, aggroRadius: 300, attackRange: 52, attackCooldownMs: 1650, radius: 25, minSafeZoneDist: 1300 },
  witch_E: { kind: "witch", tier: "E", label: "[E] Witch", maxHp: 130, damage: 13, xpReward: 185, coinDrop: 26, speed: 50, aggroRadius: 350, attackRange: 215, attackCooldownMs: 2400, radius: 16, minSafeZoneDist: 1340, isWitch: true },
};

const QUEST_DEFS = {
  slime_e_patrol: { id: "slime_e_patrol", tier: "early", title: "Slime Patrol", targetType: "slime_E", targetCount: 4, coinReward: 15, xpReward: 45 },
  slime_e_sweep: { id: "slime_e_sweep", tier: "early", title: "Outskirts Sweep", targetType: "slime_E", targetCount: 7, coinReward: 25, xpReward: 75 },
  slime_d_threat: { id: "slime_d_threat", tier: "early", title: "Azure Menace", targetType: "slime_D", targetCount: 3, coinReward: 30, xpReward: 110 },
  spider_e_web: { id: "spider_e_web", tier: "early", title: "Web Breaker", targetType: "spider_E", targetCount: 3, coinReward: 38, xpReward: 145 },
  slime_c_purge: { id: "slime_c_purge", tier: "mid", title: "Amethyst Purge", targetType: "slime_C", targetCount: 3, coinReward: 60, xpReward: 240 },
  spider_d_fang: { id: "spider_d_fang", tier: "mid", title: "Crimson Fangs", targetType: "spider_D", targetCount: 3, coinReward: 75, xpReward: 290 },
  golem_e_stone: { id: "golem_e_stone", tier: "mid", title: "Stone Breaker", targetType: "golem_E", targetCount: 2, coinReward: 85, xpReward: 320 },
  golem_e_quake: { id: "golem_e_quake", tier: "mid", title: "Ruin Wardens", targetType: "golem_E", targetCount: 4, coinReward: 140, xpReward: 510 },
  slime_b_monarch: { id: "slime_b_monarch", tier: "late", title: "Golden Crown Hunt", targetType: "slime_B", targetCount: 2, coinReward: 135, xpReward: 480 },
  spider_c_shadow: { id: "spider_c_shadow", tier: "late", title: "Frostweaver Cull", targetType: "spider_C", targetCount: 2, coinReward: 150, xpReward: 530 },
  golem_d_titan: { id: "golem_d_titan", tier: "late", title: "Titan Shatterer", targetType: "golem_D", targetCount: 2, coinReward: 185, xpReward: 660 },
  witch_e_coven: { id: "witch_e_coven", tier: "late", title: "Coven Breaker", targetType: "witch_E", targetCount: 2, coinReward: 170, xpReward: 600 },
  witch_e_brew: { id: "witch_e_brew", tier: "late", title: "Bitter Brew", targetType: "witch_E", targetCount: 3, coinReward: 245, xpReward: 860 },
};

function getQuestSlot(nowMs = Date.now()) {
  return String(Math.floor(nowMs / QUEST_REFRESH_MS));
}

function seededRand(seed) {
  let s = (Number(seed) ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x85ebca6b) + 0xc2b2ae35) >>> 0;
    return (s >>> 0) / 4294967296;
  };
}

function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickQuestsForSlot(slotStr, avoidIds = []) {
  const slotNum = Number(slotStr) || 0;
  const rng = seededRand(slotNum * 2654435761 + 17);
  const avoidSet = new Set(avoidIds);

  const pickFromTier = (tierName, count) => {
    const all = Object.values(QUEST_DEFS).filter((q) => q.tier === tierName).map((q) => q.id);
    const fresh = shuffleWithRng(all.filter((id) => !avoidSet.has(id)), rng);
    const stale = shuffleWithRng(all.filter((id) => avoidSet.has(id)), rng);
    return [...fresh, ...stale].slice(0, count);
  };

  return [...pickFromTier("early", 2), ...pickFromTier("mid", 2), ...pickFromTier("late", 2)];
}

function getAvailableQuestIds(nowMs = Date.now()) {
  const curNum = Math.floor(nowMs / QUEST_REFRESH_MS);
  const prevPicked = pickQuestsForSlot(String(curNum - 1), []);
  return pickQuestsForSlot(String(curNum), prevPicked);
}

function ensureQuestSlot(meta, now = Date.now()) {
  const slot = getQuestSlot(now);
  if (meta.completedDayUTC !== slot) {
    meta.completedDayUTC = slot;
    meta.completedQuests = [];
    return true;
  }
  return false;
}

function hasActivePets(meta) {
  return Boolean(meta && meta.classId === "tamer" && Array.isArray(meta.pets) && meta.pets.length > 0);
}

function isMetaStealthed(meta, now) {
  return now < (meta.invisibleUntil || 0) || now < (meta.shadowStepUntil || 0);
}

function ceilCoins(val) { const num = Number(val); return !Number.isFinite(num) || num <= 0 ? 0 : Math.ceil(num); }

function getXpToNext(level) {
  const lvl = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  if (lvl <= 10) return Math.round(100 * Math.pow(lvl, 1.5));
  return 3162 + (lvl - 10) * 350;
}
function getTotalXp(level, xp) { const s = Math.max(1, Math.floor(Number(level) || 1)); let t = 0; for (let l = 1; l < s; l += 1) t += getXpToNext(l); return t + Math.max(0, Math.floor(Number(xp) || 0)); }
function xpToLevelProgress(totalXp) { let rem = Math.max(0, Math.floor(Number(totalXp) || 0)), level = 1; while (level < 999) { const req = getXpToNext(level); if (rem < req) break; rem -= req; level += 1; } return { level, xp: rem }; }

function syncUnlockedWeapons(meta) {
  const prevSet = new Set(Array.isArray(meta.unlockedWeapons) ? meta.unlockedWeapons : []);
  const nextSet = new Set();
  for (const id of prevSet) {
    const d = ITEM_DEFS[id];
    if (d && (d.type === "weapon" || d.type === "armor" || d.type === "consumable")) nextSet.add(id);
  }
  for (const [id, def] of Object.entries(ITEM_DEFS)) {
    if (def.unlockLevel && meta.level >= def.unlockLevel) nextSet.add(id);
  }
  const newlyUnlocked = [];
  for (const id of nextSet) {
    if (!prevSet.has(id) && ITEM_DEFS[id]?.unlockLevel) newlyUnlocked.push(id);
  }
  meta.unlockedWeapons = [...nextSet];
  return newlyUnlocked;
}

function isItemUnlockedForMeta(meta, itemId) {
  const def = ITEM_DEFS[itemId];
  if (!def || !def.unlockLevel) return true;
  return meta.level >= def.unlockLevel || (Array.isArray(meta.unlockedWeapons) && meta.unlockedWeapons.includes(itemId));
}

function isPointInSafeZone(x, y, pad = 0) { return x >= SAFE_ZONE.x - pad && x <= SAFE_ZONE.x + SAFE_ZONE.w + pad && y >= SAFE_ZONE.y - pad && y <= SAFE_ZONE.y + SAFE_ZONE.h + pad; }
function isPointInAfkZone(x, y) { return x >= AFK_ZONE.x && x <= AFK_ZONE.x + AFK_ZONE.w && y >= AFK_ZONE.y && y <= AFK_ZONE.y + AFK_ZONE.h; }
function isPointInDuelBox(x, y, pad = 0) { return x >= DUEL_BOX.x - pad && x <= DUEL_BOX.x + DUEL_BOX.w + pad && y >= DUEL_BOX.y - pad && y <= DUEL_BOX.y + DUEL_BOX.h + pad; }
function distanceOutsideSafeZone(x, y) { const dx = Math.max(SAFE_ZONE.x - x, 0, x - (SAFE_ZONE.x + SAFE_ZONE.w)), dy = Math.max(SAFE_ZONE.y - y, 0, y - (SAFE_ZONE.y + SAFE_ZONE.h)); return Math.hypot(dx, dy); }
function pushPointOutOfSafeZone(x, y, pad = 20) {
  if (!isPointInSafeZone(x, y, pad)) return { x, y };
  const l = SAFE_ZONE.x - pad, r = SAFE_ZONE.x + SAFE_ZONE.w + pad, t = SAFE_ZONE.y - pad, b = SAFE_ZONE.y + SAFE_ZONE.h + pad;
  const m = Math.min(Math.abs(x - l), Math.abs(r - x), Math.abs(y - t), Math.abs(b - y));
  if (m === Math.abs(x - l)) return { x: Math.max(70, l), y };
  if (m === Math.abs(r - x)) return { x: Math.min(WORLD_W - 70, r), y };
  if (m === Math.abs(y - t)) return { x, y: Math.max(70, t) };
  return { x, y: Math.min(WORLD_H - 70, b) };
}
function circleHitsObstacle(cx, cy, radius, ignoreArena = false) {
  for (const r of SOLID_OBSTACLES) {
    if (ignoreArena && r.isArena) continue;
    const x = Math.max(r.x, Math.min(cx, r.x + r.w)), y = Math.max(r.y, Math.min(cy, r.y + r.h));
    if (Math.hypot(cx - x, cy - y) < radius) return true;
  }
  return false;
}

function sanitizeQuestState(rawQuest, rawCompleted, rawSlot, now = Date.now()) {
  const slot = getQuestSlot(now), completed = [];
  if (rawSlot === slot && Array.isArray(rawCompleted)) for (const qId of rawCompleted) if (QUEST_DEFS[qId] && !completed.includes(qId)) completed.push(qId);
  let active = null;
  if (rawQuest && typeof rawQuest.id === "string" && QUEST_DEFS[rawQuest.id]) {
    const def = QUEST_DEFS[rawQuest.id], progress = Math.max(0, Math.min(def.targetCount, Math.floor(Number(rawQuest.progress) || 0)));
    if (!completed.includes(def.id)) active = { id: def.id, progress };
  }
  return { activeQuest: active, completedQuests: completed, completedDayUTC: slot };
}

function sanitizePets(rawPets, px, py) {
  const out = [];
  if (!Array.isArray(rawPets)) return out;
  for (const p of rawPets) {
    if (out.length >= MAX_PETS) break;
    if (!p || !MOB_TYPES[p.typeKey]) continue;
    const cfg = MOB_TYPES[p.typeKey];
    const maxHp = cfg.maxHp;
    const hp = Math.max(1, Math.min(maxHp, Number(p.hp) || maxHp));
    out.push({
      id: typeof p.id === "string" ? p.id.slice(0, 48) : `pet_${Date.now().toString(36)}_${out.length}`,
      typeKey: p.typeKey,
      label: cfg.label,
      xpValue: cfg.xpReward,
      hp,
      maxHp,
      x: px - 24 - out.length * 16,
      y: py + 18,
      vx: 0,
      vy: 0,
      lastAtkAt: 0,
      lastHealAt: 0,
    });
  }
  return out;
}

function makeStarter(classId, seqFn) {
  const cls = CLASSES[classId] || CLASSES.basic_swordsman;
  const wUid = `itm_${Date.now().toString(36)}_${seqFn()}`, aUid = `itm_${Date.now().toString(36)}_${seqFn()}`;
  return { inventory: [{ uid: wUid, itemId: cls.starterWeapon, starter: true, qty: 1 }, { uid: aUid, itemId: cls.starterArmor, starter: true, qty: 1 }], equipped: { weapon: wUid, armor: aUid } };
}
function stripOldStarterGear(inventory, prevClassId) {
  const prevCls = CLASSES[prevClassId]; let rW = false, rA = false; const hadExp = inventory.some((it) => it.starter);
  return inventory.filter((it) => { if (it.starter) return false; if (!hadExp && prevCls) { if (!rW && it.itemId === prevCls.starterWeapon) { rW = true; return false; } if (!rA && it.itemId === prevCls.starterArmor) { rA = true; return false; } } return true; });
}
function sanitizeInventory(rawInv, rawEq, rawHotbar, classId) {
  const clean = [], seen = new Set();
  if (Array.isArray(rawInv)) for (const it of rawInv) {
    if (clean.length >= MAX_BAG_ITEMS) break;
    const def = it ? ITEM_DEFS[it.itemId] : null; if (!it || typeof it.uid !== "string" || !def || seen.has(it.uid)) continue;
    seen.add(it.uid); clean.push({ uid: it.uid.slice(0, 48), itemId: it.itemId, starter: Boolean(it.starter), qty: Math.max(1, Math.min(def.maxStack || 1, Math.floor(Number(it.qty) || 1))) });
  }
  const eq = { weapon: null, armor: null };
  for (const slot of ["weapon", "armor"]) { const uid = rawEq?.[slot]; if (typeof uid === "string" && seen.has(uid)) { const def = ITEM_DEFS[clean.find((i) => i.uid === uid)?.itemId]; if (def && def.type === slot && def.classReq === classId) eq[slot] = uid; } }
  const hotbar = Array(HOTBAR_SLOTS).fill(null), usedHb = new Set();
  if (Array.isArray(rawHotbar)) for (let i = 0; i < HOTBAR_SLOTS; i += 1) { const uid = rawHotbar[i]; if (typeof uid === "string" && seen.has(uid) && !usedHb.has(uid)) { hotbar[i] = uid; usedHb.add(uid); } }
  return { inventory: clean, equipped: eq, hotbar };
}
function cleanupHotbar(meta) { const validIds = new Set(meta.inventory.map((i) => i.uid)); if (!Array.isArray(meta.hotbar) || meta.hotbar.length !== HOTBAR_SLOTS) meta.hotbar = Array(HOTBAR_SLOTS).fill(null); for (let i = 0; i < HOTBAR_SLOTS; i += 1) if (meta.hotbar[i] && !validIds.has(meta.hotbar[i])) meta.hotbar[i] = null; }
function assignToFirstEmptyHotbar(meta, uid) { cleanupHotbar(meta); if (meta.hotbar.includes(uid)) return; const e = meta.hotbar.indexOf(null); if (e !== -1) meta.hotbar[e] = uid; }
function addItemToInventory(meta, itemId, qtyToAdd, seqFn, isStarter = false) {
  const def = ITEM_DEFS[itemId]; if (!def) return { ok: false, reason: "Unknown item." };
  let rem = Math.max(1, Math.floor(Number(qtyToAdd) || 1)), lastUid = null; const maxS = def.maxStack || 1;
  if (maxS > 1) for (const e of meta.inventory) if (e.itemId === itemId && e.qty < maxS && rem > 0) { const a = Math.min(maxS - e.qty, rem); e.qty += a; rem -= a; lastUid = e.uid; if (def.type === "consumable") assignToFirstEmptyHotbar(meta, e.uid); }
  while (rem > 0) {
    if (meta.inventory.length >= MAX_BAG_ITEMS) return { ok: lastUid !== null, uid: lastUid, remaining: rem, reason: "Inventory is full." };
    const a = Math.min(maxS, rem), uid = `itm_${Date.now().toString(36)}_${seqFn()}`;
    meta.inventory.push({ uid, itemId, starter: Boolean(isStarter), qty: a }); if (def.type === "consumable") assignToFirstEmptyHotbar(meta, uid);
    lastUid = uid; rem -= a;
  }
  return { ok: true, uid: lastUid, remaining: 0 };
}
function getEquippedItemId(meta, slot) { const uid = meta.equipped?.[slot]; if (!uid) return null; const it = meta.inventory.find((x) => x.uid === uid); const def = it ? ITEM_DEFS[it.itemId] : null; return def && def.type === slot && def.classReq === meta.classId ? it.itemId : null; }
function computePlayerMaxHp(meta) { const aId = getEquippedItemId(meta, "armor"); return 100 + (aId ? Number(ITEM_DEFS[aId]?.bonusHp) || 0 : 0); }
function ensureClassStarterPresent(meta, seqFn) {
  const cls = CLASSES[meta.classId] || CLASSES.basic_swordsman; let hW = false, hA = false;
  for (const it of meta.inventory) { const d = ITEM_DEFS[it.itemId]; if (!d || d.classReq !== meta.classId) continue; if (d.type === "weapon") { hW = true; if (!meta.equipped.weapon && isItemUnlockedForMeta(meta, it.itemId)) meta.equipped.weapon = it.uid; } if (d.type === "armor") { hA = true; if (!meta.equipped.armor && isItemUnlockedForMeta(meta, it.itemId)) meta.equipped.armor = it.uid; } }
  if (!hW && meta.inventory.length < MAX_BAG_ITEMS) { const u = `itm_${Date.now().toString(36)}_${seqFn()}`; meta.inventory.push({ uid: u, itemId: cls.starterWeapon, starter: true, qty: 1 }); meta.equipped.weapon = u; }
  if (!hA && meta.inventory.length < MAX_BAG_ITEMS) { const u = `itm_${Date.now().toString(36)}_${seqFn()}`; meta.inventory.push({ uid: u, itemId: cls.starterArmor, starter: true, qty: 1 }); meta.equipped.armor = u; }
}

function getTameChance(weaponId, mobTypeKey) {
  const base = BASE_TAME_CHANCE[mobTypeKey] ?? 0;
  if (base <= 0) return 0;
  const def = ITEM_DEFS[weaponId];
  const bonus = def?.tameBonus || 0;
  if (mobTypeKey === "slime_E") return Math.min(0.95, base + bonus);
  const scale = mobTypeKey.endsWith("_E") ? 0.34 : mobTypeKey.endsWith("_D") ? 0.30 : mobTypeKey.endsWith("_C") ? 0.26 : 0.22;
  return Math.min(0.48, base + bonus * scale);
}

function formatServerName(roomId) {
  const base = roomId.replace("server-", "Server ");
  return TEMP_SERVERS.includes(roomId) ? `${base} (Temp)` : base;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

async function verifyTurnstile(token, secret, ip) {
  if (!secret) return true;
  if (!token) return false;
  const f = new URLSearchParams({ secret, response: token });
  if (ip) f.set("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f });
  return r.ok && Boolean((await r.json()).success);
}

async function getRoomStatus(env, roomId, isTemp = false) {
  try {
    const stub = env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(roomId));
    const res = await stub.fetch("https://internal/status");
    const data = await res.json();
    const players = Number(data.players) || 0;
    return {
      id: roomId,
      name: formatServerName(roomId),
      temp: Boolean(isTemp),
      players,
      maxPlayers: MAX_PLAYERS_PER_SERVER,
      balanceThreshold: BALANCE_THRESHOLD,
      full: players >= MAX_PLAYERS_PER_SERVER,
    };
  } catch {
    return {
      id: roomId,
      name: formatServerName(roomId),
      temp: Boolean(isTemp),
      players: 0,
      maxPlayers: MAX_PLAYERS_PER_SERVER,
      balanceThreshold: BALANCE_THRESHOLD,
      full: false,
    };
  }
}

async function getDynamicServerList(env) {
  const baseStatuses = await Promise.all(BASE_SERVERS.map((id) => getRoomStatus(env, id, false)));
  const tempStatuses = await Promise.all(TEMP_SERVERS.map((id) => getRoomStatus(env, id, true)));

  const visible = [...baseStatuses];
  const allBaseAtThreshold = baseStatuses.every((s) => s.players >= BALANCE_THRESHOLD);
  let needOverflowSlot = allBaseAtThreshold;

  for (const ts of tempStatuses) {
    if (ts.players > 0) {
      visible.push(ts);
      if (ts.players < BALANCE_THRESHOLD) needOverflowSlot = false;
    } else if (needOverflowSlot) {
      visible.push(ts);
      needOverflowSlot = false;
    }
  }
  return visible;
}

async function pickBalancedServer(env, requestedRoom) {
  const statuses = await getDynamicServerList(env);
  const cleanReq = requestedRoom && requestedRoom !== "auto" && requestedRoom !== "global" ? requestedRoom : "";

  if (cleanReq) {
    const target = statuses.find((s) => s.id === cleanReq);
    if (target && target.players < MAX_PLAYERS_PER_SERVER) {
      return { roomId: target.id, redirected: false, statuses };
    }
  }

  const underBalance = statuses.filter((s) => s.players < BALANCE_THRESHOLD).sort((a, b) => a.players - b.players);
  if (underBalance.length > 0) {
    return { roomId: underBalance[0].id, redirected: Boolean(cleanReq && cleanReq !== underBalance[0].id), statuses };
  }

  const available = statuses.filter((s) => s.players < MAX_PLAYERS_PER_SERVER).sort((a, b) => a.players - b.players);
  if (available.length > 0) {
    return { roomId: available[0].id, redirected: Boolean(cleanReq && cleanReq !== available[0].id), statuses };
  }

  return { roomId: "server-1", redirected: true, full: true, statuses };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return jsonResponse({ ok: true });

    if (url.pathname === "/api/verify-turnstile" && request.method === "POST") {
      let body = {}; try { body = await request.json(); } catch { return jsonResponse({ ok: false, error: "Invalid JSON" }, 400); }
      return (await verifyTurnstile(body.token, env.TURNSTILE_SECRET_KEY, request.headers.get("CF-Connecting-IP") || "")) ? jsonResponse({ ok: true }) : jsonResponse({ ok: false, error: "Bot check failed" }, 403);
    }

    if (url.pathname === "/servers") {
      const statuses = await getDynamicServerList(env);
      return jsonResponse({
        ok: true,
        version: "v11.4",
        maxPlayersPerServer: MAX_PLAYERS_PER_SERVER,
        balanceThreshold: BALANCE_THRESHOLD,
        servers: statuses,
      });
    }

    if (url.pathname === "/status") {
      const roomName = (url.searchParams.get("room") || "server-1").slice(0, 32);
      return env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(roomName)).fetch(request);
    }

    if (url.pathname === "/ws") {
      const requested = (url.searchParams.get("room") || "auto").slice(0, 32);
      const picked = await pickBalancedServer(env, requested);
      const nextUrl = new URL(request.url);
      nextUrl.searchParams.set("room", picked.roomId);
      const newReq = new Request(nextUrl.toString(), request);
      return env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(picked.roomId)).fetch(newReq);
    }

    return new Response("rpgreborn world worker v11.4 ok", { status: 200 });
  },
};

export class ArenaRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sessions = new Map();
    this.accountSockets = new Map();
    this.mobs = new Map();
    this.mobProjectiles = [];
    this.coins = new Map();
    this.items = new Map();
    this.duel = null;
    this.lastArenaMetaSig = "";
    this.tickTimer = null;
    this.lastTickAt = Date.now();
    this.lastQuestSlot = getQuestSlot();
    this.seq = 1;
    this.initMobs();
  }
  nextId() { return this.seq++; }

  isActiveDuelist(clientId) {
    return Boolean(this.duel && this.duel.state === "active" && (this.duel.p1Id === clientId || this.duel.p2Id === clientId));
  }

  isInDuelAnyStage(clientId) {
    return Boolean(this.duel && (this.duel.p1Id === clientId || this.duel.p2Id === clientId));
  }

  isDuelOpponent(idA, idB) {
    if (!this.duel || this.duel.state !== "active") return false;
    return (this.duel.p1Id === idA && this.duel.p2Id === idB) || (this.duel.p1Id === idB && this.duel.p2Id === idA);
  }

  buildDuelBorderPayload() {
    if (!this.duel || this.duel.state !== "active") return null;
    const stage = this.duel.borderStage || 0;
    return {
      active: true,
      stage,
      safeRect: this.duel.safeRect || { ...ARENA_BASE_SAFE },
      nextShrinkAt: this.duel.nextShrinkAt || 0,
      dps: stage > 0 ? 5 + (stage - 1) * 2 : 0,
    };
  }

  buildDuelPlayerSummary(meta, ready) {
    const wId = getEquippedItemId(meta, "weapon");
    const aId = getEquippedItemId(meta, "armor");
    return {
      id: meta.clientId,
      username: meta.username,
      classId: meta.classId,
      level: meta.level,
      hp: meta.hp,
      maxHp: meta.maxHp,
      coins: ceilCoins(meta.coins),
      weaponId: wId,
      armorId: aId,
      petCount: hasActivePets(meta) ? meta.pets.length : 0,
      ready: Boolean(ready),
    };
  }

  sendDuelStateToParticipants() {
    if (!this.duel) return;
    const p1 = this.findByClientId(this.duel.p1Id);
    const p2 = this.findByClientId(this.duel.p2Id);
    if (!p1 || !p2) {
      this.cancelDuelLobby("Opponent disconnected.", false);
      return;
    }
    const maxBet = Math.min(ceilCoins(p1.meta.coins), ceilCoins(p2.meta.coins));
    if (this.duel.betAmount > maxBet) this.duel.betAmount = maxBet;

    const payload = {
      type: "duel_state",
      duelId: this.duel.id,
      state: this.duel.state,
      betEnabled: Boolean(this.duel.betEnabled),
      betAmount: Math.max(0, Math.floor(this.duel.betAmount || 0)),
      maxBet,
      countdownEndAt: this.duel.countdownEndAt || 0,
      lobbyTimeoutAt: this.duel.lobbyTimeoutAt || 0,
      p1: this.buildDuelPlayerSummary(p1.meta, this.duel.p1Ready),
      p2: this.buildDuelPlayerSummary(p2.meta, this.duel.p2Ready),
    };
    try { p1.sock.send(JSON.stringify(payload)); } catch {}
    try { p2.sock.send(JSON.stringify(payload)); } catch {}
  }

  broadcastArenaMeta(force = false) {
    let queueCount = 0;
    const now = Date.now();
    if (!this.duel) {
      for (const pm of this.sessions.values()) {
        if (!pm.isDead && now >= (pm.combatUntil || 0) && isPointInDuelBox(pm.x + 16, pm.y + 20, 0)) {
          queueCount += 1;
        }
      }
    } else if (this.duel.state === "lobby" || this.duel.state === "countdown") {
      queueCount = 2;
    }
    const busy = Boolean(this.duel && this.duel.state === "active");
    const border = this.buildDuelBorderPayload();
    const sig = `${queueCount},${busy ? 1 : 0},${border ? `${border.stage}:${border.nextShrinkAt}` : "none"}`;
    if (!force && sig === this.lastArenaMetaSig) return;
    this.lastArenaMetaSig = sig;
    this.broadcast({ type: "arena_meta", queueCount, busy, border });
  }

  cancelDuelLobby(reason = "Duel cancelled.", teleportToSpawn = false) {
    if (!this.duel) return;
    const d = this.duel;
    const now = Date.now();
    this.duel = null;
    for (const pid of [d.p1Id, d.p2Id]) {
      const found = this.findByClientId(pid);
      if (found) {
        found.meta.duelCooldownUntil = now + DUEL_REQUEUE_COOLDOWN_MS;
        if (teleportToSpawn && !found.meta.isDead) {
          found.meta.x = SPAWN_POS.x;
          found.meta.y = SPAWN_POS.y;
          found.meta.vx = 0;
          found.meta.vy = 0;
          this.broadcast({ type: "state", ...this.buildPlayerPayload(found.meta, now) });
        }
        try {
          found.sock.send(JSON.stringify({
            type: "duel_closed",
            reason,
            teleportedToSpawn: Boolean(teleportToSpawn),
            spawnPos: teleportToSpawn ? SPAWN_POS : null,
          }));
        } catch {}
      }
    }
    this.broadcastArenaMeta(true);
  }

  startActiveDuel(now) {
    if (!this.duel) return;
    const p1 = this.findByClientId(this.duel.p1Id);
    const p2 = this.findByClientId(this.duel.p2Id);
    if (!p1 || !p2 || p1.meta.isDead || p2.meta.isDead) {
      this.cancelDuelLobby("A player left before the duel started.", false);
      return;
    }

    const bet = this.duel.betEnabled ? Math.max(0, Math.floor(this.duel.betAmount || 0)) : 0;
    if (bet > 0 && (ceilCoins(p1.meta.coins) < bet || ceilCoins(p2.meta.coins) < bet)) {
      this.cancelDuelLobby("Insufficient coins for the agreed bet.", false);
      return;
    }

    if (bet > 0) {
      p1.meta.coins = ceilCoins(p1.meta.coins - bet);
      p2.meta.coins = ceilCoins(p2.meta.coins - bet);
    }
    this.duel.escrowTotal = bet * 2;
    this.duel.betAmount = bet;
    this.duel.state = "active";
    this.duel.startedAt = now;
    this.duel.borderStage = 0;
    this.duel.nextShrinkAt = now + ARENA_SHRINK_INTERVAL_MS;
    this.duel.safeRect = { ...ARENA_BASE_SAFE };
    this.duel.lastBorderDmgAt = now;

    this.duel.p1SavedPets = (p1.meta.pets || []).map((p) => ({ ...p }));
    this.duel.p2SavedPets = (p2.meta.pets || []).map((p) => ({ ...p }));

    const setupFighter = (found, spawn, facing) => {
      const m = found.meta;
      m.x = spawn.x;
      m.y = spawn.y;
      m.vx = 0;
      m.vy = 0;
      m.facing = facing;
      m.maxHp = computePlayerMaxHp(m);
      m.hp = m.maxHp;
      m.poisonUntil = 0;
      m.invisibleUntil = 0;
      m.shadowStepUntil = 0;
      m.assassinSkillReadyAt = 0;
      m.divineBuffUntil = 0;
      m.paladinSkillReadyAt = 0;
      m.webHp = 0;
      m.combatUntil = 0;
      m.petTarget = null;
      m.joinedAt = now - SPAWN_SHIELD_MS - 100;
      if (m.classId === "tamer") {
        for (let i = 0; i < (m.pets || []).length; i += 1) {
          m.pets[i].hp = m.pets[i].maxHp;
          m.pets[i].x = spawn.x + (facing === "right" ? -26 : 52);
          m.pets[i].y = spawn.y + (i - 1) * 20;
        }
      }
      this.sendInvSync(found.sock, m);
      this.broadcast({ type: "state", ...this.buildPlayerPayload(m, now) });
    };

    setupFighter(p1, ARENA_SPAWN_P1, "right");
    setupFighter(p2, ARENA_SPAWN_P2, "left");

    const border = this.buildDuelBorderPayload();
    const startMsg1 = {
      type: "duel_start",
      duelId: this.duel.id,
      spawn: ARENA_SPAWN_P1,
      facing: "right",
      opponentId: p2.meta.clientId,
      opponentName: p2.meta.username,
      betAmount: bet,
      potTotal: this.duel.escrowTotal,
      border,
    };
    const startMsg2 = {
      type: "duel_start",
      duelId: this.duel.id,
      spawn: ARENA_SPAWN_P2,
      facing: "left",
      opponentId: p1.meta.clientId,
      opponentName: p1.meta.username,
      betAmount: bet,
      potTotal: this.duel.escrowTotal,
      border,
    };
    try { p1.sock.send(JSON.stringify(startMsg1)); } catch {}
    try { p2.sock.send(JSON.stringify(startMsg2)); } catch {}
    this.broadcastArenaMeta(true);
  }

  finishDuel(winnerId, loserId, reason = "KO") {
    if (!this.duel) return;
    const d = this.duel;
    this.duel = null;
    const now = Date.now();
    const bet = Math.max(0, Math.floor(d.betAmount || 0));
    const pot = Math.max(0, Math.floor(d.escrowTotal || 0));

    const winner = this.findByClientId(winnerId);
    const loser = this.findByClientId(loserId);
    const winnerName = winner?.meta?.username || "Winner";
    const loserName = loser?.meta?.username || "Opponent";

    if (winner && pot > 0) {
      winner.meta.coins = ceilCoins(winner.meta.coins + pot);
    }

    const restoreFighter = (found, savedPets, exitPos, isWinner) => {
      if (!found) return;
      const m = found.meta;
      m.isDead = false;
      m.x = exitPos.x;
      m.y = exitPos.y;
      m.vx = 0;
      m.vy = 0;
      m.poisonUntil = 0;
      m.invisibleUntil = 0;
      m.shadowStepUntil = 0;
      m.assassinSkillReadyAt = 0;
      m.divineBuffUntil = 0;
      m.paladinSkillReadyAt = 0;
      m.webHp = 0;
      m.combatUntil = 0;
      m.petTarget = null;
      m.duelCooldownUntil = now + DUEL_REQUEUE_COOLDOWN_MS;
      m.maxHp = computePlayerMaxHp(m);
      m.hp = m.maxHp;
      if (Array.isArray(savedPets)) {
        m.pets = savedPets.map((p, idx) => ({
          ...p,
          hp: p.maxHp,
          x: exitPos.x - 24 - idx * 14,
          y: exitPos.y + 18,
          vx: 0,
          vy: 0,
        }));
      }
      this.sendInvSync(found.sock, m);
      this.broadcast({ type: "state", ...this.buildPlayerPayload(m, now) });
      try {
        found.sock.send(JSON.stringify({
          type: "duel_result",
          won: Boolean(isWinner),
          winnerName,
          loserName,
          reason,
          betAmount: bet,
          coinsWon: isWinner ? bet : 0,
          coinsLost: !isWinner ? bet : 0,
          exitPos,
        }));
      } catch {}
    };

    const p1IsWinner = winnerId === d.p1Id;
    restoreFighter(winner, p1IsWinner ? d.p1SavedPets : d.p2SavedPets, DUEL_EXIT_P1, true);
    restoreFighter(loser, p1IsWinner ? d.p2SavedPets : d.p1SavedPets, DUEL_EXIT_P2, false);
    this.broadcastArenaMeta(true);
  }

  tryTameMob(meta, sock, mob, cfg, now) {
    if (!meta || meta.classId !== "tamer") return;
    const wId = getEquippedItemId(meta, "weapon");
    if (!wId || (!wId.includes("tamer_staff") && wId !== "sovereign_staff")) return;
    if ((meta.pets || []).length >= MAX_PETS) {
      try { sock?.send(JSON.stringify({ type: "tame_full", maxPets: MAX_PETS })); } catch {}
      return;
    }
    const chance = getTameChance(wId, mob.typeKey);
    if (chance <= 0) return;
    if (Math.random() < chance) {
      const newPet = {
        id: `pet_${Date.now().toString(36)}_${this.nextId()}`,
        typeKey: mob.typeKey,
        label: cfg.label,
        xpValue: cfg.xpReward,
        hp: cfg.maxHp,
        maxHp: cfg.maxHp,
        x: mob.x,
        y: mob.y,
        vx: 0,
        vy: 0,
        lastAtkAt: now,
        lastHealAt: now,
      };
      meta.pets.push(newPet);
      try { sock?.send(JSON.stringify({ type: "tame_success", pet: this.serializePet(newPet), chancePct: Math.round(chance * 100) })); } catch {}
      this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, sock);
    } else {
      try { sock?.send(JSON.stringify({ type: "tame_fail", label: cfg.label, chancePct: Math.round(chance * 100) })); } catch {}
    }
  }

  pickWildernessSpot(typeKey, forcedSide = -1, fixedSpot = null) {
    const cfg = MOB_TYPES[typeKey] || MOB_TYPES.slime_E;
    if (
      fixedSpot &&
      distanceOutsideSafeZone(fixedSpot.x, fixedSpot.y) >= cfg.minSafeZoneDist &&
      !circleHitsObstacle(fixedSpot.x, fixedSpot.y, cfg.radius + 8)
    ) {
      return { x: fixedSpot.x, y: fixedSpot.y, side: forcedSide >= 0 ? forcedSide : 0 };
    }

    const bands = {
      slime_E: { min: 90, max: 350 },
      slime_D: { min: 250, max: 660 },
      spider_E: { min: 520, max: 960 },
      slime_C: { min: 840, max: 1500 },
      spider_D: { min: 860, max: 1520 },
      golem_E: { min: 860, max: 1520 },
      slime_B: { min: 1300, max: 2800 },
      spider_C: { min: 1320, max: 2850 },
      golem_D: { min: 1300, max: 2850 },
      witch_E: { min: 1350, max: 2900 },
    };
    const band = bands[typeKey] || bands.slime_E;

    for (let t = 0; t < 240; t += 1) {
      const minSpacing = t < 140 ? 240 : 135;
      const x = 90 + Math.random() * (WORLD_W - 180);
      const y = 90 + Math.random() * (WORLD_H - 180);
      const dOut = distanceOutsideSafeZone(x, y);

      if (dOut < band.min || dOut > band.max) continue;
      if (circleHitsObstacle(x, y, cfg.radius + 10)) continue;

      let tooClose = false;
      for (const other of this.mobs.values()) {
        if (Math.hypot(other.x - x, other.y - y) < minSpacing) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      return { x, y, side: Math.floor(Math.random() * 4) };
    }

    const diags = [
      { x: Math.max(120, TOWN_CENTER.x - (band.min + 620)), y: Math.max(120, TOWN_CENTER.y - (band.min + 440)) },
      { x: Math.min(WORLD_W - 120, TOWN_CENTER.x + (band.min + 620)), y: Math.max(120, TOWN_CENTER.y - (band.min + 440)) },
      { x: Math.max(120, TOWN_CENTER.x - (band.min + 620)), y: Math.min(WORLD_H - 120, TOWN_CENTER.y + (band.min + 440)) },
      { x: Math.min(WORLD_W - 120, TOWN_CENTER.x + (band.min + 620)), y: Math.min(WORLD_H - 120, TOWN_CENTER.y + (band.min + 440)) },
    ];
    const pick = diags[Math.floor(Math.random() * diags.length)];
    return { x: pick.x, y: pick.y, side: Math.floor(Math.random() * 4) };
  }

  initMobs() {
    this.mobs.clear();
    const now = Date.now();
    const add = (id, typeKey, side, spot) => {
      const cfg = MOB_TYPES[typeKey];
      this.mobs.set(id, {
        id, typeKey, kind: cfg.kind, tier: cfg.tier, side, fixedHome: spot, spawnEpoch: 1,
        x: spot.x, y: spot.y, vx: 0, vy: 0, hp: cfg.maxHp, maxHp: cfg.maxHp,
        alive: true, aggro: false, lastAttackAt: 0, lastWebAt: 0, lastHealAt: 0,
        lastPoisonAt: 0, lastBoltAt: 0, nextRegenAt: 0, wanderX: spot.x, wanderY: spot.y,
        nextWanderAt: now + 1000 + Math.random() * 1500, respawnAt: 0, seenHits: new Set(),
        lastHitById: "", lastHitByPetId: "", lastHitAt: 0, alertUntil: 0, alertX: 0, alertY: 0,
        lastStealthScanAt: 0, noticedInvisibleId: "", noticedUntil: 0,
      });
    };
    GATE_SLIME_SPOTS.forEach((s, i) => add(`slime_E_gate_${i + 1}`, "slime_E", i, s));
    RUIN_GOLEM_SPOTS.forEach((s, i) => add(`golem_E_gate_${i + 1}`, "golem_E", i, s));
    OUTER_GOLEM_D_SPOTS.forEach((s, i) => add(`golem_D_outer_${i + 1}`, "golem_D", i % 4, s));
    MARSH_WITCH_SPOTS.forEach((s, i) => add(`witch_E_gate_${i + 1}`, "witch_E", i, s));

    const roster = [
      ...Array.from({ length: 11 }, (_, i) => ["slime_E", i + 1, i % 4]),
      ...Array.from({ length: 13 }, (_, i) => ["slime_D", i + 1, i % 4]),
      ...Array.from({ length: 13 }, (_, i) => ["spider_E", i + 1, i % 4]),
      ...Array.from({ length: 13 }, (_, i) => ["slime_C", i + 1, i % 4]),
      ...Array.from({ length: 11 }, (_, i) => ["spider_D", i + 1, i % 4]),
      ...Array.from({ length: 11 }, (_, i) => ["golem_E", i + 1, i % 4]),
      ...Array.from({ length: 14 }, (_, i) => ["slime_B", i + 1, i % 4]),
      ...Array.from({ length: 12 }, (_, i) => ["spider_C", i + 1, i % 4]),
      ...Array.from({ length: 12 }, (_, i) => ["golem_D", i + 1, i % 4]),
      ...Array.from({ length: 10 }, (_, i) => ["witch_E", i + 1, i % 4]),
    ];
    for (const [typeKey, idx, side] of roster) add(`${typeKey}_${idx}`, typeKey, side, this.pickWildernessSpot(typeKey, side, null));
  }

  ensureTickLoop() { if (this.mobs.size === 0) this.initMobs(); if (this.tickTimer) return; this.lastTickAt = Date.now(); this.tickTimer = setInterval(() => { try { this.tick(); } catch {} }, MOB_TICK_MS); }
  stopTickLoopIfEmpty() { if (this.sessions.size === 0 && this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; this.mobProjectiles = []; this.duel = null; } }
  broadcast(payload, exclude = null) { const raw = JSON.stringify(payload); for (const [sock] of this.sessions.entries()) if (sock !== exclude) try { sock.send(raw); } catch {} }

  serializePet(p) {
    return {
      id: p.id,
      typeKey: p.typeKey,
      label: p.label,
      xpValue: p.xpValue || MOB_TYPES[p.typeKey]?.xpReward || 10,
      hp: Math.round((Number(p.hp) || 0) * 10) / 10,
      maxHp: p.maxHp,
      x: Math.round(p.x),
      y: Math.round(p.y),
      vx: Number((p.vx || 0).toFixed(1)),
      vy: Number((p.vy || 0).toFixed(1)),
    };
  }

  sendInvSync(sock, meta) {
    if (!sock) return; cleanupHotbar(meta); syncUnlockedWeapons(meta); meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
    try {
      sock.send(JSON.stringify({
        type: "inventory_sync",
        classId: meta.classId,
        archerUnlocked: Boolean(meta.archerUnlocked),
        wizardUnlocked: Boolean(meta.wizardUnlocked),
        tamerUnlocked: Boolean(meta.tamerUnlocked),
        paladinUnlocked: Boolean(meta.paladinUnlocked),
        assassinUnlocked: Boolean(meta.assassinUnlocked),
        unlockedWeapons: meta.unlockedWeapons || [],
        level: meta.level,
        xp: meta.xp,
        coins: ceilCoins(meta.coins),
        hp: meta.hp,
        maxHp: meta.maxHp,
        inventory: meta.inventory,
        equipped: meta.equipped,
        hotbar: meta.hotbar,
        pets: (meta.pets || []).map((p) => this.serializePet(p)),
      }));
    } catch {}
  }

  sendQuestSync(sock, meta, now = Date.now()) {
    if (!sock) return;
    try {
      sock.send(JSON.stringify({
        type: "quest_sync",
        activeQuest: meta.activeQuest,
        completedQuests: meta.completedQuests,
        completedDayUTC: meta.completedDayUTC,
        availableQuests: getAvailableQuestIds(now),
      }));
    } catch {}
  }

  findByClientId(id) { for (const [sock, m] of this.sessions.entries()) if (m.clientId === id) return { sock, meta: m }; return null; }
  serializeMob(m) { return { id: m.id, typeKey: m.typeKey, kind: m.kind, tier: m.tier, x: Math.round(m.x), y: Math.round(m.y), vx: Number(m.vx.toFixed(1)), vy: Number(m.vy.toFixed(1)), hp: Math.round(m.hp * 10) / 10, maxHp: m.maxHp, alive: m.alive, aggro: m.aggro }; }
  serializeCoin(c) { return { id: c.id, x: Math.round(c.x), y: Math.round(c.y), value: ceilCoins(c.value) }; }
  serializeItem(d) { return { id: d.id, uid: d.uid, itemId: d.itemId, qty: d.qty || 1, x: Math.round(d.x), y: Math.round(d.y) }; }

  clampClearPoint(x, y) { const cx = Math.max(70, Math.min(WORLD_W - 70, x)), cy = Math.max(70, Math.min(WORLD_H - 70, y)); return { x: cx, y: cy }; }
  spawnCoin(x, y, val, ig = "", ms = 0) { const v = ceilCoins(val); if (v <= 0) return; const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 16), id = `coin_${Date.now().toString(36)}_${this.nextId()}`, coin = { id, x: pt.x, y: pt.y, value: v, ignorePickerId: ig, ignoreUntil: ms > 0 ? Date.now() + ms : 0, expiresAt: Date.now() + DROP_EXPIRE_MS }; this.coins.set(id, coin); this.broadcast({ type: "coin_spawn", coin: this.serializeCoin(coin) }); }
  spawnDroppedItem(x, y, e, ig = "", ms = 0) { if (!ITEM_DEFS[e?.itemId]) return; const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 28, y + (Math.random() - 0.5) * 24), id = `drop_${Date.now().toString(36)}_${this.nextId()}`, drop = { id, uid: e.uid || `itm_${this.nextId()}`, itemId: e.itemId, qty: Math.max(1, Math.floor(Number(e.qty) || 1)), x: pt.x, y: pt.y, ignorePickerId: ig, ignoreUntil: ms > 0 ? Date.now() + ms : 0, expiresAt: Date.now() + DROP_EXPIRE_MS }; this.items.set(id, drop); this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) }); }
  grantXpToMeta(meta, xp, sock = null) {
    const w = Math.max(0, Math.floor(Number(xp) || 0));
    if (w <= 0) return;
    meta.xp = (meta.xp || 0) + w;
    while (meta.xp >= getXpToNext(meta.level)) {
      meta.xp -= getXpToNext(meta.level);
      meta.level += 1;
    }
    const newlyUnlocked = syncUnlockedWeapons(meta);
    if (sock && newlyUnlocked.length > 0) {
      const relevant = newlyUnlocked.filter((id) => !ITEM_DEFS[id]?.classReq || ITEM_DEFS[id]?.classReq === meta.classId);
      if (relevant.length > 0) {
        try { sock.send(JSON.stringify({ type: "weapon_unlocked", itemIds: relevant })); } catch {}
      }
    }
  }

  resolvePlayerDeath(meta, sock, killerId, now) {
    if (this.isActiveDuelist(meta.clientId)) {
      const winnerId = this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id;
      this.finishDuel(winnerId, meta.clientId, "KO");
      return;
    }
    const px = meta.x + 16, py = meta.y + 24, kept = [];
    for (const e of meta.inventory) {
      const d = ITEM_DEFS[e.itemId];
      if (!d) continue;
      if (d.type === "consumable") this.spawnDroppedItem(px, py, e, "", 0);
      else kept.push(e);
    }
    const prevCoins = ceilCoins(meta.coins), keptCoins = ceilCoins(prevCoins * 0.75), dropped = Math.max(0, prevCoins - keptCoins);
    if (dropped > 0) this.spawnCoin(px, py, dropped, "", 0);
    const prevLvl = Math.max(1, Math.floor(Number(meta.level) || 1));
    const keptProg = xpToLevelProgress(Math.floor(getTotalXp(prevLvl, meta.xp) * 0.75));
    meta.isDead = true; meta.combatUntil = 0; meta.webHp = 0; meta.speedBoostUntil = 0; meta.invisibleUntil = 0; meta.shadowStepUntil = 0; meta.divineBuffUntil = 0; meta.poisonUntil = 0; meta.afkMs = 0; meta.petTarget = null; meta.hp = 0; meta.vx = 0; meta.vy = 0; meta.block = false;
    meta.level = keptProg.level; meta.xp = keptProg.xp; meta.coins = keptCoins;
    const clean = sanitizeInventory(kept, meta.equipped, meta.hotbar, meta.classId);
    meta.inventory = clean.inventory; meta.equipped = clean.equipped; meta.hotbar = clean.hotbar; meta.maxHp = computePlayerMaxHp(meta); meta.damageLog.clear();
    if (sock) {
      this.sendInvSync(sock, meta);
      try {
        sock.send(JSON.stringify({
          type: "death_resolved",
          prevLevel: prevLvl,
          keptLevel: keptProg.level,
          keptXp: keptProg.xp,
          keptCoins,
          droppedCoins: dropped,
          resetToStarterPick: false,
        }));
      } catch {}
    }
  }

  checkPickups() {
    if (this.sessions.size === 0) return; const now = Date.now();
    for (const [id, coin] of [...this.coins.entries()]) for (const [sock, m] of this.sessions.entries()) {
      if (m.isDead || this.isActiveDuelist(m.clientId) || (coin.ignorePickerId === m.clientId && now < coin.ignoreUntil)) continue;
      if (Math.hypot(m.x + 16 - coin.x, m.y + 24 - coin.y) <= PICKUP_DIST) { this.coins.delete(id); m.coins = ceilCoins((m.coins || 0) + coin.value); this.sendInvSync(sock, m); this.broadcast({ type: "coin_picked", coinId: id, pickerId: m.clientId, value: coin.value }); break; }
    }
    for (const [id, drop] of [...this.items.entries()]) for (const [sock, m] of this.sessions.entries()) {
      if (m.isDead || this.isActiveDuelist(m.clientId) || (drop.ignorePickerId === m.clientId && now < drop.ignoreUntil)) continue;
      if (Math.hypot(m.x + 16 - drop.x, m.y + 24 - drop.y) <= PICKUP_DIST) {
        const added = addItemToInventory(m, drop.itemId, drop.qty || 1, () => this.nextId(), false); if (!added.ok) continue;
        if (added.remaining > 0) { drop.qty = added.remaining; this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) }); } else { this.items.delete(id); this.broadcast({ type: "item_picked", dropId: id, pickerId: m.clientId, itemId: drop.itemId, qty: drop.qty || 1 }); }
        this.sendInvSync(sock, m); break;
      }
    }
  }

  moveMobWithAvoidance(m, dx, dy, speed, dt, r, minTown) {
    const step = speed * dt;
    for (const [cx, cy] of [[dx, dy], [dx, 0], [0, dy], [-dy, dx], [dy, -dx]]) {
      const l = Math.hypot(cx, cy); if (l < 0.05) continue;
      const nx = Math.max(70, Math.min(WORLD_W - 70, m.x + (cx / l) * step)), ny = Math.max(70, Math.min(WORLD_H - 70, m.y + (cy / l) * step));
      if (distanceOutsideSafeZone(nx, ny) < minTown) continue;
      if (!circleHitsObstacle(nx, ny, r + 2)) { m.x = nx; m.y = ny; m.vx = (cx / l) * speed; m.vy = (cy / l) * speed; return; }
    }
    m.vx = 0; m.vy = 0;
  }

  movePetWithAvoidance(pet, dx, dy, speed, dt, r, allowSafeZone = true, inDuel = false) {
    const dist = Math.hypot(dx, dy);
    if (dist < 2) { pet.vx = 0; pet.vy = 0; return; }
    const step = Math.min(dist, speed * dt);
    if (inDuel) {
      const nx = Math.max(ARENA_INNER.minX + 12, Math.min(ARENA_INNER.maxX + 12, pet.x + (dx / dist) * step));
      const ny = Math.max(ARENA_INNER.minY + 12, Math.min(ARENA_INNER.maxY + 12, pet.y + (dy / dist) * step));
      pet.x = nx; pet.y = ny;
      pet.vx = (dx / dist) * speed; pet.vy = (dy / dist) * speed;
      return;
    }
    for (const [cx, cy] of [[dx, dy], [dx, 0], [0, dy], [-dy, dx], [dy, -dx]]) {
      const l = Math.hypot(cx, cy); if (l < 0.05) continue;
      const nx = Math.max(66, Math.min(WORLD_W - 66, pet.x + (cx / l) * step));
      const ny = Math.max(66, Math.min(WORLD_H - 66, pet.y + (cy / l) * step));
      if (!allowSafeZone && isPointInSafeZone(nx, ny, 0)) continue;
      if (!circleHitsObstacle(nx, ny, r, false)) {
        pet.x = nx; pet.y = ny;
        pet.vx = (cx / l) * speed;
        pet.vy = (cy / l) * speed;
        return;
      }
    }
    pet.vx = 0; pet.vy = 0;
  }

  updateMobProjectiles(dt, now) {
    for (let i = this.mobProjectiles.length - 1; i >= 0; i -= 1) {
      const pr = this.mobProjectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.traveled += Math.hypot(pr.vx * dt, pr.vy * dt);

      if (
        pr.traveled >= pr.maxDist ||
        isPointInSafeZone(pr.x, pr.y, 0) ||
        pr.x < WORLD_BOUNDS.minX || pr.x > WORLD_BOUNDS.maxX ||
        pr.y < WORLD_BOUNDS.minY || pr.y > WORLD_BOUNDS.maxY ||
        circleHitsObstacle(pr.x, pr.y, pr.radius)
      ) {
        this.mobProjectiles.splice(i, 1);
        continue;
      }

      let hitAny = false;
      for (const [sock, pm] of this.sessions.entries()) {
        if (pm.isDead || this.isActiveDuelist(pm.clientId) || now - pm.joinedAt < SPAWN_SHIELD_MS || isPointInSafeZone(pm.x + 16, pm.y + 20, 0)) continue;
        const d = Math.hypot(pm.x + 16 - pr.x, pm.y + 20 - pr.y);
        if (d <= pr.hitRadius) {
          hitAny = true;
          pm.combatUntil = now + COMBAT_TAG_MS;
          if (pr.kind === "witch_poison") {
            pm.poisonUntil = now + 6000;
            try { sock.send(JSON.stringify({ type: "poisoned", dps: 3, durationSec: 6, label: pr.label })); } catch {}
            this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) });
          } else {
            try { sock.send(JSON.stringify({ type: "mob_hit", mobId: pr.mobId, typeKey: "witch_E", label: pr.label, amount: pr.damage, damageType: "magical", t: now })); } catch {}
          }
          break;
        }
      }
      if (hitAny) this.mobProjectiles.splice(i, 1);
    }
  }

  updateDuelManager(now) {
    if (!this.duel) {
      const inBox = [];
      for (const [sock, pm] of this.sessions.entries()) {
        if (
          !pm.isDead &&
          pm.syncedOnce &&
          now >= (pm.combatUntil || 0) &&
          now >= (pm.duelCooldownUntil || 0) &&
          isPointInDuelBox(pm.x + 16, pm.y + 20, 0)
        ) {
          inBox.push({ sock, meta: pm });
        }
      }
      if (inBox.length >= 2) {
        const [a, b] = inBox;
        this.duel = {
          id: `duel_${now.toString(36)}_${this.nextId()}`,
          state: "lobby",
          p1Id: a.meta.clientId,
          p2Id: b.meta.clientId,
          p1Ready: false,
          p2Ready: false,
          betEnabled: false,
          betAmount: 0,
          escrowTotal: 0,
          countdownEndAt: 0,
          lobbyTimeoutAt: now + DUEL_LOBBY_TIMEOUT_MS,
          startedAt: 0,
          borderStage: 0,
          nextShrinkAt: 0,
          safeRect: { ...ARENA_BASE_SAFE },
          lastBorderDmgAt: 0,
          p1SavedPets: [],
          p2SavedPets: [],
        };
        this.sendDuelStateToParticipants();
      }
    } else if (this.duel.state === "lobby" || this.duel.state === "countdown") {
      const p1 = this.findByClientId(this.duel.p1Id);
      const p2 = this.findByClientId(this.duel.p2Id);
      if (
        !p1 || !p2 ||
        p1.meta.isDead || p2.meta.isDead ||
        !isPointInDuelBox(p1.meta.x + 16, p1.meta.y + 20, 18) ||
        !isPointInDuelBox(p2.meta.x + 16, p2.meta.y + 20, 18)
      ) {
        this.cancelDuelLobby("A player stepped out of the Duel Box.", false);
      } else if (this.duel.state === "lobby" && now >= (this.duel.lobbyTimeoutAt || 0)) {
        this.cancelDuelLobby("1 min expired without agreement — teleported to spawn!", true);
      } else if (this.duel.state === "countdown" && now >= this.duel.countdownEndAt) {
        this.startActiveDuel(now);
      }
    } else if (this.duel.state === "active") {
      if (now >= (this.duel.nextShrinkAt || 0)) {
        this.duel.borderStage = (this.duel.borderStage || 0) + 1;
        this.duel.nextShrinkAt = now + ARENA_SHRINK_INTERVAL_MS;
        const inset = this.duel.borderStage * ARENA_SHRINK_STEP;
        const cx = ARENA_ZONE.x + ARENA_ZONE.w / 2;
        const cy = ARENA_ZONE.y + ARENA_ZONE.h / 2;
        const halfW = Math.max(0, (ARENA_BASE_SAFE.maxX - ARENA_BASE_SAFE.minX) / 2 - inset);
        const halfH = Math.max(0, (ARENA_BASE_SAFE.maxY - ARENA_BASE_SAFE.minY) / 2 - inset);
        this.duel.safeRect = {
          minX: Math.round(cx - halfW),
          maxX: Math.round(cx + halfW),
          minY: Math.round(cy - halfH),
          maxY: Math.round(cy + halfH),
        };
        this.broadcastArenaMeta(true);
      }

      if ((this.duel.borderStage || 0) > 0 && now - (this.duel.lastBorderDmgAt || 0) >= 1000) {
        this.duel.lastBorderDmgAt = now;
        const dps = 5 + (this.duel.borderStage - 1) * 2;
        const sr = this.duel.safeRect;
        for (const pid of [this.duel.p1Id, this.duel.p2Id]) {
          const found = this.findByClientId(pid);
          if (!found || found.meta.isDead) continue;
          const px = found.meta.x + 16;
          const py = found.meta.y + 20;
          const outside = px < sr.minX || px > sr.maxX || py < sr.minY || py > sr.maxY;
          if (outside) {
            try {
              found.sock.send(JSON.stringify({
                type: "arena_border_hit",
                amount: dps,
                stage: this.duel.borderStage,
              }));
            } catch {}
          }
        }
      }
    }
    this.broadcastArenaMeta(false);
  }

  tick() {
    if (this.mobs.size === 0) this.initMobs();
    const now = Date.now(), dt = Math.min(0.25, Math.max(0.02, (now - this.lastTickAt) / 1000));
    this.lastTickAt = now;

    const currentSlot = getQuestSlot(now);
    if (this.lastQuestSlot !== currentSlot) {
      this.lastQuestSlot = currentSlot;
      for (const [s, pm] of this.sessions.entries()) {
        if (ensureQuestSlot(pm, now)) this.sendQuestSync(s, pm, now);
      }
    }

    this.updateDuelManager(now);
    this.updateMobProjectiles(dt, now);

    const petsOwnersSnap = [];
    for (const [sock, pm] of this.sessions.entries()) {
      if (pm.isDead) continue;
      const ownerX = pm.x + 16;
      const ownerY = pm.y + 20;
      const inDuel = this.isActiveDuelist(pm.clientId);
      const inSafe = !inDuel && isPointInSafeZone(ownerX, ownerY, 0);

      if (pm.invisibleUntil > 0 && now >= pm.invisibleUntil) {
        pm.invisibleUntil = 0;
        this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock);
      }
      if (pm.shadowStepUntil > 0 && now >= pm.shadowStepUntil) {
        pm.shadowStepUntil = 0;
        this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock);
      }
      if (pm.divineBuffUntil > 0 && now >= pm.divineBuffUntil) {
        pm.divineBuffUntil = 0;
        this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock);
      }

      if (inSafe && pm.hp < pm.maxHp && now - (pm.lastSafeHealAt || 0) >= 1000) {
        pm.lastSafeHealAt = now; const h = Math.round(pm.maxHp * 0.1 * 10) / 10; pm.hp = Math.min(pm.maxHp, Math.round((pm.hp + h) * 10) / 10);
        try { sock.send(JSON.stringify({ type: "safe_heal", amount: h, hp: pm.hp })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock);
      }

      if (!inDuel && isPointInAfkZone(ownerX, ownerY)) {
        pm.afkMs = (pm.afkMs || 0) + dt * 1000;
        if (pm.afkMs >= AFK_COIN_INTERVAL_MS) {
          pm.afkMs -= AFK_COIN_INTERVAL_MS;
          pm.coins = ceilCoins((pm.coins || 0) + AFK_COIN_REWARD);
          this.sendInvSync(sock, pm);
          try { sock.send(JSON.stringify({ type: "afk_coin", amount: AFK_COIN_REWARD, coins: pm.coins })); } catch {}
        }
      } else {
        pm.afkMs = 0;
      }

      if (hasActivePets(pm)) {
        if (inSafe || (pm.petTarget && now - (pm.petTargetAt || 0) > PET_TARGET_TIMEOUT_MS)) {
          pm.petTarget = null;
        }

        let targetMob = null;
        let targetPlayerObj = null;
        if (pm.petTarget && !inSafe) {
          if (!inDuel && pm.petTarget.kind === "mob") {
            const tm = this.mobs.get(pm.petTarget.id);
            if (
              tm &&
              tm.alive &&
              tm.spawnEpoch === pm.petTarget.epoch &&
              !isPointInSafeZone(tm.x, tm.y, 0) &&
              Math.hypot(tm.x - ownerX, tm.y - ownerY) <= 560
            ) {
              targetMob = tm;
            } else {
              pm.petTarget = null;
            }
          } else if (pm.petTarget.kind === "player") {
            const tp = this.findByClientId(pm.petTarget.id);
            const duelAllowed = inDuel && tp && this.isDuelOpponent(pm.clientId, tp.meta.clientId);
            const openAllowed = !inDuel && tp && !tp.meta.isDead && now - tp.meta.joinedAt >= SPAWN_SHIELD_MS && !isPointInSafeZone(tp.meta.x + 16, tp.meta.y + 20, 0);
            if (tp && !tp.meta.isDead && (duelAllowed || openAllowed) && Math.hypot(tp.meta.x + 16 - ownerX, tp.meta.y + 20 - ownerY) <= 560) {
              targetPlayerObj = tp;
            } else {
              pm.petTarget = null;
            }
          }
        }

        let petHpChanged = false;
        for (let i = pm.pets.length - 1; i >= 0; i -= 1) {
          const pet = pm.pets[i];
          const pCfg = MOB_TYPES[pet.typeKey] || MOB_TYPES.slime_E;

          if (inSafe && pet.hp < pet.maxHp && now - (pet.lastHealAt || 0) >= 1000) {
            pet.lastHealAt = now;
            pet.hp = Math.min(pet.maxHp, Math.round((pet.hp + pet.maxHp * 0.1) * 10) / 10);
            petHpChanged = true;
          }

          if (targetMob || targetPlayerObj) {
            const tx = targetMob ? targetMob.x : targetPlayerObj.meta.x + 16;
            const ty = targetMob ? targetMob.y : targetPlayerObj.meta.y + 20;
            const surroundAng = (i / Math.max(1, pm.pets.length)) * Math.PI * 2;
            const standOff = pCfg.isWitch ? 140 : 24;
            const goalX = tx + Math.cos(surroundAng) * standOff;
            const goalY = ty + Math.sin(surroundAng) * standOff;
            const distToTarget = Math.hypot(tx - pet.x, ty - pet.y);
            const chaseSpeed = Math.max(120, pCfg.speed * 1.9);
            const atkRange = pCfg.isWitch ? 195 : Math.max(44, pCfg.attackRange + 10);
            const atkCd = Math.max(850, Math.round(pCfg.attackCooldownMs * 0.85));

            if (distToTarget > (pCfg.isWitch ? 150 : 30)) {
              this.movePetWithAvoidance(pet, goalX - pet.x, goalY - pet.y, chaseSpeed, dt, Math.max(10, pCfg.radius - 3), inDuel, inDuel);
            } else {
              pet.vx = 0;
              pet.vy = 0;
            }

            if (distToTarget <= atkRange && now - (pet.lastAtkAt || 0) >= atkCd) {
              pet.lastAtkAt = now;
              const pdmg = Math.max(2, pCfg.damage);
              if (!inDuel) pm.combatUntil = now + COMBAT_TAG_MS;

              if (targetMob && targetMob.alive) {
                targetMob.hp = Math.max(0, Math.round((targetMob.hp - pdmg) * 10) / 10);
                targetMob.aggro = true;
                targetMob.lastHitById = pm.clientId;
                targetMob.lastHitByPetId = pet.id;
                targetMob.lastHitAt = now;
                targetMob.alertUntil = now + 10000;
                if (pCfg.isWitch) {
                  const ang = Math.atan2(targetMob.y - pet.y, targetMob.x - pet.x);
                  this.broadcast({ type: "projectile", ownerId: `pet:${pet.id}`, kind: "witch_bolt", x: pet.x, y: pet.y, vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320, angle: ang, damage: 0, damageType: "magical", radius: 6, maxDist: Math.min(220, distToTarget + 10) });
                }
                this.broadcast({ type: "mob_damaged", mobId: targetMob.id, attackerId: pm.clientId, amount: pdmg, hp: targetMob.hp, damageType: pCfg.isWitch ? "magical" : "physical" });
                if (targetMob.hp <= 0) {
                  const mCfg = MOB_TYPES[targetMob.typeKey];
                  targetMob.alive = false; targetMob.vx = 0; targetMob.vy = 0; targetMob.aggro = false; targetMob.respawnAt = now + MOB_RESPAWN_MS;
                  this.broadcast({ type: "mob_killed", mobId: targetMob.id, killerId: pm.clientId });
                  this.tryTameMob(pm, sock, targetMob, mCfg, now);
                  this.spawnCoin(targetMob.x, targetMob.y, mCfg.coinDrop);
                  this.grantXpToMeta(pm, mCfg.xpReward, sock);
                  ensureQuestSlot(pm, now);
                  if (pm.activeQuest) {
                    const qd = QUEST_DEFS[pm.activeQuest.id];
                    if (qd && qd.targetType === targetMob.typeKey && pm.activeQuest.progress < qd.targetCount) {
                      pm.activeQuest.progress += 1;
                      this.sendQuestSync(sock, pm, now);
                    }
                  }
                  try { sock.send(JSON.stringify({ type: "mob_kill_reward", mobId: targetMob.id, xpGained: mCfg.xpReward })); } catch {}
                  this.sendInvSync(sock, pm);
                  pm.petTarget = null;
                  targetMob = null;
                }
              } else if (targetPlayerObj && !targetPlayerObj.meta.isDead) {
                const tMeta = targetPlayerObj.meta;
                if (!inDuel) tMeta.combatUntil = now + COMBAT_TAG_MS;
                tMeta.lastAttackerId = pm.clientId;
                tMeta.lastAttackerName = `${pm.username}'s ${pet.label}`;
                tMeta.lastAttackerAt = now;
                if (pCfg.isWitch) {
                  const ang = Math.atan2(ty - pet.y, tx - pet.x);
                  this.broadcast({ type: "projectile", ownerId: `pet:${pet.id}`, kind: "witch_bolt", x: pet.x, y: pet.y, vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320, angle: ang, damage: 0, damageType: "magical", radius: 6, maxDist: Math.min(220, distToTarget + 10) });
                }
                const hitId = `pet_${pet.id}_${now}_${this.nextId()}`;
                try {
                  targetPlayerObj.sock.send(JSON.stringify({
                    type: "hit",
                    hitId,
                    attackerId: pm.clientId,
                    attackerName: `${pm.username}'s ${pet.label}`,
                    targetId: tMeta.clientId,
                    amount: pdmg,
                    damageType: pCfg.isWitch ? "magical" : "physical",
                    inDuel,
                    t: now,
                  }));
                } catch {}
              }
            }
          } else {
            const angle = (i / Math.max(1, pm.pets.length)) * Math.PI * 2 + now * 0.00045;
            const distOffset = 34 + (i % 2) * 14;
            const fx = ownerX + Math.cos(angle) * distOffset;
            const fy = ownerY + Math.sin(angle) * distOffset;
            const dFollow = Math.hypot(fx - pet.x, fy - pet.y);
            if (dFollow > 460) {
              pet.x = fx; pet.y = fy; pet.vx = 0; pet.vy = 0;
            } else if (dFollow > 4) {
              const followSpeed = Math.max(150, Math.min(280, dFollow * 4.5));
              this.movePetWithAvoidance(pet, fx - pet.x, fy - pet.y, followSpeed, dt, 8, true, inDuel);
            } else {
              pet.vx = 0; pet.vy = 0;
            }
          }
        }

        if (petHpChanged) this.sendInvSync(sock, pm);
        petsOwnersSnap.push({
          ownerId: pm.clientId,
          ownerName: pm.username,
          pets: pm.pets.map((p) => this.serializePet(p)),
        });
      }
    }

    for (const [id, c] of [...this.coins.entries()]) if (now >= c.expiresAt) { this.coins.delete(id); this.broadcast({ type: "coin_remove", coinId: id }); }
    for (const [id, d] of [...this.items.entries()]) if (now >= d.expiresAt) { this.items.delete(id); this.broadcast({ type: "item_remove", dropId: id }); }

    const snap = [];
    for (const m of this.mobs.values()) {
      const cfg = MOB_TYPES[m.typeKey] || MOB_TYPES.slime_E, minTown = cfg.minSafeZoneDist || 40;
      const isHigherMob = HIGHER_MOB_TYPES.has(m.typeKey);
      if (!m.alive) {
        if (now >= m.respawnAt) {
          const s = this.pickWildernessSpot(m.typeKey, m.side, m.fixedHome);
          m.alive = true; m.spawnEpoch = (m.spawnEpoch || 1) + 1; m.x = s.x; m.y = s.y; m.hp = cfg.maxHp; m.vx = 0; m.vy = 0; m.aggro = false;
          m.seenHits.clear(); m.lastHitById = ""; m.lastHitByPetId = ""; m.alertUntil = 0; m.noticedInvisibleId = ""; m.noticedUntil = 0;
        } else {
          snap.push(this.serializeMob(m));
          continue;
        }
      }
      if (distanceOutsideSafeZone(m.x, m.y) < minTown) { const p = pushPointOutOfSafeZone(m.x, m.y, minTown + 16); m.x = p.x; m.y = p.y; m.aggro = false; }
      if (m.hp < m.maxHp) {
        if (!m.nextRegenAt) m.nextRegenAt = now + MOB_REGEN_MS;
        else if (now >= m.nextRegenAt) { m.hp = Math.min(m.maxHp, m.hp + 1); m.nextRegenAt = m.hp < m.maxHp ? now + MOB_REGEN_MS : 0; }
      }
      if (cfg.isWitch && m.hp < m.maxHp * 0.5 && now - (m.lastHealAt || 0) >= WITCH_HEAL_COOLDOWN_MS) {
        m.lastHealAt = now; m.hp = Math.min(m.maxHp, m.hp + 28);
        this.broadcast({ type: "mob_regen", mobId: m.id, amount: 28, hp: m.hp });
      }

      let tSock = null, tMeta = null, tPetIdx = -1, best = cfg.aggroRadius;
      const canScanStealth = now - (m.lastStealthScanAt || 0) >= STEALTH_SCAN_INTERVAL_MS;
      let performedStealthScan = false;

      for (const [sock, pm] of this.sessions.entries()) {
        if (pm.isDead || this.isActiveDuelist(pm.clientId)) continue;

        if (now - pm.joinedAt >= SPAWN_SHIELD_MS && distanceOutsideSafeZone(pm.x + 16, pm.y + 20) >= minTown - 12) {
          const dPlayer = Math.hypot(pm.x + 16 - m.x, pm.y + 20 - m.y);
          const isInvis = isMetaStealthed(pm, now);
          const effAggro = isInvis ? cfg.aggroRadius * (isHigherMob ? 0.50 : 0.25) : cfg.aggroRadius;

          if (dPlayer <= Math.min(best, effAggro)) {
            let detected = true;
            if (isInvis) {
              const alreadyNoticed = m.noticedInvisibleId === pm.clientId && now < (m.noticedUntil || 0);
              if (alreadyNoticed) {
                m.noticedUntil = now + 2200;
              } else if (canScanStealth) {
                performedStealthScan = true;
                const isWalking = Math.hypot(pm.vx || 0, pm.vy || 0) > 6;
                const noticeChance = isHigherMob
                  ? (isWalking ? 0.32 : 0.16)
                  : (isWalking ? 0.16 : 0.08);
                if (Math.random() < noticeChance) {
                  m.noticedInvisibleId = pm.clientId;
                  m.noticedUntil = now + 3800;
                } else {
                  detected = false;
                }
              } else {
                detected = false;
              }
            }
            if (detected) {
              best = dPlayer; tSock = sock; tMeta = pm; tPetIdx = -1;
            }
          }
        }

        if (hasActivePets(pm)) {
          for (let i = 0; i < pm.pets.length; i += 1) {
            const pet = pm.pets[i];
            if (isPointInSafeZone(pet.x, pet.y, 0)) continue;
            const dPet = Math.hypot(pet.x - m.x, pet.y - m.y);
            const isRetaliatingThisPet = m.lastHitByPetId === pet.id && now < (m.alertUntil || 0);
            const petDetectRange = isRetaliatingThisPet ? cfg.aggroRadius + 260 : best;
            if (dPet <= petDetectRange && (isRetaliatingThisPet || dPet <= best)) {
              best = Math.min(best, dPet);
              tSock = sock;
              tMeta = pm;
              tPetIdx = i;
            }
          }
        }
      }
      if (performedStealthScan) m.lastStealthScanAt = now;

      if (!tMeta && m.lastHitById && now < (m.alertUntil || 0)) {
        const attacker = this.findByClientId(m.lastHitById);
        if (attacker && !attacker.meta.isDead && !this.isActiveDuelist(attacker.meta.clientId)) {
          if (hasActivePets(attacker.meta) && m.lastHitByPetId) {
            const pIdx = attacker.meta.pets.findIndex((p) => p.id === m.lastHitByPetId && !isPointInSafeZone(p.x, p.y, 0));
            if (pIdx !== -1 && Math.hypot(attacker.meta.pets[pIdx].x - m.x, attacker.meta.pets[pIdx].y - m.y) <= cfg.aggroRadius + 260) {
              tSock = attacker.sock;
              tMeta = attacker.meta;
              tPetIdx = pIdx;
            }
          }
          if (
            !tMeta &&
            !isMetaStealthed(attacker.meta, now) &&
            distanceOutsideSafeZone(attacker.meta.x + 16, attacker.meta.y + 20) >= minTown - 12 &&
            Math.hypot(attacker.meta.x + 16 - m.x, attacker.meta.y + 20 - m.y) <= cfg.aggroRadius + 240
          ) {
            tSock = attacker.sock;
            tMeta = attacker.meta;
            tPetIdx = -1;
          }
        }
      }

      if (tMeta && tSock) {
        m.aggro = true;
        const tx = tPetIdx >= 0 ? tMeta.pets[tPetIdx].x : tMeta.x + 16;
        const ty = tPetIdx >= 0 ? tMeta.pets[tPetIdx].y : tMeta.y + 20;
        const dx = tx - m.x, dy = ty - m.y, dist = Math.hypot(dx, dy);

        if (tPetIdx >= 0) {
          const petHitRange = cfg.isWitch ? 210 : Math.max(46, cfg.attackRange + 6);
          if (dist > (cfg.isWitch ? 155 : cfg.attackRange - 6)) {
            this.moveMobWithAvoidance(m, dx, dy, cfg.speed, dt, cfg.radius, minTown);
          } else {
            m.vx = 0; m.vy = 0;
          }
          if (dist <= petHitRange && now - m.lastAttackAt >= cfg.attackCooldownMs) {
            m.lastAttackAt = now;
            const pet = tMeta.pets[tPetIdx];
            if (cfg.isWitch) {
              const ang = Math.atan2(pet.y - m.y, pet.x - m.x);
              this.broadcast({ type: "projectile", ownerId: `mob:${m.id}`, kind: "witch_bolt", x: m.x, y: m.y, vx: Math.cos(ang) * 305, vy: Math.sin(ang) * 305, angle: ang, damage: 0, damageType: "magical", radius: 6, maxDist: Math.min(220, dist + 10) });
            }
            pet.hp = Math.max(0, Math.round((pet.hp - cfg.damage) * 10) / 10);
            this.broadcast({ type: "pet_damaged", ownerId: tMeta.clientId, petId: pet.id, attackerId: `mob:${m.id}`, amount: cfg.damage, hp: pet.hp, maxHp: pet.maxHp, x: Math.round(pet.x), y: Math.round(pet.y), damageType: cfg.isWitch ? "magical" : "physical" });
            if (pet.hp <= 0) {
              const deadLabel = pet.label;
              if (m.lastHitByPetId === pet.id) m.lastHitByPetId = "";
              tMeta.pets.splice(tPetIdx, 1);
              this.sendInvSync(tSock, tMeta);
              try { tSock.send(JSON.stringify({ type: "pet_died", label: deadLabel })); } catch {}
              this.broadcast({ type: "state", ...this.buildPlayerPayload(tMeta, now) });
            } else {
              this.sendInvSync(tSock, tMeta);
            }
          }
        } else {
          if (cfg.canWeb && dist <= SPIDER_WEB_RANGE && (tMeta.webHp || 0) <= 0 && now - (m.lastWebAt || 0) >= (cfg.webCooldownMs || 60000)) {
            m.lastWebAt = now; tMeta.webHp = cfg.webHp || 10; tMeta.combatUntil = now + COMBAT_TAG_MS;
            try { tSock.send(JSON.stringify({ type: "webbed", webHp: tMeta.webHp, maxWebHp: tMeta.webHp, mobId: m.id })); } catch {}
            this.broadcast({ type: "state", ...this.buildPlayerPayload(tMeta, now) });
          }
          if (cfg.isWitch) {
            const leadTime = Math.min(0.65, dist / 295);
            const aimX = tx + (tMeta.vx || 0) * leadTime * 0.72;
            const aimY = ty + (tMeta.vy || 0) * leadTime * 0.72;
            const leadAng = Math.atan2(aimY - m.y, aimX - m.x);

            if (dist <= 260 && now - (m.lastPoisonAt || 0) >= WITCH_POISON_COOLDOWN_MS) {
              m.lastPoisonAt = now;
              const spd = 270;
              const proj = {
                mobId: m.id, label: cfg.label, kind: "witch_poison",
                x: m.x, y: m.y, vx: Math.cos(leadAng) * spd, vy: Math.sin(leadAng) * spd,
                angle: leadAng, damage: 0, radius: 7, hitRadius: 30, traveled: 0, maxDist: 310,
              };
              this.mobProjectiles.push(proj);
              this.broadcast({
                type: "projectile", ownerId: `mob:${m.id}`, kind: "witch_poison",
                x: m.x, y: m.y, vx: proj.vx, vy: proj.vy, angle: leadAng,
                damage: 0, damageType: "magical", radius: 7, maxDist: 310,
              });
            } else if (dist <= 300 && now - (m.lastBoltAt || 0) >= WITCH_BOLT_COOLDOWN_MS) {
              m.lastBoltAt = now;
              const spd = 305;
              const proj = {
                mobId: m.id, label: cfg.label, kind: "witch_bolt",
                x: m.x, y: m.y, vx: Math.cos(leadAng) * spd, vy: Math.sin(leadAng) * spd,
                angle: leadAng, damage: cfg.damage, radius: 7, hitRadius: 24, traveled: 0, maxDist: 340,
              };
              this.mobProjectiles.push(proj);
              this.broadcast({
                type: "projectile", ownerId: `mob:${m.id}`, kind: "witch_bolt",
                x: m.x, y: m.y, vx: proj.vx, vy: proj.vy, angle: leadAng,
                damage: cfg.damage, damageType: "magical", radius: 7, maxDist: 340,
              });
            }
            if (dist > 155) this.moveMobWithAvoidance(m, dx, dy, cfg.speed, dt, cfg.radius, minTown); else { m.vx = 0; m.vy = 0; }
          } else {
            if (dist > cfg.attackRange - 6) this.moveMobWithAvoidance(m, dx, dy, cfg.speed, dt, cfg.radius, minTown); else { m.vx = 0; m.vy = 0; }
            if (dist <= cfg.attackRange && now - m.lastAttackAt >= cfg.attackCooldownMs) {
              m.lastAttackAt = now; tMeta.combatUntil = now + COMBAT_TAG_MS;
              try { tSock.send(JSON.stringify({ type: "mob_hit", mobId: m.id, typeKey: m.typeKey, label: cfg.label, amount: cfg.damage, damageType: "physical", t: now })); } catch {}
            }
          }
        }
      } else {
        m.aggro = false;
        if (now >= m.nextWanderAt) {
          const ax = m.fixedHome ? m.fixedHome.x : m.x, ay = m.fixedHome ? m.fixedHome.y : m.y, rg = m.fixedHome ? 85 : 220;
          const cx = Math.max(80, Math.min(WORLD_W - 80, ax + (Math.random() - 0.5) * rg * 2)), cy = Math.max(80, Math.min(WORLD_H - 80, ay + (Math.random() - 0.5) * rg * 2));
          if (distanceOutsideSafeZone(cx, cy) >= minTown + 16 && !circleHitsObstacle(cx, cy, cfg.radius + 8)) { m.wanderX = cx; m.wanderY = cy; }
          m.nextWanderAt = now + 2600 + Math.random() * 2400;
        }
        const dx = m.wanderX - m.x, dy = m.wanderY - m.y; if (Math.hypot(dx, dy) > 8) this.moveMobWithAvoidance(m, dx, dy, cfg.speed * 0.45, dt, cfg.radius, minTown); else { m.vx = 0; m.vy = 0; }
      }
      snap.push(this.serializeMob(m));
    }
    this.checkPickups();
    if (this.sessions.size > 0) {
      this.broadcast({ type: "mobs_tick", mobs: snap });
      this.broadcast({ type: "pets_tick", owners: petsOwnersSnap });
    }
  }

  cleanupSocket(socket) {
    const meta = this.sessions.get(socket); if (!meta) return;
    if (this.duel && (this.duel.p1Id === meta.clientId || this.duel.p2Id === meta.clientId)) {
      if (this.duel.state === "active") {
        const winnerId = this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id;
        this.finishDuel(winnerId, meta.clientId, "Opponent disconnected");
      } else {
        this.cancelDuelLobby("Opponent disconnected.", false);
      }
    }
    this.sessions.delete(socket);
    if (meta.accountId && this.accountSockets.get(meta.accountId) === socket) this.accountSockets.delete(meta.accountId);
    if (meta.clientId) this.broadcast({ type: "leave", id: meta.clientId });
    this.stopTickLoopIfEmpty();
  }

  buildPlayerPayload(meta, now) {
    return {
      id: meta.clientId, username: meta.username, x: Math.round(meta.x), y: Math.round(meta.y), vx: meta.vx, vy: meta.vy,
      hp: meta.hp, maxHp: meta.maxHp, level: meta.level, dead: meta.isDead, webHp: meta.webHp || 0,
      speedBoosted: now < (meta.speedBoostUntil || 0) || now < (meta.shadowStepUntil || 0),
      invisible: isMetaStealthed(meta, now),
      shadowStepped: now < (meta.shadowStepUntil || 0),
      divineBuffed: now < (meta.divineBuffUntil || 0),
      poisoned: now < (meta.poisonUntil || 0),
      inDuel: this.isActiveDuelist(meta.clientId),
      facing: meta.facing, classId: meta.classId,
      weaponId: getEquippedItemId(meta, "weapon"), armorId: getEquippedItemId(meta, "armor"),
      walkPhase: meta.walkPhase, aimAngle: meta.aimAngle, useAimAngle: meta.useAimAngle,
      swingTimer: meta.swingTimer, block: meta.block,
      pets: hasActivePets(meta) ? meta.pets.map((p) => this.serializePet(p)) : [],
      spawnProtected: !meta.isDead && !this.isActiveDuelist(meta.clientId) && now - meta.joinedAt < SPAWN_SHIELD_MS, t: now,
    };
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/status") {
      if (this.mobs.size === 0) this.initMobs();
      let alive = 0; const byType = {};
      for (const m of this.mobs.values()) if (m.alive) { alive += 1; byType[m.typeKey] = (byType[m.typeKey] || 0) + 1; }
      return jsonResponse({ ok: true, version: "v11.4", worldSize: `${WORLD_W}x${WORLD_H}`, questSlot: getQuestSlot(), totalMobs: this.mobs.size, aliveMobs: alive, byType, players: this.sessions.size });
    }
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    const roomId = String(url.searchParams.get("room") || "server-1").slice(0, 32);
    const clientId = String(url.searchParams.get("clientId") || "").slice(0, 48);
    const accountId = String(url.searchParams.get("accountId") || "").slice(0, 64);
    const username = String(url.searchParams.get("username") || "").trim().slice(0, 20);
    if (!clientId || !accountId || !username) return new Response("Missing identity", { status: 400 });

    if (this.sessions.size >= MAX_PLAYERS_PER_SERVER && !this.accountSockets.has(accountId)) {
      return new Response("Server full (40/40)", { status: 503 });
    }

    const [client, server] = Object.values(new WebSocketPair()); server.accept();
    const prev = this.accountSockets.get(accountId);
    if (prev && prev !== server) {
      try { prev.send(JSON.stringify({ type: "kicked", reason: "Signed in on another device" })); prev.close(4001); } catch {}
      this.cleanupSocket(prev);
    }

    const nowInit = Date.now();
    const meta = {
      clientId, accountId, username, joinedAt: nowInit, x: SPAWN_POS.x, y: SPAWN_POS.y, vx: 0, vy: 0, hp: 100, maxHp: 100,
      level: 1, xp: 0, coins: 0, archerUnlocked: false, wizardUnlocked: false, tamerUnlocked: false, paladinUnlocked: false, assassinUnlocked: false, unlockedWeapons: [],
      pets: [], petTarget: null, petTargetAt: 0, duelCooldownUntil: 0,
      inventory: [], equipped: { weapon: null, armor: null }, hotbar: Array(HOTBAR_SLOTS).fill(null),
      activeQuest: null, completedQuests: [], completedDayUTC: getQuestSlot(nowInit),
      syncedOnce: false, isDead: false, webHp: 0, speedBoostUntil: 0, invisibleUntil: 0, shadowStepUntil: 0, assassinSkillReadyAt: 0, divineBuffUntil: 0, paladinSkillReadyAt: 0, poisonUntil: 0, afkMs: 0, combatUntil: 0, lastSafeHealAt: nowInit,
      lastAttackerId: "", lastAttackerName: "", lastAttackerAt: 0, damageLog: new Map(), facing: "right",
      classId: "basic_swordsman", walkPhase: 0, aimAngle: 0, useAimAngle: false, swingTimer: 0, block: false,
      lastMoveAt: nowInit, windowStart: nowInit, msgCount: 0, attackCount: 0, seenHits: new Set(),
    };
    this.sessions.set(server, meta); this.accountSockets.set(accountId, server); this.ensureTickLoop();
    const playersSnap = []; for (const m of this.sessions.values()) if (m.clientId !== clientId) playersSnap.push(this.buildPlayerPayload(m, nowInit));
    server.send(JSON.stringify({
      type: "snapshot",
      serverVersion: "v11.4",
      roomId,
      serverName: formatServerName(roomId),
      questSlot: getQuestSlot(nowInit),
      availableQuests: getAvailableQuestIds(nowInit),
      mobCount: this.mobs.size,
      arenaBorder: this.buildDuelBorderPayload(),
      players: playersSnap,
      mobs: [...this.mobs.values()].map((m) => this.serializeMob(m)),
      coins: [...this.coins.values()].map((c) => this.serializeCoin(c)),
      items: [...this.items.values()].map((d) => this.serializeItem(d)),
    }));
    this.broadcastArenaMeta(true);

    server.addEventListener("message", (event) => {
      const now = Date.now(); if (now - meta.windowStart >= RATE_WINDOW_MS) { meta.windowStart = now; meta.msgCount = 0; meta.attackCount = 0; }
      if (++meta.msgCount > MAX_MSGS_PER_SEC) { server.close(4008, "Rate limit"); return; }
      let msg; try { msg = JSON.parse(String(event.data || "")); } catch { return; } if (!msg?.type) return;

      if (msg.type === "ping") { server.send(JSON.stringify({ type: "pong", t: Number(msg.t) || now })); return; }
      if (msg.type === "sync_profile") {
        if (meta.isDead || meta.syncedOnce) return; meta.syncedOnce = true;
        meta.archerUnlocked = Boolean(msg.archerUnlocked); meta.wizardUnlocked = Boolean(msg.wizardUnlocked); meta.tamerUnlocked = Boolean(msg.tamerUnlocked); meta.paladinUnlocked = Boolean(msg.paladinUnlocked); meta.assassinUnlocked = Boolean(msg.assassinUnlocked);
        let req = CLASSES[msg.classId] ? msg.classId : "basic_swordsman";
        if (req === "assassin" && !meta.assassinUnlocked) req = "basic_swordsman";
        if (req === "paladin" && !meta.paladinUnlocked) req = "basic_swordsman";
        if (req === "tamer" && !meta.tamerUnlocked) req = "basic_swordsman";
        if (req === "wizard" && !meta.wizardUnlocked) req = "basic_swordsman";
        if (req === "archer" && !meta.archerUnlocked) req = "basic_swordsman";
        meta.classId = req; meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1))); meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0)); meta.coins = ceilCoins(msg.coins);
        meta.pets = sanitizePets(msg.pets, meta.x, meta.y);
        const clean = sanitizeInventory(msg.inventory, msg.equipped, msg.hotbar, meta.classId);
        meta.inventory = clean.inventory; meta.equipped = clean.equipped; meta.hotbar = clean.hotbar;
        meta.unlockedWeapons = Array.isArray(msg.unlockedWeapons) ? msg.unlockedWeapons : [];
        syncUnlockedWeapons(meta);
        meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp;
        const q = sanitizeQuestState(msg.activeQuest, msg.completedQuests, msg.completedDayUTC, now); meta.activeQuest = q.activeQuest; meta.completedQuests = q.completedQuests; meta.completedDayUTC = q.completedDayUTC;
        this.sendInvSync(server, meta); this.sendQuestSync(server, meta, now); return;
      }

      if (msg.type === "paladin_skill") {
        if (meta.isDead || meta.classId !== "paladin") return;
        if (now < (meta.paladinSkillReadyAt || 0)) return;
        meta.paladinSkillReadyAt = now + PALADIN_SKILL_COOLDOWN_MS;
        meta.divineBuffUntil = now + PALADIN_BUFF_DURATION_MS;
        meta.poisonUntil = 0;
        const healAmt = Math.round(meta.maxHp * PALADIN_HEAL_PCT * 10) / 10;
        const prevHp = meta.hp;
        meta.hp = Math.min(meta.maxHp, Math.round((meta.hp + healAmt) * 10) / 10);
        const actualHeal = Math.round((meta.hp - prevHp) * 10) / 10;
        try {
          server.send(JSON.stringify({
            type: "paladin_skill_used",
            healAmount: actualHeal,
            hp: meta.hp,
            buffUntil: meta.divineBuffUntil,
            cooldownUntil: meta.paladinSkillReadyAt,
            durationSec: Math.round(PALADIN_BUFF_DURATION_MS / 1000),
          }));
        } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      // --- Assassin Shadow Step Skill (18s CD: 5s Stealth + +30% Speed + +25% Evasion + Guaranteed Ambush Crit) ---
      if (msg.type === "assassin_skill") {
        if (meta.isDead || meta.classId !== "assassin") return;
        if (now < (meta.assassinSkillReadyAt || 0)) return;
        meta.assassinSkillReadyAt = now + ASSASSIN_SKILL_COOLDOWN_MS;
        meta.shadowStepUntil = now + ASSASSIN_STEALTH_DURATION_MS;
        for (const mob of this.mobs.values()) {
          if (mob.lastHitById === meta.clientId) mob.alertUntil = 0;
          if (mob.noticedInvisibleId === meta.clientId) { mob.noticedInvisibleId = ""; mob.noticedUntil = 0; }
        }
        try {
          server.send(JSON.stringify({
            type: "assassin_skill_used",
            stealthUntil: meta.shadowStepUntil,
            cooldownUntil: meta.assassinSkillReadyAt,
            durationSec: Math.round(ASSASSIN_STEALTH_DURATION_MS / 1000),
          }));
        } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "duel_toggle_bet") {
        if (!this.duel || (this.duel.state !== "lobby" && this.duel.state !== "countdown")) return;
        if (this.duel.p1Id !== meta.clientId && this.duel.p2Id !== meta.clientId) return;
        this.duel.betEnabled = Boolean(msg.enabled);
        if (!this.duel.betEnabled) this.duel.betAmount = 0;
        this.duel.p1Ready = false;
        this.duel.p2Ready = false;
        this.duel.state = "lobby";
        this.duel.countdownEndAt = 0;
        this.sendDuelStateToParticipants();
        return;
      }

      if (msg.type === "duel_set_bet") {
        if (!this.duel || (this.duel.state !== "lobby" && this.duel.state !== "countdown")) return;
        if (this.duel.p1Id !== meta.clientId && this.duel.p2Id !== meta.clientId) return;
        const p1 = this.findByClientId(this.duel.p1Id);
        const p2 = this.findByClientId(this.duel.p2Id);
        if (!p1 || !p2) return;
        const maxBet = Math.min(ceilCoins(p1.meta.coins), ceilCoins(p2.meta.coins));
        const amt = Math.max(0, Math.min(maxBet, Math.floor(Number(msg.amount) || 0)));
        this.duel.betAmount = amt;
        this.duel.betEnabled = amt > 0 || Boolean(this.duel.betEnabled);
        this.duel.p1Ready = false;
        this.duel.p2Ready = false;
        this.duel.state = "lobby";
        this.duel.countdownEndAt = 0;
        this.sendDuelStateToParticipants();
        return;
      }

      if (msg.type === "duel_ready") {
        if (!this.duel || (this.duel.state !== "lobby" && this.duel.state !== "countdown")) return;
        const isP1 = this.duel.p1Id === meta.clientId;
        const isP2 = this.duel.p2Id === meta.clientId;
        if (!isP1 && !isP2) return;
        const nextReady = Boolean(msg.ready);
        if (isP1) this.duel.p1Ready = nextReady;
        else this.duel.p2Ready = nextReady;

        if (this.duel.p1Ready && this.duel.p2Ready) {
          this.duel.state = "countdown";
          this.duel.countdownEndAt = now + DUEL_COUNTDOWN_MS;
        } else {
          this.duel.state = "lobby";
          this.duel.countdownEndAt = 0;
        }
        this.sendDuelStateToParticipants();
        return;
      }

      if (msg.type === "duel_leave") {
        if (!this.duel || (this.duel.p1Id !== meta.clientId && this.duel.p2Id !== meta.clientId)) return;
        if (this.duel.state === "active") {
          const winnerId = this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id;
          this.finishDuel(winnerId, meta.clientId, "Forfeit");
        } else {
          this.cancelDuelLobby(`${meta.username} cancelled the duel.`, false);
        }
        return;
      }

      if (msg.type === "duel_defeat") {
        if (this.isActiveDuelist(meta.clientId)) {
          const winnerId = this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id;
          this.finishDuel(winnerId, meta.clientId, "KO");
        }
        return;
      }

      if (msg.type === "untame_pet") {
        if (this.isActiveDuelist(meta.clientId)) return;
        const petId = String(msg.petId || "");
        const idx = (meta.pets || []).findIndex((p) => p.id === petId);
        if (idx !== -1) {
          const [removed] = meta.pets.splice(idx, 1);
          this.sendInvSync(server, meta);
          try { server.send(JSON.stringify({ type: "pet_untamed", label: removed.label })); } catch {}
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        }
        return;
      }

      if (msg.type === "accept_quest") {
        if (meta.isDead || this.isActiveDuelist(meta.clientId) || !isPointInSafeZone(meta.x + 16, meta.y + 20, 20)) return; ensureQuestSlot(meta, now);
        const qId = String(msg.questId || "");
        const def = QUEST_DEFS[qId];
        const available = getAvailableQuestIds(now);
        if (!def || !available.includes(qId)) {
          this.sendQuestSync(server, meta, now);
          server.send(JSON.stringify({ type: "quest_result", ok: false, message: "Quest board rotated! Pick a fresh quest." }));
          return;
        }
        if (meta.completedQuests.includes(def.id)) { this.sendQuestSync(server, meta, now); server.send(JSON.stringify({ type: "quest_result", ok: false, message: "Already completed! Refreshes every 20 minutes." })); return; }
        if (meta.activeQuest) return;
        meta.activeQuest = { id: def.id, progress: 0 }; this.sendQuestSync(server, meta, now);
        server.send(JSON.stringify({ type: "quest_result", ok: true, message: `Accepted: ${def.title}` })); return;
      }
      if (msg.type === "abandon_quest") { meta.activeQuest = null; this.sendQuestSync(server, meta, now); return; }
      if (msg.type === "claim_quest") {
        if (meta.isDead || this.isActiveDuelist(meta.clientId) || !isPointInSafeZone(meta.x + 16, meta.y + 20, 20) || !meta.activeQuest) return; ensureQuestSlot(meta, now);
        const def = QUEST_DEFS[meta.activeQuest.id]; if (!def || meta.activeQuest.progress < def.targetCount) return;
        meta.coins = ceilCoins(meta.coins + def.coinReward); this.grantXpToMeta(meta, def.xpReward, server);
        meta.completedQuests.push(def.id); meta.completedDayUTC = getQuestSlot(now); meta.activeQuest = null;
        this.sendInvSync(server, meta); this.sendQuestSync(server, meta, now);
        server.send(JSON.stringify({ type: "quest_result", ok: true, claimed: true, coinReward: def.coinReward, xpReward: def.xpReward, message: `Completed! +${def.coinReward}c & +${def.xpReward} XP (Refreshes in 20m)` })); return;
      }

      if (msg.type === "change_class") {
        if (meta.isDead || this.isInDuelAnyStage(meta.clientId) || now < (meta.combatUntil || 0)) return;
        const nextCls = CLASSES[msg.classId] ? msg.classId : null; if (!nextCls) return;
        if (nextCls === "archer" && !meta.archerUnlocked) { if (meta.level < ARCHER_UNLOCK_LEVEL || meta.coins < ARCHER_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Archer needs LVL ${ARCHER_UNLOCK_LEVEL} & ${ARCHER_UNLOCK_COINS}c.` })); return; } meta.coins -= ARCHER_UNLOCK_COINS; meta.archerUnlocked = true; }
        if (nextCls === "wizard" && !meta.wizardUnlocked) { if (meta.level < WIZARD_UNLOCK_LEVEL || meta.coins < WIZARD_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Wizard needs LVL ${WIZARD_UNLOCK_LEVEL} & ${WIZARD_UNLOCK_COINS}c.` })); return; } meta.coins -= WIZARD_UNLOCK_COINS; meta.wizardUnlocked = true; }
        if (nextCls === "tamer" && !meta.tamerUnlocked) { if (meta.level < TAMER_UNLOCK_LEVEL || meta.coins < TAMER_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Tamer needs LVL ${TAMER_UNLOCK_LEVEL} & ${TAMER_UNLOCK_COINS}c.` })); return; } meta.coins -= TAMER_UNLOCK_COINS; meta.tamerUnlocked = true; }
        if (nextCls === "paladin" && !meta.paladinUnlocked) { if (meta.level < PALADIN_UNLOCK_LEVEL || meta.coins < PALADIN_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Paladin needs LVL ${PALADIN_UNLOCK_LEVEL} & ${PALADIN_UNLOCK_COINS}c.` })); return; } meta.coins -= PALADIN_UNLOCK_COINS; meta.paladinUnlocked = true; }
        if (nextCls === "assassin" && !meta.assassinUnlocked) { if (meta.level < ASSASSIN_UNLOCK_LEVEL || meta.coins < ASSASSIN_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Assassin needs LVL ${ASSASSIN_UNLOCK_LEVEL} & ${ASSASSIN_UNLOCK_COINS}c.` })); return; } meta.coins -= ASSASSIN_UNLOCK_COINS; meta.assassinUnlocked = true; }
        const prev = meta.classId; meta.classId = nextCls;
        meta.petTarget = null;
        if (prev === "paladin" && nextCls !== "paladin") meta.divineBuffUntil = 0;
        if (prev === "assassin" && nextCls !== "assassin") meta.shadowStepUntil = 0;
        if (nextCls !== prev) {
          meta.inventory = stripOldStarterGear(meta.inventory, prev);
          const fresh = makeStarter(nextCls, () => this.nextId());
          for (const st of fresh.inventory) if (meta.inventory.length < MAX_BAG_ITEMS) meta.inventory.push(st);
          meta.equipped = { weapon: fresh.equipped.weapon, armor: fresh.equipped.armor }; cleanupHotbar(meta);
          if (nextCls === "tamer" && Array.isArray(meta.pets) && meta.pets.length > 0) {
            for (let i = 0; i < meta.pets.length; i += 1) {
              const ang = (i / meta.pets.length) * Math.PI * 2;
              meta.pets[i].x = meta.x + 16 + Math.cos(ang) * 34;
              meta.pets[i].y = meta.y + 20 + Math.sin(ang) * 34;
              meta.pets[i].vx = 0;
              meta.pets[i].vy = 0;
            }
          }
        } else ensureClassStarterPresent(meta, () => this.nextId());
        meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
        this.sendInvSync(server, meta); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "buy_item") {
        if (meta.isDead || this.isInDuelAnyStage(meta.clientId)) return;
        if (!isPointInSafeZone(meta.x + 16, meta.y + 20, 40)) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "Stand inside Safe Town to buy items." }));
          return;
        }
        const id = String(msg.itemId || ""), def = ITEM_DEFS[id];
        if (!def || !def.shop) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "Item is not for sale." }));
          return;
        }
        if (def.classReq && def.classReq !== meta.classId) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "This item belongs to a different class." }));
          return;
        }
        if (def.unlockLevel && !isItemUnlockedForMeta(meta, id)) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: `Locked! Reach LVL ${def.unlockLevel} (You are LVL ${meta.level}) to unlock permanently.` }));
          return;
        }
        if ((def.type === "weapon" || def.type === "armor") && meta.inventory.some((it) => it.itemId === id)) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "You already own this item!" }));
          return;
        }
        if (meta.coins < def.price) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: `Need ${def.price} Coins (You have ${meta.coins}).` }));
          return;
        }
        const added = addItemToInventory(meta, id, 1, () => this.nextId(), false);
        if (!added.ok) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: added.reason || "Inventory is full." }));
          return;
        }
        if (def.unlockLevel && !meta.unlockedWeapons.includes(id)) meta.unlockedWeapons.push(id);
        meta.coins = ceilCoins(meta.coins - def.price); if (def.type === "weapon" || def.type === "armor") meta.equipped[def.type] = added.uid;
        meta.maxHp = computePlayerMaxHp(meta); if (def.type === "armor" && def.bonusHp > 0) meta.hp = Math.min(meta.maxHp, meta.hp + def.bonusHp);
        this.sendInvSync(server, meta); server.send(JSON.stringify({ type: "store_result", ok: true, itemId: id, message: "Purchased!" })); return;
      }

      if (msg.type === "use_item") {
        if (meta.isDead) return; const idx = meta.inventory.findIndex((x) => x.uid === String(msg.uid || "")); if (idx === -1) return;
        const e = meta.inventory[idx], d = ITEM_DEFS[e.itemId]; if (!d) return;
        if (d.type === "consumable") {
          if (d.effect === "speed") {
            meta.speedBoostUntil = Math.max(now, meta.speedBoostUntil || 0) + (d.durationMs || SPEED_POTION_DURATION_MS);
            e.qty -= 1; if (e.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); }
            this.sendInvSync(server, meta);
            server.send(JSON.stringify({ type: "speed_boost", until: meta.speedBoostUntil, durationSec: Math.round((meta.speedBoostUntil - now) / 1000) }));
            this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
            return;
          }
          if (d.effect === "invisibility") {
            meta.invisibleUntil = Math.max(now, meta.invisibleUntil || 0) + (d.durationMs || INVIS_POTION_DURATION_MS);
            e.qty -= 1; if (e.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); }
            for (const mob of this.mobs.values()) {
              if (mob.lastHitById === meta.clientId) mob.alertUntil = 0;
              if (mob.noticedInvisibleId === meta.clientId) { mob.noticedInvisibleId = ""; mob.noticedUntil = 0; }
            }
            this.sendInvSync(server, meta);
            server.send(JSON.stringify({ type: "invis_boost", until: meta.invisibleUntil, durationSec: Math.round((meta.invisibleUntil - now) / 1000) }));
            this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
            return;
          }
          if (meta.hp >= meta.maxHp) return; meta.hp = Math.min(meta.maxHp, meta.hp + (d.healAmount || 25)); e.qty -= 1; if (e.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); } this.sendInvSync(server, meta); server.send(JSON.stringify({ type: "potion_used", amount: d.healAmount || 25, hp: meta.hp }));
        } else if (d.classReq === meta.classId) {
          if (d.unlockLevel && !isItemUnlockedForMeta(meta, e.itemId)) {
            server.send(JSON.stringify({ type: "inv_error", message: `Locked! Reach LVL ${d.unlockLevel} to unlock this item.` }));
            return;
          }
          meta.equipped[d.type] = e.uid; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp); this.sendInvSync(server, meta);
        }
        return;
      }

      if (msg.type === "set_hotbar") { const s = Math.floor(Number(msg.slot)); if (s >= 0 && s < HOTBAR_SLOTS) { const u = msg.uid ? String(msg.uid) : null; cleanupHotbar(meta); meta.hotbar[s] = u && meta.inventory.some((x) => x.uid === u) ? u : null; this.sendInvSync(server, meta); } return; }
      if (msg.type === "equip_item") {
        const it = meta.inventory.find((x) => x.uid === String(msg.uid || "")), d = it ? ITEM_DEFS[it.itemId] : null;
        if (it && d && d.classReq === meta.classId) {
          if (d.unlockLevel && !isItemUnlockedForMeta(meta, it.itemId)) {
            server.send(JSON.stringify({ type: "inv_error", message: `Locked! Reach LVL ${d.unlockLevel} to unlock this item.` }));
            return;
          }
          meta.equipped[d.type] = it.uid; meta.maxHp = computePlayerMaxHp(meta); this.sendInvSync(server, meta);
        }
        return;
      }
      if (msg.type === "unequip_slot") { meta.equipped[msg.slot === "armor" ? "armor" : "weapon"] = null; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp); this.sendInvSync(server, meta); return; }
      if (msg.type === "drop_item") { if (this.isInDuelAnyStage(meta.clientId)) return; const idx = meta.inventory.findIndex((x) => x.uid === String(msg.uid || "")); if (idx !== -1) { const [rem] = meta.inventory.splice(idx, 1); if (meta.equipped.weapon === rem.uid) meta.equipped.weapon = null; if (meta.equipped.armor === rem.uid) meta.equipped.armor = null; cleanupHotbar(meta); this.spawnDroppedItem(meta.x + 16, meta.y + 24, rem, meta.clientId, SELF_DROP_IGNORE_MS); this.sendInvSync(server, meta); } return; }
      if (msg.type === "drop_coin") { if (this.isInDuelAnyStage(meta.clientId)) return; const amt = Math.max(1, Math.min(meta.coins, ceilCoins(msg.amount))); meta.coins -= amt; this.spawnCoin(meta.x + 16, meta.y + 24, amt, meta.clientId, SELF_DROP_IGNORE_MS); this.sendInvSync(server, meta); return; }
      if (msg.type === "web_hit") { if ((meta.webHp || 0) > 0) { meta.webHp = Math.max(0, Math.round((meta.webHp - (Number(msg.amount) || 1)) * 10) / 10); try { server.send(JSON.stringify({ type: "web_update", webHp: meta.webHp })); } catch {} } return; }
      if (msg.type === "respawn") { meta.isDead = false; meta.webHp = 0; meta.poisonUntil = 0; meta.invisibleUntil = 0; meta.shadowStepUntil = 0; meta.assassinSkillReadyAt = 0; meta.divineBuffUntil = 0; meta.paladinSkillReadyAt = 0; meta.afkMs = 0; meta.petTarget = null; meta.combatUntil = 0; meta.x = SPAWN_POS.x; meta.y = SPAWN_POS.y; meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp; ensureClassStarterPresent(meta, () => this.nextId()); this.sendInvSync(server, meta); return; }
      if (msg.type === "died") { if (!meta.isDead) this.resolvePlayerDeath(meta, server, String(msg.killerId || ""), now); return; }

      if (msg.type === "state" && !meta.isDead) {
        let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, Number(msg.x) || meta.x));
        let ny = Math.max(WORLD_BOUNDS.minY, Math.min(WORLD_BOUNDS.maxY, Number(msg.y) || meta.y));
        if (this.isActiveDuelist(meta.clientId)) {
          nx = Math.max(ARENA_INNER.minX, Math.min(ARENA_INNER.maxX, nx));
          ny = Math.max(ARENA_INNER.minY, Math.min(ARENA_INNER.maxY, ny));
        }
        meta.x = nx; meta.y = ny;
        meta.vx = Number(msg.vx) || 0; meta.vy = Number(msg.vy) || 0; meta.hp = Math.max(0, Math.min(meta.maxHp, Number(msg.hp) || 0));
        meta.facing = String(msg.facing || "right"); meta.walkPhase = Number(msg.walkPhase) || 0; meta.aimAngle = Number(msg.aimAngle) || 0; meta.swingTimer = Number(msg.swingTimer) || 0; meta.block = Boolean(msg.block);
        this.checkPickups(); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "projectile" && !meta.isDead) {
        const inDuel = this.isActiveDuelist(meta.clientId);
        if (!inDuel && isPointInSafeZone(meta.x + 16, meta.y + 20, 0)) return;
        const ok = new Set(["arrow", "arcane_bolt", "fire_bolt", "water_bolt", "storm_bolt", "tamer_bolt", "holy_wave"]);
        this.broadcast({ type: "projectile", ownerId: meta.clientId, inDuel, kind: ok.has(msg.kind) ? msg.kind : "arrow", x: Number(msg.x) || meta.x, y: Number(msg.y) || meta.y, vx: Number(msg.vx) || 0, vy: Number(msg.vy) || 0, angle: Number(msg.angle) || 0, damage: Math.max(0, Math.min(45, Number(msg.damage) || 3)), damageType: msg.damageType === "magical" ? "magical" : "physical", radius: Number(msg.radius) || 5, splashRadius: Number(msg.splashRadius) || 0, pierceLeft: Math.max(0, Math.min(3, Math.floor(Number(msg.pierceLeft) || 0))), traveled: 0, maxDist: Math.max(20, Math.min(460, Number(msg.maxDist) || 200)), t: now }, server);
        return;
      }

      if (msg.type === "hit" && !meta.isDead) {
        const target = this.findByClientId(String(msg.targetId || ""));
        if (!target || target.meta.isDead) return;
        const isDuelFight = this.isDuelOpponent(meta.clientId, target.meta.clientId);
        if (!isDuelFight) {
          if (isPointInSafeZone(meta.x + 16, meta.y + 20, 0) || isPointInSafeZone(target.meta.x + 16, target.meta.y + 20, 0)) return;
          if (now - meta.joinedAt < SPAWN_SHIELD_MS || now - target.meta.joinedAt < SPAWN_SHIELD_MS) return;
        }
        if (msg.hitKind === "melee" && meta.block) return;
        if (++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const hitId = String(msg.hitId || "").slice(0, 64);
        if (!hitId || meta.seenHits.has(hitId)) return;
        meta.seenHits.add(hitId);
        if (meta.seenHits.size > 200) meta.seenHits.clear();
        if (meta.shadowStepUntil > now) {
          meta.shadowStepUntil = 0;
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        }
        if (!isDuelFight) {
          meta.combatUntil = now + COMBAT_TAG_MS;
          target.meta.combatUntil = now + COMBAT_TAG_MS;
        }
        target.meta.lastAttackerId = meta.clientId;
        target.meta.lastAttackerName = meta.username;
        target.meta.lastAttackerAt = now;
        if (hasActivePets(meta)) {
          meta.petTarget = { kind: "player", id: target.meta.clientId };
          meta.petTargetAt = now;
        }
        try {
          target.sock.send(JSON.stringify({
            type: "hit",
            hitId,
            attackerId: meta.clientId,
            attackerName: meta.username,
            targetId: target.meta.clientId,
            amount: Math.max(0.5, Math.min(45, Number(msg.amount) || 1)),
            damageType: msg.damageType === "magical" ? "magical" : "physical",
            isCrit: Boolean(msg.isCrit),
            inDuel: isDuelFight,
            t: now,
          }));
        } catch {}
        return;
      }

      if (msg.type === "hit_result") {
        const attackerId = String(msg.attackerId || "");
        const finalDmg = Math.max(0, Math.min(45, Number(msg.finalDamage) || 0));
        if (attackerId && attackerId !== meta.clientId && finalDmg > 0) {
          const rec = meta.damageLog.get(attackerId) || { damage: 0, hits: 0, firstHitAt: now, lastHitAt: now };
          rec.damage += finalDmg; rec.hits += 1; rec.lastHitAt = now; meta.damageLog.set(attackerId, rec);
        }
        const attacker = this.findByClientId(attackerId);
        if (!attacker) return;
        try {
          attacker.sock.send(JSON.stringify({
            type: "hit_result",
            hitId: String(msg.hitId || "").slice(0, 64),
            targetId: meta.clientId,
            finalDamage: finalDmg,
            blockedPct: Math.max(0, Math.min(40, Math.round(Number(msg.blockedPct) || 0))),
            dodged: Boolean(msg.dodged),
            isCrit: Boolean(msg.isCrit),
            damageType: msg.damageType === "magical" ? "magical" : "physical",
            x: Number(msg.x) || meta.x,
            y: Number(msg.y) || meta.y,
          }));
        } catch {}
        return;
      }

      if (msg.type === "pet_hit" && !meta.isDead) {
        const owner = this.findByClientId(String(msg.ownerId || ""));
        if (!owner || owner.meta.clientId === meta.clientId || owner.meta.isDead || !hasActivePets(owner.meta)) return;
        const isDuelFight = this.isDuelOpponent(meta.clientId, owner.meta.clientId);
        if (!isDuelFight) {
          if (isPointInSafeZone(meta.x + 16, meta.y + 20, 0) || now - meta.joinedAt < SPAWN_SHIELD_MS) return;
        }
        if (msg.hitKind === "melee" && meta.block) return;
        const petIdx = (owner.meta.pets || []).findIndex((p) => p.id === String(msg.petId || ""));
        if (petIdx === -1) return;
        const pet = owner.meta.pets[petIdx];
        if (!isDuelFight && isPointInSafeZone(pet.x, pet.y, 0)) return;
        if (meta.shadowStepUntil > now) {
          meta.shadowStepUntil = 0;
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        }

        const amt = Math.max(0.5, Math.min(45, Number(msg.amount) || 1));
        pet.hp = Math.max(0, Math.round((pet.hp - amt) * 10) / 10);
        if (!isDuelFight) {
          meta.combatUntil = now + COMBAT_TAG_MS;
          owner.meta.combatUntil = now + COMBAT_TAG_MS;
        }
        if (hasActivePets(meta)) {
          meta.petTarget = { kind: "player", id: owner.meta.clientId };
          meta.petTargetAt = now;
        }
        this.broadcast({
          type: "pet_damaged",
          ownerId: owner.meta.clientId,
          petId: pet.id,
          attackerId: meta.clientId,
          amount: amt,
          isCrit: Boolean(msg.isCrit),
          hp: pet.hp,
          maxHp: pet.maxHp,
          x: Math.round(pet.x),
          y: Math.round(pet.y),
          damageType: msg.damageType === "magical" ? "magical" : "physical",
        });

        if (pet.hp <= 0) {
          const pCfg = MOB_TYPES[pet.typeKey] || MOB_TYPES.slime_E;
          const xpReward = pet.xpValue || pCfg.xpReward || 10;
          const deadLabel = pet.label;
          owner.meta.pets.splice(petIdx, 1);
          this.sendInvSync(owner.sock, owner.meta);
          if (!isDuelFight) {
            try { owner.sock.send(JSON.stringify({ type: "pet_died", label: deadLabel })); } catch {}
            this.grantXpToMeta(meta, xpReward, server);
            this.sendInvSync(server, meta);
            try { server.send(JSON.stringify({ type: "pet_kill_reward", label: deadLabel, xpGained: xpReward })); } catch {}
          }
        } else {
          this.sendInvSync(owner.sock, owner.meta);
        }
        return;
      }

      if (msg.type === "mob_hit" && !meta.isDead && !this.isActiveDuelist(meta.clientId) && !isPointInSafeZone(meta.x + 16, meta.y + 20, 0)) {
        const mob = this.mobs.get(String(msg.mobId || "")); if (!mob?.alive) return;
        const amt = Math.max(0.5, Math.min(45, Number(msg.amount) || 1));
        if (meta.shadowStepUntil > now) {
          meta.shadowStepUntil = 0;
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        }
        mob.hp = Math.max(0, Math.round((mob.hp - amt) * 10) / 10);
        mob.aggro = true;
        mob.lastHitById = meta.clientId;
        mob.lastHitAt = now;
        mob.alertUntil = now + 8000;
        mob.alertX = meta.x + 16;
        mob.alertY = meta.y + 20;
        if (isMetaStealthed(meta, now)) {
          mob.noticedInvisibleId = meta.clientId;
          mob.noticedUntil = now + 5000;
        }
        meta.combatUntil = now + COMBAT_TAG_MS;
        if (hasActivePets(meta) && mob.hp > 0) {
          meta.petTarget = { kind: "mob", id: mob.id, epoch: mob.spawnEpoch };
          meta.petTargetAt = now;
        }
        this.broadcast({ type: "mob_damaged", mobId: mob.id, attackerId: meta.clientId, amount: amt, isCrit: Boolean(msg.isCrit), hp: mob.hp, damageType: msg.damageType === "magical" ? "magical" : "physical" });
        if (mob.hp <= 0) {
          const cfg = MOB_TYPES[mob.typeKey]; mob.alive = false; mob.vx = 0; mob.vy = 0; mob.aggro = false; mob.respawnAt = now + MOB_RESPAWN_MS;
          if (meta.petTarget?.kind === "mob" && meta.petTarget.id === mob.id) meta.petTarget = null;
          this.broadcast({ type: "mob_killed", mobId: mob.id, killerId: meta.clientId });
          this.tryTameMob(meta, server, mob, cfg, now);
          this.spawnCoin(mob.x, mob.y, cfg.coinDrop); this.grantXpToMeta(meta, cfg.xpReward, server);
          this.sendInvSync(server, meta);
          ensureQuestSlot(meta, now);
          if (meta.activeQuest) { const qd = QUEST_DEFS[meta.activeQuest.id]; if (qd && qd.targetType === mob.typeKey && meta.activeQuest.progress < qd.targetCount) { meta.activeQuest.progress += 1; this.sendQuestSync(server, meta, now); } }
          try { server.send(JSON.stringify({ type: "mob_kill_reward", mobId: mob.id, xpGained: cfg.xpReward })); } catch {}
        }
      }
    });

    server.addEventListener("close", () => this.cleanupSocket(server));
    server.addEventListener("error", () => this.cleanupSocket(server));
    return new Response(null, { status: 101, webSocket: client });
  }
}
