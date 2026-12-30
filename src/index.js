import {
  AFK_COIN_INTERVAL_MS,
  AFK_COIN_REWARD,
  ARCHER_UNLOCK_COINS,
  ARCHER_UNLOCK_LEVEL,
  ARENA_BASE_SAFE,
  ARENA_INNER,
  ARENA_SHRINK_INTERVAL_MS,
  ARENA_SHRINK_STEP,
  ARENA_SPAWN_P1,
  ARENA_SPAWN_P2,
  ARENA_ZONE,
  ASSASSIN_SKILL_COOLDOWN_MS,
  ASSASSIN_STEALTH_DURATION_MS,
  ASSASSIN_UNLOCK_COINS,
  ASSASSIN_UNLOCK_LEVEL,
  BALANCE_THRESHOLD,
  BASE_SERVERS,
  CLASSES,
  COMBAT_TAG_MS,
  DROP_EXPIRE_MS,
  DUEL_COUNTDOWN_MS,
  DUEL_EXIT_P1,
  DUEL_EXIT_P2,
  DUEL_LOBBY_TIMEOUT_MS,
  DUEL_REQUEUE_COOLDOWN_MS,
  GATE_SLIME_SPOTS,
  HIGHER_MOB_TYPES,
  HOTBAR_SLOTS,
  INVIS_POTION_DURATION_MS,
  ITEM_DEFS,
  MAINLAND_RECT,
  MARSH_WITCH_SPOTS,
  MAX_ATTACKS_PER_SEC,
  MAX_BAG_ITEMS,
  MAX_MSGS_PER_SEC,
  MAX_PETS,
  MAX_PLAYERS_PER_SERVER,
  MOB_REGEN_MS,
  MOB_RESPAWN_MS,
  MOB_TICK_MS,
  MOB_TYPES,
  OUTER_GOLEM_D_SPOTS,
  PALADIN_BUFF_DURATION_MS,
  PALADIN_HEAL_PCT,
  PALADIN_SKILL_COOLDOWN_MS,
  PALADIN_UNLOCK_COINS,
  PALADIN_UNLOCK_LEVEL,
  PICKUP_DIST,
  QUEST_DEFS,
  RATE_WINDOW_MS,
  REGIONS,
  RUIN_GOLEM_SPOTS,
  SAFE_ZONE,
  SELF_DROP_IGNORE_MS,
  SERVER_VERSION,
  SPAWN_POS,
  SPAWN_SHIELD_MS,
  SPEED_POTION_DURATION_MS,
  SPIDER_WEB_RANGE,
  STEALTH_SCAN_INTERVAL_MS,
  TAMER_UNLOCK_COINS,
  TAMER_UNLOCK_LEVEL,
  TEMP_SERVERS,
  TOWN_CENTER,
  WITCH_BOLT_COOLDOWN_MS,
  WITCH_HEAL_COOLDOWN_MS,
  WITCH_POISON_COOLDOWN_MS,
  WIZARD_UNLOCK_COINS,
  WIZARD_UNLOCK_LEVEL,
  WORLD_BOUNDS,
  WORLD_H,
  WORLD_W,
  addItemToInventory,
  canEquipOwnedItem,
  ceilCoins,
  circleHitsObstacle,
  cleanupHotbar,
  computePlayerMaxHp,
  distanceOutsideSafeZone,
  ensureClassStarterPresent,
  ensureQuestSlot,
  formatServerName,
  getAvailableQuestIds,
  getEquippedItemId,
  getQuestSlot,
  getTameChance,
  getTotalXp,
  getXpToNext,
  hasActivePets,
  isItemTradable,
  isMetaStealthed,
  isPointInAfkZone,
  isPointInDuelBox,
  isPointInMainland,
  isPointInSafeZone,
  isPointInWalkableLand,
  isShopUnlockedForMeta,
  jsonResponse,
  makeStarter,
  pushPointOutOfSafeZone,
  rectContains,
  sanitizeInventory,
  sanitizePets,
  sanitizeQuestState,
  stripOldStarterGear,
  syncUnlockedWeapons,
  xpToLevelProgress,
} from "./worldConfig.js";
import { SocialHub } from "./socialHub.js";
import { handleRecallPet, handleSummonPet, tickAllPlayerPets } from "./petAI.js";
import { BossRegionManager } from "./bossAI.js";
import { TradeManager } from "./tradeManager.js";

export { SocialHub };

const BAD_WORDS = ["fuck", "shit", "bitch", "asshole", "slur", "cunt", "dick"];
const VALID_EMOTES = new Set(["wave", "dance", "cheer", "sit", "laugh"]);

function filterChatText(raw) {
  let out = String(raw || "").trim().replace(/\s+/g, " ").slice(0, 180);
  for (const w of BAD_WORDS) {
    out = out.replace(new RegExp(`\\b${w}\\b`, "gi"), "***");
  }
  return out;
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
  let needOverflowSlot = baseStatuses.every((s) => s.players >= BALANCE_THRESHOLD);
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
    if (target && target.players < MAX_PLAYERS_PER_SERVER) return { roomId: target.id, statuses };
  }
  const underBalance = statuses.filter((s) => s.players < BALANCE_THRESHOLD).sort((a, b) => a.players - b.players);
  if (underBalance.length > 0) return { roomId: underBalance[0].id, statuses };
  const available = statuses.filter((s) => s.players < MAX_PLAYERS_PER_SERVER).sort((a, b) => a.players - b.players);
  if (available.length > 0) return { roomId: available[0].id, statuses };
  return { roomId: "server-1", statuses };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return jsonResponse({ ok: true });

    if (url.pathname === "/api/verify-turnstile" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch { return jsonResponse({ ok: false, error: "Invalid JSON" }, 400); }
      return (await verifyTurnstile(body.token, env.TURNSTILE_SECRET_KEY, request.headers.get("CF-Connecting-IP") || ""))
        ? jsonResponse({ ok: true })
        : jsonResponse({ ok: false, error: "Bot check failed" }, 403);
    }

    if (url.pathname === "/servers") {
      const statuses = await getDynamicServerList(env);
      return jsonResponse({
        ok: true,
        version: SERVER_VERSION,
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
      return env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(picked.roomId)).fetch(new Request(nextUrl.toString(), request));
    }

    return new Response(`rpgreborn world worker ${SERVER_VERSION} ok`, { status: 200 });
  },
};

