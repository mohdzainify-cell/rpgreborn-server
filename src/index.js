const RATE_WINDOW_MS = 1000;
const MAX_MSGS_PER_SEC = 55;
const MAX_ATTACKS_PER_SEC = 8;
const MAX_SPEED_PX_PER_SEC = 440;
const SPAWN_SHIELD_MS = 3000;
const COMBAT_TAG_MS = 15000;
const ASSIST_WINDOW_MS = 12000;
const ASSIST_MIN_HITS = 2;
const MOB_TICK_MS = 100;
const MOB_RESPAWN_MS = 9500;
const MOB_REGEN_MS = 5000;
const SPIDER_WEB_COOLDOWN_MS = 60000;
const SPIDER_D_WEB_COOLDOWN_MS = 55000;
const SPIDER_WEB_RANGE = 88;
const DROP_EXPIRE_MS = 60000;
const SELF_DROP_IGNORE_MS = 2200;
const PICKUP_DIST = 30;
const MAX_BAG_ITEMS = 24;
const HOTBAR_SLOTS = 5;
const POTION_MAX_STACK = 3;
const POTION_HEAL_AMOUNT = 25;
const SPEED_POTION_MULT = 1.35;
const SPEED_POTION_DURATION_MS = 12000;
const ARCHER_UNLOCK_LEVEL = 2;
const ARCHER_UNLOCK_COINS = 25;
const WIZARD_UNLOCK_LEVEL = 5;
const WIZARD_UNLOCK_COINS = 100;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const WORLD_W = 5200;
const WORLD_H = 3400;
const WORLD_BOUNDS = { minX: 44, maxX: WORLD_W - 76, minY: 44, maxY: WORLD_H - 84 };
const SAFE_ZONE = { x: 2120, y: 1430, w: 960, h: 540 };
const TOWN_CENTER = { x: 2600, y: 1700 };
const SPAWN_POS = { x: 2584, y: 1746 };

const SOLID_OBSTACLES = [
  // Shops & Armoury inside Safe Zone
  { x: 2290, y: 1545, w: 96, h: 68 },  // Weapon Shop
  { x: 2814, y: 1545, w: 96, h: 68 },  // Potion Shop
  { x: 2714, y: 1810, w: 96, h: 64 },  // Armoury
  // Quest Master Guild Board stand
  { x: 2398, y: 1810, w: 84, h: 42 },
  // Town decorative trees
  { x: 2204, y: 1522, w: 28, h: 18 },
  { x: 2968, y: 1522, w: 28, h: 18 },
  { x: 2214, y: 1872, w: 28, h: 18 },
  { x: 2958, y: 1872, w: 28, h: 18 },
  // Training dummy outside East Town Gate
  { x: 3148, y: 1704, w: 16, h: 16 },
  // Wilderness trees
  { x: 1044, y: 812, w: 28, h: 18 },
  { x: 1644, y: 772, w: 28, h: 18 },
  { x: 2364, y: 732, w: 28, h: 18 },
  { x: 2964, y: 762, w: 28, h: 18 },
  { x: 3764, y: 832, w: 28, h: 18 },
  { x: 4264, y: 892, w: 28, h: 18 },
  { x: 1084, y: 1452, w: 28, h: 18 },
  { x: 1704, y: 1392, w: 28, h: 18 },
  { x: 3544, y: 1372, w: 28, h: 18 },
  { x: 4164, y: 1632, w: 28, h: 18 },
  { x: 1004, y: 2152, w: 28, h: 18 },
  { x: 1744, y: 2232, w: 28, h: 18 },
  { x: 3504, y: 2252, w: 28, h: 18 },
  { x: 4224, y: 2292, w: 28, h: 18 },
  // Stone Ruins pillars (outer ring)
  { x: 460, y: 520, w: 32, h: 24 },
  { x: 920, y: 380, w: 32, h: 24 },
  { x: 4280, y: 420, w: 32, h: 24 },
  { x: 4680, y: 640, w: 32, h: 24 },
  { x: 420, y: 2740, w: 32, h: 24 },
  { x: 960, y: 2920, w: 32, h: 24 },
  { x: 4260, y: 2880, w: 32, h: 24 },
  { x: 4640, y: 2660, w: 32, h: 24 },
  // Wilderness rocks
  { x: 1865, y: 1539, w: 24, h: 12 },
  { x: 3326, y: 1500, w: 26, h: 12 },
  { x: 2685, y: 1099, w: 24, h: 12 },
  { x: 2486, y: 2320, w: 26, h: 12 },
];

const GATE_SLIME_SPOTS = [
  { x: 3240, y: 1705 },
  { x: 1960, y: 1700 },
  { x: 2600, y: 1270 },
  { x: 2600, y: 2130 },
];

// 4 guaranteed Stone Golem spawns right along the 4 Stone Ruins road entrances
const RUIN_GOLEM_SPOTS = [
  { x: 1300, y: 1700 }, // West Road entrance to Stone Ruins
  { x: 3900, y: 1700 }, // East Road entrance to Stone Ruins
  { x: 2600, y: 610 },  // North Road entrance to Stone Ruins
  { x: 2600, y: 2790 }, // South Road entrance to Stone Ruins
];

const CLASSES = {
  basic_swordsman: { starterWeapon: "wooden_sword", starterArmor: "swordsman_leather" },
  archer: { starterWeapon: "wooden_bow", starterArmor: "archer_leather" },
  wizard: { starterWeapon: "oak_staff", starterArmor: "apprentice_robe" },
};

const ITEM_DEFS = {
  wooden_sword: { type: "weapon", classReq: "basic_swordsman" },
  stone_sword: { type: "weapon", classReq: "basic_swordsman", price: 20, shop: "weapon_shop" },
  iron_sword: { type: "weapon", classReq: "basic_swordsman", price: 35, shop: "weapon_shop" },
  wooden_bow: { type: "weapon", classReq: "archer" },
  reinforced_bow: { type: "weapon", classReq: "archer", price: 20, shop: "weapon_shop" },
  shredder_bow: { type: "weapon", classReq: "archer", price: 45, shop: "weapon_shop", pierceCount: 1 },
  oak_staff: { type: "weapon", classReq: "wizard", element: "arcane" },
  ember_staff: { type: "weapon", classReq: "wizard", element: "fire", price: 25, shop: "weapon_shop" },
  tide_staff: { type: "weapon", classReq: "wizard", element: "water", price: 45, shop: "weapon_shop" },

  swordsman_leather: { type: "armor", classReq: "basic_swordsman", bonusHp: 0, speedMult: 1 },
  archer_leather: { type: "armor", classReq: "archer", bonusHp: 0, speedMult: 1 },
  apprentice_robe: { type: "armor", classReq: "wizard", bonusHp: 0, speedMult: 1 },

  chainmail_vest: { type: "armor", classReq: "basic_swordsman", price: 35, shop: "armoury", bonusHp: 0, speedMult: 1 },
  knight_plate: { type: "armor", classReq: "basic_swordsman", price: 65, shop: "armoury", bonusHp: 20, speedMult: 1 },
  scout_tunic: { type: "armor", classReq: "archer", price: 35, shop: "armoury", bonusHp: 0, speedMult: 1.12 },
  windstrider_cloak: { type: "armor", classReq: "archer", price: 65, shop: "armoury", bonusHp: 0, speedMult: 1.22 },
  scholar_mantle: { type: "armor", classReq: "wizard", price: 35, shop: "armoury", bonusHp: 10, speedMult: 1 },
  archmage_vestment: { type: "armor", classReq: "wizard", price: 65, shop: "armoury", bonusHp: 25, speedMult: 1 },

  health_potion: {
    type: "consumable",
    effect: "heal",
    classReq: null,
    price: 30,
    shop: "potion_shop",
    maxStack: POTION_MAX_STACK,
    healAmount: POTION_HEAL_AMOUNT,
  },
  speed_potion: {
    type: "consumable",
    effect: "speed",
    classReq: null,
    price: 30,
    shop: "potion_shop",
    maxStack: POTION_MAX_STACK,
    speedMult: SPEED_POTION_MULT,
    durationMs: SPEED_POTION_DURATION_MS,
  },
};

const MOB_TYPES = {
  slime_E: {
    kind: "slime", tier: "E", label: "[E] Slime",
    maxHp: 25, damage: 3, xpReward: 10, coinDrop: 1,
    speed: 42, aggroRadius: 180, attackRange: 38, attackCooldownMs: 1400,
    radius: 13, minSafeZoneDist: 40,
  },
  slime_D: {
    kind: "slime", tier: "D", label: "[D] Slime",
    maxHp: 55, damage: 6, xpReward: 26, coinDrop: 3,
    speed: 52, aggroRadius: 215, attackRange: 40, attackCooldownMs: 1300,
    radius: 16, minSafeZoneDist: 180,
  },
  slime_C: {
    kind: "slime", tier: "C", label: "[C] Slime",
    maxHp: 95, damage: 10, xpReward: 65, coinDrop: 8,
    speed: 58, aggroRadius: 230, attackRange: 42, attackCooldownMs: 1200,
    radius: 18, minSafeZoneDist: 720,
  },
  spider_E: {
    kind: "spider", tier: "E", label: "[E] Spider",
    maxHp: 45, damage: 7, xpReward: 40, coinDrop: 6,
    speed: 68, aggroRadius: 245, attackRange: 42, attackCooldownMs: 1200,
    radius: 15, minSafeZoneDist: 420, canWeb: true, webHp: 10, webCooldownMs: SPIDER_WEB_COOLDOWN_MS,
  },
  spider_D: {
    kind: "spider", tier: "D", label: "[D] Spider",
    maxHp: 85, damage: 11, xpReward: 80, coinDrop: 10,
    speed: 74, aggroRadius: 265, attackRange: 44, attackCooldownMs: 1100,
    radius: 17, minSafeZoneDist: 740, canWeb: true, webHp: 20, webCooldownMs: SPIDER_D_WEB_COOLDOWN_MS,
  },
  golem_E: {
    kind: "golem", tier: "E", label: "[E] Stone Golem",
    maxHp: 140, damage: 14, xpReward: 110, coinDrop: 14,
    speed: 36, aggroRadius: 240, attackRange: 48, attackCooldownMs: 1750,
    radius: 21, minSafeZoneDist: 720,
  },
};

