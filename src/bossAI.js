import {
  ANCIENT_SEAL_ALTAR,
  COMBAT_TAG_MS,
  GUARDIAN_DEFS,
  HOLLOW_THRONE,
  MOB_TYPES,
  REGIONS,
  SPAWN_SHIELD_MS,
  addItemToInventory,
  ceilCoins,
  getRegionAt,
  isPointInSafeZone,
  rectContains,
} from "./worldConfig.js";

const OBJECTIVE_RESPAWN_MS = 25 * 60 * 1000;
const PORTAL_DURATION_MS = 15 * 60 * 1000;

export class BossRegionManager {
  constructor(room) {
    this.room = room;
    this.regionStates = new Map();
    this.guardians = new Map();
    this.hazards = [];
    this.altar = {
      socketedGems: [],
      throneOpen: false,
      portalOpenUntil: 0,
    };
    this.lastHazardSpawnAt = 0;
    this.lastBroadcastSig = "";
    this.initRegionsAndGuardians();
  }

  initRegionsAndGuardians() {
    this.regionStates.clear();
    this.guardians.clear();
    this.hazards = [];
    const now = Date.now();

    for (const reg of Object.values(REGIONS)) {
      const objStates = reg.objectives.map((o, idx) => ({
        ...o,
        index: idx,
        completed: false,
        waveActive: false,
        mobIds: [],
      }));
      this.regionStates.set(reg.id, {
        id: reg.id,
        name: reg.name,
        tier: reg.tier,
        hazard: reg.hazard,
        threatLevel: 1,
        gateOpen: false,
        objectives: objStates,
        resetAt: 0,
      });

      this.spawnGuardian(reg.guardianId, reg.arena.spawnX, reg.arena.spawnY, true, now);
    }

    // Spawn Primordial King sealed inside The Hollow Throne until the 5 gems are socketed
    this.spawnGuardian(
      "primordial_king",
      HOLLOW_THRONE.arena.cx,
      HOLLOW_THRONE.arena.cy,
      true,
      now
    );

    // Populate roaming biome mobs + objective camps
    this.spawnAllBiomeMobs(now);
  }

  spawnGuardian(gId, x, y, sealed, now) {
    const def = GUARDIAN_DEFS[gId];
    if (!def) return;
    this.guardians.set(gId, {
      id: gId,
      regionId: def.regionId,
      name: def.name,
      x,
      y,
      homeX: x,
      homeY: y,
      vx: 0,
      vy: 0,
      facingAngle: Math.PI,
      hp: def.maxHp,
      maxHp: def.maxHp,
      alive: true,
      sealed: Boolean(sealed),
      respawnAt: 0,
      phase: 1,
      lastAttackAt: 0,
      lastPowerAt: now,
      powerStep: 0,
      // Special trait & buff timers
      stoneSkinUntil: 0,
      coreExposedUntil: 0,
      shieldUpUntil: 0,
      counterReady: false,
      enraged: false,
      rapidHitCount: 0,
      rapidHitResetAt: 0,
      chargeTarget: null,
      chargeUntil: 0,
      slowUntil: 0,
      clones: [],
      participants: new Map(), // accountId -> totalDamage
    });
  }

  spawnAllBiomeMobs(now) {
    for (const [regId, rState] of this.regionStates.entries()) {
      const reg = REGIONS[regId];
      // Spawn objective defenders (Elite + support squad)
      for (const obj of rState.objectives) {
        this.spawnObjectiveCamp(regId, obj, now);
      }
      // Spawn ambient roaming mobs across the biome
      const pool = Object.entries(MOB_TYPES)
        .filter(([, cfg]) => cfg.region === regId && !cfg.elite)
        .map(([k]) => k);
      for (let i = 0; i < 14; i += 1) {
        const typeKey = pool[i % pool.length];
        const b = reg.bounds[i % reg.bounds.length];
        const mx = b.x + 180 + Math.random() * Math.max(100, b.w - 360);
        const my = b.y + 180 + Math.random() * Math.max(100, b.h - 360);
        if (rectContains(reg.arena, mx, my, 80)) continue;
        if (regId === "ashen_wastes" && my < 4600) continue; // keep Forgotten Sanctum altar clear
        this.room.addBiomeMob(`bm_${regId}_${i + 1}`, typeKey, regId, "", mx, my, false, now);
      }
    }
  }

  spawnObjectiveCamp(regId, obj, now) {
    obj.mobIds = [];
    const eliteId = `obj_${obj.id}_elite`;
    this.room.addBiomeMob(eliteId, obj.eliteType, regId, obj.id, obj.x, obj.y, true, now);
    obj.mobIds.push(eliteId);

    obj.supportTypes.forEach((tKey, idx) => {
      const ang = (idx / Math.max(1, obj.supportTypes.length)) * Math.PI * 2;
      const sx = obj.x + Math.cos(ang) * 78;
      const sy = obj.y + Math.sin(ang) * 78;
      const mId = `obj_${obj.id}_sup_${idx + 1}`;
      this.room.addBiomeMob(mId, tKey, regId, obj.id, sx, sy, true, now);
      obj.mobIds.push(mId);
    });
  }

