const RATE_WINDOW_MS = 1000;
const MAX_MSGS_PER_SEC = 55;
const MAX_ATTACKS_PER_SEC = 6;
const MAX_SPEED_PX_PER_SEC = 280;
const SPAWN_SHIELD_MS = 3000;
const ARENA_BOUNDS = { minX: 24, maxX: 936, minY: 56, maxY: 512 };

function getTotalXp(level, xp) {
  const safeLevel = Math.max(1, Math.min(999, Math.floor(Number(level) || 1)));
  let total = 0;
  let req = 25;
  for (let l = 1; l < safeLevel; l += 1) {
    total += req;
    req = Math.round(req * 1.4);
  }
  return total + Math.max(0, Math.floor(Number(xp) || 0));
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

  cleanupSocket(socket) {
    const meta = this.sessions.get(socket);
    if (!meta) return;
    this.sessions.delete(socket);
    if (meta.accountId && this.accountSockets.get(meta.accountId) === socket) {
      this.accountSockets.delete(meta.accountId);
    }
    if (meta.clientId) {
      this.broadcast({ type: "leave", id: meta.clientId });
    }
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
      hp: 100,
      maxHp: 100,
      level: 1,
      xp: 0,
      isDead: false,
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

    const snapshot = [];
    for (const m of this.sessions.values()) {
      if (m.clientId !== clientId) {
        snapshot.push(this.buildPlayerPayload(m, nowInit));
      }
    }
    server.send(JSON.stringify({ type: "snapshot", players: snapshot }));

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

      const shieldedSelf = now - meta.joinedAt < SPAWN_SHIELD_MS;

      if (msg.type === "respawn") {
        meta.isDead = false;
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
        const reportedTotal = Math.max(0, Math.floor(Number(msg.totalXp) || 0));
        const serverTotal = getTotalXp(meta.level, meta.xp);
        const safeTotal = Math.min(reportedTotal, serverTotal);
        const xpGained = Math.floor(safeTotal * 0.5);

        meta.isDead = true;
        meta.hp = 0;
        meta.vx = 0;
        meta.vy = 0;
        meta.block = false;
        meta.level = 1;
        meta.xp = 0;

        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);

        const killerId = String(msg.killerId || "");
        if (killerId && killerId !== meta.clientId) {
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
            targetId: meta.clientId,
            finalDamage: Math.max(0, Math.min(25, Number(msg.finalDamage) || 0)),
            blockedPct: Math.max(0, Math.min(85, Math.round(Number(msg.blockedPct) || 0))),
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