const QUEST_DEFS = {
  slime_hunt_1: { id: "slime_hunt_1", title: "Slime Patrol", targetType: "slime_E", targetCount: 3, coinReward: 12, xpReward: 35 },
  slime_hunt_2: { id: "slime_hunt_2", title: "Slime Sweeper", targetType: "slime_E", targetCount: 5, coinReward: 20, xpReward: 60 },
  blue_slime_1: { id: "blue_slime_1", title: "Blue Threat", targetType: "slime_D", targetCount: 3, coinReward: 25, xpReward: 95 },
  spider_hunt_1: { id: "spider_hunt_1", title: "Web Breaker", targetType: "spider_E", targetCount: 2, coinReward: 30, xpReward: 120 },
  spider_hunt_2: { id: "spider_hunt_2", title: "Deep Cleanup", targetType: "spider_E", targetCount: 4, coinReward: 55, xpReward: 220 },
  ruin_golem_1: { id: "ruin_golem_1", title: "Stone Breaker", targetType: "golem_E", targetCount: 2, coinReward: 70, xpReward: 280 },
};

function getTodayIST(nowMs = Date.now()) {
  return new Date(nowMs + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function ensureQuestDay(meta, now = Date.now()) {
  const today = getTodayIST(now);
  if (meta.completedDayIST !== today) {
    meta.completedDayIST = today;
    meta.completedQuests = [];
    return true;
  }
  return false;
}

function ceilCoins(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.ceil(num);
}

function getXpToNext(level) {
  return Math.round(100 * Math.pow(Math.max(1, Math.min(999, Math.floor(Number(level) || 1))), 1.5));
}

function getTotalXp(level, xp) {
  const safe = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  let total = 0;
  for (let l = 1; l < safe; l += 1) total += getXpToNext(l);
  return total + Math.max(0, Math.floor(Number(xp) || 0));
}

function xpToLevelProgress(totalXp) {
  let rem = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  while (level < 999) {
    const req = getXpToNext(level);
    if (rem < req) break;
    rem -= req;
    level += 1;
  }
  return { level, xp: rem };
}

function isPointInSafeZone(x, y, pad = 0) {
  return (
    x >= SAFE_ZONE.x - pad &&
    x <= SAFE_ZONE.x + SAFE_ZONE.w + pad &&
    y >= SAFE_ZONE.y - pad &&
    y <= SAFE_ZONE.y + SAFE_ZONE.h + pad
  );
}

function distanceOutsideSafeZone(x, y) {
  const dx = Math.max(SAFE_ZONE.x - x, 0, x - (SAFE_ZONE.x + SAFE_ZONE.w));
  const dy = Math.max(SAFE_ZONE.y - y, 0, y - (SAFE_ZONE.y + SAFE_ZONE.h));
  return Math.hypot(dx, dy);
}

function pushPointOutOfSafeZone(x, y, pad = 20) {
  if (!isPointInSafeZone(x, y, pad)) return { x, y };
  const left = SAFE_ZONE.x - pad;
  const right = SAFE_ZONE.x + SAFE_ZONE.w + pad;
  const top = SAFE_ZONE.y - pad;
  const bottom = SAFE_ZONE.y + SAFE_ZONE.h + pad;
  const minD = Math.min(Math.abs(x - left), Math.abs(right - x), Math.abs(y - top), Math.abs(bottom - y));
  if (minD === Math.abs(x - left)) return { x: Math.max(70, left), y };
  if (minD === Math.abs(right - x)) return { x: Math.min(WORLD_W - 70, right), y };
  if (minD === Math.abs(y - top)) return { x, y: Math.max(70, top) };
  return { x, y: Math.min(WORLD_H - 70, bottom) };
}

function circleHitsObstacle(cx, cy, radius) {
  for (const r of SOLID_OBSTACLES) {
    const x = Math.max(r.x, Math.min(cx, r.x + r.w));
    const y = Math.max(r.y, Math.min(cy, r.y + r.h));
    if (Math.hypot(cx - x, cy - y) < radius) return true;
  }
  return false;
}

function sanitizeQuestState(rawQuest, rawCompleted, rawDay, now = Date.now()) {
  const today = getTodayIST(now);
  const completed = [];
  if (rawDay === today && Array.isArray(rawCompleted)) {
    for (const qId of rawCompleted) if (QUEST_DEFS[qId] && !completed.includes(qId)) completed.push(qId);
  }
  let active = null;
  if (rawQuest && typeof rawQuest.id === "string" && QUEST_DEFS[rawQuest.id]) {
    const def = QUEST_DEFS[rawQuest.id];
    const progress = Math.max(0, Math.min(def.targetCount, Math.floor(Number(rawQuest.progress) || 0)));
    if (!completed.includes(def.id)) active = { id: def.id, progress };
  }
  return { activeQuest: active, completedQuests: completed, completedDayIST: today };
}

function makeStarter(classId, seqFn) {
  const cls = CLASSES[classId] || CLASSES.basic_swordsman;
  const wUid = `itm_${Date.now().toString(36)}_${seqFn()}`;
  const aUid = `itm_${Date.now().toString(36)}_${seqFn()}`;
  return {
    inventory: [
      { uid: wUid, itemId: cls.starterWeapon, starter: true, qty: 1 },
      { uid: aUid, itemId: cls.starterArmor, starter: true, qty: 1 },
    ],
    equipped: { weapon: wUid, armor: aUid },
  };
}

function stripOldStarterGear(inventory, prevClassId) {
  const prevCls = CLASSES[prevClassId];
  let removedLegacyW = false;
  let removedLegacyA = false;
  const hadExplicit = inventory.some((it) => it.starter);
  return inventory.filter((it) => {
    if (it.starter) return false;
    if (!hadExplicit && prevCls) {
      if (!removedLegacyW && it.itemId === prevCls.starterWeapon) { removedLegacyW = true; return false; }
      if (!removedLegacyA && it.itemId === prevCls.starterArmor) { removedLegacyA = true; return false; }
    }
    return true;
  });
}

function sanitizeInventory(rawInv, rawEq, rawHotbar, classId) {
  const clean = [];
  const seen = new Set();
  if (Array.isArray(rawInv)) {
    for (const it of rawInv) {
      if (clean.length >= MAX_BAG_ITEMS) break;
      const def = it ? ITEM_DEFS[it.itemId] : null;
      if (!it || typeof it.uid !== "string" || !def || seen.has(it.uid)) continue;
      seen.add(it.uid);
      const maxS = def.maxStack || 1;
      const qty = Math.max(1, Math.min(maxS, Math.floor(Number(it.qty) || 1)));
      clean.push({ uid: it.uid.slice(0, 48), itemId: it.itemId, starter: Boolean(it.starter), qty });
    }
  }
  const eq = { weapon: null, armor: null };
  for (const slot of ["weapon", "armor"]) {
    const uid = rawEq?.[slot];
    if (typeof uid === "string" && seen.has(uid)) {
      const def = ITEM_DEFS[clean.find((i) => i.uid === uid)?.itemId];
      if (def && def.type === slot && def.classReq === classId) eq[slot] = uid;
    }
  }
  const hotbar = Array(HOTBAR_SLOTS).fill(null);
  const usedHb = new Set();
  if (Array.isArray(rawHotbar)) {
    for (let i = 0; i < HOTBAR_SLOTS; i += 1) {
      const uid = rawHotbar[i];
      if (typeof uid === "string" && seen.has(uid) && !usedHb.has(uid)) { hotbar[i] = uid; usedHb.add(uid); }
    }
  }
  return { inventory: clean, equipped: eq, hotbar };
}

function cleanupHotbar(meta) {
  const validIds = new Set(meta.inventory.map((i) => i.uid));
  if (!Array.isArray(meta.hotbar) || meta.hotbar.length !== HOTBAR_SLOTS) meta.hotbar = Array(HOTBAR_SLOTS).fill(null);
  for (let i = 0; i < HOTBAR_SLOTS; i += 1) if (meta.hotbar[i] && !validIds.has(meta.hotbar[i])) meta.hotbar[i] = null;
}

function assignToFirstEmptyHotbar(meta, uid) {
  cleanupHotbar(meta);
  if (meta.hotbar.includes(uid)) return;
  const emptyIdx = meta.hotbar.indexOf(null);
  if (emptyIdx !== -1) meta.hotbar[emptyIdx] = uid;
}

function addItemToInventory(meta, itemId, qtyToAdd, seqFn, isStarter = false) {
  const def = ITEM_DEFS[itemId];
  if (!def) return { ok: false, reason: "Unknown item." };
  let remaining = Math.max(1, Math.floor(Number(qtyToAdd) || 1));
  const maxStack = def.maxStack || 1;
  let lastUid = null;
  if (maxStack > 1) {
    for (const entry of meta.inventory) {
      if (entry.itemId === itemId && entry.qty < maxStack && remaining > 0) {
        const add = Math.min(maxStack - entry.qty, remaining);
        entry.qty += add; remaining -= add; lastUid = entry.uid;
        if (def.type === "consumable") assignToFirstEmptyHotbar(meta, entry.uid);
      }
    }
  }
  while (remaining > 0) {
    if (meta.inventory.length >= MAX_BAG_ITEMS) return { ok: lastUid !== null, uid: lastUid, remaining, reason: "Inventory is full." };
    const add = Math.min(maxStack, remaining);
    const uid = `itm_${Date.now().toString(36)}_${seqFn()}`;
    meta.inventory.push({ uid, itemId, starter: Boolean(isStarter), qty: add });
    if (def.type === "consumable") assignToFirstEmptyHotbar(meta, uid);
    lastUid = uid; remaining -= add;
  }
  return { ok: true, uid: lastUid, remaining: 0 };
}

function getEquippedItemId(meta, slot) {
  const uid = meta.equipped?.[slot];
  if (!uid) return null;
  const it = meta.inventory.find((x) => x.uid === uid);
  const def = it ? ITEM_DEFS[it.itemId] : null;
  return def && def.type === slot && def.classReq === meta.classId ? it.itemId : null;
}

function computePlayerMaxHp(meta) {
  const armorId = getEquippedItemId(meta, "armor");
  const bonus = armorId ? Number(ITEM_DEFS[armorId]?.bonusHp) || 0 : 0;
  return 100 + bonus;
}

function ensureClassStarterPresent(meta, seqFn) {
  const cls = CLASSES[meta.classId] || CLASSES.basic_swordsman;
  let hasWeapon = false, hasArmor = false;
  for (const it of meta.inventory) {
    const def = ITEM_DEFS[it.itemId];
    if (!def || def.classReq !== meta.classId) continue;
    if (def.type === "weapon") { hasWeapon = true; if (!meta.equipped.weapon) meta.equipped.weapon = it.uid; }
    if (def.type === "armor") { hasArmor = true; if (!meta.equipped.armor) meta.equipped.armor = it.uid; }
  }
  if (!hasWeapon && meta.inventory.length < MAX_BAG_ITEMS) { const uid = `itm_${Date.now().toString(36)}_${seqFn()}`; meta.inventory.push({ uid, itemId: cls.starterWeapon, starter: true, qty: 1 }); meta.equipped.weapon = uid; }
  if (!hasArmor && meta.inventory.length < MAX_BAG_ITEMS) { const uid = `itm_${Date.now().toString(36)}_${seqFn()}`; meta.inventory.push({ uid, itemId: cls.starterArmor, starter: true, qty: 1 }); meta.equipped.armor = uid; }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" },
  });
}

