const RATE_WINDOW_MS = 1000;
const MAX_MSGS_PER_SEC = 55;
const MAX_ATTACKS_PER_SEC = 8;
const MAX_SPEED_PX_PER_SEC = 280;
const SPAWN_SHIELD_MS = 3000;
const COMBAT_TAG_MS = 30000;
const ASSIST_WINDOW_MS = 12000;
const ASSIST_MIN_HITS = 2;
const SLIME_TICK_MS = 100;
const SLIME_RESPAWN_MS = 8000;
const SLIME_REGEN_MS = 5000;
const DROP_EXPIRE_MS = 60000;
const SELF_DROP_IGNORE_MS = 2200;
const PICKUP_DIST = 28;
const MAX_BAG_ITEMS = 24;
const WIZARD_UNLOCK_LEVEL = 10;
const WIZARD_UNLOCK_COINS = 100;
const ARENA_BOUNDS = { minX: 24, maxX: 936, minY: 56, maxY: 512 };
const SLIME_BOUNDS = { minX: 52, maxX: 908, minY: 82, maxY: 486 };

const SOLID_OBSTACLES = [
  { x: 209, y: 192, w: 28, h: 18 },
  { x: 344, y: 387, w: 28, h: 18 },
  { x: 589, y: 207, w: 28, h: 18 },
  { x: 729, y: 407, w: 28, h: 18 },
  { x: 479, y: 297, w: 28, h: 18 },
  { x: 270, y: 214, w: 24, h: 12 },
  { x: 661, y: 265, w: 26, h: 12 },
  { x: 528, y: 280, w: 16, h: 16 },
];

const CLASSES = {
  basic_swordsman: { starterWeapon: "wooden_sword", starterArmor: "swordsman_leather" },
  archer: { starterWeapon: "wooden_bow", starterArmor: "archer_leather" },
  wizard: { starterWeapon: "oak_staff", starterArmor: "apprentice_robe" },
};

const ITEM_DEFS = {
  wooden_sword: { type: "weapon", classReq: "basic_swordsman" },
  stone_sword: { type: "weapon", classReq: "basic_swordsman", price: 35, shop: true },
  wooden_bow: { type: "weapon", classReq: "archer" },
  reinforced_bow: { type: "weapon", classReq: "archer", price: 35, shop: true },
  oak_staff: { type: "weapon", classReq: "wizard" },
  swordsman_leather: { type: "armor", classReq: "basic_swordsman" },
  archer_leather: { type: "armor", classReq: "archer" },
  apprentice_robe: { type: "armor", classReq: "wizard" },
};

const SLIME_TIERS = {
  E: {
    tier: "E",
    maxHp: 25,
    damage: 3,
    xpReward: 8,
    coinDrop: 1,
    speed: 42,
    aggroRadius: 175,
    attackRange: 38,
    attackCooldownMs: 1400,
    radius: 13,
  },
};

const SLIME_REGIONS = [
  { x1: 60, y1: 88, x2: 175, y2: 195 },
  { x1: 310, y1: 88, x2: 530, y2: 195 },
  { x1: 675, y1: 88, x2: 900, y2: 225 },
  { x1: 60, y1: 335, x2: 290, y2: 478 },
  { x1: 425, y1: 345, x2: 650, y2: 478 },
  { x1: 795, y1: 280, x2: 900, y2: 478 },
];

// Always round up coins ONLY if decimal; never allow negative or fractional coins
function ceilCoins(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.ceil(num);
}

