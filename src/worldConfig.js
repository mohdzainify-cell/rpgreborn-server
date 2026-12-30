export const SERVER_VERSION = "v12.0";

export const RATE_WINDOW_MS = 1000;
export const MAX_MSGS_PER_SEC = 70;
export const MAX_ATTACKS_PER_SEC = 10;
export const SPAWN_SHIELD_MS = 3000;
export const COMBAT_TAG_MS = 15000;
export const QUEST_REFRESH_MS = 20 * 60 * 1000;
export const AFK_COIN_INTERVAL_MS = 60 * 1000;
export const AFK_COIN_REWARD = 3;
export const DUEL_COUNTDOWN_MS = 3000;
export const DUEL_LOBBY_TIMEOUT_MS = 60 * 1000;
export const DUEL_REQUEUE_COOLDOWN_MS = 4000;
export const ARENA_SHRINK_INTERVAL_MS = 60 * 1000;
export const ARENA_SHRINK_STEP = 58;
export const PET_TARGET_TIMEOUT_MS = 20000;
export const MOB_TICK_MS = 100;
export const MOB_RESPAWN_MS = 9500;
export const MOB_REGEN_MS = 5000;
export const SPIDER_WEB_RANGE = 88;
export const WITCH_HEAL_COOLDOWN_MS = 14000;
export const WITCH_POISON_COOLDOWN_MS = 10500;
export const WITCH_BOLT_COOLDOWN_MS = 2900;
export const DROP_EXPIRE_MS = 60000;
export const SELF_DROP_IGNORE_MS = 2200;
export const PICKUP_DIST = 30;
export const MAX_BAG_ITEMS = 32;
export const HOTBAR_SLOTS = 5;
export const MAX_PETS = 5;
export const POTION_MAX_STACK = 3;
export const POTION_HEAL_AMOUNT = 25;
export const SPEED_POTION_MULT = 1.35;
export const SPEED_POTION_DURATION_MS = 45000;
export const INVIS_POTION_DURATION_MS = 30000;
export const STEALTH_SCAN_INTERVAL_MS = 750;

// Economy & Trading safeguards
export const TRADE_REQUEST_COOLDOWN_MS = 4000;
export const DAILY_COIN_TRADE_LIMIT = 25000;
export const MARKETPLACE_FEE_PCT = 0.05;
export const MAX_STALL_ITEMS = 5;

// Class Unlock & Skill Timings
export const ARCHER_UNLOCK_LEVEL = 2;
export const ARCHER_UNLOCK_COINS = 25;
export const WIZARD_UNLOCK_LEVEL = 5;
export const WIZARD_UNLOCK_COINS = 100;
export const TAMER_UNLOCK_LEVEL = 10;
export const TAMER_UNLOCK_COINS = 1000;
export const PALADIN_UNLOCK_LEVEL = 15;
export const PALADIN_UNLOCK_COINS = 1500;
export const PALADIN_SKILL_COOLDOWN_MS = 30000;
export const PALADIN_BUFF_DURATION_MS = 6000;
export const PALADIN_HEAL_PCT = 0.30;
export const ASSASSIN_UNLOCK_LEVEL = 20;
export const ASSASSIN_UNLOCK_COINS = 2500;
export const ASSASSIN_SKILL_COOLDOWN_MS = 18000;
export const ASSASSIN_STEALTH_DURATION_MS = 5000;

// Server Capacity
export const MAX_PLAYERS_PER_SERVER = 40;
export const BALANCE_THRESHOLD = 25;
export const BASE_SERVERS = ["server-1", "server-2", "server-3", "server-4", "server-5"];
export const TEMP_SERVERS = ["server-6", "server-7", "server-8", "server-9", "server-10"];

// --- Expanded World Geometry (Mainland + 5 Bridges + 5 Lost Regions) ---
export const WORLD_W = 14000;
export const WORLD_H = 10000;
export const WORLD_BOUNDS = { minX: 64, maxX: WORLD_W - 96, minY: 64, maxY: WORLD_H - 104 };

export const MAINLAND_OFFSET_X = 3200;
export const MAINLAND_OFFSET_Y = 2500;
export const MAINLAND_RECT = { x: 3200, y: 2500, w: 7600, h: 5000 };

export const TOWN_CENTER = { x: 3800 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y };
export const SAFE_ZONE = { x: 2960 + MAINLAND_OFFSET_X, y: 2040 + MAINLAND_OFFSET_Y, w: 1680, h: 920 };
export const ARENA_ZONE = { x: 3040 + MAINLAND_OFFSET_X, y: 2170 + MAINLAND_OFFSET_Y, w: 620, h: 620 };
export const ARENA_INNER = {
  minX: ARENA_ZONE.x + 20,
  maxX: ARENA_ZONE.x + ARENA_ZONE.w - 52,
  minY: ARENA_ZONE.y + 20,
  maxY: ARENA_ZONE.y + ARENA_ZONE.h - 60,
};
export const ARENA_BASE_SAFE = {
  minX: ARENA_ZONE.x + 18,
  maxX: ARENA_ZONE.x + ARENA_ZONE.w - 18,
  minY: ARENA_ZONE.y + 18,
  maxY: ARENA_ZONE.y + ARENA_ZONE.h - 18,
};
export const ARENA_SPAWN_P1 = { x: ARENA_ZONE.x + 100, y: ARENA_ZONE.y + 290 };
export const ARENA_SPAWN_P2 = { x: ARENA_ZONE.x + ARENA_ZONE.w - 132, y: ARENA_ZONE.y + 290 };
export const DUEL_BOX = { x: 3678 + MAINLAND_OFFSET_X, y: 2450 + MAINLAND_OFFSET_Y, w: 84, h: 100 };
export const DUEL_EXIT_P1 = { x: 3786 + MAINLAND_OFFSET_X, y: 2478 + MAINLAND_OFFSET_Y };
export const DUEL_EXIT_P2 = { x: 3840 + MAINLAND_OFFSET_X, y: 2478 + MAINLAND_OFFSET_Y };
export const AFK_ZONE = { x: 4512 + MAINLAND_OFFSET_X, y: 2064 + MAINLAND_OFFSET_Y, w: 104, h: 82 };
export const SPAWN_POS = { x: 3984 + MAINLAND_OFFSET_X, y: 2556 + MAINLAND_OFFSET_Y };

// --- 5 Bridges Replacing the Old Stone Wall Border ---
export const BRIDGES = [
  { id: "bridge_highlands", regionId: "shattered_highlands", name: "Highland Stone Bridge", x: 2900, y: 4880, w: 340, h: 240, dir: "horizontal", color: "#f97316" },
  { id: "bridge_venomwood", regionId: "venomwood", name: "Venomwood Vine Bridge", x: 8780, y: 2220, w: 240, h: 320, dir: "vertical", color: "#22c55e" },
  { id: "bridge_mire", regionId: "hollow_mire", name: "Hollow Mire Timber Bridge", x: 5000, y: 7460, w: 240, h: 320, dir: "vertical", color: "#a855f7" },
  { id: "bridge_frozen", regionId: "frozen_kingdom", name: "Glacial Ice Bridge", x: 5000, y: 2220, w: 240, h: 320, dir: "vertical", color: "#38bdf8" },
  { id: "bridge_ashen", regionId: "ashen_wastes", name: "Obsidian Lava Bridge", x: 10760, y: 4880, w: 340, h: 240, dir: "horizontal", color: "#ef4444" },
];