async function verifyTurnstile(token, secret, ip) {
  if (!secret) return true;
  if (!token) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  if (!res.ok) return false;
  return Boolean((await res.json()).success);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return jsonResponse({ ok: true });
    if (url.pathname === "/api/verify-turnstile" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch { return jsonResponse({ ok: false, error: "Invalid JSON" }, 400); }
      const ok = await verifyTurnstile(body.token, env.TURNSTILE_SECRET_KEY, request.headers.get("CF-Connecting-IP") || "");
      return ok ? jsonResponse({ ok: true }) : jsonResponse({ ok: false, error: "Bot check failed" }, 403);
    }
    if (url.pathname === "/status" || url.pathname === "/ws") {
      const roomName = (url.searchParams.get("room") || "global").slice(0, 32);
      return env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(roomName)).fetch(request);
    }
    return new Response("rpgreborn world worker v8.1 ok", { status: 200 });
  },
};

export class ArenaRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sessions = new Map();
    this.accountSockets = new Map();
    this.mobs = new Map();
    this.coins = new Map();
    this.items = new Map();
    this.tickTimer = null;
    this.lastTickAt = Date.now();
    this.lastQuestDayIST = getTodayIST();
    this.seq = 1;
    this.initMobs();
  }

  nextId() { return this.seq++; }

  pickWildernessSpot(typeKey, forcedSide = -1, fixedSpot = null) {
    const cfg = MOB_TYPES[typeKey] || MOB_TYPES.slime_E;
    if (fixedSpot && distanceOutsideSafeZone(fixedSpot.x, fixedSpot.y) >= cfg.minSafeZoneDist && !circleHitsObstacle(fixedSpot.x, fixedSpot.y, cfg.radius + 8)) {
      return { x: fixedSpot.x, y: fixedSpot.y, side: forcedSide >= 0 ? forcedSide : 0 };
    }
    const bands = {
      slime_E: { min: 90, max: 240 },
      slime_D: { min: 220, max: 460 },
      spider_E: { min: 440, max: 720 },
      slime_C: { min: 740, max: 1180 },
      spider_D: { min: 760, max: 1220 },
      golem_E: { min: 760, max: 1180 },
    };
    const band = bands[typeKey] || bands.slime_E;
    const preferredSide = forcedSide >= 0 ? forcedSide : Math.floor(Math.random() * 4);

    for (let t = 0; t < 140; t += 1) {
      const side = t < 90 ? preferredSide : Math.floor(Math.random() * 4);
      const padAlongRoad = t < 70 ? 280 : 1200;
      let x = 0, y = 0;
      if (side === 0) {
        const minX = Math.max(90, SAFE_ZONE.x - band.max);
        const maxX = Math.max(minX + 10, SAFE_ZONE.x - band.min);
        x = minX + Math.random() * (maxX - minX);
        y = Math.max(90, SAFE_ZONE.y - padAlongRoad) + Math.random() * (Math.min(WORLD_H - 90, SAFE_ZONE.y + SAFE_ZONE.h + padAlongRoad) - Math.max(90, SAFE_ZONE.y - padAlongRoad));
      } else if (side === 1) {
        const minX = Math.min(WORLD_W - 100, SAFE_ZONE.x + SAFE_ZONE.w + band.min);
        const maxX = Math.min(WORLD_W - 90, SAFE_ZONE.x + SAFE_ZONE.w + band.max);
        x = minX + Math.random() * Math.max(10, maxX - minX);
        y = Math.max(90, SAFE_ZONE.y - padAlongRoad) + Math.random() * (Math.min(WORLD_H - 90, SAFE_ZONE.y + SAFE_ZONE.h + padAlongRoad) - Math.max(90, SAFE_ZONE.y - padAlongRoad));
      } else if (side === 2) {
        const minY = Math.max(90, SAFE_ZONE.y - band.max);
        const maxY = Math.max(minY + 10, SAFE_ZONE.y - band.min);
        y = minY + Math.random() * (maxY - minY);
        x = Math.max(90, SAFE_ZONE.x - padAlongRoad) + Math.random() * (Math.min(WORLD_W - 90, SAFE_ZONE.x + SAFE_ZONE.w + padAlongRoad) - Math.max(90, SAFE_ZONE.x - padAlongRoad));
      } else {
        const minY = Math.min(WORLD_H - 100, SAFE_ZONE.y + SAFE_ZONE.h + band.min);
        const maxY = Math.min(WORLD_H - 90, SAFE_ZONE.y + SAFE_ZONE.h + band.max);
        y = minY + Math.random() * Math.max(10, maxY - minY);
        x = Math.max(90, SAFE_ZONE.x - padAlongRoad) + Math.random() * (Math.min(WORLD_W - 90, SAFE_ZONE.x + SAFE_ZONE.w + padAlongRoad) - Math.max(90, SAFE_ZONE.x - padAlongRoad));
      }
      const dOut = distanceOutsideSafeZone(x, y);
      if (dOut < cfg.minSafeZoneDist + 16 || dOut > band.max + 160) continue;
      if (circleHitsObstacle(x, y, cfg.radius + 10)) continue;
      return { x, y, side };
    }

    const fallbacks = {
      golem_E: [{ x: 1300, y: 1700, side: 0 }, { x: 3900, y: 1700, side: 1 }, { x: 2600, y: 610, side: 2 }, { x: 2600, y: 2790, side: 3 }],
      spider_D: [{ x: 780, y: TOWN_CENTER.y - 260, side: 0 }, { x: 4420, y: TOWN_CENTER.y + 260, side: 1 }, { x: TOWN_CENTER.x + 280, y: 420, side: 2 }, { x: TOWN_CENTER.x - 280, y: 2980, side: 3 }],
      slime_C: [{ x: 840, y: TOWN_CENTER.y + 260, side: 0 }, { x: 4360, y: TOWN_CENTER.y - 260, side: 1 }, { x: TOWN_CENTER.x - 280, y: 440, side: 2 }, { x: TOWN_CENTER.x + 280, y: 2960, side: 3 }],
      spider_E: [{ x: 1460, y: TOWN_CENTER.y, side: 0 }, { x: 3740, y: TOWN_CENTER.y, side: 1 }, { x: TOWN_CENTER.x, y: 820, side: 2 }, { x: TOWN_CENTER.x, y: 2580, side: 3 }],
    };
    const list = fallbacks[typeKey] || [{ x: 1760, y: TOWN_CENTER.y, side: 0 }, { x: 3440, y: TOWN_CENTER.y, side: 1 }, { x: TOWN_CENTER.x, y: 1120, side: 2 }, { x: TOWN_CENTER.x, y: 2280, side: 3 }];
    return list[preferredSide % list.length];
  }

  initMobs() {
    this.mobs.clear();
    const now = Date.now();
    // 4 guaranteed gate E-tier Slimes
    GATE_SLIME_SPOTS.forEach((spot, i) => {
      const cfg = MOB_TYPES.slime_E;
      this.mobs.set(`slime_E_gate_${i + 1}`, {
        id: `slime_E_gate_${i + 1}`, typeKey: "slime_E", kind: cfg.kind, tier: cfg.tier, side: i, fixedHome: spot,
        x: spot.x, y: spot.y, vx: 0, vy: 0, hp: cfg.maxHp, maxHp: cfg.maxHp, alive: true, aggro: false,
        lastAttackAt: 0, lastWebAt: 0, nextRegenAt: 0, wanderX: spot.x, wanderY: spot.y,
        nextWanderAt: now + 1200 + i * 400, respawnAt: 0, seenHits: new Set(),
      });
    });
    // 4 guaranteed Stone Golems guarding the 4 Stone Ruins road entrances
    RUIN_GOLEM_SPOTS.forEach((spot, i) => {
      const cfg = MOB_TYPES.golem_E;
      this.mobs.set(`golem_E_gate_${i + 1}`, {
        id: `golem_E_gate_${i + 1}`, typeKey: "golem_E", kind: cfg.kind, tier: cfg.tier, side: i, fixedHome: spot,
        x: spot.x, y: spot.y, vx: 0, vy: 0, hp: cfg.maxHp, maxHp: cfg.maxHp, alive: true, aggro: false,
        lastAttackAt: 0, lastWebAt: 0, nextRegenAt: 0, wanderX: spot.x, wanderY: spot.y,
        nextWanderAt: now + 1500 + i * 350, respawnAt: 0, seenHits: new Set(),
      });
    });
    const roster = [
      ...Array.from({ length: 4 }, (_, i) => ({ typeKey: "slime_E", idx: i + 1, side: i % 4 })),
      ...Array.from({ length: 5 }, (_, i) => ({ typeKey: "slime_D", idx: i + 1, side: i % 4 })),
      ...Array.from({ length: 6 }, (_, i) => ({ typeKey: "spider_E", idx: i + 1, side: i % 4 })),
      ...Array.from({ length: 4 }, (_, i) => ({ typeKey: "slime_C", idx: i + 1, side: i % 4 })),
      ...Array.from({ length: 4 }, (_, i) => ({ typeKey: "spider_D", idx: i + 1, side: i % 4 })),
      ...Array.from({ length: 4 }, (_, i) => ({ typeKey: "golem_E", idx: i + 1, side: i % 4 })),
    ];
    for (const r of roster) {
      const cfg = MOB_TYPES[r.typeKey];
      const spot = this.pickWildernessSpot(r.typeKey, r.side, null);
      const id = `${r.typeKey}_${r.idx}`;
      this.mobs.set(id, {
        id, typeKey: r.typeKey, kind: cfg.kind, tier: cfg.tier, side: spot.side, fixedHome: null,
        x: spot.x, y: spot.y, vx: 0, vy: 0, hp: cfg.maxHp, maxHp: cfg.maxHp, alive: true, aggro: false,
        lastAttackAt: 0, lastWebAt: 0, nextRegenAt: 0, wanderX: spot.x, wanderY: spot.y,
        nextWanderAt: now + 900 + r.idx * 350, respawnAt: 0, seenHits: new Set(),
      });
    }
  }

  ensureTickLoop() {
    if (this.mobs.size === 0) this.initMobs();
    if (this.tickTimer) return;
    this.lastTickAt = Date.now();
    this.tickTimer = setInterval(() => { try { this.tick(); } catch {} }, MOB_TICK_MS);
  }

  stopTickLoopIfEmpty() {
    if (this.sessions.size === 0 && this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
  }

  broadcast(payload, exclude = null) {
    const raw = JSON.stringify(payload);
    for (const [sock] of this.sessions.entries()) if (sock !== exclude) try { sock.send(raw); } catch {}
  }

  sendInvSync(sock, meta) {
    if (!sock) return;
    cleanupHotbar(meta);
    meta.maxHp = computePlayerMaxHp(meta);
    meta.hp = Math.min(meta.hp, meta.maxHp);
    try {
      sock.send(JSON.stringify({
        type: "inventory_sync", classId: meta.classId, wizardUnlocked: Boolean(meta.wizardUnlocked),
        archerUnlocked: Boolean(meta.archerUnlocked), level: meta.level, xp: meta.xp, coins: ceilCoins(meta.coins),
        hp: meta.hp, maxHp: meta.maxHp, inventory: meta.inventory, equipped: meta.equipped, hotbar: meta.hotbar,
      }));
    } catch {}
  }

  sendQuestSync(sock, meta) {
    if (!sock) return;
    try { sock.send(JSON.stringify({ type: "quest_sync", activeQuest: meta.activeQuest, completedQuests: meta.completedQuests, completedDayIST: meta.completedDayIST })); } catch {}
  }

  findByClientId(clientId) {
    for (const [sock, m] of this.sessions.entries()) if (m.clientId === clientId) return { sock, meta: m };
    return null;
  }

  serializeMob(m) {
    return { id: m.id, typeKey: m.typeKey, kind: m.kind, tier: m.tier, x: Math.round(m.x), y: Math.round(m.y), vx: Number(m.vx.toFixed(1)), vy: Number(m.vy.toFixed(1)), hp: Math.round(m.hp * 10) / 10, maxHp: m.maxHp, alive: m.alive, aggro: m.aggro };
  }
  serializeCoin(c) { return { id: c.id, x: Math.round(c.x), y: Math.round(c.y), value: ceilCoins(c.value) }; }
  serializeItem(d) { return { id: d.id, uid: d.uid, itemId: d.itemId, qty: d.qty || 1, x: Math.round(d.x), y: Math.round(d.y) }; }

  clampClearPoint(x, y) {
    const cx = Math.max(60, Math.min(WORLD_W - 60, x)), cy = Math.max(60, Math.min(WORLD_H - 60, y));
    if (!circleHitsObstacle(cx, cy, 10)) return { x: cx, y: cy };
    for (let r = 16; r <= 48; r += 16) for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const tx = Math.max(60, Math.min(WORLD_W - 60, cx + Math.cos(a) * r)), ty = Math.max(60, Math.min(WORLD_H - 60, cy + Math.sin(a) * r));
      if (!circleHitsObstacle(tx, ty, 10)) return { x: tx, y: ty };
    }
    return { x: cx, y: cy };
  }

  spawnCoin(x, y, value, ignorePickerId = "", ignoreMs = 0) {
    const val = ceilCoins(value); if (val <= 0) return;
    const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 16);
    const id = `coin_${Date.now().toString(36)}_${this.nextId()}`;
    const coin = { id, x: pt.x, y: pt.y, value: val, ignorePickerId, ignoreUntil: ignoreMs > 0 ? Date.now() + ignoreMs : 0, expiresAt: Date.now() + DROP_EXPIRE_MS };
    this.coins.set(id, coin); this.broadcast({ type: "coin_spawn", coin: this.serializeCoin(coin) });
  }

  spawnDroppedItem(x, y, entry, ignorePickerId = "", ignoreMs = 0) {
    if (!ITEM_DEFS[entry?.itemId]) return;
    const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 28, y + (Math.random() - 0.5) * 24);
    const id = `drop_${Date.now().toString(36)}_${this.nextId()}`;
    const drop = { id, uid: entry.uid || `itm_${Date.now().toString(36)}_${this.nextId()}`, itemId: entry.itemId, qty: Math.max(1, Math.floor(Number(entry.qty) || 1)), x: pt.x, y: pt.y, ignorePickerId, ignoreUntil: ignoreMs > 0 ? Date.now() + ignoreMs : 0, expiresAt: Date.now() + DROP_EXPIRE_MS };
    this.items.set(id, drop); this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) });
  }

  grantXpToMeta(meta, xpAmount) {
    const whole = Math.max(0, Math.floor(Number(xpAmount) || 0)); if (whole <= 0) return;
    meta.xp = (meta.xp || 0) + whole;
    while (meta.xp >= getXpToNext(meta.level)) { meta.xp -= getXpToNext(meta.level); meta.level += 1; }
  }

  distributeKillXp(victimMeta, killerId, rewardPool, now) {
    if (rewardPool <= 0) return;
    const qualifiers = [];
    for (const [attackerId, rec] of victimMeta.damageLog.entries()) {
      if (attackerId === victimMeta.clientId || rec.damage <= 0) continue;
      const found = this.findByClientId(attackerId); if (!found || found.meta.isDead) continue;
      if ((attackerId === killerId && now - rec.lastHitAt <= COMBAT_TAG_MS) || (rec.hits >= ASSIST_MIN_HITS && now - rec.lastHitAt <= ASSIST_WINDOW_MS)) {
        qualifiers.push({ attackerId, sock: found.sock, meta: found.meta, damage: rec.damage, isKiller: attackerId === killerId });
      }
    }
    if (qualifiers.length === 0 && killerId && !String(killerId).startsWith("mob:") && killerId !== victimMeta.clientId) {
      const found = this.findByClientId(killerId); if (found && !found.meta.isDead) qualifiers.push({ attackerId: killerId, sock: found.sock, meta: found.meta, damage: 1, isKiller: true });
    }
    if (qualifiers.length === 0) return;
    const totalQualDmg = qualifiers.reduce((s, q) => s + q.damage, 0); if (totalQualDmg <= 0) return;
    for (const q of qualifiers) {
      const shareRatio = q.damage / totalQualDmg, xpGained = qualifiers.length === 1 ? rewardPool : Math.floor(rewardPool * shareRatio);
      if (xpGained > 0 || q.isKiller) try { q.sock.send(JSON.stringify({ type: "kill_reward", victimId: victimMeta.clientId, victimName: victimMeta.username, xpGained, sharePct: Math.round(shareRatio * 100), isAssist: !q.isKiller, t: now })); } catch {}
    }
  }

  resolvePlayerDeath(meta, sock, killerId, now) {
    const px = meta.x + 16, py = meta.y + 24, wasWizard = meta.classId === "wizard";
    const keptInventory = [];
    for (const entry of meta.inventory) {
      const def = ITEM_DEFS[entry.itemId]; if (!def) continue;
      if (def.type === "consumable") this.spawnDroppedItem(px, py, entry, "", 0);
      else if (wasWizard && entry.starter && def.classReq === "wizard") continue;
      else keptInventory.push(entry);
    }
    const prevCoins = ceilCoins(meta.coins), keptCoins = ceilCoins(prevCoins * 0.75), droppedCoins = Math.max(0, prevCoins - keptCoins);
    if (droppedCoins > 0) this.spawnCoin(px, py, droppedCoins, "", 0);
    const prevLevel = Math.max(1, Math.floor(Number(meta.level) || 1)), prevTotalXp = getTotalXp(prevLevel, meta.xp), keptTotalXp = Math.floor(prevTotalXp * 0.25), rewardPool = Math.max(0, prevTotalXp - keptTotalXp), keptProg = xpToLevelProgress(keptTotalXp);
    this.distributeKillXp(meta, killerId, rewardPool, now);

    meta.wizardUnlocked = false; if (wasWizard) meta.classId = "basic_swordsman";
    meta.isDead = true; meta.combatUntil = 0; meta.webHp = 0; meta.speedBoostUntil = 0; meta.hp = 0; meta.vx = 0; meta.vy = 0; meta.block = false;
    meta.level = keptProg.level; meta.xp = keptProg.xp; meta.coins = keptCoins;
    const cleanAfter = sanitizeInventory(keptInventory, meta.equipped, meta.hotbar, meta.classId);
    meta.inventory = cleanAfter.inventory; meta.equipped = cleanAfter.equipped; meta.hotbar = cleanAfter.hotbar; meta.maxHp = computePlayerMaxHp(meta); meta.damageLog.clear();

    if (sock) {
      this.sendInvSync(sock, meta);
      try { sock.send(JSON.stringify({ type: "death_resolved", prevLevel, lostTotalXp: rewardPool, keptTotalXp, keptLevel: keptProg.level, keptXp: keptProg.xp, keptCoins, droppedCoins, resetToStarterPick: wasWizard })); } catch {}
    }
  }

  checkPickups() {
    if (this.sessions.size === 0) return;
    const now = Date.now();
    for (const [coinId, coin] of [...this.coins.entries()]) {
      for (const [sock, m] of this.sessions.entries()) {
        if (m.isDead || (coin.ignorePickerId === m.clientId && now < coin.ignoreUntil)) continue;
        if (Math.hypot(m.x + 16 - coin.x, m.y + 24 - coin.y) <= PICKUP_DIST) {
          this.coins.delete(coinId); m.coins = ceilCoins((m.coins || 0) + coin.value);
          this.sendInvSync(sock, m); this.broadcast({ type: "coin_picked", coinId, pickerId: m.clientId, value: coin.value }); break;
        }
      }
    }
    for (const [dropId, drop] of [...this.items.entries()]) {
      for (const [sock, m] of this.sessions.entries()) {
        if (m.isDead || (drop.ignorePickerId === m.clientId && now < drop.ignoreUntil)) continue;
        if (Math.hypot(m.x + 16 - drop.x, m.y + 24 - drop.y) <= PICKUP_DIST) {
          const added = addItemToInventory(m, drop.itemId, drop.qty || 1, () => this.nextId(), false); if (!added.ok) continue;
          if (added.remaining > 0) { drop.qty = added.remaining; this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) }); }
          else { this.items.delete(dropId); this.broadcast({ type: "item_picked", dropId, pickerId: m.clientId, itemId: drop.itemId, qty: drop.qty || 1 }); }
          this.sendInvSync(sock, m); break;
        }
      }
    }
  }

  moveMobWithAvoidance(m, dirX, dirY, speed, dt, radius, minTownDist) {
    const step = speed * dt;
    for (const [cxDir, cyDir] of [[dirX, dirY], [dirX, 0], [0, dirY], [-dirY, dirX], [dirY, -dirX]]) {
      const len = Math.hypot(cxDir, cyDir); if (len < 0.05) continue;
      const nx = Math.max(60, Math.min(WORLD_W - 60, m.x + (cxDir / len) * step)), ny = Math.max(60, Math.min(WORLD_H - 60, m.y + (cyDir / len) * step));
      if (distanceOutsideSafeZone(nx, ny) < minTownDist) continue;
      if (!circleHitsObstacle(nx, ny, radius + 2)) { m.x = nx; m.y = ny; m.vx = (cxDir / len) * speed; m.vy = (cyDir / len) * speed; return; }
    }
    m.vx = 0; m.vy = 0;
  }

  tick() {
    if (this.mobs.size === 0) this.initMobs();
    const now = Date.now(), dt = Math.min(0.25, Math.max(0.02, (now - this.lastTickAt) / 1000));
    this.lastTickAt = now;

    const todayIST = getTodayIST(now);
    if (this.lastQuestDayIST !== todayIST) {
      this.lastQuestDayIST = todayIST;
      for (const [sock, pm] of this.sessions.entries()) if (ensureQuestDay(pm, now)) this.sendQuestSync(sock, pm);
    }

    for (const [sock, pm] of this.sessions.entries()) {
      if (pm.isDead) continue;
      if (isPointInSafeZone(pm.x + 16, pm.y + 20, 0) && pm.hp < pm.maxHp && now - (pm.lastSafeHealAt || 0) >= 1000) {
        pm.lastSafeHealAt = now;
        const healAmt = Math.round(pm.maxHp * 0.1 * 10) / 10;
        pm.hp = Math.min(pm.maxHp, Math.round((pm.hp + healAmt) * 10) / 10);
        try { sock.send(JSON.stringify({ type: "safe_heal", amount: healAmt, hp: pm.hp })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock);
      }
    }

    for (const [id, c] of [...this.coins.entries()]) if (now >= c.expiresAt) { this.coins.delete(id); this.broadcast({ type: "coin_remove", coinId: id }); }
    for (const [id, d] of [...this.items.entries()]) if (now >= d.expiresAt) { this.items.delete(id); this.broadcast({ type: "item_remove", dropId: id }); }

    const snap = [];
    for (const m of this.mobs.values()) {
      const cfg = MOB_TYPES[m.typeKey] || MOB_TYPES.slime_E, minTownDist = cfg.minSafeZoneDist || cfg.radius + 16;
      if (!m.alive) {
        if (now >= m.respawnAt) {
          const spot = this.pickWildernessSpot(m.typeKey, m.side, m.fixedHome);
          m.alive = true; m.side = spot.side; m.x = spot.x; m.y = spot.y; m.hp = cfg.maxHp; m.maxHp = cfg.maxHp;
          m.vx = 0; m.vy = 0; m.aggro = false; m.nextRegenAt = 0; m.wanderX = spot.x; m.wanderY = spot.y; m.seenHits.clear();
        } else { snap.push(this.serializeMob(m)); continue; }
      }
      if (distanceOutsideSafeZone(m.x, m.y) < minTownDist) {
        const pushed = pushPointOutOfSafeZone(m.x, m.y, minTownDist + 16); m.x = pushed.x; m.y = pushed.y; m.aggro = false; m.vx = 0; m.vy = 0;
      }
      if (m.hp < m.maxHp) {
        if (!m.nextRegenAt) m.nextRegenAt = now + MOB_REGEN_MS;
        else if (now >= m.nextRegenAt) { m.hp = Math.min(m.maxHp, Math.round((m.hp + 1) * 10) / 10); m.nextRegenAt = m.hp < m.maxHp ? now + MOB_REGEN_MS : 0; this.broadcast({ type: "mob_regen", mobId: m.id, amount: 1, hp: m.hp }); }
      }
      let tSock = null, tMeta = null, best = cfg.aggroRadius;
      for (const [sock, pm] of this.sessions.entries()) {
        if (pm.isDead || now - pm.joinedAt < SPAWN_SHIELD_MS) continue;
        if (distanceOutsideSafeZone(pm.x + 16, pm.y + 20) < minTownDist - 12) continue;
        const d = Math.hypot(pm.x + 16 - m.x, pm.y + 20 - m.y);
        if (d <= best) { best = d; tSock = sock; tMeta = pm; }
      }
      if (tMeta && tSock) {
        m.aggro = true;
        const dx = tMeta.x + 16 - m.x, dy = tMeta.y + 20 - m.y, dist = Math.hypot(dx, dy);
        const wHp = cfg.webHp || 10, wCd = cfg.webCooldownMs || SPIDER_WEB_COOLDOWN_MS;
        if (cfg.canWeb && dist <= SPIDER_WEB_RANGE && (tMeta.webHp || 0) <= 0 && now - (m.lastWebAt || 0) >= wCd) {
          m.lastWebAt = now; tMeta.webHp = wHp; tMeta.combatUntil = now + COMBAT_TAG_MS;
          tMeta.lastAttackerId = `mob:${m.id}`; tMeta.lastAttackerName = cfg.label; tMeta.lastAttackerAt = now;
          try { tSock.send(JSON.stringify({ type: "webbed", webHp: wHp, maxWebHp: wHp, mobId: m.id })); } catch {}
          this.broadcast({ type: "state", ...this.buildPlayerPayload(tMeta, now) });
        }
        if (dist > cfg.attackRange - 6) this.moveMobWithAvoidance(m, dx, dy, cfg.speed, dt, cfg.radius, minTownDist);
        else { m.vx = 0; m.vy = 0; }
        if (dist <= cfg.attackRange && now - m.lastAttackAt >= cfg.attackCooldownMs) {
          m.lastAttackAt = now; tMeta.combatUntil = now + COMBAT_TAG_MS;
          tMeta.lastAttackerId = `mob:${m.id}`; tMeta.lastAttackerName = cfg.label; tMeta.lastAttackerAt = now;
          try { tSock.send(JSON.stringify({ type: "mob_hit", mobId: m.id, typeKey: m.typeKey, label: cfg.label, amount: cfg.damage, t: now })); } catch {}
        }
      } else {
        m.aggro = false;
        if (now >= m.nextWanderAt) {
          const ax = m.fixedHome ? m.fixedHome.x : m.x, ay = m.fixedHome ? m.fixedHome.y : m.y, range = m.fixedHome ? 85 : 220;
          const cx = Math.max(70, Math.min(WORLD_W - 70, ax + (Math.random() - 0.5) * range * 2)), cy = Math.max(70, Math.min(WORLD_H - 70, ay + (Math.random() - 0.5) * range * 2));
          if (distanceOutsideSafeZone(cx, cy) >= minTownDist + 16 && !circleHitsObstacle(cx, cy, cfg.radius + 8)) { m.wanderX = cx; m.wanderY = cy; }
          m.nextWanderAt = now + 2600 + Math.random() * 2400;
        }
        const dx = m.wanderX - m.x, dy = m.wanderY - m.y;
        if (Math.hypot(dx, dy) > 8) this.moveMobWithAvoidance(m, dx, dy, cfg.speed * 0.45, dt, cfg.radius, minTownDist);
        else { m.vx = 0; m.vy = 0; }
      }
      for (const o of this.mobs.values()) {
        if (!o.alive || o.id === m.id) continue;
        const sx = m.x - o.x, sy = m.y - o.y, sd = Math.hypot(sx, sy);
        if (sd > 0.1 && sd < cfg.radius * 2) {
          const push = (cfg.radius * 2 - sd) * 0.35, nx = Math.max(60, Math.min(WORLD_W - 60, m.x + (sx / sd) * push)), ny = Math.max(60, Math.min(WORLD_H - 60, m.y + (sy / sd) * push));
          if (distanceOutsideSafeZone(nx, ny) >= minTownDist && !circleHitsObstacle(nx, ny, cfg.radius)) { m.x = nx; m.y = ny; }
        }
      }
      snap.push(this.serializeMob(m));
    }
    this.checkPickups();
    if (this.sessions.size > 0) this.broadcast({ type: "mobs_tick", mobs: snap });
  }

  cleanupSocket(socket) {
    const meta = this.sessions.get(socket);
    if (!meta) return;
    this.sessions.delete(socket);
    if (meta.accountId && this.accountSockets.get(meta.accountId) === socket) this.accountSockets.delete(meta.accountId);
    if (meta.clientId) this.broadcast({ type: "leave", id: meta.clientId });
    this.stopTickLoopIfEmpty();
  }

  buildPlayerPayload(meta, now) {
    return {
      id: meta.clientId, username: meta.username, x: Math.round(meta.x), y: Math.round(meta.y), vx: meta.vx, vy: meta.vy,
      hp: meta.hp, maxHp: meta.maxHp, level: meta.level, dead: meta.isDead, webHp: meta.webHp || 0,
      speedBoosted: now < (meta.speedBoostUntil || 0), facing: meta.facing, classId: meta.classId,
      weaponId: getEquippedItemId(meta, "weapon"), armorId: getEquippedItemId(meta, "armor"),
      walkPhase: meta.walkPhase, aimAngle: meta.aimAngle, useAimAngle: meta.useAimAngle,
      swingTimer: meta.swingTimer, block: meta.block, spawnProtected: !meta.isDead && now - meta.joinedAt < SPAWN_SHIELD_MS, t: now,
    };
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/status") {
      if (this.mobs.size === 0) this.initMobs();
      let alive = 0;
      const byType = { slime_E: 0, slime_D: 0, slime_C: 0, spider_E: 0, spider_D: 0, golem_E: 0 };
      for (const m of this.mobs.values()) if (m.alive) { alive += 1; byType[m.typeKey] = (byType[m.typeKey] || 0) + 1; }
      return jsonResponse({ ok: true, version: "v8.1", worldSize: `${WORLD_W}x${WORLD_H}`, todayIST: getTodayIST(), totalMobs: this.mobs.size, aliveMobs: alive, byType, players: this.sessions.size });
    }
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    const clientId = String(url.searchParams.get("clientId") || "").slice(0, 48);
    const accountId = String(url.searchParams.get("accountId") || "").slice(0, 64);
    const username = String(url.searchParams.get("username") || "").trim().slice(0, 20);
    if (!clientId || !accountId || !username) return new Response("Missing identity", { status: 400 });

    const humanOk = await verifyTurnstile(String(url.searchParams.get("turnstileToken") || ""), this.env.TURNSTILE_SECRET_KEY, request.headers.get("CF-Connecting-IP") || "");
    if (!humanOk) return new Response("Turnstile failed", { status: 403 });

    const [client, server] = Object.values(new WebSocketPair());
    server.accept();

    const prevSock = this.accountSockets.get(accountId);
    if (prevSock && prevSock !== server) {
      try { prevSock.send(JSON.stringify({ type: "kicked", reason: "Signed in on another device" })); prevSock.close(4001, "Duplicate session"); } catch {}
      this.cleanupSocket(prevSock);
    }

    const nowInit = Date.now();
    const meta = {
      clientId, accountId, username, joinedAt: nowInit, x: SPAWN_POS.x, y: SPAWN_POS.y, vx: 0, vy: 0,
      hp: 100, maxHp: 100, level: 1, xp: 0, coins: 0, wizardUnlocked: false, archerUnlocked: false,
      inventory: [], equipped: { weapon: null, armor: null }, hotbar: Array(HOTBAR_SLOTS).fill(null),
      activeQuest: null, completedQuests: [], completedDayIST: getTodayIST(nowInit),
      syncedOnce: false, isDead: false, webHp: 0, speedBoostUntil: 0, combatUntil: 0,
      lastSafeHealAt: nowInit, lastAttackerId: "", lastAttackerName: "", lastAttackerAt: 0,
      damageLog: new Map(), facing: "right", classId: "basic_swordsman",
      walkPhase: 0, aimAngle: 0, useAimAngle: false, swingTimer: 0, block: false,
      lastMoveAt: nowInit, windowStart: nowInit, msgCount: 0, attackCount: 0, seenHits: new Set(),
    };

    this.sessions.set(server, meta);
    this.accountSockets.set(accountId, server);
    this.ensureTickLoop();

    const playersSnap = [];
    for (const m of this.sessions.values()) if (m.clientId !== clientId) playersSnap.push(this.buildPlayerPayload(m, nowInit));
    server.send(JSON.stringify({ type: "snapshot", serverVersion: "v8.1", todayIST: getTodayIST(nowInit), mobCount: this.mobs.size, players: playersSnap, mobs: [...this.mobs.values()].map((m) => this.serializeMob(m)), coins: [...this.coins.values()].map((c) => this.serializeCoin(c)), items: [...this.items.values()].map((d) => this.serializeItem(d)) }));

    server.addEventListener("message", (event) => {
      const now = Date.now();
      if (now - meta.windowStart >= RATE_WINDOW_MS) { meta.windowStart = now; meta.msgCount = 0; meta.attackCount = 0; }
      if (++meta.msgCount > MAX_MSGS_PER_SEC) { server.close(4008, "Rate limit"); return; }

      let msg; try { msg = JSON.parse(String(event.data || "")); } catch { return; }
      if (!msg?.type) return;

      if (msg.type === "ping") { server.send(JSON.stringify({ type: "pong", t: Number(msg.t) || now })); return; }

      if (msg.type === "sync_profile") {
        if (meta.isDead || meta.syncedOnce) return;
        meta.syncedOnce = true;
        meta.wizardUnlocked = Boolean(msg.wizardUnlocked);
        meta.archerUnlocked = Boolean(msg.archerUnlocked);
        let reqCls = CLASSES[msg.classId] ? msg.classId : "basic_swordsman";
        if (reqCls === "wizard" && !meta.wizardUnlocked) reqCls = "basic_swordsman";
        if (reqCls === "archer" && !meta.archerUnlocked) reqCls = "basic_swordsman";
        meta.classId = reqCls;
        meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1)));
        meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
        meta.coins = ceilCoins(msg.coins);
        const clean = sanitizeInventory(msg.inventory, msg.equipped, msg.hotbar, meta.classId);
        meta.inventory = clean.inventory; meta.equipped = clean.equipped; meta.hotbar = clean.hotbar;
        meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp;
        const qClean = sanitizeQuestState(msg.activeQuest, msg.completedQuests, msg.completedDayIST, now);
        meta.activeQuest = qClean.activeQuest; meta.completedQuests = qClean.completedQuests; meta.completedDayIST = qClean.completedDayIST;
        this.sendInvSync(server, meta); this.sendQuestSync(server, meta);
        return;
      }

      if (msg.type === "accept_quest") {
        if (meta.isDead || !isPointInSafeZone(meta.x + 16, meta.y + 20, 20)) return;
        ensureQuestDay(meta, now);
        const def = QUEST_DEFS[String(msg.questId || "")]; if (!def) return;
        if (meta.completedQuests.includes(def.id)) { this.sendQuestSync(server, meta); server.send(JSON.stringify({ type: "quest_result", ok: false, message: "Already completed today! Refreshes at 12:00 AM IST." })); return; }
        if (meta.activeQuest) { server.send(JSON.stringify({ type: "quest_result", ok: false, message: "Finish or abandon your current quest first." })); return; }
        meta.activeQuest = { id: def.id, progress: 0 };
        this.sendQuestSync(server, meta);
        server.send(JSON.stringify({ type: "quest_result", ok: true, message: `Accepted: ${def.title}` }));
        return;
      }

      if (msg.type === "abandon_quest") {
        if (!meta.activeQuest) return;
        meta.activeQuest = null; this.sendQuestSync(server, meta);
        server.send(JSON.stringify({ type: "quest_result", ok: true, message: "Quest abandoned." }));
        return;
      }

      if (msg.type === "claim_quest") {
        if (meta.isDead || !isPointInSafeZone(meta.x + 16, meta.y + 20, 20)) return;
        ensureQuestDay(meta, now);
        if (!meta.activeQuest) return;
        const def = QUEST_DEFS[meta.activeQuest.id];
        if (!def || meta.activeQuest.progress < def.targetCount) return;
        meta.coins = ceilCoins(meta.coins + def.coinReward);
        this.grantXpToMeta(meta, def.xpReward);
        meta.completedQuests.push(def.id); meta.completedDayIST = getTodayIST(now); meta.activeQuest = null;
        this.sendInvSync(server, meta); this.sendQuestSync(server, meta);
        server.send(JSON.stringify({ type: "quest_result", ok: true, claimed: true, coinReward: def.coinReward, xpReward: def.xpReward, message: `Completed! +${def.coinReward} Coins & +${def.xpReward} XP (Resets 12 AM IST)` }));
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "change_class") {
        if (meta.isDead || now < (meta.combatUntil || 0)) return;
        const nextCls = CLASSES[msg.classId] ? msg.classId : null; if (!nextCls) return;
        if (nextCls === "archer" && !meta.archerUnlocked) {
          if (meta.level < ARCHER_UNLOCK_LEVEL || meta.coins < ARCHER_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Archer requires LVL ${ARCHER_UNLOCK_LEVEL} and ${ARCHER_UNLOCK_COINS} coins to unlock.` })); return; }
          meta.coins = ceilCoins(meta.coins - ARCHER_UNLOCK_COINS); meta.archerUnlocked = true;
        }
        if (nextCls === "wizard" && !meta.wizardUnlocked) {
          if (meta.level < WIZARD_UNLOCK_LEVEL || meta.coins < WIZARD_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Wizard requires LVL ${WIZARD_UNLOCK_LEVEL} and ${WIZARD_UNLOCK_COINS} coins to unlock.` })); return; }
          meta.coins = ceilCoins(meta.coins - WIZARD_UNLOCK_COINS); meta.wizardUnlocked = true;
        }
        const prevCls = meta.classId, isSwitching = nextCls !== prevCls;
        meta.classId = nextCls;
        if (isSwitching) {
          if (!msg.initialPick) { meta.level = 1; meta.xp = 0; }
          meta.inventory = stripOldStarterGear(meta.inventory, prevCls);
          const fresh = makeStarter(nextCls, () => this.nextId());
          for (const st of fresh.inventory) if (meta.inventory.length < MAX_BAG_ITEMS) meta.inventory.push(st);
          const hasW = meta.inventory.find((i) => i.uid === fresh.equipped.weapon), hasA = meta.inventory.find((i) => i.uid === fresh.equipped.armor);
          meta.equipped = { weapon: hasW ? hasW.uid : null, armor: hasA ? hasA.uid : null };
          cleanupHotbar(meta); meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp;
        } else {
          ensureClassStarterPresent(meta, () => this.nextId()); meta.maxHp = computePlayerMaxHp(meta);
        }
        this.sendInvSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "buy_item") {
        if (meta.isDead || !isPointInSafeZone(meta.x + 16, meta.y + 20, 20)) return;
        const itemId = String(msg.itemId || ""), def = ITEM_DEFS[itemId];
        if (!def || !def.shop || (def.classReq && def.classReq !== meta.classId) || meta.coins < def.price) return;
        const added = addItemToInventory(meta, itemId, 1, () => this.nextId(), false);
        if (!added.ok) { server.send(JSON.stringify({ type: "store_result", ok: false, message: added.reason || "Inventory is full." })); return; }
        meta.coins = ceilCoins(meta.coins - def.price);
        if (def.type === "weapon" || def.type === "armor") meta.equipped[def.type] = added.uid;
        meta.maxHp = computePlayerMaxHp(meta); if (def.type === "armor" && def.bonusHp > 0) meta.hp = Math.min(meta.maxHp, meta.hp + def.bonusHp);
        this.sendInvSync(server, meta);
        server.send(JSON.stringify({ type: "store_result", ok: true, itemId, message: def.type === "consumable" ? "Purchased potion! Added to hotbar." : "Purchased and equipped!" }));
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "use_item") {
        if (meta.isDead) return;
        const uid = String(msg.uid || ""), idx = meta.inventory.findIndex((x) => x.uid === uid); if (idx === -1) return;
        const entry = meta.inventory[idx], def = ITEM_DEFS[entry.itemId]; if (!def) return;
        if (def.type === "consumable") {
          if (def.effect === "speed") {
            const dur = def.durationMs || SPEED_POTION_DURATION_MS;
            meta.speedBoostUntil = Math.max(now, meta.speedBoostUntil || 0) + dur;
            entry.qty = (entry.qty || 1) - 1; if (entry.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); }
            this.sendInvSync(server, meta);
            server.send(JSON.stringify({ type: "speed_boost", until: meta.speedBoostUntil, durationSec: Math.round(dur / 1000) }));
            this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
            return;
          }
          if (meta.hp >= meta.maxHp) { server.send(JSON.stringify({ type: "inv_error", message: "Health is already full." })); return; }
          const heal = def.healAmount || POTION_HEAL_AMOUNT;
          meta.hp = Math.min(meta.maxHp, Math.round((meta.hp + heal) * 10) / 10);
          entry.qty = (entry.qty || 1) - 1; if (entry.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); }
          this.sendInvSync(server, meta);
          server.send(JSON.stringify({ type: "potion_used", amount: heal, hp: meta.hp }));
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        } else if (def.type === "weapon" || def.type === "armor") {
          if (def.classReq !== meta.classId) return;
          meta.equipped[def.type] = entry.uid; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
          this.sendInvSync(server, meta);
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        }
        return;
      }

      if (msg.type === "set_hotbar") {
        if (meta.isDead) return;
        const slot = Math.floor(Number(msg.slot)); if (slot < 0 || slot >= HOTBAR_SLOTS) return;
        const uid = msg.uid ? String(msg.uid) : null; cleanupHotbar(meta);
        if (!uid) meta.hotbar[slot] = null;
        else if (meta.inventory.some((x) => x.uid === uid)) { for (let i = 0; i < HOTBAR_SLOTS; i += 1) if (meta.hotbar[i] === uid) meta.hotbar[i] = null; meta.hotbar[slot] = uid; }
        this.sendInvSync(server, meta); return;
      }

      if (msg.type === "equip_item") {
        if (meta.isDead) return;
        const it = meta.inventory.find((x) => x.uid === String(msg.uid || "")), def = it ? ITEM_DEFS[it.itemId] : null;
        if (!it || !def || (def.type !== "weapon" && def.type !== "armor") || def.classReq !== meta.classId) return;
        meta.equipped[def.type] = it.uid; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
        this.sendInvSync(server, meta); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "unequip_slot") {
        if (meta.isDead) return;
        meta.equipped[msg.slot === "armor" ? "armor" : "weapon"] = null; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
        this.sendInvSync(server, meta); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "drop_item") {
        if (meta.isDead) return;
        const uid = String(msg.uid || ""), idx = meta.inventory.findIndex((x) => x.uid === uid); if (idx === -1) return;
        const [removed] = meta.inventory.splice(idx, 1);
        if (meta.equipped.weapon === uid) meta.equipped.weapon = null;
        if (meta.equipped.armor === uid) meta.equipped.armor = null;
        cleanupHotbar(meta); meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
        this.spawnDroppedItem(meta.x + 16, meta.y + 24, removed, meta.clientId, SELF_DROP_IGNORE_MS);
        this.sendInvSync(server, meta); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "drop_coin") {
        if (meta.isDead || meta.coins <= 0) return;
        const amount = Math.max(1, Math.min(meta.coins, ceilCoins(msg.amount))); meta.coins = ceilCoins(meta.coins - amount);
        this.spawnCoin(meta.x + 16, meta.y + 24, amount, meta.clientId, SELF_DROP_IGNORE_MS);
        this.sendInvSync(server, meta); return;
      }

      if (msg.type === "web_hit") {
        if (meta.isDead || (meta.webHp || 0) <= 0) return;
        meta.webHp = Math.max(0, Math.round((meta.webHp - Math.max(0.5, Math.min(25, Number(msg.amount) || 1))) * 10) / 10);
        try { server.send(JSON.stringify({ type: "web_update", webHp: meta.webHp })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      const shieldedSelf = now - meta.joinedAt < SPAWN_SHIELD_MS;
      const selfInSafeZone = isPointInSafeZone(meta.x + 16, meta.y + 20, 0);

      if (msg.type === "respawn") {
        meta.isDead = false; meta.webHp = 0; meta.combatUntil = 0; meta.speedBoostUntil = 0;
        meta.lastAttackerId = ""; meta.lastAttackerName = ""; meta.lastAttackerAt = 0; meta.damageLog.clear();
        meta.joinedAt = now; meta.x = SPAWN_POS.x; meta.y = SPAWN_POS.y; meta.vx = 0; meta.vy = 0;
        meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp; meta.block = false; meta.lastMoveAt = now;
        ensureClassStarterPresent(meta, () => this.nextId()); ensureQuestDay(meta, now);
        this.sendInvSync(server, meta); this.sendQuestSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "died") {
        if (meta.isDead) return;
        this.resolvePlayerDeath(meta, server, String(msg.killerId || ""), now);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "state") {
        if (meta.isDead) return;
        if ((meta.webHp || 0) > 0) { meta.vx = 0; meta.vy = 0; }
        else {
          let tx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, Number(msg.x) || meta.x));
          let ty = Math.max(WORLD_BOUNDS.minY, Math.min(WORLD_BOUNDS.maxY, Number(msg.y) || meta.y));
          if (now < (meta.combatUntil || 0) && isPointInSafeZone(tx + 16, ty + 20, 4)) {
            const pushed = pushPointOutOfSafeZone(tx + 16, ty + 20, 14); tx = pushed.x - 16; ty = pushed.y - 20;
          }
          const maxStep = MAX_SPEED_PX_PER_SEC * Math.max(0.02, Math.min(1, (now - meta.lastMoveAt) / 1000)) * 1.6 + 24;
          const dist = Math.hypot(tx - meta.x, ty - meta.y);
          if (dist <= maxStep) { meta.x = tx; meta.y = ty; }
          else { const a = Math.atan2(ty - meta.y, tx - meta.x); meta.x = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, meta.x + Math.cos(a) * maxStep)); meta.y = Math.max(WORLD_BOUNDS.minY, Math.min(WORLD_BOUNDS.maxY, meta.y + Math.sin(a) * maxStep)); }
          meta.vx = Number(msg.vx) || 0; meta.vy = Number(msg.vy) || 0;
        }
        meta.lastMoveAt = now; meta.username = String(msg.username || meta.username).trim().slice(0, 20) || meta.username;
        meta.hp = Math.max(0, Math.min(meta.maxHp, Number(msg.hp) || 0)); meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1))); meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
        meta.facing = String(msg.facing || "right").slice(0, 10); meta.walkPhase = Number(msg.walkPhase) || 0; meta.aimAngle = Number(msg.aimAngle) || 0; meta.useAimAngle = Boolean(msg.useAimAngle); meta.swingTimer = Number(msg.swingTimer) || 0; meta.block = Boolean(msg.block);
        this.checkPickups(); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      if (msg.type === "projectile") {
        if (meta.isDead || shieldedSelf || meta.block || selfInSafeZone || ++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const allowedKinds = new Set(["arrow", "arcane_bolt", "fire_bolt", "water_bolt"]);
        this.broadcast({
          type: "projectile", ownerId: meta.clientId, kind: allowedKinds.has(msg.kind) ? msg.kind : "arrow",
          x: Number(msg.x) || meta.x, y: Number(msg.y) || meta.y, vx: Number(msg.vx) || 0, vy: Number(msg.vy) || 0,
          angle: Number(msg.angle) || 0, damage: Math.max(0, Math.min(25, Number(msg.damage) || 3)),
          damageType: msg.damageType === "magical" ? "magical" : "physical",
          radius: Number(msg.radius) || 5, splashRadius: Number(msg.splashRadius) || 0,
          pierceLeft: Math.max(0, Math.min(3, Math.floor(Number(msg.pierceLeft) || 0))),
          traveled: 0, maxDist: Math.max(20, Math.min(440, Number(msg.maxDist) || 200)), t: now,
        }, server);
        return;
      }

      if (msg.type === "mob_hit") {
        if (meta.isDead || shieldedSelf || selfInSafeZone || (msg.hitKind === "melee" && meta.block) || ++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const mob = this.mobs.get(String(msg.mobId || "")); if (!mob?.alive) return;
        const hitId = String(msg.hitId || "").slice(0, 64); if (!hitId || mob.seenHits.has(hitId)) return;
        mob.seenHits.add(hitId); if (mob.seenHits.size > 200) mob.seenHits.clear();
        if (Math.hypot(mob.x - (meta.x + 16), mob.y - (meta.y + 20)) > (msg.hitKind === "melee" ? 120 : 460)) return;
        const amount = Math.max(0.5, Math.min(25, Number(msg.amount) || 1));
        mob.hp = Math.max(0, Math.round((mob.hp - amount) * 10) / 10); mob.aggro = true;
        if (!mob.nextRegenAt && mob.hp > 0) mob.nextRegenAt = now + MOB_REGEN_MS;
        meta.combatUntil = now + COMBAT_TAG_MS;
        this.broadcast({ type: "mob_damaged", mobId: mob.id, attackerId: meta.clientId, amount, hp: mob.hp, damageType: msg.damageType === "magical" ? "magical" : "physical" });
        if (mob.hp <= 0) {
          const cfg = MOB_TYPES[mob.typeKey] || MOB_TYPES.slime_E;
          mob.alive = false; mob.vx = 0; mob.vy = 0; mob.aggro = false; mob.nextRegenAt = 0; mob.respawnAt = now + MOB_RESPAWN_MS;
          this.broadcast({ type: "mob_killed", mobId: mob.id, killerId: meta.clientId });
          this.spawnCoin(mob.x, mob.y, cfg.coinDrop, "", 0); this.grantXpToMeta(meta, cfg.xpReward);
          ensureQuestDay(meta, now);
          if (meta.activeQuest) {
            const qDef = QUEST_DEFS[meta.activeQuest.id];
            if (qDef && qDef.targetType === mob.typeKey && meta.activeQuest.progress < qDef.targetCount) { meta.activeQuest.progress += 1; this.sendQuestSync(server, meta); }
          }
          try { server.send(JSON.stringify({ type: "mob_kill_reward", mobId: mob.id, xpGained: cfg.xpReward })); } catch {}
        }
        return;
      }

      if (msg.type === "hit") {
        if (meta.isDead || shieldedSelf || selfInSafeZone || (msg.hitKind === "melee" && meta.block) || ++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const hitId = String(msg.hitId || "").slice(0, 64); if (!hitId || meta.seenHits.has(hitId)) return;
        meta.seenHits.add(hitId); if (meta.seenHits.size > 200) meta.seenHits.clear();
        const target = this.findByClientId(String(msg.targetId || ""));
        if (!target || target.meta.isDead || now - target.meta.joinedAt < SPAWN_SHIELD_MS || isPointInSafeZone(target.meta.x + 16, target.meta.y + 20, 0)) return;
        meta.combatUntil = now + COMBAT_TAG_MS; target.meta.combatUntil = now + COMBAT_TAG_MS;
        target.meta.lastAttackerId = meta.clientId; target.meta.lastAttackerName = meta.username; target.meta.lastAttackerAt = now;
        target.sock.send(JSON.stringify({ type: "hit", hitId, attackerId: meta.clientId, attackerName: meta.username, targetId: target.meta.clientId, amount: Math.max(0.5, Math.min(25, Number(msg.amount) || 1)), damageType: msg.damageType === "magical" ? "magical" : "physical", t: now }));
        return;
      }

      if (msg.type === "hit_result") {
        const attackerId = String(msg.attackerId || ""), finalDmg = Math.max(0, Math.min(25, Number(msg.finalDamage) || 0));
        if (attackerId && attackerId !== meta.clientId && finalDmg > 0) {
          const rec = meta.damageLog.get(attackerId) || { damage: 0, hits: 0, firstHitAt: now, lastHitAt: now };
          rec.damage += finalDmg; rec.hits += 1; rec.lastHitAt = now; meta.damageLog.set(attackerId, rec);
        }
        const attacker = this.findByClientId(attackerId); if (!attacker) return;
        try { attacker.sock.send(JSON.stringify({ type: "hit_result", hitId: String(msg.hitId || "").slice(0, 64), targetId: meta.clientId, finalDamage: finalDmg, blockedPct: Math.max(0, Math.min(35, Math.round(Number(msg.blockedPct) || 0))), damageType: msg.damageType === "magical" ? "magical" : "physical", x: Number(msg.x) || meta.x, y: Number(msg.y) || meta.y })); } catch {}
      }
    });

    server.addEventListener("close", () => this.cleanupSocket(server));
    server.addEventListener("error", () => this.cleanupSocket(server));
    return new Response(null, { status: 101, webSocket: client });
  }
}
