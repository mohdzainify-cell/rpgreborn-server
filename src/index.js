const RATE_WINDOW_MS = 1000;
const MAX_MSGS_PER_SEC = 55;
const MAX_ATTACKS_PER_SEC = 8;
const MAX_SPEED_PX_PER_SEC = 280;
const SPAWN_SHIELD_MS = 3000;
const COMBAT_TAG_MS = 30000;
const SLIME_TICK_MS = 100;
const SLIME_RESPAWN_MS = 8000;
const COIN_EXPIRE_MS = 60000;
const COIN_PICKUP_DIST = 28;
const ARENA_BOUNDS = { minX: 24, maxX: 936, minY: 56, maxY: 512 };
const SLIME_BOUNDS = { minX: 52, maxX: 908, minY: 82, maxY: 486 };

// Same solid obstacle boxes as client
const SOLID_OBSTACLES = [
  { x: 209, y: 192, w: 28, h: 18 }, // tree 1
  { x: 344, y: 387, w: 28, h: 18 }, // tree 2
  { x: 589, y: 207, w: 28, h: 18 }, // tree 3
  { x: 729, y: 407, w: 28, h: 18 }, // tree 4
  { x: 479, y: 297, w: 28, h: 18 }, // tree 5
  { x: 270, y: 214, w: 24, h: 12 }, // rock 1
  { x: 661, y: 265, w: 26, h: 12 }, // rock 2
  { x: 528, y: 280, w: 16, h: 16 }, // dummy
];

// Extensible slime tier table (currently only E-tier active)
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

const SLIME_HOME_SPOTS = [
  { x: 740, y: 155 },
  { x: 785, y: 275 },
  { x: 520, y: 415 },
  { x: 385, y: 145 },
];

// Matches client harder curve: Lv 1->2 = 100, 2->3 = 283, 3->4 = 520, ...
function getXpToNext(level) {
  const safeLevel = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  return Math.round(100 * Math.pow(safeLevel, 1.5));
}

function getTotalXp(level, xp) {
  const safeLevel = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  let total = 0;
  for (let l = 1; l < safeLevel; l += 1) {
    total += getXpToNext(l);
  }
  return total + Math.max(0, Math.floor(Number(xp) || 0));
}