function getXpToNext(level) {
  const safe = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  return Math.round(100 * Math.pow(safe, 1.5));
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

function circleHitsObstacle(cx, cy, radius) {
  for (const r of SOLID_OBSTACLES) {
    const x = Math.max(r.x, Math.min(cx, r.x + r.w));
    const y = Math.max(r.y, Math.min(cy, r.y + r.h));
    if (Math.hypot(cx - x, cy - y) < radius) return true;
  }
  return false;
}

function makeStarter(classId, seqFn) {
  const cls = CLASSES[classId] || CLASSES.basic_swordsman;
  const wUid = `itm_${Date.now().toString(36)}_${seqFn()}`;
  const aUid = `itm_${Date.now().toString(36)}_${seqFn()}`;
  return {
    inventory: [
      { uid: wUid, itemId: cls.starterWeapon, starter: true },
      { uid: aUid, itemId: cls.starterArmor, starter: true },
    ],
    equipped: { weapon: wUid, armor: aUid },
  };
}

function stripOldStarterGear(inventory, prevClassId) {
  const prevCls = CLASSES[prevClassId];
  let removedLegacyW = false;
  let removedLegacyA = false;
  const hadExplicitStarter = inventory.some((it) => it.starter);

  return inventory.filter((it) => {
    if (it.starter) return false;
    // Also clean up unflagged legacy starter items from the class we are leaving
    if (!hadExplicitStarter && prevCls) {
      if (!removedLegacyW && it.itemId === prevCls.starterWeapon) {
        removedLegacyW = true;
        return false;
      }
      if (!removedLegacyA && it.itemId === prevCls.starterArmor) {
        removedLegacyA = true;
        return false;
      }
    }
    return true;
  });
}

function sanitizeInventory(rawInv, rawEq, classId) {
  const clean = [];
  const seen = new Set();
  if (Array.isArray(rawInv)) {
    for (const it of rawInv) {
      if (clean.length >= MAX_BAG_ITEMS) break;
      if (!it || typeof it.uid !== "string" || !ITEM_DEFS[it.itemId] || seen.has(it.uid)) continue;
      seen.add(it.uid);
      clean.push({ uid: it.uid.slice(0, 48), itemId: it.itemId, starter: Boolean(it.starter) });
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
  return { inventory: clean, equipped: eq };
}

function getEquippedItemId(meta, slot) {
  const uid = meta.equipped?.[slot];
  if (!uid) return null;
  const it = meta.inventory.find((x) => x.uid === uid);
  const def = it ? ITEM_DEFS[it.itemId] : null;
  return def && def.type === slot && def.classReq === meta.classId ? it.itemId : null;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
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
    if (url.pathname === "/ws") {
      const roomName = (url.searchParams.get("room") || "global").slice(0, 32);
      return env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(roomName)).fetch(request);
    }
    return new Response("rpgreborn arena worker ok", { status: 200 });
  },
};

export class ArenaRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sessions = new Map();
    this.accountSockets = new Map();
    this.slimes = new Map();
    this.coins = new Map();
    this.items = new Map();
    this.tickTimer = null;
    this.lastTickAt = Date.now();
    this.seq = 1;
    this.initSlimes();
  }

  nextId() {
    return this.seq++;
  }

  pickRandomSlimeSpot(excludeRegionIdx = -1, radius = 13) {
    const usedRegions = new Set();
    for (const o of this.slimes.values()) if (o.alive) usedRegions.add(o.regionIdx);
    const candidates = SLIME_REGIONS.map((_, i) => i).filter((i) => i !== excludeRegionIdx);
    const open = candidates.filter((i) => !usedRegions.has(i));
    const pool = open.length > 0 ? open : candidates;
    const regionIdx = pool[Math.floor(Math.random() * pool.length)];
    const reg = SLIME_REGIONS[regionIdx];

    for (let t = 0; t < 20; t += 1) {
      const x = reg.x1 + Math.random() * (reg.x2 - reg.x1);
      const y = reg.y1 + Math.random() * (reg.y2 - reg.y1);
      if (!circleHitsObstacle(x, y, radius + 6) && Math.hypot(x - 216, y - 276) > 85) {
        return { x, y, regionIdx, homeX: (reg.x1 + reg.x2) / 2, homeY: (reg.y1 + reg.y2) / 2 };
      }
    }
    return { x: (reg.x1 + reg.x2) / 2, y: (reg.y1 + reg.y2) / 2, regionIdx, homeX: (reg.x1 + reg.x2) / 2, homeY: (reg.y1 + reg.y2) / 2 };
  }

  initSlimes() {
    this.slimes.clear();
    const cfg = SLIME_TIERS.E;
    for (let i = 1; i <= 4; i += 1) {
      const spot = this.pickRandomSlimeSpot(-1, cfg.radius);
      const id = `slime_E_${i}`;
      this.slimes.set(id, {
        id,
        tier: "E",
        regionIdx: spot.regionIdx,
        homeX: spot.homeX,
        homeY: spot.homeY,
        x: spot.x,
        y: spot.y,
        vx: 0,
        vy: 0,
        hp: cfg.maxHp,
        maxHp: cfg.maxHp,
        alive: true,
        aggro: false,
        lastAttackAt: 0,
        nextRegenAt: 0,
        wanderX: spot.x,
        wanderY: spot.y,
        nextWanderAt: Date.now() + 900 + i * 600,
        respawnAt: 0,
        seenHits: new Set(),
      });
    }
  }

  ensureTickLoop() {
    if (this.tickTimer) return;
    this.lastTickAt = Date.now();
    this.tickTimer = setInterval(() => {
      try { this.tick(); } catch {}
    }, SLIME_TICK_MS);
  }

  stopTickLoopIfEmpty() {
    if (this.sessions.size === 0 && this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  broadcast(payload, exclude = null) {
    const raw = JSON.stringify(payload);
    for (const [sock] of this.sessions.entries()) {
      if (sock !== exclude) {
        try { sock.send(raw); } catch {}
      }
    }
  }

  sendInvSync(sock, meta) {
    if (!sock) return;
    try {
      sock.send(JSON.stringify({
        type: "inventory_sync",
        classId: meta.classId,
        wizardUnlocked: Boolean(meta.wizardUnlocked),
        level: meta.level,
        xp: meta.xp,
        coins: ceilCoins(meta.coins),
        inventory: meta.inventory,
        equipped: meta.equipped,
      }));
    } catch {}
  }

  findByClientId(clientId) {
    for (const [sock, m] of this.sessions.entries()) {
      if (m.clientId === clientId) return { sock, meta: m };
    }
    return null;
  }

  serializeSlime(s) {
    return {
      id: s.id,
      tier: s.tier,
      x: Math.round(s.x),
      y: Math.round(s.y),
      vx: Number(s.vx.toFixed(1)),
      vy: Number(s.vy.toFixed(1)),
      hp: Math.round(s.hp * 10) / 10,
      maxHp: s.maxHp,
      alive: s.alive,
      aggro: s.aggro,
    };
  }

  serializeCoin(c) {
    return { id: c.id, x: Math.round(c.x), y: Math.round(c.y), value: ceilCoins(c.value) };
  }

  serializeItem(d) {
    return { id: d.id, uid: d.uid, itemId: d.itemId, x: Math.round(d.x), y: Math.round(d.y) };
  }

  clampClearPoint(x, y) {
    const cx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, x));
    const cy = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, y));
    if (!circleHitsObstacle(cx, cy, 10)) return { x: cx, y: cy };
    for (let r = 16; r <= 48; r += 16) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const tx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, cx + Math.cos(a) * r));
        const ty = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, cy + Math.sin(a) * r));
        if (!circleHitsObstacle(tx, ty, 10)) return { x: tx, y: ty };
      }
    }
    return { x: cx, y: cy };
  }

  spawnCoin(x, y, value, ignorePickerId = "", ignoreMs = 0) {
    const val = ceilCoins(value);
    if (val <= 0) return;
    const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 16);
    const id = `coin_${Date.now().toString(36)}_${this.nextId()}`;
    const coin = {
      id,
      x: pt.x,
      y: pt.y,
      value: val,
      ignorePickerId,
      ignoreUntil: ignoreMs > 0 ? Date.now() + ignoreMs : 0,
      expiresAt: Date.now() + DROP_EXPIRE_MS,
    };
    this.coins.set(id, coin);
    this.broadcast({ type: "coin_spawn", coin: this.serializeCoin(coin) });
  }

  spawnDroppedItem(x, y, entry, ignorePickerId = "", ignoreMs = 0) {
    if (!ITEM_DEFS[entry?.itemId]) return;
    const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 28, y + (Math.random() - 0.5) * 24);
    const id = `drop_${Date.now().toString(36)}_${this.nextId()}`;
    const drop = {
      id,
      uid: entry.uid || `itm_${Date.now().toString(36)}_${this.nextId()}`,
      itemId: entry.itemId,
      x: pt.x,
      y: pt.y,
      ignorePickerId,
      ignoreUntil: ignoreMs > 0 ? Date.now() + ignoreMs : 0,
      expiresAt: Date.now() + DROP_EXPIRE_MS,
    };
    this.items.set(id, drop);
    this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) });
  }

  // Distribute 75% of victim's XP among continuous attackers by % damage dealt
  distributeKillXp(victimMeta, killerId, rewardPool, now) {
    if (rewardPool <= 0) return;

    const qualifiers = [];
    for (const [attackerId, rec] of victimMeta.damageLog.entries()) {
      if (attackerId === victimMeta.clientId || rec.damage <= 0) continue;
      const found = this.findByClientId(attackerId);
      if (!found || found.meta.isDead) continue;

      const isKiller = attackerId === killerId && now - rec.lastHitAt <= COMBAT_TAG_MS;
      const isContinuous = rec.hits >= ASSIST_MIN_HITS && now - rec.lastHitAt <= ASSIST_WINDOW_MS;
      if (isKiller || isContinuous) {
        qualifiers.push({ attackerId, sock: found.sock, meta: found.meta, damage: rec.damage, isKiller });
      }
    }

    // Fallback if killer landed a single finishing blow not yet recorded in damageLog
    if (qualifiers.length === 0 && killerId && !String(killerId).startsWith("mob:") && killerId !== victimMeta.clientId) {
      const found = this.findByClientId(killerId);
      if (found && !found.meta.isDead) {
        qualifiers.push({ attackerId: killerId, sock: found.sock, meta: found.meta, damage: 1, isKiller: true });
      }
    }

    if (qualifiers.length === 0) return;

    const totalQualDmg = qualifiers.reduce((sum, q) => sum + q.damage, 0);
    if (totalQualDmg <= 0) return;

    for (const q of qualifiers) {
      const shareRatio = q.damage / totalQualDmg;
      const sharePct = Math.round(shareRatio * 100);
      const xpGained = qualifiers.length === 1 ? rewardPool : Math.floor(rewardPool * shareRatio);
      if (xpGained > 0 || q.isKiller) {
        try {
          q.sock.send(JSON.stringify({
            type: "kill_reward",
            victimId: victimMeta.clientId,
            victimName: victimMeta.username,
            xpGained,
            sharePct,
            isAssist: !q.isKiller,
            t: now,
          }));
        } catch {}
      }
    }
  }

  // Death penalty: drop all items, keep 75% coins (ceil), drop 25% coins, keep 25% XP, lock Wizard
  resolvePlayerDeath(meta, sock, killerId, now) {
    const px = meta.x + 16;
    const py = meta.y + 24;

    for (const entry of meta.inventory) {
      this.spawnDroppedItem(px, py, entry, "", 0);
    }

    const prevCoins = ceilCoins(meta.coins);
    const keptCoins = ceilCoins(prevCoins * 0.75);
    const droppedCoins = Math.max(0, prevCoins - keptCoins);
    if (droppedCoins > 0) {
      this.spawnCoin(px, py, droppedCoins, "", 0);
    }

    const prevLevel = Math.max(1, Math.floor(Number(meta.level) || 1));
    const prevTotalXp = getTotalXp(prevLevel, meta.xp);
    const keptTotalXp = Math.floor(prevTotalXp * 0.25);
    const rewardPool = Math.max(0, prevTotalXp - keptTotalXp);
    const keptProg = xpToLevelProgress(keptTotalXp);

    this.distributeKillXp(meta, killerId, rewardPool, now);

    const wasWizard = meta.classId === "wizard";
    meta.wizardUnlocked = false;
    if (wasWizard) {
      meta.classId = "basic_swordsman";
    }

    meta.isDead = true;
    meta.combatUntil = 0;
    meta.hp = 0;
    meta.vx = 0;
    meta.vy = 0;
    meta.block = false;
    meta.level = keptProg.level;
    meta.xp = keptProg.xp;
    meta.coins = keptCoins;
    meta.inventory = [];
    meta.equipped = { weapon: null, armor: null };
    meta.damageLog.clear();

    if (sock) {
      this.sendInvSync(sock, meta);
      try {
        sock.send(JSON.stringify({
          type: "death_resolved",
          prevLevel,
          lostTotalXp: rewardPool,
          keptTotalXp,
          keptLevel: keptProg.level,
          keptXp: keptProg.xp,
          keptCoins,
          droppedCoins,
          resetToStarterPick: wasWizard,
        }));
      } catch {}
    }

    return {
      lostLevel: prevLevel,
      lostTotalXp: rewardPool,
      keptLevel: keptProg.level,
      keptXp: keptProg.xp,
      keptCoins,
      droppedCoins,
      resetToStarterPick: wasWizard,
    };
  }

  checkPickups() {
    if (this.sessions.size === 0) return;
    const now = Date.now();
    for (const [coinId, coin] of [...this.coins.entries()]) {
      for (const [sock, m] of this.sessions.entries()) {
        if (m.isDead) continue;
        if (coin.ignorePickerId === m.clientId && now < coin.ignoreUntil) continue;
        if (Math.hypot(m.x + 16 - coin.x, m.y + 24 - coin.y) <= PICKUP_DIST) {
          this.coins.delete(coinId);
          m.coins = ceilCoins((m.coins || 0) + coin.value);
          this.sendInvSync(sock, m);
          this.broadcast({ type: "coin_picked", coinId, pickerId: m.clientId, value: coin.value });
          break;
        }
      }
    }
    for (const [dropId, drop] of [...this.items.entries()]) {
      for (const [sock, m] of this.sessions.entries()) {
        if (m.isDead || m.inventory.length >= MAX_BAG_ITEMS) continue;
        if (drop.ignorePickerId === m.clientId && now < drop.ignoreUntil) continue;
        if (Math.hypot(m.x + 16 - drop.x, m.y + 24 - drop.y) <= PICKUP_DIST) {
          this.items.delete(dropId);
          m.inventory.push({ uid: drop.uid, itemId: drop.itemId, starter: false });
          this.sendInvSync(sock, m);
          this.broadcast({ type: "item_picked", dropId, pickerId: m.clientId, itemId: drop.itemId });
          break;
        }
      }
    }
  }

  moveSlimeWithAvoidance(s, dirX, dirY, speed, dt, radius) {
    const step = speed * dt;
    for (const [cxDir, cyDir] of [[dirX, dirY], [dirX, 0], [0, dirY], [-dirY, dirX], [dirY, -dirX]]) {
      const len = Math.hypot(cxDir, cyDir);
      if (len < 0.05) continue;
      const nx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, s.x + (cxDir / len) * step));
      const ny = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, s.y + (cyDir / len) * step));
      if (!circleHitsObstacle(nx, ny, radius + 2)) {
        s.x = nx;
        s.y = ny;
        s.vx = (cxDir / len) * speed;
        s.vy = (cyDir / len) * speed;
        return;
      }
    }
    s.vx = 0;
    s.vy = 0;
  }

  tick() {
    const now = Date.now();
    const dt = Math.min(0.25, Math.max(0.02, (now - this.lastTickAt) / 1000));
    this.lastTickAt = now;

    for (const [id, c] of [...this.coins.entries()]) {
      if (now >= c.expiresAt) {
        this.coins.delete(id);
        this.broadcast({ type: "coin_remove", coinId: id });
      }
    }
    for (const [id, d] of [...this.items.entries()]) {
      if (now >= d.expiresAt) {
        this.items.delete(id);
        this.broadcast({ type: "item_remove", dropId: id });
      }
    }

    const snap = [];
    for (const s of this.slimes.values()) {
      const cfg = SLIME_TIERS[s.tier] || SLIME_TIERS.E;
      if (!s.alive) {
        if (now >= s.respawnAt) {
          const spot = this.pickRandomSlimeSpot(s.regionIdx, cfg.radius);
          s.alive = true;
          s.regionIdx = spot.regionIdx;
          s.homeX = spot.homeX;
          s.homeY = spot.homeY;
          s.x = spot.x;
          s.y = spot.y;
          s.hp = cfg.maxHp;
          s.maxHp = cfg.maxHp;
          s.vx = 0;
          s.vy = 0;
          s.aggro = false;
          s.nextRegenAt = 0;
          s.wanderX = spot.x;
          s.wanderY = spot.y;
          s.seenHits.clear();
        } else {
          snap.push(this.serializeSlime(s));
          continue;
        }
      }

      if (s.hp < s.maxHp) {
        if (!s.nextRegenAt) s.nextRegenAt = now + SLIME_REGEN_MS;
        else if (now >= s.nextRegenAt) {
          s.hp = Math.min(s.maxHp, Math.round((s.hp + 1) * 10) / 10);
          s.nextRegenAt = s.hp < s.maxHp ? now + SLIME_REGEN_MS : 0;
          this.broadcast({ type: "slime_regen", slimeId: s.id, amount: 1, hp: s.hp });
        }
      }

      let tSock = null;
      let tMeta = null;
      let best = cfg.aggroRadius;
      for (const [sock, m] of this.sessions.entries()) {
        if (m.isDead || now - m.joinedAt < SPAWN_SHIELD_MS) continue;
        const d = Math.hypot(m.x + 16 - s.x, m.y + 20 - s.y);
        if (d <= best) {
          best = d;
          tSock = sock;
          tMeta = m;
        }
      }

      if (tMeta && tSock) {
        s.aggro = true;
        const dx = tMeta.x + 16 - s.x;
        const dy = tMeta.y + 20 - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist > cfg.attackRange - 6) this.moveSlimeWithAvoidance(s, dx, dy, cfg.speed, dt, cfg.radius);
        else { s.vx = 0; s.vy = 0; }
        if (dist <= cfg.attackRange && now - s.lastAttackAt >= cfg.attackCooldownMs) {
          s.lastAttackAt = now;
          tMeta.combatUntil = now + COMBAT_TAG_MS;
          tMeta.lastAttackerId = `mob:${s.id}`;
          tMeta.lastAttackerName = `${s.tier}-Tier Slime`;
          tMeta.lastAttackerAt = now;
          try {
            tSock.send(JSON.stringify({ type: "mob_hit", slimeId: s.id, tier: s.tier, amount: cfg.damage, t: now }));
          } catch {}
        }
      } else {
        s.aggro = false;
        if (now >= s.nextWanderAt) {
          const reg = SLIME_REGIONS[s.regionIdx] || SLIME_REGIONS[0];
          s.wanderX = reg.x1 + Math.random() * (reg.x2 - reg.x1);
          s.wanderY = reg.y1 + Math.random() * (reg.y2 - reg.y1);
          s.nextWanderAt = now + 2600 + Math.random() * 2400;
        }
        const dx = s.wanderX - s.x;
        const dy = s.wanderY - s.y;
        if (Math.hypot(dx, dy) > 8) this.moveSlimeWithAvoidance(s, dx, dy, cfg.speed * 0.45, dt, cfg.radius);
        else { s.vx = 0; s.vy = 0; }
      }

      for (const o of this.slimes.values()) {
        if (!o.alive || o.id === s.id) continue;
        const sx = s.x - o.x;
        const sy = s.y - o.y;
        const sd = Math.hypot(sx, sy);
        if (sd > 0.1 && sd < cfg.radius * 2) {
          const push = (cfg.radius * 2 - sd) * 0.35;
          const nx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, s.x + (sx / sd) * push));
          const ny = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, s.y + (sy / sd) * push));
          if (!circleHitsObstacle(nx, ny, cfg.radius)) { s.x = nx; s.y = ny; }
        }
      }
      snap.push(this.serializeSlime(s));
    }

    this.checkPickups();
    if (this.sessions.size > 0) this.broadcast({ type: "slimes_tick", slimes: snap });
  }

  cleanupSocket(socket) {
    const meta = this.sessions.get(socket);
    if (!meta) return;
    this.sessions.delete(socket);
    if (meta.accountId && this.accountSockets.get(meta.accountId) === socket) {
      this.accountSockets.delete(meta.accountId);
    }

    const now = Date.now();
    if (!meta.isDead && now < (meta.combatUntil || 0)) {
      const killerId =
        meta.lastAttackerId &&
        !String(meta.lastAttackerId).startsWith("mob:") &&
        meta.lastAttackerId !== meta.clientId &&
        now - (meta.lastAttackerAt || 0) <= COMBAT_TAG_MS
          ? meta.lastAttackerId
          : "";
      const summary = this.resolvePlayerDeath(meta, null, killerId, now);
      if (meta.accountId) {
        void this.state.storage.put(`combatLogDeath:${meta.accountId}`, {
          ...summary,
          killerName: meta.lastAttackerName || "PvP/Combat",
          at: now,
        });
      }
    }

    if (meta.clientId) this.broadcast({ type: "leave", id: meta.clientId });
    this.stopTickLoopIfEmpty();
  }

  buildPlayerPayload(meta, now) {
    return {
      id: meta.clientId,
      username: meta.username,
      x: Math.round(meta.x),
      y: Math.round(meta.y),
      vx: meta.vx,
      vy: meta.vy,
      hp: meta.hp,
      maxHp: meta.maxHp,
      level: meta.level,
      dead: meta.isDead,
      facing: meta.facing,
      classId: meta.classId,
      weaponId: getEquippedItemId(meta, "weapon"),
      armorId: getEquippedItemId(meta, "armor"),
      walkPhase: meta.walkPhase,
      aimAngle: meta.aimAngle,
      useAimAngle: meta.useAimAngle,
      swingTimer: meta.swingTimer,
      block: meta.block,
      spawnProtected: !meta.isDead && now - meta.joinedAt < SPAWN_SHIELD_MS,
      t: now,
    };
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    const url = new URL(request.url);
    const clientId = String(url.searchParams.get("clientId") || "").slice(0, 48);
    const accountId = String(url.searchParams.get("accountId") || "").slice(0, 64);
    const username = String(url.searchParams.get("username") || "").trim().slice(0, 20);
    if (!clientId || !accountId || !username) return new Response("Missing identity", { status: 400 });

    const humanOk = await verifyTurnstile(
      String(url.searchParams.get("turnstileToken") || ""),
      this.env.TURNSTILE_SECRET_KEY,
      request.headers.get("CF-Connecting-IP") || ""
    );
    if (!humanOk) return new Response("Turnstile failed", { status: 403 });

    const [client, server] = Object.values(new WebSocketPair());
    server.accept();

    const prevSock = this.accountSockets.get(accountId);
    if (prevSock && prevSock !== server) {
      try {
        prevSock.send(JSON.stringify({ type: "kicked", reason: "Signed in on another device" }));
        prevSock.close(4001, "Duplicate session");
      } catch {}
      this.cleanupSocket(prevSock);
    }

    const pendingDeath = await this.state.storage.get(`combatLogDeath:${accountId}`);
    if (pendingDeath) await this.state.storage.delete(`combatLogDeath:${accountId}`);

    const nowInit = Date.now();
    const meta = {
      clientId,
      accountId,
      username,
      joinedAt: nowInit,
      x: 200,
      y: 256,
      vx: 0,
      vy: 0,
      hp: pendingDeath ? 0 : 100,
      maxHp: 100,
      level: pendingDeath ? (pendingDeath.keptLevel || 1) : 1,
      xp: pendingDeath ? (pendingDeath.keptXp || 0) : 0,
      coins: pendingDeath ? ceilCoins(pendingDeath.keptCoins) : 0,
      wizardUnlocked: false,
      inventory: [],
      equipped: { weapon: null, armor: null },
      syncedOnce: false,
      isDead: Boolean(pendingDeath),
      combatUntil: 0,
      lastAttackerId: "",
      lastAttackerName: "",
      lastAttackerAt: 0,
      damageLog: new Map(),
      facing: "right",
      classId: "basic_swordsman",
      walkPhase: 0,
      aimAngle: 0,
      useAimAngle: false,
      swingTimer: 0,
      block: false,
      lastMoveAt: nowInit,
      windowStart: nowInit,
      msgCount: 0,
      attackCount: 0,
      seenHits: new Set(),
    };

    this.sessions.set(server, meta);
    this.accountSockets.set(accountId, server);
    this.ensureTickLoop();

    const playersSnap = [];
    for (const m of this.sessions.values()) {
      if (m.clientId !== clientId) playersSnap.push(this.buildPlayerPayload(m, nowInit));
    }

    server.send(JSON.stringify({
      type: "snapshot",
      players: playersSnap,
      slimes: [...this.slimes.values()].map((s) => this.serializeSlime(s)),
      coins: [...this.coins.values()].map((c) => this.serializeCoin(c)),
      items: [...this.items.values()].map((d) => this.serializeItem(d)),
    }));

    if (pendingDeath) {
      server.send(JSON.stringify({
        type: "combat_log_death",
        lostLevel: pendingDeath.lostLevel || 1,
        lostTotalXp: pendingDeath.lostTotalXp || 0,
        keptLevel: pendingDeath.keptLevel || 1,
        keptXp: pendingDeath.keptXp || 0,
        keptCoins: ceilCoins(pendingDeath.keptCoins),
        droppedCoins: ceilCoins(pendingDeath.droppedCoins),
        killerName: pendingDeath.killerName || "PvP/Combat",
        resetToStarterPick: Boolean(pendingDeath.resetToStarterPick),
      }));
    }

    server.addEventListener("message", (event) => {
      const now = Date.now();
      if (now - meta.windowStart >= RATE_WINDOW_MS) {
        meta.windowStart = now;
        meta.msgCount = 0;
        meta.attackCount = 0;
      }
      if (++meta.msgCount > MAX_MSGS_PER_SEC) {
        server.close(4008, "Rate limit");
        return;
      }

      let msg;
      try { msg = JSON.parse(String(event.data || "")); } catch { return; }
      if (!msg?.type) return;

      if (msg.type === "ping") {
        server.send(JSON.stringify({ type: "pong", t: Number(msg.t) || now }));
        return;
      }

      if (msg.type === "sync_profile") {
        if (meta.isDead || meta.syncedOnce) return;
        meta.syncedOnce = true;
        meta.wizardUnlocked = Boolean(msg.wizardUnlocked);
        let reqCls = CLASSES[msg.classId] ? msg.classId : "basic_swordsman";
        if (reqCls === "wizard" && !meta.wizardUnlocked) reqCls = "basic_swordsman";
        meta.classId = reqCls;
        meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1)));
        meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
        meta.coins = ceilCoins(msg.coins);
        const clean = sanitizeInventory(msg.inventory, msg.equipped, meta.classId);
        meta.inventory = clean.inventory;
        meta.equipped = clean.equipped;
        this.sendInvSync(server, meta);
        return;
      }

      if (msg.type === "change_class") {
        if (meta.isDead || now < (meta.combatUntil || 0)) return;
        const nextCls = CLASSES[msg.classId] ? msg.classId : null;
        if (!nextCls) return;

        // Wizard unlock gate: requires Level 10 and 100 Coins if not yet unlocked
        if (nextCls === "wizard" && !meta.wizardUnlocked) {
          if (meta.level < WIZARD_UNLOCK_LEVEL || meta.coins < WIZARD_UNLOCK_COINS) {
            server.send(JSON.stringify({
              type: "class_error",
              message: `Wizard requires LVL ${WIZARD_UNLOCK_LEVEL} and ${WIZARD_UNLOCK_COINS} coins to unlock.`,
            }));
            return;
          }
          meta.coins = ceilCoins(meta.coins - WIZARD_UNLOCK_COINS);
          meta.wizardUnlocked = true;
        }

        const prevCls = meta.classId;
        const isSwitching = nextCls !== prevCls || !msg.initialPick;
        meta.classId = nextCls;

        if (!msg.initialPick && nextCls !== prevCls) {
          meta.level = 1;
          meta.xp = 0;
          meta.hp = meta.maxHp;
        }

        if (isSwitching || meta.inventory.length === 0) {
          // Delete old class starter items, keep bought/looted items, grant & equip new class starter items
          meta.inventory = stripOldStarterGear(meta.inventory, prevCls);
          const fresh = makeStarter(nextCls, () => this.nextId());
          for (const st of fresh.inventory) {
            if (meta.inventory.length < MAX_BAG_ITEMS) meta.inventory.push(st);
          }
          const hasW = meta.inventory.find((i) => i.uid === fresh.equipped.weapon);
          const hasA = meta.inventory.find((i) => i.uid === fresh.equipped.armor);
          meta.equipped = { weapon: hasW ? hasW.uid : null, armor: hasA ? hasA.uid : null };
        }

        this.sendInvSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "buy_item") {
        if (meta.isDead) return;
        const itemId = String(msg.itemId || "");
        const def = ITEM_DEFS[itemId];
        if (!def || !def.shop) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "Item not sold in store." }));
          return;
        }
        if (def.classReq !== meta.classId) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "Only available for its matching class." }));
          return;
        }
        if (meta.coins < def.price) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: `Need ${def.price} coins (you have ${meta.coins}).` }));
          return;
        }
        if (meta.inventory.length >= MAX_BAG_ITEMS) {
          server.send(JSON.stringify({ type: "store_result", ok: false, message: "Inventory is full." }));
          return;
        }

        meta.coins = ceilCoins(meta.coins - def.price);
        const uid = `itm_${Date.now().toString(36)}_${this.nextId()}`;
        meta.inventory.push({ uid, itemId, starter: false });
        meta.equipped[def.type] = uid;

        this.sendInvSync(server, meta);
        server.send(JSON.stringify({ type: "store_result", ok: true, itemId, message: "Purchased and equipped!" }));
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "equip_item") {
        if (meta.isDead) return;
        const it = meta.inventory.find((x) => x.uid === String(msg.uid || ""));
        const def = it ? ITEM_DEFS[it.itemId] : null;
        if (!it || !def) {
          server.send(JSON.stringify({ type: "inv_error", message: "Item not found in inventory." }));
          return;
        }
        if (def.classReq !== meta.classId) {
          server.send(JSON.stringify({ type: "inv_error", message: `Cannot use ${it.itemId.replace(/_/g, " ")} with your current class.` }));
          return;
        }
        meta.equipped[def.type] = it.uid;
        this.sendInvSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "unequip_slot") {
        if (meta.isDead) return;
        const slot = msg.slot === "armor" ? "armor" : "weapon";
        meta.equipped[slot] = null;
        this.sendInvSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "drop_item") {
        if (meta.isDead) return;
        const uid = String(msg.uid || "");
        const idx = meta.inventory.findIndex((x) => x.uid === uid);
        if (idx === -1) return;
        const [removed] = meta.inventory.splice(idx, 1);
        if (meta.equipped.weapon === uid) meta.equipped.weapon = null;
        if (meta.equipped.armor === uid) meta.equipped.armor = null;
        this.spawnDroppedItem(meta.x + 16, meta.y + 24, removed, meta.clientId, SELF_DROP_IGNORE_MS);
        this.sendInvSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "drop_coin") {
        if (meta.isDead || meta.coins <= 0) return;
        const amount = Math.max(1, Math.min(meta.coins, ceilCoins(msg.amount)));
        meta.coins = ceilCoins(meta.coins - amount);
        this.spawnCoin(meta.x + 16, meta.y + 24, amount, meta.clientId, SELF_DROP_IGNORE_MS);
        this.sendInvSync(server, meta);
        return;
      }

      const shieldedSelf = now - meta.joinedAt < SPAWN_SHIELD_MS;

      if (msg.type === "respawn") {
        meta.isDead = false;
        meta.combatUntil = 0;
        meta.lastAttackerId = "";
        meta.lastAttackerName = "";
        meta.lastAttackerAt = 0;
        meta.damageLog.clear();
        meta.joinedAt = now;
        meta.x = 200;
        meta.y = 256;
        meta.vx = 0;
        meta.vy = 0;
        meta.hp = meta.maxHp;
        meta.block = false;
        meta.lastMoveAt = now;
        this.sendInvSync(server, meta);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "died") {
        if (meta.isDead) return;
        const killerId = String(msg.killerId || "");
        this.resolvePlayerDeath(meta, server, killerId, now);
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "state") {
        if (meta.isDead) return;
        const tx = Math.max(ARENA_BOUNDS.minX, Math.min(ARENA_BOUNDS.maxX, Number(msg.x) || meta.x));
        const ty = Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, Number(msg.y) || meta.y));
        const maxStep = MAX_SPEED_PX_PER_SEC * Math.max(0.02, Math.min(1, (now - meta.lastMoveAt) / 1000)) * 1.6 + 24;
        const dist = Math.hypot(tx - meta.x, ty - meta.y);
        if (dist <= maxStep) {
          meta.x = tx;
          meta.y = ty;
        } else {
          const a = Math.atan2(ty - meta.y, tx - meta.x);
          meta.x = Math.max(ARENA_BOUNDS.minX, Math.min(ARENA_BOUNDS.maxX, meta.x + Math.cos(a) * maxStep));
          meta.y = Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, meta.y + Math.sin(a) * maxStep));
        }
        meta.lastMoveAt = now;
        meta.username = String(msg.username || meta.username).trim().slice(0, 20) || meta.username;
        meta.vx = Number(msg.vx) || 0;
        meta.vy = Number(msg.vy) || 0;
        meta.hp = Math.max(0, Math.min(meta.maxHp, Number(msg.hp) || 0));
        meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1)));
        meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
        meta.facing = String(msg.facing || "right").slice(0, 10);
        meta.walkPhase = Number(msg.walkPhase) || 0;
        meta.aimAngle = Number(msg.aimAngle) || 0;
        meta.useAimAngle = Boolean(msg.useAimAngle);
        meta.swingTimer = Number(msg.swingTimer) || 0;
        meta.block = Boolean(msg.block);
        this.checkPickups();
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "projectile") {
        if (meta.isDead || shieldedSelf || meta.block || ++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        this.broadcast({
          type: "projectile",
          ownerId: meta.clientId,
          kind: msg.kind === "arcane_bolt" ? "arcane_bolt" : "arrow",
          x: Number(msg.x) || meta.x,
          y: Number(msg.y) || meta.y,
          vx: Number(msg.vx) || 0,
          vy: Number(msg.vy) || 0,
          angle: Number(msg.angle) || 0,
          damage: Math.max(0, Math.min(25, Number(msg.damage) || 3)),
          damageType: msg.damageType === "magical" ? "magical" : "physical",
          radius: Number(msg.radius) || 5,
          splashRadius: Number(msg.splashRadius) || 0,
          traveled: 0,
          maxDist: Math.max(20, Math.min(420, Number(msg.maxDist) || 200)),
          t: now,
        }, server);
        return;
      }

      if (msg.type === "slime_hit") {
        if (meta.isDead || shieldedSelf || (msg.hitKind === "melee" && meta.block) || ++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const slime = this.slimes.get(String(msg.slimeId || ""));
        if (!slime?.alive) return;
        const hitId = String(msg.hitId || "").slice(0, 64);
        if (!hitId || slime.seenHits.has(hitId)) return;
        slime.seenHits.add(hitId);
        if (slime.seenHits.size > 200) slime.seenHits.clear();
        if (Math.hypot(slime.x - (meta.x + 16), slime.y - (meta.y + 20)) > (msg.hitKind === "melee" ? 115 : 440)) return;

        const amount = Math.max(0.5, Math.min(25, Number(msg.amount) || 1));
        slime.hp = Math.max(0, Math.round((slime.hp - amount) * 10) / 10);
        slime.aggro = true;
        if (!slime.nextRegenAt && slime.hp > 0) slime.nextRegenAt = now + SLIME_REGEN_MS;
        meta.combatUntil = now + COMBAT_TAG_MS;

        this.broadcast({
          type: "slime_damaged",
          slimeId: slime.id,
          attackerId: meta.clientId,
          amount,
          hp: slime.hp,
          damageType: msg.damageType === "magical" ? "magical" : "physical",
        });

        if (slime.hp <= 0) {
          const cfg = SLIME_TIERS[slime.tier] || SLIME_TIERS.E;
          slime.alive = false;
          slime.vx = 0;
          slime.vy = 0;
          slime.aggro = false;
          slime.nextRegenAt = 0;
          slime.respawnAt = now + SLIME_RESPAWN_MS;
          this.broadcast({ type: "slime_killed", slimeId: slime.id, killerId: meta.clientId });
          this.spawnCoin(slime.x, slime.y, cfg.coinDrop, "", 0);
          try {
            server.send(JSON.stringify({ type: "slime_kill_reward", slimeId: slime.id, tier: slime.tier, xpGained: cfg.xpReward }));
          } catch {}
        }
        return;
      }

      if (msg.type === "hit") {
        if (meta.isDead || shieldedSelf || (msg.hitKind === "melee" && meta.block) || ++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const hitId = String(msg.hitId || "").slice(0, 64);
        if (!hitId || meta.seenHits.has(hitId)) return;
        meta.seenHits.add(hitId);
        if (meta.seenHits.size > 200) meta.seenHits.clear();

        const target = this.findByClientId(String(msg.targetId || ""));
        if (!target || target.meta.isDead || now - target.meta.joinedAt < SPAWN_SHIELD_MS) return;

        meta.combatUntil = now + COMBAT_TAG_MS;
        target.meta.combatUntil = now + COMBAT_TAG_MS;
        target.meta.lastAttackerId = meta.clientId;
        target.meta.lastAttackerName = meta.username;
        target.meta.lastAttackerAt = now;

        target.sock.send(JSON.stringify({
          type: "hit",
          hitId,
          attackerId: meta.clientId,
          attackerName: meta.username,
          targetId: target.meta.clientId,
          amount: Math.max(0.5, Math.min(25, Number(msg.amount) || 1)),
          damageType: msg.damageType === "magical" ? "magical" : "physical",
          t: now,
        }));
        return;
      }

      if (msg.type === "hit_result") {
        const attackerId = String(msg.attackerId || "");
        const finalDmg = Math.max(0, Math.min(25, Number(msg.finalDamage) || 0));

        // Track actual damage dealt per attacker for continuous shared-kill XP
        if (attackerId && attackerId !== meta.clientId && finalDmg > 0) {
          const rec = meta.damageLog.get(attackerId) || { damage: 0, hits: 0, firstHitAt: now, lastHitAt: now };
          rec.damage += finalDmg;
          rec.hits += 1;
          rec.lastHitAt = now;
          meta.damageLog.set(attackerId, rec);
        }

        const attacker = this.findByClientId(attackerId);
        if (!attacker) return;
        try {
          attacker.sock.send(JSON.stringify({
            type: "hit_result",
            hitId: String(msg.hitId || "").slice(0, 64),
            targetId: meta.clientId,
            finalDamage: finalDmg,
            blockedPct: Math.max(0, Math.min(35, Math.round(Number(msg.blockedPct) || 0))),
            damageType: msg.damageType === "magical" ? "magical" : "physical",
            x: Number(msg.x) || meta.x,
            y: Number(msg.y) || meta.y,
          }));
        } catch {}
      }
    });

    server.addEventListener("close", () => this.cleanupSocket(server));
    server.addEventListener("error", () => this.cleanupSocket(server));
    return new Response(null, { status: 101, webSocket: client });
  }
}