// --- Strictly 5 Lost Regions (With Anti-Skip Gates, Objectives & Hazards) ---
export const REGIONS = {
  shattered_highlands: {
    id: "shattered_highlands",
    name: "The Shattered Highlands",
    tier: 1,
    hazard: "falling_rocks",
    bounds: [{ x: 160, y: 2600, w: 2780, h: 4800 }],
    guardianId: "guardian_stone_golem",
    gemId: "ancient_core",
    gate: { x: 930, y: 4440, w: 36, h: 1120, axis: "vertical", blockSide: "west" },
    arena: { x: 220, y: 4500, w: 700, h: 1000, spawnX: 540, spawnY: 5000 },
    objectives: [
      { id: "sh_tower_1", kind: "watchtower", label: "North Watchtower", x: 2080, y: 3420, eliteType: "ancient_sentinel", supportTypes: ["rockling", "rockling", "crystal_beetle", "ruin_archer"] },
      { id: "sh_tower_2", kind: "watchtower", label: "Central Watchtower", x: 1620, y: 5000, eliteType: "ancient_sentinel", supportTypes: ["stone_brute", "crystal_beetle", "ruin_archer", "rockling"] },
      { id: "sh_tower_3", kind: "watchtower", label: "South Watchtower", x: 2080, y: 6580, eliteType: "ancient_sentinel", supportTypes: ["stone_brute", "stone_brute", "ruin_archer", "crystal_beetle"] },
    ],
  },
  venomwood: {
    id: "venomwood",
    name: "The Venomwood",
    tier: 2,
    hazard: "poison_pools",
    bounds: [{ x: 7200, y: 160, w: 6640, h: 2100 }],
    guardianId: "guardian_venomfang",
    gemId: "venom_core",
    gate: { x: 12440, y: 180, w: 36, h: 2060, axis: "vertical", blockSide: "east" },
    arena: { x: 12520, y: 480, w: 1240, h: 1440, spawnX: 13160, spawnY: 1200 },
    objectives: [
      { id: "vw_nest_1", kind: "web_nest", label: "Western Web Nest", x: 8300, y: 1120, eliteType: "brood_spider", supportTypes: ["venomling", "venomling", "web_crawler", "toxic_shroom"] },
      { id: "vw_nest_2", kind: "web_nest", label: "Canopy Web Nest", x: 10050, y: 780, eliteType: "brood_spider", supportTypes: ["web_crawler", "toxic_shroom", "venomling", "brood_spider"] },
      { id: "vw_nest_3", kind: "web_nest", label: "Matriarch Web Core", x: 11650, y: 1360, eliteType: "web_matriarch", supportTypes: ["brood_spider", "toxic_shroom", "web_crawler", "venomling"] },
    ],
  },
  hollow_mire: {
    id: "hollow_mire",
    name: "The Hollow Mire",
    tier: 3,
    hazard: "magical_fog",
    bounds: [{ x: 160, y: 7740, w: 6640, h: 2100 }],
    guardianId: "guardian_marsh_witch",
    gemId: "cursed_essence",
    gate: { x: 1560, y: 7760, w: 36, h: 2060, axis: "vertical", blockSide: "west" },
    arena: { x: 240, y: 8060, w: 1280, h: 1440, spawnX: 840, spawnY: 8800 },
    objectives: [
      { id: "hm_shrine_1", kind: "cursed_shrine", label: "East Village Shrine", x: 5650, y: 8780, eliteType: "forgotten_warden", supportTypes: ["mire_slime", "cursed_villager", "shadow_hound"] },
      { id: "hm_shrine_2", kind: "cursed_shrine", label: "Sunken Shrine", x: 4450, y: 8260, eliteType: "forgotten_warden", supportTypes: ["cursed_villager", "hex_caster", "shadow_hound"] },
      { id: "hm_shrine_3", kind: "cursed_shrine", label: "Mistwatch Shrine", x: 3350, y: 9240, eliteType: "forgotten_warden", supportTypes: ["mire_slime", "hex_caster", "hex_caster", "shadow_hound"] },
      { id: "hm_shrine_4", kind: "cursed_shrine", label: "Outer Coven Shrine", x: 2280, y: 8680, eliteType: "forgotten_warden", supportTypes: ["hex_caster", "shadow_hound", "cursed_villager", "mire_slime"] },
    ],
  },
  frozen_kingdom: {
    id: "frozen_kingdom",
    name: "The Frozen Kingdom",
    tier: 4,
    hazard: "slippery_ice",
    bounds: [{ x: 160, y: 160, w: 6640, h: 2100 }],
    guardianId: "guardian_forgotten_knight",
    gemId: "frost_shard",
    gate: { x: 1560, y: 180, w: 36, h: 2060, axis: "vertical", blockSide: "west" },
    arena: { x: 240, y: 480, w: 1280, h: 1440, spawnX: 840, spawnY: 1200 },
    objectives: [
      { id: "fk_gate_1", kind: "frozen_gate", label: "First Ice Gate", x: 5400, y: 1180, sequential: true, eliteType: "royal_guardian", supportTypes: ["frost_wolf", "frost_wolf", "ice_soldier", "frost_mage"] },
      { id: "fk_gate_2", kind: "frozen_gate", label: "Second Citadel Gate", x: 3900, y: 1180, sequential: true, eliteType: "royal_guardian", supportTypes: ["ice_soldier", "frost_mage", "frozen_knight", "frost_wolf"] },
      { id: "fk_gate_3", kind: "frozen_gate", label: "Royal Castle Gate", x: 2400, y: 1180, sequential: true, eliteType: "royal_guardian", supportTypes: ["frozen_knight", "frozen_knight", "frost_mage", "ice_soldier"] },
    ],
  },
  ashen_wastes: {
    id: "ashen_wastes",
    name: "The Ashen Wastes",
    tier: 5,
    hazard: "heat_zones",
    bounds: [
      { x: 11060, y: 2600, w: 2780, h: 5180 },
      { x: 7200, y: 7740, w: 6640, h: 2100 },
    ],
    guardianId: "guardian_marsh_devourer",
    gemId: "primordial_heart",
    gate: { x: 11080, y: 7940, w: 2720, h: 36, axis: "horizontal", blockSide: "south" },
    arena: { x: 11240, y: 8060, w: 2400, h: 1580, spawnX: 12450, spawnY: 8860 },
    objectives: [
      { id: "aw_obelisk_1", kind: "corrupted_obelisk", label: "North Ash Obelisk", x: 12050, y: 5520, eliteType: "abyssal_knight", supportTypes: ["ashling", "ashling", "cinder_wolf", "flame_cultist"] },
      { id: "aw_obelisk_2", kind: "corrupted_obelisk", label: "Caldera Rim Obelisk", x: 12950, y: 6680, eliteType: "abyssal_knight", supportTypes: ["cinder_wolf", "corrupted_brute", "flame_cultist", "ashling"] },
      { id: "aw_obelisk_3", kind: "corrupted_obelisk", label: "West Lava Obelisk", x: 8650, y: 8780, eliteType: "abyssal_knight", supportTypes: ["corrupted_brute", "flame_cultist", "flame_cultist", "cinder_wolf"] },
      { id: "aw_obelisk_4", kind: "corrupted_obelisk", label: "Devourer Gate Obelisk", x: 10350, y: 8650, eliteType: "abyssal_knight", supportTypes: ["corrupted_brute", "corrupted_brute", "flame_cultist", "ashling"] },
    ],
  },
};

// --- The Forgotten Sanctum Altar & The Hollow Throne (Beyond Ashen Wastes — Sealed until 5 Gems Placed) ---
export const ANCIENT_SEAL_ALTAR = {
  x: 12440,
  y: 4480,
  interactRadius: 115,
  gemOrder: ["ancient_core", "venom_core", "cursed_essence", "frost_shard", "primordial_heart"],
};

export const HOLLOW_THRONE = {
  gate: { x: 11080, y: 4220, w: 2740, h: 38, axis: "horizontal", blockSide: "north" },
  arena: { x: 11220, y: 2700, w: 2440, h: 1480, cx: 12440, cy: 3440, radius: 660 },
  portal: { x: 12440, y: 2820, radius: 68 },
};