function circleHitsObstacle(cx, cy, radius) {
  for (const r of SOLID_OBSTACLES) {
    const closestX = Math.max(r.x, Math.min(cx, r.x + r.w));
    const closestY = Math.max(r.y, Math.min(cy, r.y + r.h));
    if (Math.hypot(cx - closestX, cy - closestY) < radius) return true;
  }
  return false;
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
  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", token);
  if (ip) form.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Boolean(data.success);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return jsonResponse({ ok: true });
    }

    if (url.pathname === "/api/verify-turnstile" && request.method === "POST") {
      let body = {};
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
      }
      const ip = request.headers.get("CF-Connecting-IP") || "";
      const ok = await verifyTurnstile(body.token, env.TURNSTILE_SECRET_KEY, ip);
      if (!ok) {
        return jsonResponse({ ok: false, error: "Bot check failed" }, 403);
      }
      return jsonResponse({ ok: true });
    }

    if (url.pathname === "/ws") {
      const roomName = (url.searchParams.get("room") || "global").slice(0, 32);
      const id = env.ARENA_ROOM.idFromName(roomName);
      const stub = env.ARENA_ROOM.get(id);
      return stub.fetch(request);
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
    this.tickTimer = null;
    this.lastTickAt = Date.now();
    this.coinSeq = 1;
    this.initSlimes();
  }

  initSlimes() {
    this.slimes.clear();
    const cfg = SLIME_TIERS.E;
    SLIME_HOME_SPOTS.forEach((spot, idx) => {
      const id = `slime_E_${idx + 1}`;
      this.slimes.set(id, {
        id,
        tier: "E",
        homeX: spot.x,
        homeY: spot.y,
        x: spot.x,
        y: spot.y,
        vx: 0,
        vy: 0,
        hp: cfg.maxHp,
        maxHp: cfg.maxHp,
        alive: true,
        aggro: false,
        lastAttackAt: 0,
        wanderX: spot.x,
        wanderY: spot.y,
        nextWanderAt: Date.now() + 1000 + idx * 700,
        respawnAt: 0,
        seenHits: new Set(),
      });
    });
  }

  ensureTickLoop() {
    if (this.tickTimer) return;
    this.lastTickAt = Date.now();
    this.tickTimer = setInterval(() => {
      try {
        this.tick();
      } catch {
        // Keep loop alive on transient errors
      }
    }, SLIME_TICK_MS);
  }

  stopTickLoopIfEmpty() {
    if (this.sessions.size === 0 && this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  broadcast(payload, excludeSocket = null) {
    const raw = JSON.stringify(payload);
    for (const [sock] of this.sessions.entries()) {
      if (sock === excludeSocket) continue;
      try {
        sock.send(raw);
      } catch {
        // Ignore closed sockets during fanout
      }
    }
  }

  findSocketByClientId(clientId) {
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
    return {
      id: c.id,
      x: Math.round(c.x),
      y: Math.round(c.y),
      value: c.value,
    };
  }

  spawnCoin(x, y, value) {
    const id = `coin_${Date.now().toString(36)}_${this.coinSeq++}`;
    const cx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, x + (Math.random() - 0.5) * 14));
    const cy = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, y + (Math.random() - 0.5) * 14));
    const coin = { id, x: cx, y: cy, value, expiresAt: Date.now() + COIN_EXPIRE_MS };
    this.coins.set(id, coin);
    this.broadcast({ type: "coin_spawn", coin: this.serializeCoin(coin) });
  }

  checkCoinPickups() {
    if (this.coins.size === 0 || this.sessions.size === 0) return;
    for (const [coinId, coin] of [...this.coins.entries()]) {
      for (const [sock, meta] of this.sessions.entries()) {
        if (meta.isDead) continue;
        const px = meta.x + 16;
        const py = meta.y + 24;
        if (Math.hypot(px - coin.x, py - coin.y) <= COIN_PICKUP_DIST) {
          this.coins.delete(coinId);
          meta.coins = (meta.coins || 0) + coin.value;
          this.broadcast({
            type: "coin_picked",
            coinId,
            pickerId: meta.clientId,
            pickerName: meta.username,
            value: coin.value,
          });
          break;
        }
      }
    }
  }

  moveSlimeWithAvoidance(s, dirX, dirY, speed, dt, radius) {
    const step = speed * dt;
    const candidates = [
      [dirX, dirY],
      [dirX, 0],
      [0, dirY],
      [-dirY, dirX],
      [dirY, -dirX],
    ];
    for (const [cxDir, cyDir] of candidates) {
      const len = Math.hypot(cxDir, cyDir);
      if (len < 0.05) continue;
      const vx = (cxDir / len) * speed;
      const vy = (cyDir / len) * speed;
      const nx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, s.x + (cxDir / len) * step));
      const ny = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, s.y + (cyDir / len) * step));
      if (!circleHitsObstacle(nx, ny, radius + 2)) {
        s.x = nx;
        s.y = ny;
        s.vx = vx;
        s.vy = vy;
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

    // Expire old dropped coins
    for (const [coinId, coin] of [...this.coins.entries()]) {
      if (now >= coin.expiresAt) {
        this.coins.delete(coinId);
        this.broadcast({ type: "coin_remove", coinId });
      }
    }

    const aliveSlimes = [];
    for (const s of this.slimes.values()) {
      const cfg = SLIME_TIERS[s.tier] || SLIME_TIERS.E;

      if (!s.alive) {
        if (now >= s.respawnAt) {
          s.alive = true;
          s.hp = cfg.maxHp;
          s.maxHp = cfg.maxHp;
          s.x = s.homeX + (Math.random() - 0.5) * 28;
          s.y = s.homeY + (Math.random() - 0.5) * 24;
          if (circleHitsObstacle(s.x, s.y, cfg.radius + 4)) {
            s.x = s.homeX;
            s.y = s.homeY;
          }
          s.vx = 0;
          s.vy = 0;
          s.aggro = false;
          s.seenHits.clear();
        } else {
          aliveSlimes.push(this.serializeSlime(s));
          continue;
        }
      }

      // Smart radius aggro: find closest alive, non-shielded player inside aggroRadius
      let targetSock = null;
      let targetMeta = null;
      let bestDist = cfg.aggroRadius;
      for (const [sock, m] of this.sessions.entries()) {
        if (m.isDead) continue;
        if (now - m.joinedAt < SPAWN_SHIELD_MS) continue;
        const px = m.x + 16;
        const py = m.y + 20;
        const d = Math.hypot(px - s.x, py - s.y);
        if (d <= bestDist) {
          bestDist = d;
          targetSock = sock;
          targetMeta = m;
        }
      }

      if (targetMeta && targetSock) {
        s.aggro = true;
        const px = targetMeta.x + 16;
        const py = targetMeta.y + 20;
        const dx = px - s.x;
        const dy = py - s.y;
        const dist = Math.hypot(dx, dy);

        if (dist > cfg.attackRange - 6) {
          this.moveSlimeWithAvoidance(s, dx, dy, cfg.speed, dt, cfg.radius);
        } else {
          s.vx = 0;
          s.vy = 0;
        }

        if (dist <= cfg.attackRange && now - s.lastAttackAt >= cfg.attackCooldownMs) {
          s.lastAttackAt = now;
          targetMeta.combatUntil = now + COMBAT_TAG_MS;
          targetMeta.lastAttackerId = `mob:${s.id}`;
          targetMeta.lastAttackerName = `${s.tier}-Tier Slime`;
          targetMeta.lastAttackerAt = now;
          try {
            targetSock.send(JSON.stringify({
              type: "mob_hit",
              slimeId: s.id,
              tier: s.tier,
              amount: cfg.damage,
              t: now,
            }));
          } catch {
            // Ignore closed socket
          }
        }
      } else {
        s.aggro = false;
        if (now >= s.nextWanderAt) {
          s.wanderX = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, s.homeX + (Math.random() - 0.5) * 90));
          s.wanderY = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, s.homeY + (Math.random() - 0.5) * 70));
          s.nextWanderAt = now + 2600 + Math.random() * 2400;
        }
        const dx = s.wanderX - s.x;
        const dy = s.wanderY - s.y;
        if (Math.hypot(dx, dy) > 8) {
          this.moveSlimeWithAvoidance(s, dx, dy, cfg.speed * 0.45, dt, cfg.radius);
        } else {
          s.vx = 0;
          s.vy = 0;
        }
      }

      // Soft separation between slimes
      for (const other of this.slimes.values()) {
        if (!other.alive || other.id === s.id) continue;
        const sx = s.x - other.x;
        const sy = s.y - other.y;
        const sd = Math.hypot(sx, sy);
        if (sd > 0.1 && sd < cfg.radius * 2) {
          const push = (cfg.radius * 2 - sd) * 0.35;
          const nx = Math.max(SLIME_BOUNDS.minX, Math.min(SLIME_BOUNDS.maxX, s.x + (sx / sd) * push));
          const ny = Math.max(SLIME_BOUNDS.minY, Math.min(SLIME_BOUNDS.maxY, s.y + (sy / sd) * push));
          if (!circleHitsObstacle(nx, ny, cfg.radius)) {
            s.x = nx;
            s.y = ny;
          }
        }
      }

      aliveSlimes.push(this.serializeSlime(s));
    }

    this.checkCoinPickups();
    if (this.sessions.size > 0) {
      this.broadcast({ type: "slimes_tick", slimes: aliveSlimes });
    }
  }

  cleanupSocket(socket) {
    const meta = this.sessions.get(socket);
    if (!meta) return;
    this.sessions.delete(socket);
    if (meta.accountId && this.accountSockets.get(meta.accountId) === socket) {
      this.accountSockets.delete(meta.accountId);
    }

    const now = Date.now();
    // Leaving/disconnecting during 30s PvP/Combat counts as death
    if (!meta.isDead && now < (meta.combatUntil || 0)) {
      const lostLevel = Math.max(1, Math.floor(Number(meta.level) || 1));
      const lostTotalXp = getTotalXp(lostLevel, meta.xp);
      const xpGained = Math.floor(lostTotalXp * 0.5);
      const killerId =
        meta.lastAttackerId &&
        !String(meta.lastAttackerId).startsWith("mob:") &&
        meta.lastAttackerId !== meta.clientId &&
        now - (meta.lastAttackerAt || 0) <= COMBAT_TAG_MS
          ? meta.lastAttackerId
          : "";
      const killerName = meta.lastAttackerName || "PvP/Combat";

      if (killerId) {
        const killer = this.findSocketByClientId(killerId);
        if (killer) {
          try {
            killer.sock.send(JSON.stringify({
              type: "kill_reward",
              victimId: meta.clientId,
              victimName: meta.username,
              xpGained,
              t: now,
            }));
          } catch {
            // Ignore closed killer socket
          }
        }
      }

      if (meta.accountId) {
        this.state.storage.put(`combatLogDeath:${meta.accountId}`, {
          lostLevel,
          lostTotalXp,
          killerName,
          at: now,
        });
      }
    }

    if (meta.clientId) {
      this.broadcast({ type: "leave", id: meta.clientId });
    }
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
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const url = new URL(request.url);
    const clientId = String(url.searchParams.get("clientId") || "").slice(0, 48);
    const accountId = String(url.searchParams.get("accountId") || "").slice(0, 64);
    const username = String(url.searchParams.get("username") || "").trim().slice(0, 20);
    const turnstileToken = String(url.searchParams.get("turnstileToken") || "");

    if (!clientId || !accountId || !username) {
      return new Response("Missing authenticated identity", { status: 400 });
    }

    const ip = request.headers.get("CF-Connecting-IP") || "";
    const humanOk = await verifyTurnstile(turnstileToken, this.env.TURNSTILE_SECRET_KEY, ip);
    if (!humanOk) {
      return new Response("Turnstile verification failed", { status: 403 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    const existingSocket = this.accountSockets.get(accountId);
    if (existingSocket && existingSocket !== server) {
      try {
        existingSocket.send(JSON.stringify({ type: "kicked", reason: "Signed in on another device" }));
        existingSocket.close(4001, "Duplicate account session");
      } catch {
        // Ignore
      }
      this.cleanupSocket(existingSocket);
    }

    // Check if this account previously disconnected during 30s PvP/Combat
    const pendingDeath = await this.state.storage.get(`combatLogDeath:${accountId}`);
    if (pendingDeath) {
      await this.state.storage.delete(`combatLogDeath:${accountId}`);
    }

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
      level: 1,
      xp: 0,
      coins: 0,
      isDead: Boolean(pendingDeath),
      combatUntil: 0,
      lastAttackerId: "",
      lastAttackerName: "",
      lastAttackerAt: 0,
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
    const slimesSnap = [...this.slimes.values()].map((s) => this.serializeSlime(s));
    const coinsSnap = [...this.coins.values()].map((c) => this.serializeCoin(c));
    server.send(JSON.stringify({
      type: "snapshot",
      players: playersSnap,
      slimes: slimesSnap,
      coins: coinsSnap,
    }));

    if (pendingDeath) {
      server.send(JSON.stringify({
        type: "combat_log_death",
        lostLevel: pendingDeath.lostLevel || 1,
        lostTotalXp: pendingDeath.lostTotalXp || 0,
        killerName: pendingDeath.killerName || "PvP/Combat",
      }));
    }

    server.addEventListener("message", (event) => {
      const now = Date.now();
      if (now - meta.windowStart >= RATE_WINDOW_MS) {
        meta.windowStart = now;
        meta.msgCount = 0;
        meta.attackCount = 0;
      }
      meta.msgCount += 1;
      if (meta.msgCount > MAX_MSGS_PER_SEC) {
        server.close(4008, "Rate limit exceeded");
        return;
      }

      let msg;
      try {
        msg = JSON.parse(String(event.data || ""));
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== "string") return;

      if (msg.type === "ping") {
        server.send(JSON.stringify({ type: "pong", t: Number(msg.t) || now }));
        return;
      }

      if (msg.type === "sync_profile") {
        if (!meta.isDead) {
          meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1)));
          meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
        }
        meta.coins = Math.max(0, Math.floor(Number(msg.coins) || 0));
        return;
      }

      const shieldedSelf = now - meta.joinedAt < SPAWN_SHIELD_MS;

      if (msg.type === "respawn") {
        meta.isDead = false;
        meta.combatUntil = 0;
        meta.lastAttackerId = "";
        meta.lastAttackerName = "";
        meta.lastAttackerAt = 0;
        meta.joinedAt = now;
        meta.x = 200;
        meta.y = 256;
        meta.vx = 0;
        meta.vy = 0;
        meta.hp = meta.maxHp || 100;
        meta.level = 1;
        meta.xp = 0;
        meta.block = false;
        meta.lastMoveAt = now;
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "died") {
        if (meta.isDead) return;
        const serverTotal = getTotalXp(meta.level, meta.xp);
        const reportedTotal = Math.max(0, Math.floor(Number(msg.totalXp) || 0));
        const safeTotal = Math.min(reportedTotal, serverTotal);
        const xpGained = Math.floor(safeTotal * 0.5);

        meta.isDead = true;
        meta.combatUntil = 0;
        meta.hp = 0;
        meta.vx = 0;
        meta.vy = 0;
        meta.block = false;
        meta.level = 1;
        meta.xp = 0;

        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);

        const killerId = String(msg.killerId || "");
        if (killerId && !killerId.startsWith("mob:") && killerId !== meta.clientId) {
          const killer = this.findSocketByClientId(killerId);
          if (killer) {
            try {
              killer.sock.send(JSON.stringify({
                type: "kill_reward",
                victimId: meta.clientId,
                victimName: meta.username,
                xpGained,
                t: now,
              }));
            } catch {
              // Ignore closed killer socket
            }
          }
        }
        return;
      }

      if (msg.type === "state") {
        if (meta.isDead) return;
        const targetX = Math.max(ARENA_BOUNDS.minX, Math.min(ARENA_BOUNDS.maxX, Number(msg.x) || meta.x));
        const targetY = Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, Number(msg.y) || meta.y));
        const dtSec = Math.max(0.02, Math.min(1.0, (now - meta.lastMoveAt) / 1000));
        const maxStep = MAX_SPEED_PX_PER_SEC * dtSec * 1.6 + 24;
        const dist = Math.hypot(targetX - meta.x, targetY - meta.y);

        if (dist <= maxStep) {
          meta.x = targetX;
          meta.y = targetY;
        } else {
          const angle = Math.atan2(targetY - meta.y, targetX - meta.x);
          meta.x = Math.max(ARENA_BOUNDS.minX, Math.min(ARENA_BOUNDS.maxX, meta.x + Math.cos(angle) * maxStep));
          meta.y = Math.max(ARENA_BOUNDS.minY, Math.min(ARENA_BOUNDS.maxY, meta.y + Math.sin(angle) * maxStep));
        }

        meta.lastMoveAt = now;
        meta.username = String(msg.username || meta.username).trim().slice(0, 20) || meta.username;
        meta.vx = Number(msg.vx) || 0;
        meta.vy = Number(msg.vy) || 0;
        meta.hp = Math.max(0, Math.min(meta.maxHp, Number(msg.hp) || 0));
        meta.maxHp = Number(msg.maxHp) || 100;
        meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1)));
        meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
        meta.facing = String(msg.facing || "right").slice(0, 10);
        meta.classId = String(msg.classId || "basic_swordsman").slice(0, 24);
        meta.walkPhase = Number(msg.walkPhase) || 0;
        meta.aimAngle = Number(msg.aimAngle) || 0;
        meta.useAimAngle = Boolean(msg.useAimAngle);
        meta.swingTimer = Number(msg.swingTimer) || 0;
        meta.block = Boolean(msg.block);

        this.checkCoinPickups();
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      if (msg.type === "projectile") {
        if (meta.isDead || shieldedSelf || meta.block) return;
        meta.attackCount += 1;
        if (meta.attackCount > MAX_ATTACKS_PER_SEC) return;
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
          maxDist: Math.max(20, Math.min(400, Number(msg.maxDist) || 200)),
          t: now,
        }, server);
        return;
      }

      if (msg.type === "slime_hit") {
        if (meta.isDead || shieldedSelf) return;
        if (msg.hitKind === "melee" && meta.block) return;
        meta.attackCount += 1;
        if (meta.attackCount > MAX_ATTACKS_PER_SEC) return;

        const slime = this.slimes.get(String(msg.slimeId || ""));
        if (!slime || !slime.alive) return;
        const hitId = String(msg.hitId || "").slice(0, 64);
        if (!hitId || slime.seenHits.has(hitId)) return;
        slime.seenHits.add(hitId);
        if (slime.seenHits.size > 200) slime.seenHits.clear();

        const maxDist = msg.hitKind === "melee" ? 110 : 380;
        if (Math.hypot(slime.x - (meta.x + 16), slime.y - (meta.y + 20)) > maxDist) return;

        const amount = Math.max(0.5, Math.min(25, Number(msg.amount) || 3));
        const damageType = msg.damageType === "magical" ? "magical" : "physical";
        slime.hp = Math.max(0, Math.round((slime.hp - amount) * 10) / 10);
        slime.aggro = true;
        meta.combatUntil = now + COMBAT_TAG_MS;

        this.broadcast({
          type: "slime_damaged",
          slimeId: slime.id,
          attackerId: meta.clientId,
          amount,
          hp: slime.hp,
          damageType,
        });

        if (slime.hp <= 0) {
          const cfg = SLIME_TIERS[slime.tier] || SLIME_TIERS.E;
          slime.alive = false;
          slime.vx = 0;
          slime.vy = 0;
          slime.aggro = false;
          slime.respawnAt = now + SLIME_RESPAWN_MS;

          this.broadcast({ type: "slime_killed", slimeId: slime.id, killerId: meta.clientId });
          this.spawnCoin(slime.x, slime.y, cfg.coinDrop);

          try {
            server.send(JSON.stringify({
              type: "slime_kill_reward",
              slimeId: slime.id,
              tier: slime.tier,
              xpGained: cfg.xpReward,
            }));
          } catch {
            // Ignore closed socket
          }
        }
        return;
      }

      if (msg.type === "hit") {
        if (meta.isDead || shieldedSelf) return;
        if (msg.hitKind === "melee" && meta.block) return;
        meta.attackCount += 1;
        if (meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const hitId = String(msg.hitId || "").slice(0, 64);
        if (!hitId || meta.seenHits.has(hitId)) return;
        meta.seenHits.add(hitId);
        if (meta.seenHits.size > 200) meta.seenHits.clear();

        const target = this.findSocketByClientId(String(msg.targetId || ""));
        if (!target || target.meta.isDead) return;
        if (now - target.meta.joinedAt < SPAWN_SHIELD_MS) return;

        // Tag both players in 30s PvP/Combat mode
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
          amount: Math.max(0.5, Math.min(25, Number(msg.amount) || 3)),
          damageType: msg.damageType === "magical" ? "magical" : "physical",
          t: now,
        }));
        return;
      }

      if (msg.type === "hit_result") {
        const attacker = this.findSocketByClientId(String(msg.attackerId || ""));
        if (!attacker) return;
        try {
          attacker.sock.send(JSON.stringify({
            type: "hit_result",
            hitId: String(msg.hitId || "").slice(0, 64),
            targetId: meta.clientId,
            finalDamage: Math.max(0, Math.min(25, Number(msg.finalDamage) || 0)),
            blockedPct: Math.max(0, Math.min(35, Math.round(Number(msg.blockedPct) || 0))),
            damageType: msg.damageType === "magical" ? "magical" : "physical",
            x: Number(msg.x) || meta.x,
            y: Number(msg.y) || meta.y,
          }));
        } catch {
          // Ignore closed attacker socket
        }
      }
    });

    server.addEventListener("close", () => this.cleanupSocket(server));
    server.addEventListener("error", () => this.cleanupSocket(server));

    return new Response(null, { status: 101, webSocket: client });
  }
}