export class ArenaRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.roomId = "server-1";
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
    this.lastHubPollAt = 0;
    this.lastQuestSlot = getQuestSlot();
    this.seq = 1;

    this.tradeManager = new TradeManager(this);
    this.initMobs();
    this.bossManager = new BossRegionManager(this);
  }

  nextId() { return this.seq++; }

  getSocialHub() {
    if (!this.env?.SOCIAL_HUB) return null;
    return this.env.SOCIAL_HUB.get(this.env.SOCIAL_HUB.idFromName("global_social_hub"));
  }

  async callSocialHub(path, payload) {
    const hub = this.getSocialHub();
    if (!hub) return { ok: false, error: "Social hub unavailable." };
    try {
      const res = await hub.fetch(`https://hub${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return await res.json();
    } catch {
      return { ok: false, error: "Social hub unreachable." };
    }
  }

  syncPresenceToHub(meta, extra = {}) {
    if (!meta?.accountId) return;
    const now = Date.now();
    const deltaSec = extra.offline ? 0 : Math.floor((now - (meta.lastPresenceAt || now)) / 1000);
    meta.lastPresenceAt = now;
    this.callSocialHub("/presence", {
      accountId: meta.accountId,
      username: meta.username,
      classId: meta.classId,
      level: meta.level,
      serverId: this.roomId,
      serverName: formatServerName(this.roomId),
      equipped: { weaponId: getEquippedItemId(meta, "weapon"), armorId: getEquippedItemId(meta, "armor") },
      playtimeDeltaSec: Math.max(0, Math.min(300, deltaSec)),
      ...extra,
    }).then((res) => {
      const sock = this.accountSockets.get(meta.accountId);
      if (!sock || !res?.ok) return;
      if (res.party) meta.partyMembers = res.party.members.map((m) => m.accountId);
      else meta.partyMembers = [];
      if (res.guild) meta.guildTag = res.guild.tag || "";
      else meta.guildTag = "";
      try {
        sock.send(JSON.stringify({
          type: "social_init",
          profile: res.profile,
          friends: res.friends,
          party: res.party,
          guild: res.guild,
          pendingEarnings: res.pendingEarnings || 0,
        }));
      } catch {}
    }).catch(() => {});
  }

  addGuildXp(accountId, xp) {
    this.callSocialHub("/guild", { action: "add_xp", accountId, xp }).catch(() => {});
  }

  recordTradeStats(payload) {
    this.callSocialHub("/trade_stats", payload).catch(() => {});
  }

  async pollSocialHubEvents() {
    if (this.sessions.size === 0) return;
    const accountIds = [...this.sessions.values()].map((m) => m.accountId).filter(Boolean);
    if (accountIds.length === 0) return;
    const res = await this.callSocialHub("/poll_events", { accountIds });
    if (!res?.ok || !res.events) return;
    for (const [accId, list] of Object.entries(res.events)) {
      const sock = this.accountSockets.get(accId);
      const meta = sock ? this.sessions.get(sock) : null;
      if (!sock || !meta) continue;
      for (const ev of list) {
        if (ev.type === "party_sync") {
          meta.partyMembers = ev.party ? ev.party.members.map((m) => m.accountId) : [];
        } else if (ev.type === "guild_sync") {
          meta.guildTag = ev.guild ? ev.guild.tag || "" : "";
        }
        try { sock.send(JSON.stringify(ev)); } catch {}
      }
    }
  }

  isActiveDuelist(clientId) { return Boolean(this.duel && this.duel.state === "active" && (this.duel.p1Id === clientId || this.duel.p2Id === clientId)); }
  isInDuelAnyStage(clientId) { return Boolean(this.duel && (this.duel.p1Id === clientId || this.duel.p2Id === clientId)); }
  isDuelOpponent(idA, idB) { return Boolean(this.duel && this.duel.state === "active" && ((this.duel.p1Id === idA && this.duel.p2Id === idB) || (this.duel.p1Id === idB && this.duel.p2Id === idA))); }

  buildDuelBorderPayload() {
    if (!this.duel || this.duel.state !== "active") return null;
    const stage = this.duel.borderStage || 0;
    return { active: true, stage, safeRect: this.duel.safeRect || { ...ARENA_BASE_SAFE }, nextShrinkAt: this.duel.nextShrinkAt || 0, dps: stage > 0 ? 5 + (stage - 1) * 2 : 0 };
  }

  buildDuelPlayerSummary(meta, ready) {
    return {
      id: meta.clientId, username: meta.username, classId: meta.classId, level: meta.level,
      hp: meta.hp, maxHp: meta.maxHp, coins: ceilCoins(meta.coins),
      weaponId: getEquippedItemId(meta, "weapon"), armorId: getEquippedItemId(meta, "armor"),
      petCount: hasActivePets(meta) ? meta.pets.filter((p) => p.summoned).length : 0,
      ready: Boolean(ready),
    };
  }

  sendDuelStateToParticipants() {
    if (!this.duel) return;
    const p1 = this.findByClientId(this.duel.p1Id), p2 = this.findByClientId(this.duel.p2Id);
    if (!p1 || !p2) { this.cancelDuelLobby("Opponent disconnected.", false); return; }
    const maxBet = Math.min(ceilCoins(p1.meta.coins), ceilCoins(p2.meta.coins));
    if (this.duel.betAmount > maxBet) this.duel.betAmount = maxBet;
    const payload = {
      type: "duel_state", duelId: this.duel.id, state: this.duel.state,
      betEnabled: Boolean(this.duel.betEnabled), betAmount: Math.max(0, Math.floor(this.duel.betAmount || 0)),
      maxBet, countdownEndAt: this.duel.countdownEndAt || 0, lobbyTimeoutAt: this.duel.lobbyTimeoutAt || 0,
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
      for (const pm of this.sessions.values()) if (!pm.isDead && now >= (pm.combatUntil || 0) && isPointInDuelBox(pm.x + 16, pm.y + 20, 0)) queueCount += 1;
    } else if (this.duel.state === "lobby" || this.duel.state === "countdown") queueCount = 2;
    const busy = Boolean(this.duel && this.duel.state === "active");
    const border = this.buildDuelBorderPayload();
    const sig = `${queueCount},${busy ? 1 : 0},${border ? `${border.stage}:${border.nextShrinkAt}` : "none"}`;
    if (!force && sig === this.lastArenaMetaSig) return;
    this.lastArenaMetaSig = sig;
    this.broadcast({ type: "arena_meta", queueCount, busy, border });
  }

  cancelDuelLobby(reason = "Duel cancelled.", teleportToSpawn = false) {
    if (!this.duel) return;
    const d = this.duel, now = Date.now();
    this.duel = null;
    for (const pid of [d.p1Id, d.p2Id]) {
      const found = this.findByClientId(pid);
      if (found) {
        found.meta.duelCooldownUntil = now + DUEL_REQUEUE_COOLDOWN_MS;
        if (teleportToSpawn && !found.meta.isDead) {
          found.meta.x = SPAWN_POS.x; found.meta.y = SPAWN_POS.y; found.meta.vx = 0; found.meta.vy = 0;
          this.broadcast({ type: "state", ...this.buildPlayerPayload(found.meta, now) });
        }
        try { found.sock.send(JSON.stringify({ type: "duel_closed", reason, teleportedToSpawn: Boolean(teleportToSpawn), spawnPos: teleportToSpawn ? SPAWN_POS : null })); } catch {}
      }
    }
    this.broadcastArenaMeta(true);
  }

  startActiveDuel(now) {
    if (!this.duel) return;
    const p1 = this.findByClientId(this.duel.p1Id), p2 = this.findByClientId(this.duel.p2Id);
    if (!p1 || !p2 || p1.meta.isDead || p2.meta.isDead) { this.cancelDuelLobby("A player left before the duel started.", false); return; }
    const bet = this.duel.betEnabled ? Math.max(0, Math.floor(this.duel.betAmount || 0)) : 0;
    if (bet > 0 && (ceilCoins(p1.meta.coins) < bet || ceilCoins(p2.meta.coins) < bet)) { this.cancelDuelLobby("Insufficient coins for the agreed bet.", false); return; }
    if (bet > 0) { p1.meta.coins = ceilCoins(p1.meta.coins - bet); p2.meta.coins = ceilCoins(p2.meta.coins - bet); }
    this.duel.escrowTotal = bet * 2; this.duel.betAmount = bet; this.duel.state = "active";
    this.duel.startedAt = now; this.duel.borderStage = 0; this.duel.nextShrinkAt = now + ARENA_SHRINK_INTERVAL_MS;
    this.duel.safeRect = { ...ARENA_BASE_SAFE }; this.duel.lastBorderDmgAt = now;
    this.duel.p1SavedPets = (p1.meta.pets || []).map((p) => ({ ...p }));
    this.duel.p2SavedPets = (p2.meta.pets || []).map((p) => ({ ...p }));

    const setupFighter = (found, spawn, facing) => {
      const m = found.meta;
      this.tradeManager.closeStall(m.clientId, true);
      m.x = spawn.x; m.y = spawn.y; m.vx = 0; m.vy = 0; m.facing = facing;
      m.maxHp = computePlayerMaxHp(m); m.hp = m.maxHp;
      m.poisonUntil = 0; m.invisibleUntil = 0; m.shadowStepUntil = 0; m.assassinSkillReadyAt = 0;
      m.divineBuffUntil = 0; m.paladinSkillReadyAt = 0; m.webHp = 0; m.combatUntil = 0; m.petTarget = null;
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
    try { p1.sock.send(JSON.stringify({ type: "duel_start", duelId: this.duel.id, spawn: ARENA_SPAWN_P1, facing: "right", opponentId: p2.meta.clientId, opponentName: p2.meta.username, betAmount: bet, potTotal: this.duel.escrowTotal, border })); } catch {}
    try { p2.sock.send(JSON.stringify({ type: "duel_start", duelId: this.duel.id, spawn: ARENA_SPAWN_P2, facing: "left", opponentId: p1.meta.clientId, opponentName: p1.meta.username, betAmount: bet, potTotal: this.duel.escrowTotal, border })); } catch {}
    this.broadcastArenaMeta(true);
  }

  finishDuel(winnerId, loserId, reason = "KO") {
    if (!this.duel) return;
    const d = this.duel; this.duel = null;
    const now = Date.now(), bet = Math.max(0, Math.floor(d.betAmount || 0)), pot = Math.max(0, Math.floor(d.escrowTotal || 0));
    const winner = this.findByClientId(winnerId), loser = this.findByClientId(loserId);
    const winnerName = winner?.meta?.username || "Winner", loserName = loser?.meta?.username || "Opponent";
    if (winner && pot > 0) winner.meta.coins = ceilCoins(winner.meta.coins + pot);
    const restore = (found, savedPets, exitPos, isWinner) => {
      if (!found) return;
      const m = found.meta;
      m.isDead = false; m.x = exitPos.x; m.y = exitPos.y; m.vx = 0; m.vy = 0;
      m.poisonUntil = 0; m.invisibleUntil = 0; m.shadowStepUntil = 0; m.assassinSkillReadyAt = 0;
      m.divineBuffUntil = 0; m.paladinSkillReadyAt = 0; m.webHp = 0; m.combatUntil = 0; m.petTarget = null;
      m.duelCooldownUntil = now + DUEL_REQUEUE_COOLDOWN_MS; m.maxHp = computePlayerMaxHp(m); m.hp = m.maxHp;
      if (Array.isArray(savedPets)) m.pets = savedPets.map((p, idx) => ({ ...p, hp: p.maxHp, x: exitPos.x - 24 - idx * 14, y: exitPos.y + 18, vx: 0, vy: 0 }));
      this.sendInvSync(found.sock, m);
      this.broadcast({ type: "state", ...this.buildPlayerPayload(m, now) });
      try { found.sock.send(JSON.stringify({ type: "duel_result", won: Boolean(isWinner), winnerName, loserName, reason, betAmount: bet, coinsWon: isWinner ? bet : 0, coinsLost: !isWinner ? bet : 0, exitPos })); } catch {}
    };
    const p1Win = winnerId === d.p1Id;
    restore(winner, p1Win ? d.p1SavedPets : d.p2SavedPets, DUEL_EXIT_P1, true);
    restore(loser, p1Win ? d.p2SavedPets : d.p1SavedPets, DUEL_EXIT_P2, false);
    this.broadcastArenaMeta(true);
  }

  tryTameMob(meta, sock, mob, cfg, now) {
    if (!meta || meta.classId !== "tamer" || cfg?.elite) return;
    const wId = getEquippedItemId(meta, "weapon");
    if (!wId || (!wId.includes("tamer_staff") && wId !== "sovereign_staff" && wId !== "primordial_staff")) return;
    if ((meta.pets || []).length >= MAX_PETS) { try { sock?.send(JSON.stringify({ type: "tame_full", maxPets: MAX_PETS })); } catch {} return; }
    const chance = getTameChance(wId, mob.typeKey);
    if (chance <= 0) return;
    if (Math.random() < chance) {
      const newPet = {
        id: `pet_${Date.now().toString(36)}_${this.nextId()}`,
        typeKey: mob.typeKey, label: cfg.label, xpValue: cfg.xpReward,
        hp: cfg.maxHp, maxHp: cfg.maxHp, summoned: true, recalling: false,
        x: mob.x, y: mob.y, vx: 0, vy: 0, lastAtkAt: now, lastAbilityAt: 0, lastHealAt: now,
      };
      meta.pets.push(newPet);
      try { sock?.send(JSON.stringify({ type: "tame_success", pet: this.serializePet(newPet), chancePct: Math.round(chance * 100) })); } catch {}
      this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, sock);
    } else {
      try { sock?.send(JSON.stringify({ type: "tame_fail", label: cfg.label, chancePct: Math.round(chance * 100) })); } catch {}
    }
  }

  addBiomeMob(id, typeKey, region, objectiveId, x, y, noRespawn, now) {
    const cfg = MOB_TYPES[typeKey];
    if (!cfg) return null;
    const m = {
      id, typeKey, kind: cfg.kind, tier: cfg.tier, region, objectiveId: objectiveId || "",
      noRespawn: Boolean(noRespawn), fixedHome: { x, y }, spawnEpoch: 1,
      x, y, vx: 0, vy: 0, hp: cfg.maxHp, maxHp: cfg.maxHp, alive: true, aggro: false,
      lastAttackAt: 0, lastWebAt: 0, lastHealAt: 0, lastPoisonAt: 0, lastBoltAt: 0,
      nextRegenAt: 0, wanderX: x, wanderY: y, nextWanderAt: now + 1500 + Math.random() * 1500,
      respawnAt: 0, seenHits: new Set(), lastHitById: "", lastHitByPetId: "", lastHitAt: 0,
      alertUntil: 0, alertX: 0, alertY: 0, lastStealthScanAt: 0, noticedInvisibleId: "", noticedUntil: 0, slowUntil: 0,
    };
    this.mobs.set(id, m);
    return m;
  }

  pickWildernessSpot(typeKey, forcedSide = -1, fixedSpot = null) {
    const cfg = MOB_TYPES[typeKey] || MOB_TYPES.slime_E;
    if (fixedSpot && distanceOutsideSafeZone(fixedSpot.x, fixedSpot.y) >= (cfg.minSafeZoneDist || 40) && !circleHitsObstacle(fixedSpot.x, fixedSpot.y, cfg.radius + 8)) {
      return { x: fixedSpot.x, y: fixedSpot.y, side: forcedSide >= 0 ? forcedSide : 0 };
    }
    const bands = {
      slime_E: { min: 90, max: 350 }, slime_D: { min: 250, max: 660 }, spider_E: { min: 520, max: 960 },
      slime_C: { min: 840, max: 1500 }, spider_D: { min: 860, max: 1520 }, golem_E: { min: 860, max: 1520 },
      slime_B: { min: 1300, max: 2700 }, spider_C: { min: 1320, max: 2750 }, golem_D: { min: 1300, max: 2750 }, witch_E: { min: 1350, max: 2780 },
    };
    const band = bands[typeKey] || bands.slime_E;
    for (let t = 0; t < 220; t += 1) {
      const minSpacing = t < 130 ? 230 : 130;
      const x = MAINLAND_RECT.x + 100 + Math.random() * (MAINLAND_RECT.w - 200);
      const y = MAINLAND_RECT.y + 100 + Math.random() * (MAINLAND_RECT.h - 200);
      const dOut = distanceOutsideSafeZone(x, y);
      if (dOut < band.min || dOut > band.max) continue;
      if (circleHitsObstacle(x, y, cfg.radius + 10)) continue;
      let tooClose = false;
      for (const o of this.mobs.values()) if (Math.hypot(o.x - x, o.y - y) < minSpacing) { tooClose = true; break; }
      if (!tooClose) return { x, y, side: Math.floor(Math.random() * 4) };
    }
    return { x: TOWN_CENTER.x + 950, y: TOWN_CENTER.y + 650, side: 0 };
  }

  initMobs() {
    this.mobs.clear();
    const now = Date.now();
    const add = (id, typeKey, side, spot) => {
      const cfg = MOB_TYPES[typeKey];
      this.mobs.set(id, {
        id, typeKey, kind: cfg.kind, tier: cfg.tier, region: "mainland", objectiveId: "", side, fixedHome: spot, spawnEpoch: 1,
        x: spot.x, y: spot.y, vx: 0, vy: 0, hp: cfg.maxHp, maxHp: cfg.maxHp,
        alive: true, aggro: false, lastAttackAt: 0, lastWebAt: 0, lastHealAt: 0,
        lastPoisonAt: 0, lastBoltAt: 0, nextRegenAt: 0, wanderX: spot.x, wanderY: spot.y,
        nextWanderAt: now + 1000 + Math.random() * 1500, respawnAt: 0, seenHits: new Set(),
        lastHitById: "", lastHitByPetId: "", lastHitAt: 0, alertUntil: 0, alertX: 0, alertY: 0,
        lastStealthScanAt: 0, noticedInvisibleId: "", noticedUntil: 0, slowUntil: 0,
      });
    };
    GATE_SLIME_SPOTS.forEach((s, i) => add(`slime_E_gate_${i + 1}`, "slime_E", i, s));
    RUIN_GOLEM_SPOTS.forEach((s, i) => add(`golem_E_gate_${i + 1}`, "golem_E", i, s));
    OUTER_GOLEM_D_SPOTS.forEach((s, i) => add(`golem_D_outer_${i + 1}`, "golem_D", i % 4, s));
    MARSH_WITCH_SPOTS.forEach((s, i) => add(`witch_E_gate_${i + 1}`, "witch_E", i, s));

    const roster = [
      ...Array.from({ length: 10 }, (_, i) => ["slime_E", i + 1, i % 4]),
      ...Array.from({ length: 10 }, (_, i) => ["slime_D", i + 1, i % 4]),
      ...Array.from({ length: 10 }, (_, i) => ["spider_E", i + 1, i % 4]),
      ...Array.from({ length: 10 }, (_, i) => ["slime_C", i + 1, i % 4]),
      ...Array.from({ length: 9 }, (_, i) => ["spider_D", i + 1, i % 4]),
      ...Array.from({ length: 9 }, (_, i) => ["golem_E", i + 1, i % 4]),
      ...Array.from({ length: 10 }, (_, i) => ["slime_B", i + 1, i % 4]),
      ...Array.from({ length: 9 }, (_, i) => ["spider_C", i + 1, i % 4]),
      ...Array.from({ length: 9 }, (_, i) => ["golem_D", i + 1, i % 4]),
      ...Array.from({ length: 8 }, (_, i) => ["witch_E", i + 1, i % 4]),
    ];
    for (const [typeKey, idx, side] of roster) add(`${typeKey}_${idx}`, typeKey, side, this.pickWildernessSpot(typeKey, side, null));
  }

  onMobKilled(mob, killerMeta, killerSock, now) {
    this.bossManager?.onMobKilled(mob, killerMeta, killerSock, now);
  }

  spawnBossProjectile(g, kind, ang, spd, damage, maxDist) {
    const proj = {
      mobId: g.id, label: g.name, kind, x: g.x, y: g.y,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, angle: ang,
      damage, radius: 9, hitRadius: 28, traveled: 0, maxDist,
    };
    this.mobProjectiles.push(proj);
    this.broadcast({ type: "projectile", ownerId: `mob:${g.id}`, kind, x: g.x, y: g.y, vx: proj.vx, vy: proj.vy, angle: ang, damage: 0, damageType: "magical", radius: 9, maxDist });
  }

  ensureTickLoop() { if (this.tickTimer) return; this.lastTickAt = Date.now(); this.tickTimer = setInterval(() => { try { this.tick(); } catch {} }, MOB_TICK_MS); }
  stopTickLoopIfEmpty() { if (this.sessions.size === 0 && this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; this.mobProjectiles = []; this.duel = null; } }
  broadcast(payload, exclude = null) { const raw = JSON.stringify(payload); for (const [sock] of this.sessions.entries()) if (sock !== exclude) try { sock.send(raw); } catch {} }

  serializePet(p) {
    return {
      id: p.id, typeKey: p.typeKey, label: p.label, xpValue: p.xpValue || MOB_TYPES[p.typeKey]?.xpReward || 10,
      hp: Math.round((Number(p.hp) || 0) * 10) / 10, maxHp: p.maxHp,
      summoned: Boolean(p.summoned), recalling: Boolean(p.recalling),
      x: Math.round(p.x), y: Math.round(p.y), vx: Number((p.vx || 0).toFixed(1)), vy: Number((p.vy || 0).toFixed(1)),
    };
  }

  sendInvSync(sock, meta) {
    if (!sock) return; cleanupHotbar(meta); syncUnlockedWeapons(meta); meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
    try {
      sock.send(JSON.stringify({
        type: "inventory_sync", classId: meta.classId,
        archerUnlocked: Boolean(meta.archerUnlocked), wizardUnlocked: Boolean(meta.wizardUnlocked),
        tamerUnlocked: Boolean(meta.tamerUnlocked), paladinUnlocked: Boolean(meta.paladinUnlocked),
        assassinUnlocked: Boolean(meta.assassinUnlocked), unlockedWeapons: meta.unlockedWeapons || [],
        level: meta.level, xp: meta.xp, coins: ceilCoins(meta.coins), hp: meta.hp, maxHp: meta.maxHp,
        inventory: meta.inventory, equipped: meta.equipped, hotbar: meta.hotbar,
        pets: (meta.pets || []).map((p) => this.serializePet(p)),
      }));
    } catch {}
  }

  sendQuestSync(sock, meta, now = Date.now()) {
    if (!sock) return;
    try { sock.send(JSON.stringify({ type: "quest_sync", activeQuest: meta.activeQuest, completedQuests: meta.completedQuests, completedDayUTC: meta.completedDayUTC, availableQuests: getAvailableQuestIds(now) })); } catch {}
  }

  findByClientId(id) { for (const [sock, m] of this.sessions.entries()) if (m.clientId === id) return { sock, meta: m }; return null; }
  serializeMob(m) { return { id: m.id, typeKey: m.typeKey, kind: m.kind, tier: m.tier, region: m.region || "mainland", x: Math.round(m.x), y: Math.round(m.y), vx: Number(m.vx.toFixed(1)), vy: Number(m.vy.toFixed(1)), hp: Math.round(m.hp * 10) / 10, maxHp: m.maxHp, alive: m.alive, aggro: m.aggro }; }
  serializeCoin(c) { return { id: c.id, x: Math.round(c.x), y: Math.round(c.y), value: ceilCoins(c.value) }; }
  serializeItem(d) { return { id: d.id, uid: d.uid, itemId: d.itemId, qty: d.qty || 1, x: Math.round(d.x), y: Math.round(d.y) }; }

  clampClearPoint(x, y) { return { x: Math.max(80, Math.min(WORLD_W - 80, x)), y: Math.max(80, Math.min(WORLD_H - 80, y)) }; }
  spawnCoin(x, y, val, ig = "", ms = 0) { const v = ceilCoins(val); if (v <= 0) return; const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 16), id = `coin_${Date.now().toString(36)}_${this.nextId()}`, coin = { id, x: pt.x, y: pt.y, value: v, ignorePickerId: ig, ignoreUntil: ms > 0 ? Date.now() + ms : 0, expiresAt: Date.now() + DROP_EXPIRE_MS }; this.coins.set(id, coin); this.broadcast({ type: "coin_spawn", coin: this.serializeCoin(coin) }); }
  spawnDroppedItem(x, y, e, ig = "", ms = 0) { if (!ITEM_DEFS[e?.itemId]) return; const pt = this.clampClearPoint(x + (Math.random() - 0.5) * 28, y + (Math.random() - 0.5) * 24), id = `drop_${Date.now().toString(36)}_${this.nextId()}`, drop = { id, uid: e.uid || `itm_${this.nextId()}`, itemId: e.itemId, qty: Math.max(1, Math.floor(Number(e.qty) || 1)), x: pt.x, y: pt.y, ignorePickerId: ig, ignoreUntil: ms > 0 ? Date.now() + ms : 0, expiresAt: Date.now() + DROP_EXPIRE_MS }; this.items.set(id, drop); this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) }); }

  grantXpToMeta(meta, xp, sock = null) {
    const w = Math.max(0, Math.floor(Number(xp) || 0)); if (w <= 0) return;
    meta.xp = (meta.xp || 0) + w;
    while (meta.xp >= getXpToNext(meta.level)) { meta.xp -= getXpToNext(meta.level); meta.level += 1; }
    const newlyUnlocked = syncUnlockedWeapons(meta);
    if (sock && newlyUnlocked.length > 0) {
      const relevant = newlyUnlocked.filter((id) => !ITEM_DEFS[id]?.classReq || ITEM_DEFS[id]?.classReq === meta.classId);
      if (relevant.length > 0) try { sock.send(JSON.stringify({ type: "weapon_unlocked", itemIds: relevant })); } catch {}
    }
  }

  resolvePlayerDeath(meta, sock, killerId, now) {
    if (this.isActiveDuelist(meta.clientId)) {
      const winnerId = this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id;
      this.finishDuel(winnerId, meta.clientId, "KO");
      return;
    }
    this.tradeManager.onPlayerDisconnect(meta.clientId);
    const px = meta.x + 16, py = meta.y + 24, kept = [];
    for (const e of meta.inventory) {
      const d = ITEM_DEFS[e.itemId]; if (!d) continue;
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
      try { sock.send(JSON.stringify({ type: "death_resolved", prevLevel: prevLvl, keptLevel: keptProg.level, keptXp: keptProg.xp, keptCoins, droppedCoins: dropped, resetToStarterPick: false })); } catch {}
    }
  }

  checkPickups() {
    if (this.sessions.size === 0) return;
    const now = Date.now();
    for (const [id, coin] of [...this.coins.entries()]) for (const [sock, m] of this.sessions.entries()) {
      if (m.isDead || this.isActiveDuelist(m.clientId) || (coin.ignorePickerId === m.clientId && now < coin.ignoreUntil)) continue;
      if (Math.hypot(m.x + 16 - coin.x, m.y + 24 - coin.y) <= PICKUP_DIST) { this.coins.delete(id); m.coins = ceilCoins((m.coins || 0) + coin.value); this.sendInvSync(sock, m); this.broadcast({ type: "coin_picked", coinId: id, pickerId: m.clientId, value: coin.value }); break; }
    }
    for (const [id, drop] of [...this.items.entries()]) for (const [sock, m] of this.sessions.entries()) {
      if (m.isDead || this.isActiveDuelist(m.clientId) || (drop.ignorePickerId === m.clientId && now < drop.ignoreUntil)) continue;
      if (Math.hypot(m.x + 16 - drop.x, m.y + 24 - drop.y) <= PICKUP_DIST) {
        const added = addItemToInventory(m, drop.itemId, drop.qty || 1, () => this.nextId(), false, "Picked Up"); if (!added.ok) continue;
        if (added.remaining > 0) { drop.qty = added.remaining; this.broadcast({ type: "item_spawn", item: this.serializeItem(drop) }); } else { this.items.delete(id); this.broadcast({ type: "item_picked", dropId: id, pickerId: m.clientId, itemId: drop.itemId, qty: drop.qty || 1 }); }
        this.sendInvSync(sock, m); break;
      }
    }
  }

  moveMobWithAvoidance(m, dx, dy, speed, dt, r, minTown) {
    const step = speed * dt;
    const reg = m.region && m.region !== "mainland" ? REGIONS[m.region] : null;
    for (const [cx, cy] of [[dx, dy], [dx, 0], [0, dy], [-dy, dx], [dy, -dx]]) {
      const l = Math.hypot(cx, cy); if (l < 0.05) continue;
      const nx = Math.max(80, Math.min(WORLD_W - 80, m.x + (cx / l) * step));
      const ny = Math.max(80, Math.min(WORLD_H - 80, m.y + (cy / l) * step));
      if (reg) {
        if (!reg.bounds.some((b) => rectContains(b, nx, ny, 0))) continue;
        if (rectContains(reg.arena, nx, ny, 20)) continue;
      } else {
        if (!isPointInMainland(nx, ny, -24)) continue;
        if (distanceOutsideSafeZone(nx, ny) < minTown) continue;
      }
      if (!circleHitsObstacle(nx, ny, r + 2)) { m.x = nx; m.y = ny; m.vx = (cx / l) * speed; m.vy = (cy / l) * speed; return; }
    }
    m.vx = 0; m.vy = 0;
  }

  updateMobProjectiles(dt, now) {
    for (let i = this.mobProjectiles.length - 1; i >= 0; i -= 1) {
      const pr = this.mobProjectiles[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.traveled += Math.hypot(pr.vx * dt, pr.vy * dt);
      if (pr.traveled >= pr.maxDist || isPointInSafeZone(pr.x, pr.y, 0) || pr.x < WORLD_BOUNDS.minX || pr.x > WORLD_BOUNDS.maxX || pr.y < WORLD_BOUNDS.minY || pr.y > WORLD_BOUNDS.maxY || circleHitsObstacle(pr.x, pr.y, pr.radius)) {
        this.mobProjectiles.splice(i, 1); continue;
      }
      let hitAny = false;
      for (const [sock, pm] of this.sessions.entries()) {
        if (pm.isDead || this.isActiveDuelist(pm.clientId) || now - pm.joinedAt < SPAWN_SHIELD_MS || isPointInSafeZone(pm.x + 16, pm.y + 20, 0)) continue;
        if (Math.hypot(pm.x + 16 - pr.x, pm.y + 20 - pr.y) <= pr.hitRadius) {
          hitAny = true; pm.combatUntil = now + COMBAT_TAG_MS;
          if (pr.kind === "witch_poison") {
            pm.poisonUntil = now + 6000;
            try { sock.send(JSON.stringify({ type: "poisoned", dps: 3, durationSec: 6, label: pr.label })); } catch {}
            this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) });
          } else {
            try { sock.send(JSON.stringify({ type: "mob_hit", mobId: pr.mobId, typeKey: pr.kind, label: pr.label, amount: pr.damage, damageType: "magical", t: now })); } catch {}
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
      for (const [sock, pm] of this.sessions.entries()) if (!pm.isDead && pm.syncedOnce && now >= (pm.combatUntil || 0) && now >= (pm.duelCooldownUntil || 0) && isPointInDuelBox(pm.x + 16, pm.y + 20, 0)) inBox.push({ sock, meta: pm });
      if (inBox.length >= 2) {
        const [a, b] = inBox;
        this.duel = {
          id: `duel_${now.toString(36)}_${this.nextId()}`, state: "lobby", p1Id: a.meta.clientId, p2Id: b.meta.clientId,
          p1Ready: false, p2Ready: false, betEnabled: false, betAmount: 0, escrowTotal: 0,
          countdownEndAt: 0, lobbyTimeoutAt: now + DUEL_LOBBY_TIMEOUT_MS, startedAt: 0,
          borderStage: 0, nextShrinkAt: 0, safeRect: { ...ARENA_BASE_SAFE }, lastBorderDmgAt: 0, p1SavedPets: [], p2SavedPets: [],
        };
        this.sendDuelStateToParticipants();
      }
    } else if (this.duel.state === "lobby" || this.duel.state === "countdown") {
      const p1 = this.findByClientId(this.duel.p1Id), p2 = this.findByClientId(this.duel.p2Id);
      if (!p1 || !p2 || p1.meta.isDead || p2.meta.isDead || !isPointInDuelBox(p1.meta.x + 16, p1.meta.y + 20, 18) || !isPointInDuelBox(p2.meta.x + 16, p2.meta.y + 20, 18)) this.cancelDuelLobby("A player stepped out of the Duel Box.", false);
      else if (this.duel.state === "lobby" && now >= (this.duel.lobbyTimeoutAt || 0)) this.cancelDuelLobby("1 min expired without agreement — teleported to spawn!", true);
      else if (this.duel.state === "countdown" && now >= this.duel.countdownEndAt) this.startActiveDuel(now);
    } else if (this.duel.state === "active") {
      if (now >= (this.duel.nextShrinkAt || 0)) {
        this.duel.borderStage = (this.duel.borderStage || 0) + 1;
        this.duel.nextShrinkAt = now + ARENA_SHRINK_INTERVAL_MS;
        const inset = this.duel.borderStage * ARENA_SHRINK_STEP, cx = ARENA_ZONE.x + ARENA_ZONE.w / 2, cy = ARENA_ZONE.y + ARENA_ZONE.h / 2;
        const hw = Math.max(0, (ARENA_BASE_SAFE.maxX - ARENA_BASE_SAFE.minX) / 2 - inset), hh = Math.max(0, (ARENA_BASE_SAFE.maxY - ARENA_BASE_SAFE.minY) / 2 - inset);
        this.duel.safeRect = { minX: Math.round(cx - hw), maxX: Math.round(cx + hw), minY: Math.round(cy - hh), maxY: Math.round(cy + hh) };
        this.broadcastArenaMeta(true);
      }
      if ((this.duel.borderStage || 0) > 0 && now - (this.duel.lastBorderDmgAt || 0) >= 1000) {
        this.duel.lastBorderDmgAt = now;
        const dps = 5 + (this.duel.borderStage - 1) * 2, sr = this.duel.safeRect;
        for (const pid of [this.duel.p1Id, this.duel.p2Id]) {
          const f = this.findByClientId(pid); if (!f || f.meta.isDead) continue;
          const px = f.meta.x + 16, py = f.meta.y + 20;
          if (px < sr.minX || px > sr.maxX || py < sr.minY || py > sr.maxY) try { f.sock.send(JSON.stringify({ type: "arena_border_hit", amount: dps, stage: this.duel.borderStage })); } catch {}
        }
      }
    }
    this.broadcastArenaMeta(false);
  }

  tick() {
    const now = Date.now(), dt = Math.min(0.25, Math.max(0.02, (now - this.lastTickAt) / 1000));
    this.lastTickAt = now;

    if (now - this.lastHubPollAt >= 1200) {
      this.lastHubPollAt = now;
      this.pollSocialHubEvents().catch(() => {});
    }

    const currentSlot = getQuestSlot(now);
    if (this.lastQuestSlot !== currentSlot) {
      this.lastQuestSlot = currentSlot;
      for (const [s, pm] of this.sessions.entries()) if (ensureQuestSlot(pm, now)) this.sendQuestSync(s, pm, now);
    }

    this.updateDuelManager(now);
    this.updateMobProjectiles(dt, now);
    this.bossManager.tick(dt, now);

    // Per-player timers (Safe heal, AFK box, buff expirations)
    for (const [sock, pm] of this.sessions.entries()) {
      if (pm.isDead) continue;
      const ox = pm.x + 16, oy = pm.y + 20, inDuel = this.isActiveDuelist(pm.clientId), inSafe = !inDuel && isPointInSafeZone(ox, oy, 0);
      if (pm.invisibleUntil > 0 && now >= pm.invisibleUntil) { pm.invisibleUntil = 0; this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock); }
      if (pm.shadowStepUntil > 0 && now >= pm.shadowStepUntil) { pm.shadowStepUntil = 0; this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock); }
      if (pm.divineBuffUntil > 0 && now >= pm.divineBuffUntil) { pm.divineBuffUntil = 0; this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock); }
      if (inSafe && pm.hp < pm.maxHp && now - (pm.lastSafeHealAt || 0) >= 1000) {
        pm.lastSafeHealAt = now; const h = Math.round(pm.maxHp * 0.1 * 10) / 10; pm.hp = Math.min(pm.maxHp, Math.round((pm.hp + h) * 10) / 10);
        try { sock.send(JSON.stringify({ type: "safe_heal", amount: h, hp: pm.hp })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(pm, now) }, sock);
      }
      if (!inDuel && isPointInAfkZone(ox, oy)) {
        pm.afkMs = (pm.afkMs || 0) + dt * 1000;
        if (pm.afkMs >= AFK_COIN_INTERVAL_MS) {
          pm.afkMs -= AFK_COIN_INTERVAL_MS; pm.coins = ceilCoins((pm.coins || 0) + AFK_COIN_REWARD);
          this.sendInvSync(sock, pm);
          try { sock.send(JSON.stringify({ type: "afk_coin", amount: AFK_COIN_REWARD, coins: pm.coins })); } catch {}
        }
      } else pm.afkMs = 0;
    }

    // Tamer Pets AI (abilities + Summon/Call Back)
    const petsOwnersSnap = tickAllPlayerPets(this, dt, now);

    for (const [id, c] of [...this.coins.entries()]) if (now >= c.expiresAt) { this.coins.delete(id); this.broadcast({ type: "coin_remove", coinId: id }); }
    for (const [id, d] of [...this.items.entries()]) if (now >= d.expiresAt) { this.items.delete(id); this.broadcast({ type: "item_remove", dropId: id }); }

    const snap = [];
    for (const [mId, m] of [...this.mobs.entries()]) {
      const cfg = MOB_TYPES[m.typeKey] || MOB_TYPES.slime_E, minTown = cfg.minSafeZoneDist || 0;
      const isHigherMob = HIGHER_MOB_TYPES.has(m.typeKey);
      if (!m.alive) {
        if (m.noRespawn) { this.mobs.delete(mId); continue; }
        if (now >= m.respawnAt) {
          const s = m.region && m.region !== "mainland" ? m.fixedHome : this.pickWildernessSpot(m.typeKey, m.side, m.fixedHome);
          m.alive = true; m.spawnEpoch = (m.spawnEpoch || 1) + 1; m.x = s.x; m.y = s.y; m.hp = cfg.maxHp; m.vx = 0; m.vy = 0; m.aggro = false;
          m.seenHits.clear(); m.lastHitById = ""; m.lastHitByPetId = ""; m.alertUntil = 0; m.noticedInvisibleId = ""; m.noticedUntil = 0;
        } else continue;
      }
      if (m.region === "mainland" && distanceOutsideSafeZone(m.x, m.y) < minTown) { const p = pushPointOutOfSafeZone(m.x, m.y, minTown + 16); m.x = p.x; m.y = p.y; m.aggro = false; }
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
        const okTown = m.region !== "mainland" || distanceOutsideSafeZone(pm.x + 16, pm.y + 20) >= minTown - 12;
        if (now - pm.joinedAt >= SPAWN_SHIELD_MS && okTown && !isPointInSafeZone(pm.x + 16, pm.y + 20, 0)) {
          const dP = Math.hypot(pm.x + 16 - m.x, pm.y + 20 - m.y);
          const isInvis = isMetaStealthed(pm, now);
          const effAggro = isInvis ? cfg.aggroRadius * (isHigherMob ? 0.50 : 0.25) : cfg.aggroRadius;
          if (dP <= Math.min(best, effAggro)) {
            let detected = true;
            if (isInvis) {
              if (m.noticedInvisibleId === pm.clientId && now < (m.noticedUntil || 0)) m.noticedUntil = now + 2200;
              else if (canScanStealth) {
                performedStealthScan = true;
                const ch = isHigherMob ? (Math.hypot(pm.vx || 0, pm.vy || 0) > 6 ? 0.32 : 0.16) : (Math.hypot(pm.vx || 0, pm.vy || 0) > 6 ? 0.16 : 0.08);
                if (Math.random() < ch) { m.noticedInvisibleId = pm.clientId; m.noticedUntil = now + 3800; } else detected = false;
              } else detected = false;
            }
            if (detected) { best = dP; tSock = sock; tMeta = pm; tPetIdx = -1; }
          }
        }
        if (hasActivePets(pm)) {
          for (let i = 0; i < pm.pets.length; i += 1) {
            const pet = pm.pets[i];
            if (!pet.summoned || pet.recalling || isPointInSafeZone(pet.x, pet.y, 0)) continue;
            const dPet = Math.hypot(pet.x - m.x, pet.y - m.y);
            const retal = m.lastHitByPetId === pet.id && now < (m.alertUntil || 0);
            if (dPet <= (retal ? cfg.aggroRadius + 260 : best) && (retal || dPet <= best)) { best = Math.min(best, dPet); tSock = sock; tMeta = pm; tPetIdx = i; }
          }
        }
      }
      if (performedStealthScan) m.lastStealthScanAt = now;

      if (!tMeta && m.lastHitById && now < (m.alertUntil || 0)) {
        const atk = this.findByClientId(m.lastHitById);
        if (atk && !atk.meta.isDead && !this.isActiveDuelist(atk.meta.clientId)) {
          if (hasActivePets(atk.meta) && m.lastHitByPetId) {
            const pIdx = atk.meta.pets.findIndex((p) => p.id === m.lastHitByPetId && p.summoned && !isPointInSafeZone(p.x, p.y, 0));
            if (pIdx !== -1 && Math.hypot(atk.meta.pets[pIdx].x - m.x, atk.meta.pets[pIdx].y - m.y) <= cfg.aggroRadius + 260) { tSock = atk.sock; tMeta = atk.meta; tPetIdx = pIdx; }
          }
          if (!tMeta && !isMetaStealthed(atk.meta, now) && !isPointInSafeZone(atk.meta.x + 16, atk.meta.y + 20, 0) && Math.hypot(atk.meta.x + 16 - m.x, atk.meta.y + 20 - m.y) <= cfg.aggroRadius + 240) { tSock = atk.sock; tMeta = atk.meta; tPetIdx = -1; }
        }
      }

      const mobSpeed = now < (m.slowUntil || 0) ? cfg.speed * 0.45 : cfg.speed;

      if (tMeta && tSock) {
        m.aggro = true;
        const tx = tPetIdx >= 0 ? tMeta.pets[tPetIdx].x : tMeta.x + 16;
        const ty = tPetIdx >= 0 ? tMeta.pets[tPetIdx].y : tMeta.y + 20;
        const dx = tx - m.x, dy = ty - m.y, dist = Math.hypot(dx, dy);

        if (tPetIdx >= 0) {
          const pet = tMeta.pets[tPetIdx];
          if (dist > (cfg.isWitch || cfg.ranged ? 155 : cfg.attackRange - 6)) this.moveMobWithAvoidance(m, dx, dy, mobSpeed, dt, cfg.radius, minTown);
          else { m.vx = 0; m.vy = 0; }
          if (dist <= (cfg.isWitch || cfg.ranged ? 215 : Math.max(46, cfg.attackRange + 6)) && now - m.lastAttackAt >= cfg.attackCooldownMs) {
            m.lastAttackAt = now;
            pet.hp = Math.max(0, Math.round((pet.hp - cfg.damage) * 10) / 10);
            this.broadcast({ type: "pet_damaged", ownerId: tMeta.clientId, petId: pet.id, attackerId: `mob:${m.id}`, amount: cfg.damage, hp: pet.hp, maxHp: pet.maxHp, x: Math.round(pet.x), y: Math.round(pet.y), damageType: cfg.isWitch || cfg.ranged ? "magical" : "physical" });
            if (pet.hp <= 0) {
              const deadLabel = pet.label;
              if (m.lastHitByPetId === pet.id) m.lastHitByPetId = "";
              tMeta.pets.splice(tPetIdx, 1);
              this.sendInvSync(tSock, tMeta);
              try { tSock.send(JSON.stringify({ type: "pet_died", label: deadLabel })); } catch {}
              this.broadcast({ type: "state", ...this.buildPlayerPayload(tMeta, now) });
            } else this.sendInvSync(tSock, tMeta);
          }
        } else {
          if (cfg.canWeb && dist <= SPIDER_WEB_RANGE && (tMeta.webHp || 0) <= 0 && now - (m.lastWebAt || 0) >= (cfg.webCooldownMs || 60000)) {
            m.lastWebAt = now; tMeta.webHp = cfg.webHp || 10; tMeta.combatUntil = now + COMBAT_TAG_MS;
            try { tSock.send(JSON.stringify({ type: "webbed", webHp: tMeta.webHp, maxWebHp: tMeta.webHp, mobId: m.id })); } catch {}
            this.broadcast({ type: "state", ...this.buildPlayerPayload(tMeta, now) });
          }
          if (cfg.isWitch || cfg.ranged) {
            const leadAng = Math.atan2(ty - m.y, tx - m.x);
            if (cfg.isWitch && dist <= 260 && now - (m.lastPoisonAt || 0) >= WITCH_POISON_COOLDOWN_MS) {
              m.lastPoisonAt = now;
              const p = { mobId: m.id, label: cfg.label, kind: "witch_poison", x: m.x, y: m.y, vx: Math.cos(leadAng) * 270, vy: Math.sin(leadAng) * 270, angle: leadAng, damage: 0, radius: 7, hitRadius: 30, traveled: 0, maxDist: 310 };
              this.mobProjectiles.push(p);
              this.broadcast({ type: "projectile", ownerId: `mob:${m.id}`, kind: "witch_poison", x: m.x, y: m.y, vx: p.vx, vy: p.vy, angle: leadAng, damage: 0, damageType: "magical", radius: 7, maxDist: 310 });
            } else if (dist <= 300 && now - (m.lastBoltAt || 0) >= (cfg.isWitch ? WITCH_BOLT_COOLDOWN_MS : cfg.attackCooldownMs)) {
              m.lastBoltAt = now;
              const pKind = cfg.projKind || "witch_bolt";
              const p = { mobId: m.id, label: cfg.label, kind: pKind, x: m.x, y: m.y, vx: Math.cos(leadAng) * 305, vy: Math.sin(leadAng) * 305, angle: leadAng, damage: cfg.damage, radius: 7, hitRadius: 24, traveled: 0, maxDist: 340 };
              this.mobProjectiles.push(p);
              this.broadcast({ type: "projectile", ownerId: `mob:${m.id}`, kind: pKind, x: m.x, y: m.y, vx: p.vx, vy: p.vy, angle: leadAng, damage: cfg.damage, damageType: "magical", radius: 7, maxDist: 340 });
            }
            if (dist > 155) this.moveMobWithAvoidance(m, dx, dy, mobSpeed, dt, cfg.radius, minTown); else { m.vx = 0; m.vy = 0; }
          } else {
            if (dist > cfg.attackRange - 6) this.moveMobWithAvoidance(m, dx, dy, mobSpeed, dt, cfg.radius, minTown); else { m.vx = 0; m.vy = 0; }
            if (dist <= cfg.attackRange && now - m.lastAttackAt >= cfg.attackCooldownMs) {
              m.lastAttackAt = now; tMeta.combatUntil = now + COMBAT_TAG_MS;
              try { tSock.send(JSON.stringify({ type: "mob_hit", mobId: m.id, typeKey: m.typeKey, label: cfg.label, amount: cfg.damage, damageType: "physical", t: now })); } catch {}
            }
          }
        }
      } else {
        m.aggro = false;
        if (now >= m.nextWanderAt) {
          const ax = m.fixedHome ? m.fixedHome.x : m.x, ay = m.fixedHome ? m.fixedHome.y : m.y, rg = m.objectiveId ? 65 : 160;
          m.wanderX = Math.max(90, Math.min(WORLD_W - 90, ax + (Math.random() - 0.5) * rg * 2));
          m.wanderY = Math.max(90, Math.min(WORLD_H - 90, ay + (Math.random() - 0.5) * rg * 2));
          m.nextWanderAt = now + 2600 + Math.random() * 2400;
        }
        const dx = m.wanderX - m.x, dy = m.wanderY - m.y;
        if (Math.hypot(dx, dy) > 8) this.moveMobWithAvoidance(m, dx, dy, mobSpeed * 0.45, dt, cfg.radius, minTown); else { m.vx = 0; m.vy = 0; }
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
    this.tradeManager.onPlayerDisconnect(meta.clientId);
    if (this.duel && (this.duel.p1Id === meta.clientId || this.duel.p2Id === meta.clientId)) {
      if (this.duel.state === "active") this.finishDuel(this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id, meta.clientId, "Opponent disconnected");
      else this.cancelDuelLobby("Opponent disconnected.", false);
    }
    this.syncPresenceToHub(meta, { offline: true });
    this.sessions.delete(socket);
    if (meta.accountId && this.accountSockets.get(meta.accountId) === socket) this.accountSockets.delete(meta.accountId);
    if (meta.clientId) this.broadcast({ type: "leave", id: meta.clientId });
    this.stopTickLoopIfEmpty();
  }

  buildPlayerPayload(meta, now) {
    return {
      id: meta.clientId, accountId: meta.accountId, username: meta.username,
      guildTag: meta.guildTag || "", title: meta.title || "",
      x: Math.round(meta.x), y: Math.round(meta.y), vx: meta.vx, vy: meta.vy,
      hp: meta.hp, maxHp: meta.maxHp, level: meta.level, dead: meta.isDead, webHp: meta.webHp || 0,
      speedBoosted: now < (meta.speedBoostUntil || 0) || now < (meta.shadowStepUntil || 0),
      invisible: isMetaStealthed(meta, now), shadowStepped: now < (meta.shadowStepUntil || 0),
      divineBuffed: now < (meta.divineBuffUntil || 0), poisoned: now < (meta.poisonUntil || 0),
      inDuel: this.isActiveDuelist(meta.clientId), facing: meta.facing, classId: meta.classId,
      weaponId: getEquippedItemId(meta, "weapon"), armorId: getEquippedItemId(meta, "armor"),
      walkPhase: meta.walkPhase, aimAngle: meta.aimAngle, useAimAngle: meta.useAimAngle,
      swingTimer: meta.swingTimer, block: meta.block,
      emote: now < (meta.emoteUntil || 0) ? meta.emote : "",
      pets: hasActivePets(meta) ? meta.pets.filter((p) => p.summoned).map((p) => this.serializePet(p)) : [],
      spawnProtected: !meta.isDead && !this.isActiveDuelist(meta.clientId) && now - meta.joinedAt < SPAWN_SHIELD_MS, t: now,
    };
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/status") {
      let alive = 0; for (const m of this.mobs.values()) if (m.alive) alive += 1;
      return jsonResponse({ ok: true, version: SERVER_VERSION, worldSize: `${WORLD_W}x${WORLD_H}`, questSlot: getQuestSlot(), totalMobs: this.mobs.size, aliveMobs: alive, players: this.sessions.size });
    }
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    const roomId = String(url.searchParams.get("room") || "server-1").slice(0, 32);
    this.roomId = roomId;
    const clientId = String(url.searchParams.get("clientId") || "").slice(0, 48);
    const accountId = String(url.searchParams.get("accountId") || "").slice(0, 64);
    const username = String(url.searchParams.get("username") || "").trim().slice(0, 20);
    if (!clientId || !accountId || !username) return new Response("Missing identity", { status: 400 });
    if (this.sessions.size >= MAX_PLAYERS_PER_SERVER && !this.accountSockets.has(accountId)) return new Response("Server full (40/40)", { status: 503 });

    const [client, server] = Object.values(new WebSocketPair()); server.accept();
    const prev = this.accountSockets.get(accountId);
    if (prev && prev !== server) {
      try { prev.send(JSON.stringify({ type: "kicked", reason: "Signed in on another device" })); prev.close(4001); } catch {}
      this.cleanupSocket(prev);
    }

    const nowInit = Date.now();
    const meta = {
      clientId, accountId, username, joinedAt: nowInit, lastPresenceAt: nowInit,
      x: SPAWN_POS.x, y: SPAWN_POS.y, vx: 0, vy: 0, hp: 100, maxHp: 100,
      level: 1, xp: 0, coins: 0, archerUnlocked: false, wizardUnlocked: false, tamerUnlocked: false, paladinUnlocked: false, assassinUnlocked: false, unlockedWeapons: [],
      pets: [], petTarget: null, petTargetAt: 0, duelCooldownUntil: 0, partyMembers: [], guildTag: "", title: "", guardiansDefeated: [], bossVictories: 0,
      inventory: [], equipped: { weapon: null, armor: null }, hotbar: Array(HOTBAR_SLOTS).fill(null),
      activeQuest: null, completedQuests: [], completedDayUTC: getQuestSlot(nowInit),
      syncedOnce: false, isDead: false, webHp: 0, speedBoostUntil: 0, invisibleUntil: 0, shadowStepUntil: 0, assassinSkillReadyAt: 0, divineBuffUntil: 0, paladinSkillReadyAt: 0, poisonUntil: 0, afkMs: 0, combatUntil: 0, lastSafeHealAt: nowInit,
      lastAttackerId: "", lastAttackerName: "", lastAttackerAt: 0, damageLog: new Map(), facing: "right",
      classId: "basic_swordsman", walkPhase: 0, aimAngle: 0, useAimAngle: false, swingTimer: 0, block: false,
      emote: "", emoteUntil: 0, lastChatAt: 0, lastChatText: "", lastTradeReqAt: 0,
      windowStart: nowInit, msgCount: 0, attackCount: 0, seenHits: new Set(),
    };
    this.sessions.set(server, meta); this.accountSockets.set(accountId, server); this.ensureTickLoop();

    const playersSnap = []; for (const m of this.sessions.values()) if (m.clientId !== clientId) playersSnap.push(this.buildPlayerPayload(m, nowInit));
    server.send(JSON.stringify({
      type: "snapshot", serverVersion: SERVER_VERSION, roomId, serverName: formatServerName(roomId),
      questSlot: getQuestSlot(nowInit), availableQuests: getAvailableQuestIds(nowInit),
      arenaBorder: this.buildDuelBorderPayload(),
      worldBosses: this.bossManager.getWorldStatePayload(nowInit),
      stalls: this.tradeManager.getStallsPayload(),
      players: playersSnap,
      mobs: [...this.mobs.values()].filter((m) => m.alive).map((m) => this.serializeMob(m)),
      coins: [...this.coins.values()].map((c) => this.serializeCoin(c)),
      items: [...this.items.values()].map((d) => this.serializeItem(d)),
    }));
    this.broadcastArenaMeta(true);

    server.addEventListener("message", async (event) => {
      const now = Date.now();
      if (now - meta.windowStart >= RATE_WINDOW_MS) { meta.windowStart = now; meta.msgCount = 0; meta.attackCount = 0; }
      if (++meta.msgCount > MAX_MSGS_PER_SEC) { server.close(4008, "Rate limit"); return; }
      let msg; try { msg = JSON.parse(String(event.data || "")); } catch { return; } if (!msg?.type) return;

      if (msg.type === "ping") { server.send(JSON.stringify({ type: "pong", t: Number(msg.t) || now })); return; }

      if (msg.type === "sync_profile") {
        if (meta.isDead || meta.syncedOnce) return; meta.syncedOnce = true;
        meta.archerUnlocked = Boolean(msg.archerUnlocked); meta.wizardUnlocked = Boolean(msg.wizardUnlocked); meta.tamerUnlocked = Boolean(msg.tamerUnlocked); meta.paladinUnlocked = Boolean(msg.paladinUnlocked); meta.assassinUnlocked = Boolean(msg.assassinUnlocked);
        let req = CLASSES[msg.classId] ? msg.classId : "basic_swordsman";
        if ((req === "assassin" && !meta.assassinUnlocked) || (req === "paladin" && !meta.paladinUnlocked) || (req === "tamer" && !meta.tamerUnlocked) || (req === "wizard" && !meta.wizardUnlocked) || (req === "archer" && !meta.archerUnlocked)) req = "basic_swordsman";
        meta.classId = req; meta.level = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1))); meta.xp = Math.max(0, Math.floor(Number(msg.xp) || 0)); meta.coins = ceilCoins(msg.coins);
        meta.pets = sanitizePets(msg.pets, meta.x, meta.y);
        const clean = sanitizeInventory(msg.inventory, msg.equipped, msg.hotbar, meta.classId);
        meta.inventory = clean.inventory; meta.equipped = clean.equipped; meta.hotbar = clean.hotbar;
        meta.unlockedWeapons = Array.isArray(msg.unlockedWeapons) ? msg.unlockedWeapons : [];
        syncUnlockedWeapons(meta);
        meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp;
        const q = sanitizeQuestState(msg.activeQuest, msg.completedQuests, msg.completedDayUTC, now); meta.activeQuest = q.activeQuest; meta.completedQuests = q.completedQuests; meta.completedDayUTC = q.completedDayUTC;
        this.sendInvSync(server, meta); this.sendQuestSync(server, meta, now);
        this.syncPresenceToHub(meta);
        return;
      }

      // --- Chat System (Local / World / Party / Trade / Guild / Whisper) ---
      if (msg.type === "chat_send") {
        const text = filterChatText(msg.text);
        if (!text) return;
        if (now - (meta.lastChatAt || 0) < 900 || (text === meta.lastChatText && now - (meta.lastChatAt || 0) < 4000)) {
          try { server.send(JSON.stringify({ type: "chat_system", text: "Slow down — anti-spam cooldown." })); } catch {}
          return;
        }
        meta.lastChatAt = now; meta.lastChatText = text;
        const ch = String(msg.channel || "world");
        if (ch === "party" || ch === "guild" || ch === "whisper") {
          const res = await this.callSocialHub("/chat_relay", { accountId: meta.accountId, username: meta.username, channel: ch, text, targetAccountId: msg.targetAccountId, targetUsername: msg.targetUsername });
          if (!res.ok && res.error) try { server.send(JSON.stringify({ type: "chat_system", text: res.error })); } catch {}
          else if (ch === "whisper") try { server.send(JSON.stringify({ type: "chat_msg", channel: "whisper", fromAccountId: meta.accountId, fromUsername: meta.username, toUsername: res.toUsername, text, t: now })); } catch {}
          return;
        }
        const packet = { type: "chat_msg", channel: ch === "local" || ch === "trade" ? ch : "world", fromId: meta.clientId, fromAccountId: meta.accountId, fromUsername: meta.username, guildTag: meta.guildTag || "", text, t: now };
        if (ch === "local") {
          const raw = JSON.stringify(packet);
          for (const [s, pm] of this.sessions.entries()) if (Math.hypot(pm.x - meta.x, pm.y - meta.y) <= 680) try { s.send(raw); } catch {}
        } else {
          this.broadcast(packet);
        }
        return;
      }

      if (msg.type === "chat_report") {
        try { server.send(JSON.stringify({ type: "chat_system", text: `Report submitted for ${String(msg.targetUsername || "player")}. Thank you.` })); } catch {}
        return;
      }

      // --- Emotes ---
      if (msg.type === "emote" && VALID_EMOTES.has(msg.emote)) {
        meta.emote = msg.emote; meta.emoteUntil = now + 3500;
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) });
        return;
      }

      // --- Cross-Server Social Hub Actions (Friends, Party, Guild, Profiles) ---
      if (msg.type === "social_friends") {
        const res = await this.callSocialHub("/friends", { ...msg, accountId: meta.accountId, username: meta.username });
        try { server.send(JSON.stringify({ type: "friends_sync", ...res })); } catch {}
        return;
      }
      if (msg.type === "social_party") {
        const res = await this.callSocialHub("/party", { ...msg, accountId: meta.accountId, username: meta.username });
        if (res.party) meta.partyMembers = res.party.members.map((m) => m.accountId);
        else if (msg.action === "leave") meta.partyMembers = [];
        try { server.send(JSON.stringify({ type: "party_response", action: msg.action, ...res })); } catch {}
        return;
      }
      if (msg.type === "party_teleport") {
        if (meta.isDead || this.isInDuelAnyStage(meta.clientId) || now < (meta.combatUntil || 0)) return;
        const targetAcc = String(msg.targetAccountId || "");
        if (!meta.partyMembers?.includes(targetAcc)) return;
        const targetSock = this.accountSockets.get(targetAcc);
        const targetMeta = targetSock ? this.sessions.get(targetSock) : null;
        if (!targetMeta || !isPointInSafeZone(targetMeta.x + 16, targetMeta.y + 20, 0)) {
          try { server.send(JSON.stringify({ type: "chat_system", text: "Party member must be in Safe Town on your server to teleport." })); } catch {}
          return;
        }
        meta.x = targetMeta.x + 28; meta.y = targetMeta.y;
        try { server.send(JSON.stringify({ type: "teleport_to", x: meta.x, y: meta.y, message: `Teleported to ${targetMeta.username} in Safe Town!` })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) });
        return;
      }
      if (msg.type === "social_guild") {
        const res = await this.callSocialHub("/guild", { ...msg, accountId: meta.accountId, username: meta.username });
        if (res.guild) meta.guildTag = res.guild.tag || "";
        else if (msg.action === "leave") meta.guildTag = "";
        try { server.send(JSON.stringify({ type: "guild_response", action: msg.action, ...res })); } catch {}
        return;
      }
      if (msg.type === "social_profile") {
        const res = await this.callSocialHub("/profile", { targetAccountId: msg.targetAccountId, username: msg.username });
        try { server.send(JSON.stringify({ type: "profile_data", ...res })); } catch {}
        return;
      }

      // --- Global Marketplace Actions ---
      if (msg.type === "marketplace_action") {
        const act = String(msg.action || "");
        if (act === "list") {
          const res = await this.callSocialHub("/marketplace", { action: "list", accountId: meta.accountId, search: msg.search, rarity: msg.rarity, sort: msg.sort });
          try { server.send(JSON.stringify({ type: "marketplace_sync", ...res })); } catch {}
        } else if (act === "create") {
          const idx = meta.inventory.findIndex((i) => i.uid === String(msg.uid || ""));
          if (idx === -1 || !isItemTradable(meta.inventory[idx])) { try { server.send(JSON.stringify({ type: "trade_error", message: "Item cannot be listed." })); } catch {} return; }
          const entry = meta.inventory[idx];
          const res = await this.callSocialHub("/marketplace", { action: "create", accountId: meta.accountId, sellerName: meta.username, itemId: entry.itemId, itemName: String(msg.itemName || entry.itemId), qty: entry.qty || 1, source: entry.source || `Listed by ${meta.username}`, price: msg.price });
          if (res.ok) {
            meta.inventory.splice(idx, 1);
            if (meta.equipped.weapon === entry.uid) meta.equipped.weapon = null;
            if (meta.equipped.armor === entry.uid) meta.equipped.armor = null;
            cleanupHotbar(meta); this.sendInvSync(server, meta);
            try { server.send(JSON.stringify({ type: "trade_notice", message: "Item listed on Marketplace!" })); } catch {}
          } else try { server.send(JSON.stringify({ type: "trade_error", message: res.error || "Failed to list." })); } catch {}
        } else if (act === "buy") {
          if (meta.inventory.length >= MAX_BAG_ITEMS) { try { server.send(JSON.stringify({ type: "trade_error", message: "Inventory is full." })); } catch {} return; }
          const res = await this.callSocialHub("/marketplace", { action: "buy", accountId: meta.accountId, listingId: msg.listingId, buyerCoins: meta.coins });
          if (res.ok && res.listing) {
            meta.coins = ceilCoins(meta.coins - res.listing.price);
            addItemToInventory(meta, res.listing.itemId, res.listing.qty || 1, () => this.nextId(), false, `Marketplace (${res.listing.sellerName})`);
            this.sendInvSync(server, meta);
            try { server.send(JSON.stringify({ type: "trade_notice", message: `Purchased ${res.listing.itemName} for ${res.listing.price}c!` })); } catch {}
          } else try { server.send(JSON.stringify({ type: "trade_error", message: res.error || "Purchase failed." })); } catch {}
        } else if (act === "cancel") {
          if (meta.inventory.length >= MAX_BAG_ITEMS) { try { server.send(JSON.stringify({ type: "trade_error", message: "Inventory full — cannot reclaim item." })); } catch {} return; }
          const res = await this.callSocialHub("/marketplace", { action: "cancel", accountId: meta.accountId, listingId: msg.listingId });
          if (res.ok && res.listing) {
            addItemToInventory(meta, res.listing.itemId, res.listing.qty || 1, () => this.nextId(), false, res.listing.source || "");
            this.sendInvSync(server, meta);
            try { server.send(JSON.stringify({ type: "trade_notice", message: "Listing cancelled & item returned." })); } catch {}
          }
        } else if (act === "claim_earnings") {
          const res = await this.callSocialHub("/marketplace", { action: "claim_earnings", accountId: meta.accountId });
          if (res.ok && res.amount > 0) {
            meta.coins = ceilCoins(meta.coins + res.amount);
            this.sendInvSync(server, meta);
            try { server.send(JSON.stringify({ type: "trade_notice", message: `Collected +${res.amount} Coins from Marketplace sales!` })); } catch {}
          } else try { server.send(JSON.stringify({ type: "trade_error", message: res.error || "No coins to collect." })); } catch {}
        }
        return;
      }

      // --- Direct Trade & Safe Town Player Stalls ---
      if (msg.type === "trade_request") { this.tradeManager.requestTrade(server, meta, String(msg.targetId || ""), now); return; }
      if (msg.type === "trade_respond") { this.tradeManager.respondTrade(server, meta, String(msg.reqId || ""), Boolean(msg.accept), now); return; }
      if (msg.type === "trade_offer") { this.tradeManager.updateOffer(server, meta, msg); return; }
      if (msg.type === "trade_ready") { this.tradeManager.setReady(server, meta, Boolean(msg.ready)); return; }
      if (msg.type === "trade_confirm") { this.tradeManager.confirmTrade(server, meta); return; }
      if (msg.type === "trade_cancel") { this.tradeManager.cancelTrade(meta.clientId, `${meta.username} cancelled the trade.`); return; }
      if (msg.type === "stall_open") { this.tradeManager.openStall(server, meta, msg.title, msg.items); return; }
      if (msg.type === "stall_close") { this.tradeManager.closeStall(meta.clientId, true); return; }
      if (msg.type === "stall_buy") { this.tradeManager.buyFromStall(server, meta, String(msg.sellerId || ""), String(msg.uid || "")); return; }

      // --- Tamer Pet Summon / Call Back / Untame ---
      if (msg.type === "summon_pet") { handleSummonPet(this, server, meta, String(msg.petId || ""), now); return; }
      if (msg.type === "recall_pet") { handleRecallPet(this, server, meta, String(msg.petId || "")); return; }
      if (msg.type === "untame_pet") {
        if (this.isActiveDuelist(meta.clientId)) return;
        const idx = (meta.pets || []).findIndex((p) => p.id === String(msg.petId || ""));
        if (idx !== -1) {
          const [removed] = meta.pets.splice(idx, 1);
          this.sendInvSync(server, meta);
          try { server.send(JSON.stringify({ type: "pet_untamed", label: removed.label })); } catch {}
          this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        }
        return;
      }

      // --- Bosses & Ancient Seal Altar ---
      if (msg.type === "altar_socket_gem") { this.bossManager.handleAltarSocketGem(server, meta, now); return; }
      if (msg.type === "guardian_hit" && !meta.isDead && !this.isActiveDuelist(meta.clientId)) {
        this.bossManager.damageGuardian(String(msg.guardianId || ""), meta, server, Number(msg.amount) || 1, msg.damageType === "magical" ? "magical" : "physical", now, meta.x + 16, meta.y + 20, Boolean(msg.isCrit));
        return;
      }

      // --- Class Skills (Paladin / Assassin) ---
      if (msg.type === "paladin_skill") {
        if (meta.isDead || meta.classId !== "paladin" || now < (meta.paladinSkillReadyAt || 0)) return;
        meta.paladinSkillReadyAt = now + PALADIN_SKILL_COOLDOWN_MS; meta.divineBuffUntil = now + PALADIN_BUFF_DURATION_MS; meta.poisonUntil = 0;
        const prevHp = meta.hp; meta.hp = Math.min(meta.maxHp, Math.round((meta.hp + meta.maxHp * PALADIN_HEAL_PCT) * 10) / 10);
        try { server.send(JSON.stringify({ type: "paladin_skill_used", healAmount: Math.round((meta.hp - prevHp) * 10) / 10, hp: meta.hp, buffUntil: meta.divineBuffUntil, cooldownUntil: meta.paladinSkillReadyAt, durationSec: Math.round(PALADIN_BUFF_DURATION_MS / 1000) })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }
      if (msg.type === "assassin_skill") {
        if (meta.isDead || meta.classId !== "assassin" || now < (meta.assassinSkillReadyAt || 0)) return;
        meta.assassinSkillReadyAt = now + ASSASSIN_SKILL_COOLDOWN_MS; meta.shadowStepUntil = now + ASSASSIN_STEALTH_DURATION_MS;
        for (const mob of this.mobs.values()) { if (mob.lastHitById === meta.clientId) mob.alertUntil = 0; if (mob.noticedInvisibleId === meta.clientId) { mob.noticedInvisibleId = ""; mob.noticedUntil = 0; } }
        try { server.send(JSON.stringify({ type: "assassin_skill_used", stealthUntil: meta.shadowStepUntil, cooldownUntil: meta.assassinSkillReadyAt, durationSec: Math.round(ASSASSIN_STEALTH_DURATION_MS / 1000) })); } catch {}
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return;
      }

      // --- Duels ---
      if (msg.type === "duel_toggle_bet" || msg.type === "duel_set_bet" || msg.type === "duel_ready" || msg.type === "duel_leave" || msg.type === "duel_defeat") {
        if (msg.type === "duel_defeat") { if (this.isActiveDuelist(meta.clientId)) this.finishDuel(this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id, meta.clientId, "KO"); return; }
        if (!this.duel || (this.duel.p1Id !== meta.clientId && this.duel.p2Id !== meta.clientId)) return;
        if (msg.type === "duel_leave") { if (this.duel.state === "active") this.finishDuel(this.duel.p1Id === meta.clientId ? this.duel.p2Id : this.duel.p1Id, meta.clientId, "Forfeit"); else this.cancelDuelLobby(`${meta.username} cancelled the duel.`, false); return; }
        if (this.duel.state !== "lobby" && this.duel.state !== "countdown") return;
        if (msg.type === "duel_toggle_bet") { this.duel.betEnabled = Boolean(msg.enabled); if (!this.duel.betEnabled) this.duel.betAmount = 0; this.duel.p1Ready = false; this.duel.p2Ready = false; this.duel.state = "lobby"; this.duel.countdownEndAt = 0; }
        else if (msg.type === "duel_set_bet") { const p1 = this.findByClientId(this.duel.p1Id), p2 = this.findByClientId(this.duel.p2Id); if (!p1 || !p2) return; const maxBet = Math.min(ceilCoins(p1.meta.coins), ceilCoins(p2.meta.coins)); this.duel.betAmount = Math.max(0, Math.min(maxBet, Math.floor(Number(msg.amount) || 0))); this.duel.betEnabled = this.duel.betAmount > 0 || Boolean(this.duel.betEnabled); this.duel.p1Ready = false; this.duel.p2Ready = false; this.duel.state = "lobby"; this.duel.countdownEndAt = 0; }
        else if (msg.type === "duel_ready") { if (this.duel.p1Id === meta.clientId) this.duel.p1Ready = Boolean(msg.ready); else this.duel.p2Ready = Boolean(msg.ready); if (this.duel.p1Ready && this.duel.p2Ready) { this.duel.state = "countdown"; this.duel.countdownEndAt = now + DUEL_COUNTDOWN_MS; } else { this.duel.state = "lobby"; this.duel.countdownEndAt = 0; } }
        this.sendDuelStateToParticipants(); return;
      }

      // --- Quests ---
      if (msg.type === "accept_quest") {
        if (meta.isDead || this.isActiveDuelist(meta.clientId) || !isPointInSafeZone(meta.x + 16, meta.y + 20, 20)) return; ensureQuestSlot(meta, now);
        const qId = String(msg.questId || ""), def = QUEST_DEFS[qId];
        if (!def || !getAvailableQuestIds(now).includes(qId)) { this.sendQuestSync(server, meta, now); server.send(JSON.stringify({ type: "quest_result", ok: false, message: "Quest board rotated!" })); return; }
        if (meta.completedQuests.includes(def.id) || meta.activeQuest) return;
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
        server.send(JSON.stringify({ type: "quest_result", ok: true, claimed: true, coinReward: def.coinReward, xpReward: def.xpReward, message: `Completed! +${def.coinReward}c & +${def.xpReward} XP` })); return;
      }

      // --- Class Switching ---
      if (msg.type === "change_class") {
        if (meta.isDead || this.isInDuelAnyStage(meta.clientId) || now < (meta.combatUntil || 0)) return;
        const nextCls = CLASSES[msg.classId] ? msg.classId : null; if (!nextCls) return;
        if (nextCls === "archer" && !meta.archerUnlocked) { if (meta.level < ARCHER_UNLOCK_LEVEL || meta.coins < ARCHER_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Archer needs LVL ${ARCHER_UNLOCK_LEVEL} & ${ARCHER_UNLOCK_COINS}c.` })); return; } meta.coins -= ARCHER_UNLOCK_COINS; meta.archerUnlocked = true; }
        if (nextCls === "wizard" && !meta.wizardUnlocked) { if (meta.level < WIZARD_UNLOCK_LEVEL || meta.coins < WIZARD_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Wizard needs LVL ${WIZARD_UNLOCK_LEVEL} & ${WIZARD_UNLOCK_COINS}c.` })); return; } meta.coins -= WIZARD_UNLOCK_COINS; meta.wizardUnlocked = true; }
        if (nextCls === "tamer" && !meta.tamerUnlocked) { if (meta.level < TAMER_UNLOCK_LEVEL || meta.coins < TAMER_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Tamer needs LVL ${TAMER_UNLOCK_LEVEL} & ${TAMER_UNLOCK_COINS}c.` })); return; } meta.coins -= TAMER_UNLOCK_COINS; meta.tamerUnlocked = true; }
        if (nextCls === "paladin" && !meta.paladinUnlocked) { if (meta.level < PALADIN_UNLOCK_LEVEL || meta.coins < PALADIN_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Paladin needs LVL ${PALADIN_UNLOCK_LEVEL} & ${PALADIN_UNLOCK_COINS}c.` })); return; } meta.coins -= PALADIN_UNLOCK_COINS; meta.paladinUnlocked = true; }
        if (nextCls === "assassin" && !meta.assassinUnlocked) { if (meta.level < ASSASSIN_UNLOCK_LEVEL || meta.coins < ASSASSIN_UNLOCK_COINS) { server.send(JSON.stringify({ type: "class_error", message: `Assassin needs LVL ${ASSASSIN_UNLOCK_LEVEL} & ${ASSASSIN_UNLOCK_COINS}c.` })); return; } meta.coins -= ASSASSIN_UNLOCK_COINS; meta.assassinUnlocked = true; }
        const prev = meta.classId; meta.classId = nextCls; meta.petTarget = null;
        if (prev === "paladin" && nextCls !== "paladin") meta.divineBuffUntil = 0;
        if (prev === "assassin" && nextCls !== "assassin") meta.shadowStepUntil = 0;
        if (nextCls !== prev) {
          meta.inventory = stripOldStarterGear(meta.inventory, prev);
          const fresh = makeStarter(nextCls, () => this.nextId());
          for (const st of fresh.inventory) if (meta.inventory.length < MAX_BAG_ITEMS) meta.inventory.push(st);
          meta.equipped = { weapon: fresh.equipped.weapon, armor: fresh.equipped.armor }; cleanupHotbar(meta);
        } else ensureClassStarterPresent(meta, () => this.nextId());
        meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp);
        this.sendInvSync(server, meta); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); this.syncPresenceToHub(meta); return;
      }

      // --- Shops & Inventory (NOTE: Owned/Traded gear equips without level-lock for the matching class!) ---
      if (msg.type === "buy_item") {
        if (meta.isDead || this.isInDuelAnyStage(meta.clientId) || !isPointInSafeZone(meta.x + 16, meta.y + 20, 40)) return;
        const id = String(msg.itemId || ""), def = ITEM_DEFS[id];
        if (!def || !def.shop || (def.classReq && def.classReq !== meta.classId)) return;
        if (def.unlockLevel && !isShopUnlockedForMeta(meta, id)) { server.send(JSON.stringify({ type: "store_result", ok: false, message: `Locked! Reach LVL ${def.unlockLevel} to buy from shop (or trade with a player).` })); return; }
        if ((def.type === "weapon" || def.type === "armor") && meta.inventory.some((it) => it.itemId === id)) { server.send(JSON.stringify({ type: "store_result", ok: false, message: "You already own this item!" })); return; }
        if (meta.coins < def.price) { server.send(JSON.stringify({ type: "store_result", ok: false, message: `Need ${def.price} Coins.` })); return; }
        const added = addItemToInventory(meta, id, 1, () => this.nextId(), false, "Town Shop");
        if (!added.ok) { server.send(JSON.stringify({ type: "store_result", ok: false, message: added.reason })); return; }
        if (def.unlockLevel && !meta.unlockedWeapons.includes(id)) meta.unlockedWeapons.push(id);
        meta.coins = ceilCoins(meta.coins - def.price); if (def.type === "weapon" || def.type === "armor") meta.equipped[def.type] = added.uid;
        meta.maxHp = computePlayerMaxHp(meta); if (def.type === "armor" && def.bonusHp > 0) meta.hp = Math.min(meta.maxHp, meta.hp + def.bonusHp);
        this.sendInvSync(server, meta); server.send(JSON.stringify({ type: "store_result", ok: true, itemId: id, message: "Purchased!" })); return;
      }

      if (msg.type === "use_item") {
        if (meta.isDead) return; const idx = meta.inventory.findIndex((x) => x.uid === String(msg.uid || "")); if (idx === -1) return;
        const e = meta.inventory[idx], d = ITEM_DEFS[e.itemId]; if (!d) return;
        if (d.type === "consumable") {
          if (d.effect === "speed") { meta.speedBoostUntil = Math.max(now, meta.speedBoostUntil || 0) + (d.durationMs || SPEED_POTION_DURATION_MS); e.qty -= 1; if (e.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); } this.sendInvSync(server, meta); server.send(JSON.stringify({ type: "speed_boost", until: meta.speedBoostUntil, durationSec: Math.round((meta.speedBoostUntil - now) / 1000) })); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return; }
          if (d.effect === "invisibility") { meta.invisibleUntil = Math.max(now, meta.invisibleUntil || 0) + (d.durationMs || INVIS_POTION_DURATION_MS); e.qty -= 1; if (e.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); } for (const mob of this.mobs.values()) { if (mob.lastHitById === meta.clientId) mob.alertUntil = 0; if (mob.noticedInvisibleId === meta.clientId) { mob.noticedInvisibleId = ""; mob.noticedUntil = 0; } } this.sendInvSync(server, meta); server.send(JSON.stringify({ type: "invis_boost", until: meta.invisibleUntil, durationSec: Math.round((meta.invisibleUntil - now) / 1000) })); this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); return; }
          if (meta.hp >= meta.maxHp) return; meta.hp = Math.min(meta.maxHp, meta.hp + (d.healAmount || 25)); e.qty -= 1; if (e.qty <= 0) { meta.inventory.splice(idx, 1); cleanupHotbar(meta); } this.sendInvSync(server, meta); server.send(JSON.stringify({ type: "potion_used", amount: d.healAmount || 25, hp: meta.hp }));
        } else if (canEquipOwnedItem(meta, e)) {
          meta.equipped[d.type] = e.uid; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp); this.sendInvSync(server, meta); this.syncPresenceToHub(meta);
        }
        return;
      }

      if (msg.type === "set_hotbar") { const s = Math.floor(Number(msg.slot)); if (s >= 0 && s < HOTBAR_SLOTS) { const u = msg.uid ? String(msg.uid) : null; cleanupHotbar(meta); meta.hotbar[s] = u && meta.inventory.some((x) => x.uid === u) ? u : null; this.sendInvSync(server, meta); } return; }
      if (msg.type === "equip_item") {
        const it = meta.inventory.find((x) => x.uid === String(msg.uid || ""));
        if (it && canEquipOwnedItem(meta, it)) { meta.equipped[ITEM_DEFS[it.itemId].type] = it.uid; meta.maxHp = computePlayerMaxHp(meta); this.sendInvSync(server, meta); this.syncPresenceToHub(meta); }
        return;
      }
      if (msg.type === "unequip_slot") { meta.equipped[msg.slot === "armor" ? "armor" : "weapon"] = null; meta.maxHp = computePlayerMaxHp(meta); meta.hp = Math.min(meta.hp, meta.maxHp); this.sendInvSync(server, meta); return; }
      if (msg.type === "drop_item") { if (this.isInDuelAnyStage(meta.clientId)) return; const idx = meta.inventory.findIndex((x) => x.uid === String(msg.uid || "")); if (idx !== -1 && isItemTradable(meta.inventory[idx])) { const [rem] = meta.inventory.splice(idx, 1); if (meta.equipped.weapon === rem.uid) meta.equipped.weapon = null; if (meta.equipped.armor === rem.uid) meta.equipped.armor = null; cleanupHotbar(meta); this.spawnDroppedItem(meta.x + 16, meta.y + 24, rem, meta.clientId, SELF_DROP_IGNORE_MS); this.sendInvSync(server, meta); } return; }
      if (msg.type === "drop_coin") { if (this.isInDuelAnyStage(meta.clientId)) return; const amt = Math.max(1, Math.min(meta.coins, ceilCoins(msg.amount))); meta.coins -= amt; this.spawnCoin(meta.x + 16, meta.y + 24, amt, meta.clientId, SELF_DROP_IGNORE_MS); this.sendInvSync(server, meta); return; }
      if (msg.type === "web_hit") { if ((meta.webHp || 0) > 0) { meta.webHp = Math.max(0, Math.round((meta.webHp - (Number(msg.amount) || 1)) * 10) / 10); try { server.send(JSON.stringify({ type: "web_update", webHp: meta.webHp })); } catch {} } return; }
      if (msg.type === "respawn") { meta.isDead = false; meta.webHp = 0; meta.poisonUntil = 0; meta.invisibleUntil = 0; meta.shadowStepUntil = 0; meta.assassinSkillReadyAt = 0; meta.divineBuffUntil = 0; meta.paladinSkillReadyAt = 0; meta.afkMs = 0; meta.petTarget = null; meta.combatUntil = 0; meta.x = SPAWN_POS.x; meta.y = SPAWN_POS.y; meta.maxHp = computePlayerMaxHp(meta); meta.hp = meta.maxHp; ensureClassStarterPresent(meta, () => this.nextId()); this.sendInvSync(server, meta); return; }
      if (msg.type === "died") { if (!meta.isDead) this.resolvePlayerDeath(meta, server, String(msg.killerId || ""), now); return; }

      // --- Movement State (with Server-Side Anti-Skipping Gate Validation) ---
      if (msg.type === "state" && !meta.isDead) {
        let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, Number(msg.x) || meta.x));
        let ny = Math.max(WORLD_BOUNDS.minY, Math.min(WORLD_BOUNDS.maxY, Number(msg.y) || meta.y));
        if (this.isActiveDuelist(meta.clientId)) {
          nx = Math.max(ARENA_INNER.minX, Math.min(ARENA_INNER.maxX, nx));
          ny = Math.max(ARENA_INNER.minY, Math.min(ARENA_INNER.maxY, ny));
        } else {
          const gateCheck = this.bossManager.isBlockedByGate(nx + 16, ny + 20, meta.x + 16, meta.y + 20);
          if (gateCheck.blocked || !isPointInWalkableLand(nx + 16, ny + 20)) {
            if (gateCheck.blocked && now - (meta.lastGateWarnAt || 0) > 1600) {
              meta.lastGateWarnAt = now;
              try { server.send(JSON.stringify({ type: "gate_blocked", x: meta.x, y: meta.y, reason: gateCheck.reason })); } catch {}
            }
            nx = meta.x; ny = meta.y;
          }
        }
        meta.x = nx; meta.y = ny;
        meta.vx = Number(msg.vx) || 0; meta.vy = Number(msg.vy) || 0; meta.hp = Math.max(0, Math.min(meta.maxHp, Number(msg.hp) || 0));
        meta.facing = String(msg.facing || "right"); meta.walkPhase = Number(msg.walkPhase) || 0; meta.aimAngle = Number(msg.aimAngle) || 0; meta.swingTimer = Number(msg.swingTimer) || 0; meta.block = Boolean(msg.block);
        this.tradeManager.onPlayerMoved(meta);
        this.checkPickups();
        this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server);
        return;
      }

      // --- Combat Projectiles, PvP Hits, Pet Hits & Mob Hits ---
      if (msg.type === "projectile" && !meta.isDead) {
        const inDuel = this.isActiveDuelist(meta.clientId);
        if (!inDuel && isPointInSafeZone(meta.x + 16, meta.y + 20, 0)) return;
        const ok = new Set(["arrow", "arcane_bolt", "fire_bolt", "water_bolt", "storm_bolt", "tamer_bolt", "holy_wave", "primordial_bolt"]);
        this.broadcast({ type: "projectile", ownerId: meta.clientId, inDuel, kind: ok.has(msg.kind) ? msg.kind : "arrow", x: Number(msg.x) || meta.x, y: Number(msg.y) || meta.y, vx: Number(msg.vx) || 0, vy: Number(msg.vy) || 0, angle: Number(msg.angle) || 0, damage: Math.max(0, Math.min(60, Number(msg.damage) || 3)), damageType: msg.damageType === "magical" ? "magical" : "physical", radius: Number(msg.radius) || 5, splashRadius: Number(msg.splashRadius) || 0, pierceLeft: Math.max(0, Math.min(3, Math.floor(Number(msg.pierceLeft) || 0))), traveled: 0, maxDist: Math.max(20, Math.min(480, Number(msg.maxDist) || 200)), t: now }, server);
        return;
      }

      if (msg.type === "hit" && !meta.isDead) {
        const target = this.findByClientId(String(msg.targetId || "")); if (!target || target.meta.isDead) return;
        const isDuelFight = this.isDuelOpponent(meta.clientId, target.meta.clientId);
        if (!isDuelFight) {
          if (meta.partyMembers?.includes(target.meta.accountId)) return; // No friendly fire in party!
          if (isPointInSafeZone(meta.x + 16, meta.y + 20, 0) || isPointInSafeZone(target.meta.x + 16, target.meta.y + 20, 0)) return;
          if (now - meta.joinedAt < SPAWN_SHIELD_MS || now - target.meta.joinedAt < SPAWN_SHIELD_MS) return;
        }
        if (msg.hitKind === "melee" && meta.block) return;
        if (++meta.attackCount > MAX_ATTACKS_PER_SEC) return;
        const hitId = String(msg.hitId || "").slice(0, 64); if (!hitId || meta.seenHits.has(hitId)) return;
        meta.seenHits.add(hitId); if (meta.seenHits.size > 200) meta.seenHits.clear();
        if (meta.shadowStepUntil > now) { meta.shadowStepUntil = 0; this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); }
        if (!isDuelFight) { meta.combatUntil = now + COMBAT_TAG_MS; target.meta.combatUntil = now + COMBAT_TAG_MS; }
        target.meta.lastAttackerId = meta.clientId; target.meta.lastAttackerName = meta.username; target.meta.lastAttackerAt = now;
        if (hasActivePets(meta)) { meta.petTarget = { kind: "player", id: target.meta.clientId }; meta.petTargetAt = now; }
        try { target.sock.send(JSON.stringify({ type: "hit", hitId, attackerId: meta.clientId, attackerName: meta.username, targetId: target.meta.clientId, amount: Math.max(0.5, Math.min(60, Number(msg.amount) || 1)), damageType: msg.damageType === "magical" ? "magical" : "physical", isCrit: Boolean(msg.isCrit), inDuel: isDuelFight, t: now })); } catch {}
        return;
      }

      if (msg.type === "hit_result") {
        const attackerId = String(msg.attackerId || ""), finalDmg = Math.max(0, Math.min(60, Number(msg.finalDamage) || 0));
        if (attackerId && attackerId !== meta.clientId && finalDmg > 0) { const rec = meta.damageLog.get(attackerId) || { damage: 0, hits: 0, firstHitAt: now, lastHitAt: now }; rec.damage += finalDmg; rec.hits += 1; rec.lastHitAt = now; meta.damageLog.set(attackerId, rec); }
        const attacker = this.findByClientId(attackerId); if (!attacker) return;
        try { attacker.sock.send(JSON.stringify({ type: "hit_result", hitId: String(msg.hitId || "").slice(0, 64), targetId: meta.clientId, finalDamage: finalDmg, blockedPct: Math.max(0, Math.min(40, Math.round(Number(msg.blockedPct) || 0))), dodged: Boolean(msg.dodged), isCrit: Boolean(msg.isCrit), damageType: msg.damageType === "magical" ? "magical" : "physical", x: Number(msg.x) || meta.x, y: Number(msg.y) || meta.y })); } catch {}
        return;
      }

      if (msg.type === "pet_hit" && !meta.isDead) {
        const owner = this.findByClientId(String(msg.ownerId || "")); if (!owner || owner.meta.clientId === meta.clientId || owner.meta.isDead || !hasActivePets(owner.meta)) return;
        const isDuelFight = this.isDuelOpponent(meta.clientId, owner.meta.clientId);
        if (!isDuelFight && (meta.partyMembers?.includes(owner.meta.accountId) || isPointInSafeZone(meta.x + 16, meta.y + 20, 0) || now - meta.joinedAt < SPAWN_SHIELD_MS)) return;
        const petIdx = (owner.meta.pets || []).findIndex((p) => p.id === String(msg.petId || "") && p.summoned); if (petIdx === -1) return;
        const pet = owner.meta.pets[petIdx]; if (!isDuelFight && isPointInSafeZone(pet.x, pet.y, 0)) return;
        const amt = Math.max(0.5, Math.min(60, Number(msg.amount) || 1));
        pet.hp = Math.max(0, Math.round((pet.hp - amt) * 10) / 10);
        if (!isDuelFight) { meta.combatUntil = now + COMBAT_TAG_MS; owner.meta.combatUntil = now + COMBAT_TAG_MS; }
        this.broadcast({ type: "pet_damaged", ownerId: owner.meta.clientId, petId: pet.id, attackerId: meta.clientId, amount: amt, isCrit: Boolean(msg.isCrit), hp: pet.hp, maxHp: pet.maxHp, x: Math.round(pet.x), y: Math.round(pet.y), damageType: msg.damageType === "magical" ? "magical" : "physical" });
        if (pet.hp <= 0) {
          const xpReward = pet.xpValue || MOB_TYPES[pet.typeKey]?.xpReward || 10, deadLabel = pet.label;
          owner.meta.pets.splice(petIdx, 1); this.sendInvSync(owner.sock, owner.meta);
          if (!isDuelFight) { try { owner.sock.send(JSON.stringify({ type: "pet_died", label: deadLabel })); } catch {} this.grantXpToMeta(meta, xpReward, server); this.sendInvSync(server, meta); try { server.send(JSON.stringify({ type: "pet_kill_reward", label: deadLabel, xpGained: xpReward })); } catch {} }
        } else this.sendInvSync(owner.sock, owner.meta);
        return;
      }

      if (msg.type === "mob_hit" && !meta.isDead && !this.isActiveDuelist(meta.clientId) && !isPointInSafeZone(meta.x + 16, meta.y + 20, 0)) {
        const mob = this.mobs.get(String(msg.mobId || "")); if (!mob?.alive) return;
        const cfg = MOB_TYPES[mob.typeKey] || MOB_TYPES.slime_E;
        const rawAmt = Math.max(0.5, Math.min(60, Number(msg.amount) || 1));
        const amt = Math.max(0.5, Math.round(rawAmt * (1 - (cfg.defense || 0)) * 10) / 10);
        if (meta.shadowStepUntil > now) { meta.shadowStepUntil = 0; this.broadcast({ type: "state", ...this.buildPlayerPayload(meta, now) }, server); }
        mob.hp = Math.max(0, Math.round((mob.hp - amt) * 10) / 10);
        mob.aggro = true; mob.lastHitById = meta.clientId; mob.lastHitAt = now; mob.alertUntil = now + 8000;
        if (isMetaStealthed(meta, now)) { mob.noticedInvisibleId = meta.clientId; mob.noticedUntil = now + 5000; }
        meta.combatUntil = now + COMBAT_TAG_MS;
        if (hasActivePets(meta) && mob.hp > 0) { meta.petTarget = { kind: "mob", id: mob.id, epoch: mob.spawnEpoch }; meta.petTargetAt = now; }
        this.broadcast({ type: "mob_damaged", mobId: mob.id, attackerId: meta.clientId, amount: amt, isCrit: Boolean(msg.isCrit), hp: mob.hp, damageType: msg.damageType === "magical" ? "magical" : "physical" });
        if (mob.hp <= 0) {
          mob.alive = false; mob.vx = 0; mob.vy = 0; mob.aggro = false; mob.respawnAt = now + MOB_RESPAWN_MS;
          if (meta.petTarget?.kind === "mob" && meta.petTarget.id === mob.id) meta.petTarget = null;
          this.broadcast({ type: "mob_killed", mobId: mob.id, killerId: meta.clientId });
          this.onMobKilled(mob, meta, server, now);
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