// --- Mainland Obstacles & Fixed Spots ---
const BASE_OBSTACLES = [
  { x: 3040, y: 2170, w: 620, h: 620, isArena: true },
  { x: 4170, y: 2295, w: 96, h: 68 }, { x: 4370, y: 2295, w: 96, h: 68 },
  { x: 4270, y: 2645, w: 96, h: 64 }, { x: 3860, y: 2645, w: 84, h: 42 },
  { x: 3014, y: 2124, w: 28, h: 18 }, { x: 3014, y: 2894, w: 28, h: 18 },
  { x: 4074, y: 2138, w: 28, h: 18 }, { x: 4524, y: 2888, w: 28, h: 18 },
  { x: 4728, y: 2504, w: 16, h: 16 },
  { x: 1844, y: 1312, w: 28, h: 18 }, { x: 2544, y: 1272, w: 28, h: 18 },
  { x: 3424, y: 1232, w: 28, h: 18 }, { x: 4264, y: 1262, w: 28, h: 18 },
  { x: 5164, y: 1332, w: 28, h: 18 }, { x: 5864, y: 1392, w: 28, h: 18 },
  { x: 1884, y: 2152, w: 28, h: 18 }, { x: 2524, y: 2092, w: 28, h: 18 },
  { x: 5144, y: 2072, w: 28, h: 18 }, { x: 5764, y: 2432, w: 28, h: 18 },
  { x: 1804, y: 3152, w: 28, h: 18 }, { x: 2584, y: 3232, w: 28, h: 18 },
  { x: 5104, y: 3252, w: 28, h: 18 }, { x: 5824, y: 3292, w: 28, h: 18 },
  { x: 3424, y: 3652, w: 28, h: 18 }, { x: 4324, y: 3692, w: 28, h: 18 },
  { x: 1180, y: 980, w: 32, h: 24 }, { x: 1740, y: 840, w: 32, h: 24 },
  { x: 5860, y: 880, w: 32, h: 24 }, { x: 6360, y: 1140, w: 32, h: 24 },
  { x: 1140, y: 3840, w: 32, h: 24 }, { x: 1780, y: 4040, w: 32, h: 24 },
  { x: 5840, y: 4000, w: 32, h: 24 }, { x: 6320, y: 3760, w: 32, h: 24 },
  { x: 2665, y: 2299, w: 24, h: 12 }, { x: 4926, y: 2260, w: 26, h: 12 },
  { x: 3925, y: 1699, w: 24, h: 12 }, { x: 3686, y: 3320, w: 26, h: 12 },
];

export const SOLID_OBSTACLES = BASE_OBSTACLES.map((o) => ({ ...o, x: o.x + MAINLAND_OFFSET_X, y: o.y + MAINLAND_OFFSET_Y }));
export const GATE_SLIME_SPOTS = [
  { x: 4820 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y }, { x: 2780 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y },
  { x: 3800 + MAINLAND_OFFSET_X, y: 1860 + MAINLAND_OFFSET_Y }, { x: 3800 + MAINLAND_OFFSET_X, y: 3140 + MAINLAND_OFFSET_Y },
];
export const RUIN_GOLEM_SPOTS = [
  { x: 2040 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y }, { x: 5560 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y },
  { x: 3800 + MAINLAND_OFFSET_X, y: 1120 + MAINLAND_OFFSET_Y }, { x: 3800 + MAINLAND_OFFSET_X, y: 3880 + MAINLAND_OFFSET_Y },
];
export const OUTER_GOLEM_D_SPOTS = [
  { x: 1520 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y }, { x: 6080 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y },
  { x: 3800 + MAINLAND_OFFSET_X, y: 640 + MAINLAND_OFFSET_Y }, { x: 3800 + MAINLAND_OFFSET_X, y: 4360 + MAINLAND_OFFSET_Y },
];
export const MARSH_WITCH_SPOTS = [
  { x: 1160 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y }, { x: 6440 + MAINLAND_OFFSET_X, y: 2500 + MAINLAND_OFFSET_Y },
  { x: 3800 + MAINLAND_OFFSET_X, y: 420 + MAINLAND_OFFSET_Y }, { x: 3800 + MAINLAND_OFFSET_X, y: 4580 + MAINLAND_OFFSET_Y },
];

export const CLASSES = {
  basic_swordsman: { starterWeapon: "wooden_sword", starterArmor: "swordsman_leather" },
  archer: { starterWeapon: "wooden_bow", starterArmor: "archer_leather" },
  wizard: { starterWeapon: "oak_staff", starterArmor: "apprentice_robe" },
  tamer: { starterWeapon: "basic_tamer_staff", starterArmor: "beast_hide" },
  paladin: { starterWeapon: "initiate_mace", starterArmor: "paladin_mail" },
  assassin: { starterWeapon: "iron_daggers", starterArmor: "shadow_garb" },
};

export const HIGHER_MOB_TYPES = new Set([
  "slime_C", "spider_D", "golem_E", "slime_B", "spider_C", "golem_D", "witch_E",
  "stone_brute", "ancient_sentinel", "brood_spider", "web_matriarch",
  "hex_caster", "forgotten_warden", "frozen_knight", "royal_guardian",
  "corrupted_brute", "flame_cultist", "abyssal_knight",
]);

export const BASE_TAME_CHANCE = {
  slime_E: 0.50, slime_D: 0.34, spider_E: 0.30, slime_C: 0.24, spider_D: 0.22,
  golem_E: 0.20, witch_E: 0.18, slime_B: 0.15, spider_C: 0.14, golem_D: 0.12,
  rockling: 0.26, crystal_beetle: 0.20, ruin_archer: 0.18, stone_brute: 0.13,
  venomling: 0.26, web_crawler: 0.20, toxic_shroom: 0.18, brood_spider: 0.13,
  mire_slime: 0.24, cursed_villager: 0.20, shadow_hound: 0.18, hex_caster: 0.14,
  frost_wolf: 0.22, ice_soldier: 0.18, frost_mage: 0.16, frozen_knight: 0.11,
  ashling: 0.22, cinder_wolf: 0.18, flame_cultist: 0.15, corrupted_brute: 0.11,
};