  // Server-side anti-skipping gate check: blocks players from bypassing locked Guardian or Hollow Throne gates
  isBlockedByGate(x, y, prevX, prevY) {
    // Check 5 biome guardian gates
    for (const [regId, rState] of this.regionStates.entries()) {
      if (rState.gateOpen) continue;
      const reg = REGIONS[regId];
      if (rectContains(reg.arena, x, y, 18) || rectContains(reg.gate, x, y, 16)) {
        return { blocked: true, reason: `${reg.name} Gate Locked — Complete all objectives first!` };
      }
      // Sequential Frozen Kingdom inner gates
      if (regId === "frozen_kingdom") {
        const g1 = rState.objectives[0];
        const g2 = rState.objectives[1];
        if (!g1.completed && x < g1.x - 24 && rectContains(reg.bounds[0], x, y, 0)) {
          return { blocked: true, reason: "Defeat the First Ice Gate's Royal Guardian first!" };
        }
        if (!g2.completed && x < g2.x - 24 && rectContains(reg.bounds[0], x, y, 0)) {
          return { blocked: true, reason: "Unlock the Second Citadel Gate first!" };
        }
      }
    }

    // Check Hollow Throne sealed door
    if (!this.altar.throneOpen) {
      if (rectContains(HOLLOW_THRONE.arena, x, y, 24) || rectContains(HOLLOW_THRONE.gate, x, y, 16)) {
        return { blocked: true, reason: "The Hollow Throne is sealed! Socket all 5 Guardian Gems at the Altar." };
      }
    }
    return { blocked: false };
  }

  // Triggered whenever any mob dies in a biome
  onMobKilled(mob, killerMeta, killerSock, now) {
    // Special mob death abilities: Mire Slime splits, Ashling explodes
    if (mob.typeKey === "mire_slime" && !mob.isSplitChild) {
      for (let k = 0; k < 2; k += 1) {
        const id = `split_${mob.id}_${now}_${k}`;
        const child = this.room.addBiomeMob(id, "slime_E", mob.region || "hollow_mire", "", mob.x + (k === 0 ? -18 : 18), mob.y + 8, true, now);
        if (child) child.isSplitChild = true;
      }
    }
    if (mob.typeKey === "ashling") {
      this.room.broadcast({ type: "spell_fx", x: Math.round(mob.x), y: Math.round(mob.y), radius: 72, color: "#f97316", label: "ASH BURST!" });
      for (const [sock, pm] of this.room.sessions.entries()) {
        if (pm.isDead || this.room.isActiveDuelist(pm.clientId)) continue;
        if (Math.hypot(pm.x + 16 - mob.x, pm.y + 20 - mob.y) <= 72) {
          try { sock.send(JSON.stringify({ type: "mob_hit", mobId: mob.id, typeKey: "ashling", label: "Ashling Explosion", amount: 26, damageType: "magical", t: now })); } catch {}
        }
      }
    }

    if (!mob.objectiveId || !mob.region) return;
    const rState = this.regionStates.get(mob.region);
    if (!rState) return;
    const obj = rState.objectives.find((o) => o.id === mob.objectiveId);
    if (!obj || obj.completed) return;

    // Check if all defenders of this objective are defeated
    const anyAlive = obj.mobIds.some((id) => this.room.mobs.get(id)?.alive);
    if (anyAlive) return;

    obj.completed = true;
    const doneCount = rState.objectives.filter((o) => o.completed).length;
    const total = rState.objectives.length;
    rState.threatLevel = Math.min(5, Math.max(2, Math.ceil((doneCount / total) * 4) + 1));

    this.room.broadcast({
      type: "world_announce",
      text: `[${rState.name}] ${obj.label} cleared! (${doneCount}/${total})`,
      color: "#fde047",
    });

    if (doneCount >= total && !rState.gateOpen) {
      rState.gateOpen = true;
      rState.threatLevel = 5;
      const reg = REGIONS[rState.id];
      const g = this.guardians.get(reg.guardianId);
      if (g && g.alive) g.sealed = false;
      this.room.broadcast({
        type: "world_announce",
        text: `${rState.name} Guardian Gate OPENED! ${g?.name || "The Guardian"} awaits!`,
        color: "#f97316",
      });
    }
    this.broadcastWorldBossState(true, now);
  }