// --- Complete Item Definitions (With Rarity & Tradability) ---
// NOTE: Traded weapons/armor are equippable by the right class regardless of player level!
export const ITEM_DEFS = {
  // Swordsman Weapons
  wooden_sword: { type: "weapon", classReq: "basic_swordsman", rarity: "common", tradable: false },
  stone_sword: { type: "weapon", classReq: "basic_swordsman", rarity: "common", tradable: true, price: 20, shop: "weapon_shop", unlockLevel: 2 },
  iron_sword: { type: "weapon", classReq: "basic_swordsman", rarity: "uncommon", tradable: true, price: 35, shop: "weapon_shop", unlockLevel: 3 },
  obsidian_blade: { type: "weapon", classReq: "basic_swordsman", rarity: "rare", tradable: true, price: 75, shop: "weapon_shop", unlockLevel: 4 },
  // Archer Weapons
  wooden_bow: { type: "weapon", classReq: "archer", rarity: "common", tradable: false },
  reinforced_bow: { type: "weapon", classReq: "archer", rarity: "common", tradable: true, price: 20, shop: "weapon_shop", unlockLevel: 3 },
  shredder_bow: { type: "weapon", classReq: "archer", rarity: "uncommon", tradable: true, price: 45, shop: "weapon_shop", pierceCount: 1, unlockLevel: 4 },
  viper_longbow: { type: "weapon", classReq: "archer", rarity: "rare", tradable: true, price: 75, shop: "weapon_shop", pierceCount: 2, unlockLevel: 5 },
  // Wizard Weapons
  oak_staff: { type: "weapon", classReq: "wizard", rarity: "common", tradable: false, element: "arcane" },
  ember_staff: { type: "weapon", classReq: "wizard", rarity: "uncommon", tradable: true, element: "fire", price: 25, shop: "weapon_shop", unlockLevel: 6 },
  tide_staff: { type: "weapon", classReq: "wizard", rarity: "rare", tradable: true, element: "water", price: 45, shop: "weapon_shop", unlockLevel: 7 },
  storm_staff: { type: "weapon", classReq: "wizard", rarity: "epic", tradable: true, element: "lightning", price: 75, shop: "weapon_shop", unlockLevel: 8 },
  // Tamer Weapons
  basic_tamer_staff: { type: "weapon", classReq: "tamer", rarity: "common", tradable: false, tameBonus: 0.0 },
  beastmaster_staff: { type: "weapon", classReq: "tamer", rarity: "uncommon", tradable: true, tameBonus: 0.18, price: 180, shop: "weapon_shop", unlockLevel: 11 },
  mythic_tamer_staff: { type: "weapon", classReq: "tamer", rarity: "rare", tradable: true, tameBonus: 0.35, price: 400, shop: "weapon_shop", unlockLevel: 12 },
  sovereign_staff: { type: "weapon", classReq: "tamer", rarity: "epic", tradable: true, tameBonus: 0.50, price: 650, shop: "weapon_shop", unlockLevel: 13 },
  // Paladin Weapons
  initiate_mace: { type: "weapon", classReq: "paladin", rarity: "common", tradable: false, element: "holy" },
  consecrated_blade: { type: "weapon", classReq: "paladin", rarity: "uncommon", tradable: true, element: "holy", price: 220, shop: "weapon_shop", unlockLevel: 16 },
  radiant_hammer: { type: "weapon", classReq: "paladin", rarity: "rare", tradable: true, element: "holy", price: 460, shop: "weapon_shop", unlockLevel: 17 },
  seraphim_greatsword: { type: "weapon", classReq: "paladin", rarity: "epic", tradable: true, element: "holy", price: 750, shop: "weapon_shop", unlockLevel: 18 },
  // Assassin Weapons
  iron_daggers: { type: "weapon", classReq: "assassin", rarity: "common", tradable: false },
  venom_fangs: { type: "weapon", classReq: "assassin", rarity: "uncommon", tradable: true, price: 320, shop: "weapon_shop", unlockLevel: 21 },
  nightblade_daggers: { type: "weapon", classReq: "assassin", rarity: "rare", tradable: true, price: 580, shop: "weapon_shop", unlockLevel: 22 },
  eclipse_twins: { type: "weapon", classReq: "assassin", rarity: "epic", tradable: true, price: 920, shop: "weapon_shop", unlockLevel: 23 },

  // Legendary Primordial King Boss Drops (Tradable Legendaries, usable by matching class / all classes)
  kings_blade: { type: "weapon", classReq: null, rarity: "legendary", tradable: true, element: "primordial" },
  primordial_staff: { type: "weapon", classReq: null, rarity: "legendary", tradable: true, element: "primordial", tameBonus: 0.55 },
  ancient_kings_armour: { type: "armor", classReq: null, rarity: "legendary", tradable: true, bonusHp: 140, speedMult: 1.12 },
  primordial_crown: { type: "armor", classReq: null, rarity: "legendary", tradable: true, bonusHp: 110, speedMult: 1.20 },

  // Starter Armors
  swordsman_leather: { type: "armor", classReq: "basic_swordsman", rarity: "common", tradable: false, bonusHp: 0, speedMult: 1 },
  archer_leather: { type: "armor", classReq: "archer", rarity: "common", tradable: false, bonusHp: 0, speedMult: 1 },
  apprentice_robe: { type: "armor", classReq: "wizard", rarity: "common", tradable: false, bonusHp: 0, speedMult: 1 },
  beast_hide: { type: "armor", classReq: "tamer", rarity: "common", tradable: false, bonusHp: 10, speedMult: 1 },
  paladin_mail: { type: "armor", classReq: "paladin", rarity: "common", tradable: false, bonusHp: 30, speedMult: 1 },
  shadow_garb: { type: "armor", classReq: "assassin", rarity: "common", tradable: false, bonusHp: 0, speedMult: 1.05 },

  // Shop Armors
  chainmail_vest: { type: "armor", classReq: "basic_swordsman", rarity: "common", tradable: true, price: 35, shop: "armoury", unlockLevel: 2, bonusHp: 0, speedMult: 1 },
  knight_plate: { type: "armor", classReq: "basic_swordsman", rarity: "uncommon", tradable: true, price: 65, shop: "armoury", unlockLevel: 3, bonusHp: 20, speedMult: 1 },
  dragonscale_plate: { type: "armor", classReq: "basic_swordsman", rarity: "rare", tradable: true, price: 120, shop: "armoury", unlockLevel: 4, bonusHp: 40, speedMult: 1 },
  scout_tunic: { type: "armor", classReq: "archer", rarity: "common", tradable: true, price: 35, shop: "armoury", unlockLevel: 3, bonusHp: 0, speedMult: 1.12 },
  windstrider_cloak: { type: "armor", classReq: "archer", rarity: "uncommon", tradable: true, price: 65, shop: "armoury", unlockLevel: 4, bonusHp: 0, speedMult: 1.22 },
  shadowleaf_mantle: { type: "armor", classReq: "archer", rarity: "rare", tradable: true, price: 120, shop: "armoury", unlockLevel: 5, bonusHp: 0, speedMult: 1.28 },
  scholar_mantle: { type: "armor", classReq: "wizard", rarity: "uncommon", tradable: true, price: 35, shop: "armoury", unlockLevel: 6, bonusHp: 10, speedMult: 1 },
  archmage_vestment: { type: "armor", classReq: "wizard", rarity: "rare", tradable: true, price: 65, shop: "armoury", unlockLevel: 7, bonusHp: 25, speedMult: 1 },
  celestial_robe: { type: "armor", classReq: "wizard", rarity: "epic", tradable: true, price: 120, shop: "armoury", unlockLevel: 8, bonusHp: 40, speedMult: 1 },
  stalker_hide: { type: "armor", classReq: "tamer", rarity: "uncommon", tradable: true, price: 55, shop: "armoury", unlockLevel: 11, bonusHp: 20, speedMult: 1.05 },
  alpha_harness: { type: "armor", classReq: "tamer", rarity: "rare", tradable: true, price: 95, shop: "armoury", unlockLevel: 12, bonusHp: 30, speedMult: 1.10 },
  overlord_regalia: { type: "armor", classReq: "tamer", rarity: "epic", tradable: true, price: 180, shop: "armoury", unlockLevel: 13, bonusHp: 45, speedMult: 1.15 },
  templar_cuirass: { type: "armor", classReq: "paladin", rarity: "uncommon", tradable: true, price: 80, shop: "armoury", unlockLevel: 16, bonusHp: 45, speedMult: 1 },
  crusader_aegis: { type: "armor", classReq: "paladin", rarity: "rare", tradable: true, price: 140, shop: "armoury", unlockLevel: 17, bonusHp: 60, speedMult: 1 },
  seraph_plate: { type: "armor", classReq: "paladin", rarity: "epic", tradable: true, price: 240, shop: "armoury", unlockLevel: 18, bonusHp: 80, speedMult: 1 },
  nightstalker_wrap: { type: "armor", classReq: "assassin", rarity: "uncommon", tradable: true, price: 110, shop: "armoury", unlockLevel: 21, bonusHp: 15, speedMult: 1.10 },
  phantom_shroud: { type: "armor", classReq: "assassin", rarity: "rare", tradable: true, price: 190, shop: "armoury", unlockLevel: 22, bonusHp: 25, speedMult: 1.16 },
  void_cloak: { type: "armor", classReq: "assassin", rarity: "epic", tradable: true, price: 310, shop: "armoury", unlockLevel: 23, bonusHp: 40, speedMult: 1.22 },

  // Consumables
  health_potion: { type: "consumable", effect: "heal", classReq: null, rarity: "common", tradable: true, price: 30, shop: "potion_shop", maxStack: POTION_MAX_STACK, healAmount: POTION_HEAL_AMOUNT },
  speed_potion: { type: "consumable", effect: "speed", classReq: null, rarity: "uncommon", tradable: true, price: 50, shop: "potion_shop", unlockLevel: 3, maxStack: POTION_MAX_STACK, speedMult: SPEED_POTION_MULT, durationMs: SPEED_POTION_DURATION_MS },
  invisibility_potion: { type: "consumable", effect: "invisibility", classReq: null, rarity: "rare", tradable: true, price: 100, shop: "potion_shop", unlockLevel: 5, maxStack: POTION_MAX_STACK, durationMs: INVIS_POTION_DURATION_MS },

  // 5 Guardian Gems (Character-Bound / Untradable — must earn from Guardians!)
  ancient_core: { type: "gem", classReq: null, rarity: "mythic", tradable: false, maxStack: 1 },
  venom_core: { type: "gem", classReq: null, rarity: "mythic", tradable: false, maxStack: 1 },
  cursed_essence: { type: "gem", classReq: null, rarity: "mythic", tradable: false, maxStack: 1 },
  frost_shard: { type: "gem", classReq: null, rarity: "mythic", tradable: false, maxStack: 1 },
  primordial_heart: { type: "gem", classReq: null, rarity: "mythic", tradable: false, maxStack: 1 },
  primordial_core: { type: "quest", classReq: null, rarity: "mythic", tradable: false, maxStack: 1 },

  // 5 Tradable Biome Guardian Special Drops / Crafting Materials
  ancient_fragment: { type: "material", classReq: null, rarity: "epic", tradable: true, maxStack: 20 },
  venom_gland: { type: "material", classReq: null, rarity: "epic", tradable: true, maxStack: 20 },
  cursed_relic: { type: "material", classReq: null, rarity: "epic", tradable: true, maxStack: 20 },
  ancient_armour_shard: { type: "material", classReq: null, rarity: "epic", tradable: true, maxStack: 20 },
  summoning_fragment: { type: "material", classReq: null, rarity: "legendary", tradable: true, maxStack: 20 },
};

// --- All Mob Types (10 Mainland + 25 Biome Mobs with Abilities usable by Tamer Pets too!) ---
export const MOB_TYPES = {
  // Mainland Mobs
  slime_E: { kind: "slime", tier: "E", label: "[E] Slime", maxHp: 25, damage: 3, xpReward: 10, coinDrop: 1, speed: 42, aggroRadius: 180, attackRange: 38, attackCooldownMs: 1400, radius: 13, minSafeZoneDist: 40 },
  slime_D: { kind: "slime", tier: "D", label: "[D] Slime", maxHp: 55, damage: 6, xpReward: 26, coinDrop: 3, speed: 52, aggroRadius: 215, attackRange: 40, attackCooldownMs: 1300, radius: 16, minSafeZoneDist: 220 },
  slime_C: { kind: "slime", tier: "C", label: "[C] Slime", maxHp: 95, damage: 10, xpReward: 65, coinDrop: 8, speed: 58, aggroRadius: 270, attackRange: 42, attackCooldownMs: 1200, radius: 18, minSafeZoneDist: 820 },
  slime_B: { kind: "slime", tier: "B", label: "[B] Slime", maxHp: 175, damage: 16, xpReward: 160, coinDrop: 22, speed: 64, aggroRadius: 295, attackRange: 44, attackCooldownMs: 1100, radius: 22, minSafeZoneDist: 1300 },
  spider_E: { kind: "spider", tier: "E", label: "[E] Spider", maxHp: 45, damage: 7, xpReward: 40, coinDrop: 6, speed: 68, aggroRadius: 265, attackRange: 42, attackCooldownMs: 1200, radius: 15, minSafeZoneDist: 500, canWeb: true, webHp: 10, webCooldownMs: 60000, abilities: ["web_trap"] },
  spider_D: { kind: "spider", tier: "D", label: "[D] Spider", maxHp: 85, damage: 11, xpReward: 80, coinDrop: 10, speed: 74, aggroRadius: 295, attackRange: 44, attackCooldownMs: 1100, radius: 17, minSafeZoneDist: 840, canWeb: true, webHp: 20, webCooldownMs: 55000, abilities: ["web_trap"] },
  spider_C: { kind: "spider", tier: "C", label: "[C] Spider", maxHp: 150, damage: 17, xpReward: 175, coinDrop: 24, speed: 80, aggroRadius: 315, attackRange: 46, attackCooldownMs: 1000, radius: 19, minSafeZoneDist: 1320, canWeb: true, webHp: 28, webCooldownMs: 48000, abilities: ["web_trap"] },
  golem_E: { kind: "golem", tier: "E", label: "[E] Stone Golem", maxHp: 140, damage: 14, xpReward: 110, coinDrop: 14, speed: 36, aggroRadius: 270, attackRange: 48, attackCooldownMs: 1750, radius: 21, minSafeZoneDist: 820, abilities: ["heavy_slam"] },
  golem_D: { kind: "golem", tier: "D", label: "[D] Stone Golem", maxHp: 240, damage: 22, xpReward: 220, coinDrop: 30, speed: 40, aggroRadius: 300, attackRange: 52, attackCooldownMs: 1650, radius: 25, minSafeZoneDist: 1300, abilities: ["heavy_slam"] },
  witch_E: { kind: "witch", tier: "E", label: "[E] Witch", maxHp: 130, damage: 13, xpReward: 185, coinDrop: 26, speed: 50, aggroRadius: 350, attackRange: 215, attackCooldownMs: 2400, radius: 16, minSafeZoneDist: 1340, isWitch: true, abilities: ["poison_flask", "witch_bolt", "self_heal"] },

  // Region 1: Shattered Highlands
  rockling: { kind: "golem", region: "shattered_highlands", tier: "R1", label: "Rockling", maxHp: 100, damage: 12, xpReward: 48, coinDrop: 6, speed: 62, aggroRadius: 240, attackRange: 38, attackCooldownMs: 1200, radius: 13 },
  crystal_beetle: { kind: "beetle", region: "shattered_highlands", tier: "R1", label: "Crystal Beetle", maxHp: 180, damage: 18, xpReward: 85, coinDrop: 11, speed: 86, aggroRadius: 270, attackRange: 42, attackCooldownMs: 1350, radius: 16, abilities: ["charge"] },
  stone_brute: { kind: "golem", region: "shattered_highlands", tier: "R1", label: "Stone Brute", maxHp: 450, damage: 32, xpReward: 195, coinDrop: 26, speed: 40, aggroRadius: 260, attackRange: 50, attackCooldownMs: 1800, radius: 22, abilities: ["heavy_slam"] },
  ruin_archer: { kind: "archer_mob", region: "shattered_highlands", tier: "R1", label: "Ruin Archer", maxHp: 220, damage: 25, xpReward: 115, coinDrop: 15, speed: 58, aggroRadius: 320, attackRange: 230, attackCooldownMs: 1900, radius: 15, ranged: true, projKind: "crystal_shard", abilities: ["crystal_shot"] },
  ancient_sentinel: { kind: "golem", region: "shattered_highlands", tier: "ELITE", elite: true, label: "[ELITE] Ancient Sentinel", maxHp: 900, damage: 42, defense: 0.30, xpReward: 420, coinDrop: 65, speed: 46, aggroRadius: 300, attackRange: 54, attackCooldownMs: 1650, radius: 25, abilities: ["shield_wall", "heavy_slam"] },

  // Region 2: Venomwood
  venomling: { kind: "spider", region: "venomwood", tier: "R2", label: "Venomling", maxHp: 90, damage: 10, xpReward: 45, coinDrop: 6, speed: 88, aggroRadius: 250, attackRange: 36, attackCooldownMs: 1050, radius: 12, abilities: ["venom_bite"] },
  web_crawler: { kind: "spider", region: "venomwood", tier: "R2", label: "Web Crawler", maxHp: 160, damage: 16, xpReward: 82, coinDrop: 10, speed: 74, aggroRadius: 270, attackRange: 42, attackCooldownMs: 1200, radius: 15, canWeb: true, webHp: 14, webCooldownMs: 22000, abilities: ["web_trap"] },
  toxic_shroom: { kind: "shroom", region: "venomwood", tier: "R2", label: "Toxic Shroom", maxHp: 250, damage: 20, xpReward: 125, coinDrop: 16, speed: 34, aggroRadius: 260, attackRange: 110, attackCooldownMs: 2100, radius: 17, abilities: ["poison_cloud"] },
  brood_spider: { kind: "spider", region: "venomwood", tier: "R2", label: "Brood Spider", maxHp: 380, damage: 28, xpReward: 190, coinDrop: 24, speed: 70, aggroRadius: 290, attackRange: 46, attackCooldownMs: 1250, radius: 20, abilities: ["venom_bite", "spawn_spiderlings"] },
  web_matriarch: { kind: "spider", region: "venomwood", tier: "ELITE", elite: true, label: "[ELITE] Web Matriarch", maxHp: 850, damage: 40, defense: 0.18, xpReward: 450, coinDrop: 70, speed: 78, aggroRadius: 310, attackRange: 50, attackCooldownMs: 1150, radius: 24, canWeb: true, webHp: 26, webCooldownMs: 18000, abilities: ["web_trap", "venom_bite", "spawn_spiderlings"] },

  // Region 3: Hollow Mire
  mire_slime: { kind: "slime", region: "hollow_mire", tier: "R3", label: "Mire Slime", maxHp: 130, damage: 12, xpReward: 65, coinDrop: 8, speed: 52, aggroRadius: 240, attackRange: 40, attackCooldownMs: 1350, radius: 16, abilities: ["split_slime"] },
  cursed_villager: { kind: "undead", region: "hollow_mire", tier: "R3", label: "Cursed Villager", maxHp: 200, damage: 20, xpReward: 105, coinDrop: 14, speed: 60, aggroRadius: 260, attackRange: 42, attackCooldownMs: 1300, radius: 15 },
  shadow_hound: { kind: "wolf", region: "hollow_mire", tier: "R3", label: "Shadow Hound", maxHp: 280, damage: 27, xpReward: 148, coinDrop: 19, speed: 94, aggroRadius: 310, attackRange: 42, attackCooldownMs: 1050, radius: 16, abilities: ["charge"] },
  hex_caster: { kind: "witch", region: "hollow_mire", tier: "R3", label: "Hex Caster", maxHp: 350, damage: 32, xpReward: 195, coinDrop: 26, speed: 52, aggroRadius: 340, attackRange: 235, attackCooldownMs: 2100, radius: 16, isWitch: true, ranged: true, projKind: "dark_bolt", abilities: ["dark_bolt", "poison_flask"] },
  forgotten_warden: { kind: "knight_mob", region: "hollow_mire", tier: "ELITE", elite: true, label: "[ELITE] Forgotten Warden", maxHp: 950, damage: 45, defense: 0.28, xpReward: 510, coinDrop: 80, speed: 54, aggroRadius: 310, attackRange: 52, attackCooldownMs: 1450, radius: 23, abilities: ["magic_barrier", "dark_bolt"] },

  // Region 4: Frozen Kingdom
  frost_wolf: { kind: "wolf", region: "frozen_kingdom", tier: "R4", label: "Frost Wolf", maxHp: 180, damage: 20, xpReward: 100, coinDrop: 14, speed: 92, aggroRadius: 290, attackRange: 42, attackCooldownMs: 1100, radius: 16, abilities: ["frost_bite"] },
  ice_soldier: { kind: "knight_mob", region: "frozen_kingdom", tier: "R4", label: "Ice Soldier", maxHp: 300, damage: 28, defense: 0.20, xpReward: 165, coinDrop: 22, speed: 56, aggroRadius: 270, attackRange: 46, attackCooldownMs: 1350, radius: 17, abilities: ["shield_wall"] },
  frost_mage: { kind: "witch", region: "frozen_kingdom", tier: "R4", label: "Frost Mage", maxHp: 270, damage: 35, xpReward: 175, coinDrop: 24, speed: 54, aggroRadius: 340, attackRange: 240, attackCooldownMs: 2050, radius: 16, ranged: true, projKind: "ice_bolt", abilities: ["ice_bolt"] },
  frozen_knight: { kind: "knight_mob", region: "frozen_kingdom", tier: "R4", label: "Frozen Knight", maxHp: 650, damage: 45, defense: 0.30, xpReward: 340, coinDrop: 46, speed: 50, aggroRadius: 290, attackRange: 52, attackCooldownMs: 1550, radius: 21, abilities: ["heavy_slam", "frost_bite"] },
  royal_guardian: { kind: "knight_mob", region: "frozen_kingdom", tier: "ELITE", elite: true, label: "[ELITE] Royal Guardian", maxHp: 1200, damage: 55, defense: 0.40, xpReward: 640, coinDrop: 95, speed: 48, aggroRadius: 310, attackRange: 56, attackCooldownMs: 1550, radius: 25, abilities: ["shield_wall", "ice_wave"] },

  // Region 5: Ashen Wastes
  ashling: { kind: "imp", region: "ashen_wastes", tier: "R5", label: "Ashling", maxHp: 200, damage: 22, xpReward: 125, coinDrop: 18, speed: 84, aggroRadius: 270, attackRange: 40, attackCooldownMs: 1150, radius: 14, abilities: ["fire_death_burst"] },
  cinder_wolf: { kind: "wolf", region: "ashen_wastes", tier: "R5", label: "Cinder Wolf", maxHp: 350, damage: 32, xpReward: 210, coinDrop: 30, speed: 98, aggroRadius: 310, attackRange: 44, attackCooldownMs: 1050, radius: 17, abilities: ["charge", "fire_burst"] },
  corrupted_brute: { kind: "golem", region: "ashen_wastes", tier: "R5", label: "Corrupted Brute", maxHp: 600, damage: 45, defense: 0.22, xpReward: 360, coinDrop: 52, speed: 48, aggroRadius: 290, attackRange: 54, attackCooldownMs: 1650, radius: 23, abilities: ["heavy_slam"] },
  flame_cultist: { kind: "witch", region: "ashen_wastes", tier: "R5", label: "Flame Cultist", maxHp: 450, damage: 42, xpReward: 290, coinDrop: 40, speed: 56, aggroRadius: 350, attackRange: 250, attackCooldownMs: 1950, radius: 16, ranged: true, projKind: "fire_bolt", abilities: ["fire_bolt"] },
  abyssal_knight: { kind: "knight_mob", region: "ashen_wastes", tier: "ELITE", elite: true, label: "[ELITE] Abyssal Knight", maxHp: 1500, damage: 65, defense: 0.42, xpReward: 820, coinDrop: 130, speed: 54, aggroRadius: 320, attackRange: 58, attackCooldownMs: 1450, radius: 26, abilities: ["heavy_slam", "fire_burst", "shield_wall"] },
};