  // Players socket Guardian Gems into the Ancient Seal Altar (shared server event)
  handleAltarSocketGem(sock, meta, now) {
    if (meta.isDead || this.room.isActiveDuelist(meta.clientId)) return;
    const dist = Math.hypot(meta.x + 16 - ANCIENT_SEAL_ALTAR.x, meta.y + 20 - ANCIENT_SEAL_ALTAR.y);
    if (dist > ANCIENT_SEAL_ALTAR.interactRadius + 40) {
      try { sock.send(JSON.stringify({ type: "altar_result", ok: false, message: "Move closer to the Ancient Seal Altar." })); } catch {}
      return;
    }
    if (this.altar.throneOpen) {
      try { sock.send(JSON.stringify({ type: "altar_result", ok: false, message: "The Hollow Throne is already open!" })); } catch {}
      return;
    }

    const needed = ANCIENT_SEAL_ALTAR.gemOrder.filter((gId) => !this.altar.socketedGems.includes(gId));
    const placed = [];
    for (const gId of needed) {
      const idx = meta.inventory.findIndex((it) => it.itemId === gId);
      if (idx !== -1) {
        meta.inventory.splice(idx, 1);
        this.altar.socketedGems.push(gId);
        placed.push(gId);
      }
    }

    if (placed.length === 0) {
      try {
        sock.send(JSON.stringify({
          type: "altar_result",
          ok: false,
          message: `You need missing Guardian Gems (${this.altar.socketedGems.length}/5 socketed).`,
        }));
      } catch {}
      return;
    }

    this.room.sendInvSync(sock, meta);
    this.room.broadcast({
      type: "world_announce",
      text: `${meta.username} socketed ${placed.length} Guardian Gem(s) into the Ancient Seal! (${this.altar.socketedGems.length}/5)`,
      color: "#c084fc",
    });

    if (this.altar.socketedGems.length >= 5) {
      this.altar.throneOpen = true;
      const king = this.guardians.get("primordial_king");
      if (king) {
        king.alive = true;
        king.sealed = false;
        king.hp = king.maxHp;
        king.phase = 1;
        king.participants.clear();
      }
      this.room.broadcast({
        type: "world_announce",
        text: "THE ANCIENT ONE HAS AWAKENED. The Hollow Throne is open to the entire server!",
        color: "#ef4444",
      });
    }
    this.broadcastWorldBossState(true, now);
  }