// --- 5 Biome Guardians + The Primordial King ---
export const GUARDIAN_DEFS = {
  guardian_stone_golem: {
    id: "guardian_stone_golem", regionId: "shattered_highlands", name: "Corrupted Stone Golem",
    maxHp: 4500, damage: 35, defense: 0.45, speed: 30, attackRange: 72, attackCooldownMs: 1800,
    radius: 40, respawnMs: 45 * 60 * 1000, xpReward: 1800, coinReward: 420,
    gemId: "ancient_core", specialDrop: "ancient_fragment",
  },
  guardian_venomfang: {
    id: "guardian_venomfang", regionId: "venomwood", name: "Venomfang Spider",
    maxHp: 2800, damage: 28, defense: 0.20, speed: 108, attackRange: 76, attackCooldownMs: 1150,
    radius: 36, respawnMs: 35 * 60 * 1000, xpReward: 1650, coinReward: 380,
    gemId: "venom_core", specialDrop: "venom_gland",
  },
  guardian_marsh_witch: {
    id: "guardian_marsh_witch", regionId: "hollow_mire", name: "Marsh Witch",
    maxHp: 3200, damage: 42, defense: 0.15, speed: 64, attackRange: 270, attackCooldownMs: 1900,
    radius: 32, respawnMs: 40 * 60 * 1000, xpReward: 2050, coinReward: 480,
    gemId: "cursed_essence", specialDrop: "cursed_relic",
  },
  guardian_forgotten_knight: {
    id: "guardian_forgotten_knight", regionId: "frozen_kingdom", name: "Forgotten Knight",
    maxHp: 6000, damage: 48, defense: 0.55, speed: 46, attackRange: 84, attackCooldownMs: 1550,
    radius: 38, respawnMs: 60 * 60 * 1000, xpReward: 2600, coinReward: 620,
    gemId: "frost_shard", specialDrop: "ancient_armour_shard",
  },
  guardian_marsh_devourer: {
    id: "guardian_marsh_devourer", regionId: "ashen_wastes", name: "Marsh Devourer",
    maxHp: 9000, damage: 65, defense: 0.35, speed: 70, attackRange: 115, attackCooldownMs: 1450,
    radius: 46, respawnMs: 90 * 60 * 1000, xpReward: 4000, coinReward: 1000,
    gemId: "primordial_heart", specialDrop: "summoning_fragment",
  },
  primordial_king: {
    id: "primordial_king", regionId: "hollow_throne", name: "The Primordial King",
    maxHp: 75000, damageMin: 75, damageMax: 110, defense: 0.40, speed: 72, attackRange: 145, attackCooldownMs: 1550,
    radius: 56, respawnMs: 120 * 60 * 1000, xpReward: 15000, coinReward: 3500,
    legendaryDrops: ["primordial_crown", "ancient_kings_armour", "primordial_staff", "kings_blade"],
  },
};

export const QUEST_DEFS = {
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

// --- Shared World, Progression & Inventory Helpers ---
export function rectContains(r, x, y, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}
export function isPointInMainland(x, y, pad = 0) { return rectContains(MAINLAND_RECT, x, y, pad); }
export function isPointInSafeZone(x, y, pad = 0) { return rectContains(SAFE_ZONE, x, y, pad); }
export function isPointInAfkZone(x, y) { return rectContains(AFK_ZONE, x, y, 0); }
export function isPointInDuelBox(x, y, pad = 0) { return rectContains(DUEL_BOX, x, y, pad); }
export function distanceOutsideSafeZone(x, y) {
  const dx = Math.max(SAFE_ZONE.x - x, 0, x - (SAFE_ZONE.x + SAFE_ZONE.w));
  const dy = Math.max(SAFE_ZONE.y - y, 0, y - (SAFE_ZONE.y + SAFE_ZONE.h));
  return Math.hypot(dx, dy);
}
export function getRegionAt(x, y) {
  if (rectContains(HOLLOW_THRONE.arena, x, y, 20)) return "hollow_throne";
  for (const reg of Object.values(REGIONS)) {
    if (reg.bounds.some((b) => rectContains(b, x, y, 0))) return reg.id;
  }
  for (const br of BRIDGES) {
    if (rectContains(br, x, y, 0)) return br.regionId;
  }
  if (isPointInMainland(x, y, 0)) return "mainland";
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
export function pushPointOutOfSafeZone(x, y, pad = 20) {
  if (!isPointInSafeZone(x, y, pad)) return { x, y };
  const l = SAFE_ZONE.x - pad, r = SAFE_ZONE.x + SAFE_ZONE.w + pad, t = SAFE_ZONE.y - pad, b = SAFE_ZONE.y + SAFE_ZONE.h + pad;
  const m = Math.min(Math.abs(x - l), Math.abs(r - x), Math.abs(y - t), Math.abs(b - y));
  if (m === Math.abs(x - l)) return { x: l, y };
  if (m === Math.abs(r - x)) return { x: r, y };
  if (m === Math.abs(y - t)) return { x, y: t };
  return { x, y: b };
}
export function circleHitsObstacle(cx, cy, radius, ignoreArena = false) {
  for (const r of SOLID_OBSTACLES) {
    if (ignoreArena && r.isArena) continue;
    const x = Math.max(r.x, Math.min(cx, r.x + r.w)), y = Math.max(r.y, Math.min(cy, r.y + r.h));
    if (Math.hypot(cx - x, cy - y) < radius) return true;
  }
  return false;
}

export function getQuestSlot(nowMs = Date.now()) { return String(Math.floor(nowMs / QUEST_REFRESH_MS)); }
function seededRand(seed) {
  let s = (Number(seed) ^ 0x9e3779b9) >>> 0;
  return () => { s = (Math.imul(s ^ (s >>> 15), 0x85ebca6b) + 0xc2b2ae35) >>> 0; return (s >>> 0) / 4294967296; };
}
function shuffleWithRng(arr, rng) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}
function pickQuestsForSlot(slotStr, avoidIds = []) {
  const rng = seededRand((Number(slotStr) || 0) * 2654435761 + 17), avoid = new Set(avoidIds);
  const pick = (t, n) => {
    const all = Object.values(QUEST_DEFS).filter((q) => q.tier === t).map((q) => q.id);
    return [...shuffleWithRng(all.filter((id) => !avoid.has(id)), rng), ...shuffleWithRng(all.filter((id) => avoid.has(id)), rng)].slice(0, n);
  };
  return [...pick("early", 2), ...pick("mid", 2), ...pick("late", 2)];
}
export function getAvailableQuestIds(nowMs = Date.now()) {
  const cur = Math.floor(nowMs / QUEST_REFRESH_MS);
  return pickQuestsForSlot(String(cur), pickQuestsForSlot(String(cur - 1), []));
}
export function ensureQuestSlot(meta, now = Date.now()) {
  const slot = getQuestSlot(now);
  if (meta.completedDayUTC !== slot) { meta.completedDayUTC = slot; meta.completedQuests = []; return true; }
  return false;
}
export function sanitizeQuestState(rawQuest, rawCompleted, rawSlot, now = Date.now()) {
  const slot = getQuestSlot(now), completed = [];
  if (rawSlot === slot && Array.isArray(rawCompleted)) for (const id of rawCompleted) if (QUEST_DEFS[id] && !completed.includes(id)) completed.push(id);
  let active = null;
  if (rawQuest && typeof rawQuest.id === "string" && QUEST_DEFS[rawQuest.id]) {
    const def = QUEST_DEFS[rawQuest.id], prog = Math.max(0, Math.min(def.targetCount, Math.floor(Number(rawQuest.progress) || 0)));
    if (!completed.includes(def.id)) active = { id: def.id, progress: prog };
  }
  return { activeQuest: active, completedQuests: completed, completedDayUTC: slot };
}

export function ceilCoins(v) { const n = Number(v); return !Number.isFinite(n) || n <= 0 ? 0 : Math.ceil(n); }
export function getXpToNext(level) {
  const lvl = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  return lvl <= 10 ? Math.round(100 * Math.pow(lvl, 1.5)) : 3162 + (lvl - 10) * 350;
}
export function getTotalXp(level, xp) { const s = Math.max(1, Math.floor(Number(level) || 1)); let t = 0; for (let l = 1; l < s; l += 1) t += getXpToNext(l); return t + Math.max(0, Math.floor(Number(xp) || 0)); }
export function xpToLevelProgress(totalXp) { let rem = Math.max(0, Math.floor(Number(totalXp) || 0)), level = 1; while (level < 999) { const req = getXpToNext(level); if (rem < req) break; rem -= req; level += 1; } return { level, xp: rem }; }

export function syncUnlockedWeapons(meta) {
  const prev = new Set(Array.isArray(meta.unlockedWeapons) ? meta.unlockedWeapons : []);
  const next = new Set([...prev].filter((id) => Boolean(ITEM_DEFS[id])));
  for (const [id, def] of Object.entries(ITEM_DEFS)) if (def.unlockLevel && meta.level >= def.unlockLevel) next.add(id);
  const newly = [...next].filter((id) => !prev.has(id) && ITEM_DEFS[id]?.unlockLevel);
  meta.unlockedWeapons = [...next];
  return newly;
}
export function isShopUnlockedForMeta(meta, itemId) {
  const def = ITEM_DEFS[itemId];
  if (!def || !def.unlockLevel) return true;
  return meta.level >= def.unlockLevel || (Array.isArray(meta.unlockedWeapons) && meta.unlockedWeapons.includes(itemId));
}
// Owned gear (including higher weapons received via trade/marketplace/stalls!) can ALWAYS be equipped by the matching class
export function canEquipOwnedItem(meta, entry) {
  if (!entry) return false;
  const def = ITEM_DEFS[entry.itemId];
  if (!def || (def.type !== "weapon" && def.type !== "armor")) return false;
  if (def.classReq && def.classReq !== meta.classId) return false;
  return true;
}
export function isItemTradable(entry) {
  if (!entry || entry.starter) return false;
  const def = ITEM_DEFS[entry.itemId];
  return Boolean(def && def.tradable);
}

export function isMetaStealthed(meta, now) { return now < (meta.invisibleUntil || 0) || now < (meta.shadowStepUntil || 0); }
export function hasActivePets(meta) { return Boolean(meta && meta.classId === "tamer" && Array.isArray(meta.pets) && meta.pets.some((p) => p.summoned)); }
export function getTameChance(weaponId, mobTypeKey) {
  const base = BASE_TAME_CHANCE[mobTypeKey] ?? 0;
  if (base <= 0) return 0;
  const bonus = ITEM_DEFS[weaponId]?.tameBonus || 0;
  if (mobTypeKey === "slime_E") return Math.min(0.95, base + bonus);
  const scale = mobTypeKey.endsWith("_E") ? 0.34 : mobTypeKey.endsWith("_D") ? 0.30 : mobTypeKey.endsWith("_C") ? 0.26 : 0.22;
  return Math.min(0.48, base + bonus * scale);
}

export function sanitizePets(rawPets, px, py) {
  const out = [];
  if (!Array.isArray(rawPets)) return out;
  for (const p of rawPets) {
    if (out.length >= MAX_PETS || !p || !MOB_TYPES[p.typeKey]) continue;
    const cfg = MOB_TYPES[p.typeKey];
    out.push({
      id: typeof p.id === "string" ? p.id.slice(0, 48) : `pet_${Date.now().toString(36)}_${out.length}`,
      typeKey: p.typeKey, label: cfg.label, xpValue: cfg.xpReward,
      hp: Math.max(1, Math.min(cfg.maxHp, Number(p.hp) || cfg.maxHp)), maxHp: cfg.maxHp,
      summoned: p.summoned !== false, recalling: false,
      x: px - 24 - out.length * 16, y: py + 18, vx: 0, vy: 0,
      lastAtkAt: 0, lastAbilityAt: 0, lastHealAt: 0,
    });
  }
  return out;
}

export function makeStarter(classId, seqFn) {
  const cls = CLASSES[classId] || CLASSES.basic_swordsman;
  const wUid = `itm_${Date.now().toString(36)}_${seqFn()}`, aUid = `itm_${Date.now().toString(36)}_${seqFn()}`;
  return {
    inventory: [
      { uid: wUid, itemId: cls.starterWeapon, starter: true, qty: 1, source: "Starter Gear" },
      { uid: aUid, itemId: cls.starterArmor, starter: true, qty: 1, source: "Starter Gear" },
    ],
    equipped: { weapon: wUid, armor: aUid },
  };
}
export function stripOldStarterGear(inventory, prevClassId) {
  const prevCls = CLASSES[prevClassId]; let rW = false, rA = false; const hadExp = inventory.some((it) => it.starter);
  return inventory.filter((it) => {
    if (it.starter) return false;
    if (!hadExp && prevCls) {
      if (!rW && it.itemId === prevCls.starterWeapon) { rW = true; return false; }
      if (!rA && it.itemId === prevCls.starterArmor) { rA = true; return false; }
    }
    return true;
  });
}
export function sanitizeInventory(rawInv, rawEq, rawHotbar, classId) {
  const clean = [], seen = new Set();
  if (Array.isArray(rawInv)) for (const it of rawInv) {
    if (clean.length >= MAX_BAG_ITEMS) break;
    const def = it ? ITEM_DEFS[it.itemId] : null;
    if (!it || typeof it.uid !== "string" || !def || seen.has(it.uid)) continue;
    seen.add(it.uid);
    clean.push({
      uid: it.uid.slice(0, 48), itemId: it.itemId, starter: Boolean(it.starter),
      qty: Math.max(1, Math.min(def.maxStack || 1, Math.floor(Number(it.qty) || 1))),
      source: typeof it.source === "string" ? it.source.slice(0, 48) : "",
    });
  }
  const eq = { weapon: null, armor: null };
  for (const slot of ["weapon", "armor"]) {
    const uid = rawEq?.[slot];
    if (typeof uid === "string" && seen.has(uid)) {
      const def = ITEM_DEFS[clean.find((i) => i.uid === uid)?.itemId];
      if (def && def.type === slot && (!def.classReq || def.classReq === classId)) eq[slot] = uid;
    }
  }
  const hotbar = Array(HOTBAR_SLOTS).fill(null), usedHb = new Set();
  if (Array.isArray(rawHotbar)) for (let i = 0; i < HOTBAR_SLOTS; i += 1) {
    const uid = rawHotbar[i];
    if (typeof uid === "string" && seen.has(uid) && !usedHb.has(uid)) { hotbar[i] = uid; usedHb.add(uid); }
  }
  return { inventory: clean, equipped: eq, hotbar };
}
export function cleanupHotbar(meta) {
  const validIds = new Set(meta.inventory.map((i) => i.uid));
  if (!Array.isArray(meta.hotbar) || meta.hotbar.length !== HOTBAR_SLOTS) meta.hotbar = Array(HOTBAR_SLOTS).fill(null);
  for (let i = 0; i < HOTBAR_SLOTS; i += 1) if (meta.hotbar[i] && !validIds.has(meta.hotbar[i])) meta.hotbar[i] = null;
}
export function assignToFirstEmptyHotbar(meta, uid) {
  cleanupHotbar(meta);
  if (meta.hotbar.includes(uid)) return;
  const e = meta.hotbar.indexOf(null);
  if (e !== -1) meta.hotbar[e] = uid;
}
export function addItemToInventory(meta, itemId, qtyToAdd, seqFn, isStarter = false, source = "") {
  const def = ITEM_DEFS[itemId]; if (!def) return { ok: false, reason: "Unknown item." };
  let rem = Math.max(1, Math.floor(Number(qtyToAdd) || 1)), lastUid = null; const maxS = def.maxStack || 1;
  if (maxS > 1) for (const e of meta.inventory) if (e.itemId === itemId && e.qty < maxS && rem > 0) {
    const a = Math.min(maxS - e.qty, rem); e.qty += a; rem -= a; lastUid = e.uid;
    if (def.type === "consumable") assignToFirstEmptyHotbar(meta, e.uid);
  }
  while (rem > 0) {
    if (meta.inventory.length >= MAX_BAG_ITEMS) return { ok: lastUid !== null, uid: lastUid, remaining: rem, reason: "Inventory is full." };
    const a = Math.min(maxS, rem), uid = `itm_${Date.now().toString(36)}_${seqFn()}`;
    meta.inventory.push({ uid, itemId, starter: Boolean(isStarter), qty: a, source: source ? String(source).slice(0, 48) : "" });
    if (def.type === "consumable") assignToFirstEmptyHotbar(meta, uid);
    lastUid = uid; rem -= a;
  }
  return { ok: true, uid: lastUid, remaining: 0 };
}
export function getEquippedItemId(meta, slot) {
  const uid = meta.equipped?.[slot]; if (!uid) return null;
  const it = meta.inventory.find((x) => x.uid === uid);
  const def = it ? ITEM_DEFS[it.itemId] : null;
  return def && def.type === slot && (!def.classReq || def.classReq === meta.classId) ? it.itemId : null;
}
export function computePlayerMaxHp(meta) {
  const aId = getEquippedItemId(meta, "armor");
  return 100 + (aId ? Number(ITEM_DEFS[aId]?.bonusHp) || 0 : 0);
}
export function ensureClassStarterPresent(meta, seqFn) {
  const cls = CLASSES[meta.classId] || CLASSES.basic_swordsman; let hW = false, hA = false;
  for (const it of meta.inventory) {
    const d = ITEM_DEFS[it.itemId]; if (!d || (d.classReq && d.classReq !== meta.classId)) continue;
    if (d.type === "weapon") { hW = true; if (!meta.equipped.weapon) meta.equipped.weapon = it.uid; }
    if (d.type === "armor") { hA = true; if (!meta.equipped.armor) meta.equipped.armor = it.uid; }
  }
  if (!hW && meta.inventory.length < MAX_BAG_ITEMS) { const u = `itm_${Date.now().toString(36)}_${seqFn()}`; meta.inventory.push({ uid: u, itemId: cls.starterWeapon, starter: true, qty: 1, source: "Starter Gear" }); meta.equipped.weapon = u; }
  if (!hA && meta.inventory.length < MAX_BAG_ITEMS) { const u = `itm_${Date.now().toString(36)}_${seqFn()}`; meta.inventory.push({ uid: u, itemId: cls.starterArmor, starter: true, qty: 1, source: "Starter Gear" }); meta.equipped.armor = u; }
}
export function formatServerName(roomId) {
  const base = roomId.replace("server-", "Server ");
  return TEMP_SERVERS.includes(roomId) ? `${base} (Temp)` : base;
}
export function jsonResponse(data, status = 200) {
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