  // Player / Pet hits a Guardian or The Primordial King
  damageGuardian(gId, meta, sock, rawAmt, damageType, now, attackerX = null, attackerY = null, isCrit = false) {
    const g = this.guardians.get(gId);
    const def = GUARDIAN_DEFS[gId];
    if (!g || !def || !g.alive || g.sealed) return;

    let dmg = Math.max(1, Math.min(60, Number(rawAmt) || 1));

    // Base Guardian defense
    dmg *= 1 - (def.defense || 0);

    // Corrupted Stone Golem traits: Stone Skin (-60% dmg) vs Exposed Crystal Core (+55% bonus dmg)
    if (gId === "guardian_stone_golem") {
      if (now < g.stoneSkinUntil) dmg *= 0.40;
      else if (now < g.coreExposedUntil) dmg *= 1.55;
    }

    // Forgotten Knight trait: reduced frontal damage while shield is raised + Counterstrike retaliation
    if (gId === "guardian_forgotten_knight" && now < g.shieldUpUntil) {
      const ax = attackerX ?? meta.x + 16;
      const ay = attackerY ?? meta.y + 20;
      const atkAng = Math.atan2(ay - g.y, ax - g.x);
      let diff = Math.abs(atkAng - g.facingAngle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff < Math.PI * 0.45) {
        dmg *= 0.25;
        if (g.counterReady && sock) {
          g.counterReady = false;
          this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 86, color: "#38bdf8", label: "COUNTERSTRIKE!" });
          try { sock.send(JSON.stringify({ type: "mob_hit", mobId: g.id, typeKey: g.id, label: "Forgotten Knight Counterstrike", amount: Math.round(def.damage * 1.15), damageType: "physical", t: now })); } catch {}
        }
      }
    }

    // Marsh Witch trait: teleports short distance when attacked repeatedly
    if (gId === "guardian_marsh_witch") {
      if (now > g.rapidHitResetAt) {
        g.rapidHitCount = 0;
        g.rapidHitResetAt = now + 4500;
      }
      g.rapidHitCount += 1;
      if (g.rapidHitCount >= 5) {
        g.rapidHitCount = 0;
        const reg = REGIONS.hollow_mire.arena;
        g.x = reg.x + 180 + Math.random() * (reg.w - 360);
        g.y = reg.y + 180 + Math.random() * (reg.h - 360);
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 46, color: "#a855f7", label: "BLINK!" });
      }
    }

    dmg = Math.max(1, Math.round(dmg * 10) / 10);
    g.hp = Math.max(0, Math.round((g.hp - dmg) * 10) / 10);
    meta.combatUntil = now + COMBAT_TAG_MS;

    const prevPart = g.participants.get(meta.accountId) || 0;
    g.participants.set(meta.accountId, prevPart + dmg);

    if (meta.classId === "tamer") {
      meta.petTarget = { kind: "guardian", id: g.id };
      meta.petTargetAt = now;
    }

    // Primordial King 3-Phase Transitions
    if (gId === "primordial_king") {
      const ratio = g.hp / g.maxHp;
      const nextPhase = ratio <= 0.30 ? 3 : ratio <= 0.70 ? 2 : 1;
      if (nextPhase !== g.phase) {
        g.phase = nextPhase;
        const phaseMsg =
          nextPhase === 2
            ? "THE PRIMORDIAL KING ENTERS PHASE 2 — CORRUPTION! All 5 Gems awaken!"
            : "THE PRIMORDIAL KING ENTERS PHASE 3 — PRIMORDIAL FORM! His crown shatters!";
        this.room.broadcast({ type: "world_announce", text: phaseMsg, color: nextPhase === 3 ? "#ef4444" : "#c084fc" });
      }
    }

    this.room.broadcast({
      type: "guardian_damaged",
      guardianId: g.id,
      attackerId: meta.clientId,
      amount: dmg,
      hp: g.hp,
      maxHp: g.maxHp,
      isCrit: Boolean(isCrit),
      exposed: now < g.coreExposedUntil,
    });

    if (g.hp <= 0) {
      this.handleGuardianDefeated(g, def, now);
    }
  }

  handleGuardianDefeated(g, def, now) {
    g.alive = false;
    g.hp = 0;
    g.vx = 0;
    g.vy = 0;
    g.clones = [];
    g.respawnAt = now + def.respawnMs;

    const isKing = g.id === "primordial_king";
    const minDamageThreshold = isKing ? 150 : 60;

    // Reward every player who meaningfully participated (no kill-steal frustration!)
    for (const [sock, pm] of this.room.sessions.entries()) {
      const dealt = g.participants.get(pm.accountId) || 0;
      if (dealt < minDamageThreshold) continue;

      pm.coins = ceilCoins(pm.coins + def.coinReward);
      this.room.grantXpToMeta(pm, def.xpReward, sock);

      const rewards = [];
      if (isKing) {
        pm.bossVictories = (pm.bossVictories || 0) + 1;
        pm.title = "Forgotten Sanctum";
        addItemToInventory(pm, "primordial_core", 1, () => this.room.nextId(), false, "The Primordial King");
        rewards.push("Primordial Core");
        // Guaranteed 1 Legendary drop + 30% bonus chance for a second
        const legPool = def.legendaryDrops;
        const pick1 = legPool[Math.floor(Math.random() * legPool.length)];
        addItemToInventory(pm, pick1, 1, () => this.room.nextId(), false, "The Primordial King");
        rewards.push(pick1);
        if (Math.random() < 0.30) {
          const pick2 = legPool[Math.floor(Math.random() * legPool.length)];
          addItemToInventory(pm, pick2, 1, () => this.room.nextId(), false, "The Primordial King");
          rewards.push(pick2);
        }
        this.room.syncPresenceToHub(pm, { bossVictoriesAdd: 1, title: "Forgotten Sanctum" });
      } else {
        if (!pm.guardiansDefeated) pm.guardiansDefeated = [];
        if (!pm.guardiansDefeated.includes(g.id)) pm.guardiansDefeated.push(g.id);
        // Untradable Guardian Gem (if not already owned) + tradable special drop
        if (!pm.inventory.some((it) => it.itemId === def.gemId)) {
          addItemToInventory(pm, def.gemId, 1, () => this.room.nextId(), false, def.name);
          rewards.push(def.gemId);
        }
        addItemToInventory(pm, def.specialDrop, 1, () => this.room.nextId(), false, def.name);
        rewards.push(def.specialDrop);
        this.room.syncPresenceToHub(pm, { guardiansDefeated: pm.guardiansDefeated });
      }

      this.room.sendInvSync(sock, pm);
      this.room.addGuildXp(pm.accountId, isKing ? 600 : 180);
      try {
        sock.send(JSON.stringify({
          type: "guardian_reward",
          guardianName: def.name,
          coins: def.coinReward,
          xp: def.xpReward,
          items: rewards,
          title: isKing ? "Forgotten Sanctum" : "",
        }));
      } catch {}
    }

    if (isKing) {
      this.altar.portalOpenUntil = now + PORTAL_DURATION_MS;
      this.altar.socketedGems = [];
      this.room.broadcast({
        type: "world_announce",
        text: "THE PRIMORDIAL KING HAS FALLEN! His five crystals tear open a giant portal to THE FORGOTTEN CONTINENT!",
        color: "#4ade80",
      });
    } else {
      const rState = this.regionStates.get(def.regionId);
      if (rState) rState.resetAt = now + OBJECTIVE_RESPAWN_MS;
      this.room.broadcast({
        type: "world_announce",
        text: `${def.name} has been vanquished! Participants received ${def.gemId.replace("_", " ")} & loot!`,
        color: "#4ade80",
      });
    }

    g.participants.clear();
    this.broadcastWorldBossState(true, now);
  }

  getNearbyPlayers(cx, cy, radius) {
    const out = [];
    for (const [sock, pm] of this.room.sessions.entries()) {
      if (pm.isDead || this.room.isActiveDuelist(pm.clientId)) continue;
      const d = Math.hypot(pm.x + 16 - cx, pm.y + 20 - cy);
      if (d <= radius) out.push({ sock, meta: pm, dist: d });
    }
    return out;
  }

  dealGuardianDamageToPlayer(sock, pm, g, amount, damageType, label, now) {
    if (now - pm.joinedAt < SPAWN_SHIELD_MS || isPointInSafeZone(pm.x + 16, pm.y + 20, 0)) return;
    pm.combatUntil = now + COMBAT_TAG_MS;
    try {
      sock.send(JSON.stringify({
        type: "mob_hit",
        mobId: g.id,
        typeKey: g.id,
        label: label || g.name,
        amount: Math.round(amount * 10) / 10,
        damageType,
        t: now,
      }));
    } catch {}
  }

  // Environmental hazards per biome so every region actively affects combat
  tickBiomeHazards(now) {
    // Expire old hazards & tick damage/effects
    for (let i = this.hazards.length - 1; i >= 0; i -= 1) {
      const h = this.hazards[i];
      if (now >= h.expiresAt) {
        this.hazards.splice(i, 1);
        continue;
      }
      if (now < h.activeAt) continue; // telegraph window first!
      if (now - (h.lastTickAt || 0) < 900) continue;
      h.lastTickAt = now;

      for (const [sock, pm] of this.room.sessions.entries()) {
        if (pm.isDead || this.room.isActiveDuelist(pm.clientId)) continue;
        if (Math.hypot(pm.x + 16 - h.x, pm.y + 20 - h.y) > h.radius) continue;
        if (h.kind === "poison_pool") {
          pm.poisonUntil = Math.max(pm.poisonUntil || 0, now + 3500);
          try { sock.send(JSON.stringify({ type: "poisoned", dps: 4, durationSec: 4, label: "Venomwood Pool" })); } catch {}
        } else if (h.kind === "cursed_chains") {
          if ((pm.webHp || 0) <= 0) {
            pm.webHp = 18;
            try { sock.send(JSON.stringify({ type: "webbed", webHp: 18, maxWebHp: 18, mobId: "primordial_king" })); } catch {}
          }
        } else if (h.damage > 0) {
          pm.combatUntil = now + COMBAT_TAG_MS;
          try { sock.send(JSON.stringify({ type: "mob_hit", mobId: h.id, typeKey: h.kind, label: h.label, amount: h.damage, damageType: "magical", t: now })); } catch {}
        }
      }
    }

    // Spawn dynamic regional hazards around active players every 3.5s
    if (now - this.lastHazardSpawnAt < 3500) return;
    this.lastHazardSpawnAt = now;

    for (const [, pm] of this.room.sessions.entries()) {
      if (pm.isDead || this.room.isActiveDuelist(pm.clientId)) continue;
      const regId = getRegionAt(pm.x + 16, pm.y + 20);
      if (!regId || regId === "mainland") continue;
      if (this.hazards.length >= 26) break;

      const hx = pm.x + 16 + (Math.random() - 0.5) * 210;
      const hy = pm.y + 20 + (Math.random() - 0.5) * 210;
      if (regId === "shattered_highlands") {
        this.hazards.push({ id: `hz_${this.room.nextId()}`, kind: "falling_rock", label: "Falling Rock", x: hx, y: hy, radius: 58, damage: 22, color: "#f97316", activeAt: now + 1100, expiresAt: now + 2200, lastTickAt: 0 });
      } else if (regId === "venomwood") {
        this.hazards.push({ id: `hz_${this.room.nextId()}`, kind: "poison_pool", label: "Toxic Pool", x: hx, y: hy, radius: 66, damage: 0, color: "#22c55e", activeAt: now + 700, expiresAt: now + 6500, lastTickAt: 0 });
      } else if (regId === "ashen_wastes") {
        this.hazards.push({ id: `hz_${this.room.nextId()}`, kind: "heat_zone", label: "Volcanic Heat Zone", x: hx, y: hy, radius: 74, damage: 24, color: "#ef4444", activeAt: now + 1000, expiresAt: now + 5500, lastTickAt: 0 });
      }
    }
  }

  tickGuardianAI(g, def, dt, now) {
    if (!g.alive) {
      if (now >= g.respawnAt) {
        g.alive = true;
        g.hp = def.maxHp;
        g.x = g.homeX;
        g.y = g.homeY;
        g.phase = 1;
        g.participants.clear();
        if (g.id === "primordial_king") {
          this.altar.throneOpen = false;
          this.altar.socketedGems = [];
          g.sealed = true;
        } else {
          const rState = this.regionStates.get(def.regionId);
          if (rState) {
            rState.gateOpen = false;
            rState.threatLevel = 1;
            for (const o of rState.objectives) {
              o.completed = false;
              this.spawnObjectiveCamp(rState.id, o, now);
            }
          }
          g.sealed = true;
        }
      }
      return;
    }

    if (g.sealed) return;

    const arena = g.id === "primordial_king" ? HOLLOW_THRONE.arena : REGIONS[def.regionId].arena;
    const nearby = this.getNearbyPlayers(g.x, g.y, 760).filter((p) => rectContains(arena, p.meta.x + 16, p.meta.y + 20, 40));

    if (nearby.length === 0) {
      // Return to center & slowly regenerate when nobody is in the chamber
      const dx = g.homeX - g.x, dy = g.homeY - g.y, d = Math.hypot(dx, dy);
      if (d > 10) {
        g.x += (dx / d) * def.speed * dt;
        g.y += (dy / d) * def.speed * dt;
      }
      g.vx = 0; g.vy = 0;
      if (g.hp < g.maxHp) g.hp = Math.min(g.maxHp, g.hp + 15 * dt);
      return;
    }

    nearby.sort((a, b) => a.dist - b.dist);
    const primary = nearby[0];
    const tx = primary.meta.x + 16;
    const ty = primary.meta.y + 20;
    const dx = tx - g.x, dy = ty - g.y, dist = Math.hypot(dx, dy);
    g.facingAngle = Math.atan2(dy, dx);

    // Speed modifiers (Venomfang <40% HP +15%, Marsh Devourer <25% HP Rage, Primordial King Phase 3)
    let speed = def.speed;
    if (g.id === "guardian_venomfang" && g.hp <= g.maxHp * 0.40) speed *= 1.15;
    if (g.id === "guardian_marsh_devourer" && g.hp <= g.maxHp * 0.25) { g.enraged = true; speed *= 1.25; }
    if (g.id === "primordial_king" && g.phase === 3) speed *= 1.30;
    if (now < (g.slowUntil || 0)) speed *= 0.60;

    // Movement / Charge
    if (g.chargeTarget && now < g.chargeUntil) {
      const cdx = g.chargeTarget.x - g.x, cdy = g.chargeTarget.y - g.y, cd = Math.hypot(cdx, cdy);
      if (cd > 14) {
        g.x += (cdx / cd) * 320 * dt;
        g.y += (cdy / cd) * 320 * dt;
      }
    } else if (dist > def.attackRange * 0.8) {
      const nx = Math.max(arena.x + 48, Math.min(arena.x + arena.w - 48, g.x + (dx / Math.max(1, dist)) * speed * dt));
      const ny = Math.max(arena.y + 48, Math.min(arena.y + arena.h - 48, g.y + (dy / Math.max(1, dist)) * speed * dt));
      g.vx = (nx - g.x) / Math.max(0.01, dt);
      g.vy = (ny - g.y) / Math.max(0.01, dt);
      g.x = nx; g.y = ny;
    } else {
      g.vx = 0; g.vy = 0;
    }

    // Basic Attack
    const atkCd = g.enraged ? def.attackCooldownMs * 0.72 : def.attackCooldownMs;
    if (dist <= def.attackRange && now - g.lastAttackAt >= atkCd) {
      g.lastAttackAt = now;
      let baseDmg = def.damage || (def.damageMin + Math.random() * (def.damageMax - def.damageMin));
      if (g.enraged) baseDmg *= 1.25;
      this.dealGuardianDamageToPlayer(primary.sock, primary.meta, g, baseDmg, g.id === "guardian_marsh_witch" ? "magical" : "physical", g.name, now);
    }

    // Signature Guardian & Primordial King Powers
    const powerInterval = g.id === "primordial_king" ? (g.phase === 3 ? 3600 : g.phase === 2 ? 4600 : 5600) : (g.enraged ? 4200 : 5500);
    if (now - g.lastPowerAt < powerInterval) return;
    g.lastPowerAt = now;
    g.powerStep = (g.powerStep + 1) % 5;

    if (g.id === "guardian_stone_golem") {
      if (g.hp <= g.maxHp * 0.30 && g.powerStep % 2 === 0) {
        // Earthquake shockwaves
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 220, color: "#a855f7", label: "EARTHQUAKE!" });
        for (const p of nearby) if (p.dist <= 220) this.dealGuardianDamageToPlayer(p.sock, p.meta, g, 42, "physical", "Golem Earthquake", now);
        g.coreExposedUntil = now + 3500;
      } else if (g.powerStep === 1) {
        // Groundbreaker + brief crystal core exposure
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 155, color: "#f97316", label: "GROUNDBREAKER! (CORE EXPOSED)" });
        for (const p of nearby) if (p.dist <= 155) this.dealGuardianDamageToPlayer(p.sock, p.meta, g, 48, "physical", "Groundbreaker", now);
        g.coreExposedUntil = now + 4000;
      } else if (g.powerStep === 2) {
        // Crystal Barrage
        for (let k = -2; k <= 2; k += 1) {
          const ang = g.facingAngle + k * 0.25;
          this.room.spawnBossProjectile(g, "fire_bolt", ang, 330, 30, 340);
        }
      } else {
        // Stone Skin (-60% dmg for 8s)
        g.stoneSkinUntil = now + 8000;
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 75, color: "#94a3b8", label: "STONE SKIN (60% DR)!" });
      }
    } else if (g.id === "guardian_venomfang") {
      if (g.powerStep === 1) {
        // Venom Bite DoT
        primary.meta.poisonUntil = now + 7000;
        try { primary.sock.send(JSON.stringify({ type: "poisoned", dps: 6, durationSec: 7, label: "Venomfang Bite" })); } catch {}
      } else if (g.powerStep === 2) {
        // Web Trap
        primary.meta.webHp = 26;
        try { primary.sock.send(JSON.stringify({ type: "webbed", webHp: 26, maxWebHp: 26, mobId: g.id })); } catch {}
      } else if (g.powerStep === 3) {
        // Summon Spiderlings
        for (let k = 0; k < 2; k += 1) {
          this.room.addBiomeMob(`sp_${now}_${k}`, "venomling", "venomwood", "", g.x + (k ? 44 : -44), g.y + 30, true, now);
        }
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 70, color: "#22c55e", label: "SPIDERLINGS!" });
      } else {
        // Predator Leap
        g.chargeTarget = { x: tx, y: ty };
        g.chargeUntil = now + 700;
        this.room.broadcast({ type: "spell_fx", x: Math.round(tx), y: Math.round(ty), radius: 85, color: "#4ade80", label: "PREDATOR LEAP!" });
      }
    } else if (g.id === "guardian_marsh_witch") {
      if (g.powerStep === 1) {
        this.room.spawnBossProjectile(g, "arcane_bolt", g.facingAngle, 340, 46, 380);
      } else if (g.powerStep === 2) {
        // Life Drain
        let drained = 0;
        for (const p of nearby) {
          if (p.dist <= 185) {
            this.dealGuardianDamageToPlayer(p.sock, p.meta, g, 32, "magical", "Life Drain", now);
            drained += 95;
          }
        }
        g.hp = Math.min(g.maxHp, g.hp + drained);
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 185, color: "#a855f7", label: `LIFE DRAIN +${drained}` });
      } else if (g.powerStep === 3) {
        // Cursed Ground hazard
        this.hazards.push({ id: `hz_${this.room.nextId()}`, kind: "cursed_ground", label: "Cursed Ground", x: tx, y: ty, radius: 95, damage: 24, color: "#9333ea", activeAt: now + 900, expiresAt: now + 6500, lastTickAt: 0 });
      } else {
        // Two Shadow Clones
        g.clones = [
          { x: Math.round(g.x - 110), y: Math.round(g.y - 40), expiresAt: now + 8000 },
          { x: Math.round(g.x + 110), y: Math.round(g.y + 40), expiresAt: now + 8000 },
        ];
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 90, color: "#c084fc", label: "SHADOW CLONES!" });
      }
    } else if (g.id === "guardian_forgotten_knight") {
      if (g.powerStep === 1) {
        // Royal Cleave
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 125, color: "#bae6fd", label: "ROYAL CLEAVE!" });
        for (const p of nearby) if (p.dist <= 125) this.dealGuardianDamageToPlayer(p.sock, p.meta, g, 56, "physical", "Royal Cleave", now);
      } else if (g.powerStep === 2) {
        // Iron Fortress + Counterstrike ready
        g.shieldUpUntil = now + 5500;
        g.counterReady = true;
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 68, color: "#38bdf8", label: "IRON FORTRESS!" });
      } else {
        // Frozen Judgment icy shockwave
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 210, color: "#38bdf8", label: "FROZEN JUDGMENT!" });
        for (const p of nearby) if (p.dist <= 210) this.dealGuardianDamageToPlayer(p.sock, p.meta, g, 45, "magical", "Frozen Judgment", now);
      }
    } else if (g.id === "guardian_marsh_devourer") {
      // Adapts pattern based on number of nearby players
      const multiPlayer = nearby.length >= 2;
      if (g.powerStep === 1) {
        g.chargeTarget = { x: tx, y: ty };
        g.chargeUntil = now + 950;
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 110, color: "#ef4444", label: "DEVASTATING CHARGE!" });
      } else if (g.powerStep === 2 || multiPlayer) {
        // Corruption Wave across arena
        const rays = multiPlayer ? 8 : 5;
        for (let k = 0; k < rays; k += 1) {
          this.room.spawnBossProjectile(g, "fire_bolt", g.facingAngle + (k - Math.floor(rays / 2)) * 0.35, 340, 52, 420);
        }
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 150, color: "#dc2626", label: "CORRUPTION WAVE!" });
      } else if (g.powerStep === 3) {
        // Dark Summoning
        for (let k = 0; k < 2; k += 1) {
          this.room.addBiomeMob(`dv_${now}_${k}`, "ashling", "ashen_wastes", "", g.x + (k ? 60 : -60), g.y + 40, true, now);
        }
      } else {
        // Consume nearby summoned creatures to heal
        let consumed = 0;
        for (const m of this.room.mobs.values()) {
          if (m.alive && m.id.startsWith("dv_") && Math.hypot(m.x - g.x, m.y - g.y) <= 260) {
            m.alive = false; m.hp = 0; consumed += 1;
            this.room.broadcast({ type: "mob_killed", mobId: m.id, killerId: g.id });
          }
        }
        if (consumed > 0) {
          const heal = consumed * 380;
          g.hp = Math.min(g.maxHp, g.hp + heal);
          this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 120, color: "#f43f5e", label: `CONSUME +${heal} HP!` });
        }
      }
    } else if (g.id === "primordial_king") {
      // Phase 1: Ancient Core physical slam; Phase 2+: Venom Burst, Cursed Chains, Frozen Domain, Primordial Roar
      if (g.phase === 1 || g.powerStep === 0) {
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 220, color: "#f97316", label: "ANCIENT SLAM!" });
        for (const p of nearby) if (p.dist <= 220) this.dealGuardianDamageToPlayer(p.sock, p.meta, g, 82, "physical", "Ancient Slam", now);
      } else if (g.powerStep === 1) {
        for (let k = 0; k < 8; k += 1) {
          this.room.spawnBossProjectile(g, "witch_poison", (k / 8) * Math.PI * 2, 330, 58, 460);
        }
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 140, color: "#22c55e", label: "VENOM BURST!" });
      } else if (g.powerStep === 2) {
        for (const p of nearby.slice(0, 3)) {
          this.hazards.push({ id: `hz_${this.room.nextId()}`, kind: "cursed_chains", label: "Cursed Chains", x: p.meta.x + 16, y: p.meta.y + 20, radius: 72, damage: 0, color: "#a855f7", activeAt: now + 900, expiresAt: now + 4500, lastTickAt: 0 });
        }
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 160, color: "#a855f7", label: "CURSED CHAINS!" });
      } else if (g.powerStep === 3) {
        this.hazards.push({ id: `hz_${this.room.nextId()}`, kind: "frozen_domain", label: "Frozen Domain", x: tx, y: ty, radius: 150, damage: 34, color: "#38bdf8", activeAt: now + 1000, expiresAt: now + 7500, lastTickAt: 0 });
        this.room.broadcast({ type: "spell_fx", x: Math.round(tx), y: Math.round(ty), radius: 150, color: "#38bdf8", label: "FROZEN DOMAIN!" });
      } else {
        this.room.broadcast({ type: "spell_fx", x: Math.round(g.x), y: Math.round(g.y), radius: 310, color: "#ef4444", label: "PRIMORDIAL ROAR!" });
        for (const p of nearby) if (p.dist <= 310) this.dealGuardianDamageToPlayer(p.sock, p.meta, g, g.phase === 3 ? 105 : 85, "magical", "Primordial Roar", now);
      }
    }
  }

  tick(dt, now) {
    this.tickBiomeHazards(now);
    for (const [gId, g] of this.guardians.entries()) {
      if (g.clones?.length) g.clones = g.clones.filter((c) => now < c.expiresAt);
      this.tickGuardianAI(g, GUARDIAN_DEFS[gId], dt, now);
    }
    this.broadcastWorldBossState(false, now);
  }

  getWorldStatePayload(now = Date.now()) {
    const regions = {};
    for (const [id, rs] of this.regionStates.entries()) {
      regions[id] = {
        threatLevel: rs.threatLevel,
        gateOpen: rs.gateOpen,
        objectives: rs.objectives.map((o) => ({ id: o.id, label: o.label, x: o.x, y: o.y, completed: o.completed })),
      };
    }
    const guardians = [...this.guardians.values()].map((g) => ({
      id: g.id,
      regionId: g.regionId,
      name: g.name,
      x: Math.round(g.x),
      y: Math.round(g.y),
      hp: Math.round(g.hp),
      maxHp: g.maxHp,
      alive: g.alive,
      sealed: g.sealed,
      phase: g.phase,
      enraged: g.enraged,
      stoneSkin: now < g.stoneSkinUntil,
      coreExposed: now < g.coreExposedUntil,
      shieldUp: now < g.shieldUpUntil,
      respawnInSec: g.alive ? 0 : Math.max(0, Math.ceil((g.respawnAt - now) / 1000)),
      clones: g.clones || [],
    }));
    return {
      regions,
      guardians,
      altar: {
        socketedGems: this.altar.socketedGems,
        throneOpen: this.altar.throneOpen,
        portalOpen: now < this.altar.portalOpenUntil,
      },
      hazards: this.hazards.map((h) => ({
        id: h.id, kind: h.kind, x: Math.round(h.x), y: Math.round(h.y),
        radius: h.radius, color: h.color, active: now >= h.activeAt,
      })),
    };
  }

  broadcastWorldBossState(force, now) {
    if (this.room.sessions.size === 0) return;
    const payload = this.getWorldStatePayload(now);
    const sig = JSON.stringify(payload);
    if (!force && sig === this.lastBroadcastSig) return;
    this.lastBroadcastSig = sig;
    this.room.broadcast({ type: "world_boss_tick", ...payload });
  }
}
