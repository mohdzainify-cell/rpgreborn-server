import {
  ANCIENT_SEAL_ALTAR,
  BOSS_LOCK_GRACE_SEC,
  GUARDIAN_LOOT,
  HOLLOW_THRONE,
  REGIONS,
  checkPlayerBiomeUnlock,
  rectContains,
} from './worldConfig.js';
import { createStoneGolemBoss, tickStoneGolem } from './bosses/stoneGolemAI.js';
import { createVenomfangBoss, tickVenomfang } from './bosses/venomfangAI.js';
import { createMarshWitchBoss, tickMarshWitch } from './bosses/marshWitchAI.js';
import { createForgottenKnightBoss, tickForgottenKnight } from './bosses/forgottenKnightAI.js';
import { createMarshDevourerBoss, tickMarshDevourer } from './bosses/marshDevourerAI.js';
import { createPrimordialKingBoss, tickPrimordialKing } from './bosses/primordialKingAI.js';

const BOSS_FACTORIES = {
  guardian_stone_golem: createStoneGolemBoss,
  guardian_venomfang: createVenomfangBoss,
  guardian_marsh_witch: createMarshWitchBoss,
  guardian_forgotten_knight: createForgottenKnightBoss,
  guardian_marsh_devourer: createMarshDevourerBoss,
  primordial_king: createPrimordialKingBoss,
};

const BOSS_TICKERS = {
  guardian_stone_golem: tickStoneGolem,
  guardian_venomfang: tickVenomfang,
  guardian_marsh_witch: tickMarshWitch,
  guardian_forgotten_knight: tickForgottenKnight,
  guardian_marsh_devourer: tickMarshDevourer,
  primordial_king: tickPrimordialKing,
};

export function createWorldBossState() {
  const regions = {};
  for (const reg of Object.values(REGIONS)) {
    regions[reg.id] = {
      id: reg.id,
      threatLevel: 1,
      gateOpen: false,
      objectives: reg.objectives.map((o) => ({
        ...o,
        completed: false,
        kills: 0,
        requiredKills: o.guardCount || 4,
      })),
    };
  }

  const guardians = {};
  for (const [id, factory] of Object.entries(BOSS_FACTORIES)) {
    guardians[id] = factory();
  }

  return {
    regions,
    guardians,
    altar: {
      socketedGems: [],
      throneOpen: false,
      portalOpen: false,
    },
    hazards: [],
    telegraphs: [], // Active boss attack telegraphs rendered on client!
    hazardSpawnTimer: 0,
  };
}

export function getGuardianArenaRect(g) {
  if (g.id === 'primordial_king') return HOLLOW_THRONE.arena;
  return REGIONS[g.regionId]?.arena || null;
}

export function serializeWorldBossState(wb) {
  const regions = {};
  for (const [id, r] of Object.entries(wb.regions)) {
    regions[id] = {
      id: r.id,
      threatLevel: r.threatLevel,
      gateOpen: r.gateOpen,
      objectives: r.objectives.map((o) => ({
        id: o.id,
        kind: o.kind,
        label: o.label,
        x: o.x,
        y: o.y,
        completed: o.completed,
        kills: o.kills,
        requiredKills: o.requiredKills,
      })),
    };
  }

  const guardians = Object.values(wb.guardians).map((g) => ({
    id: g.id,
    regionId: g.regionId,
    name: g.name,
    x: Math.round(g.x),
    y: Math.round(g.y),
    homeX: g.homeX,
    homeY: g.homeY,
    hp: Math.round(g.hp),
    maxHp: g.maxHp,
    alive: g.alive,
    sealed: g.sealed,
    state: g.state, // 'dormant' | 'entering' | 'fighting' | 'dead'
    entranceProgress: Number((g.entranceProgress || 0).toFixed(3)),
    lockCountdown: Math.max(0, Math.ceil(g.lockTimer || 0)),
    arenaLocked: Boolean(g.arenaLocked),
    phase: g.phase || 1,
    animState: g.animState || 'idle',
    animTimer: Number((g.animTimer || 0).toFixed(2)),
    facingAngle: Number((g.facingAngle || 0).toFixed(2)),
    stoneSkin: Boolean(g.stoneSkin),
    coreExposed: Boolean(g.coreExposed),
    shieldUp: Boolean(g.shieldUp),
    enraged: Boolean(g.enraged),
    clones: (g.clones || []).map((c) => ({ x: Math.round(c.x), y: Math.round(c.y) })),
  }));

  return {
    regions,
    guardians,
    altar: { ...wb.altar },
    hazards: wb.hazards.map((h) => ({
      id: h.id,
      kind: h.kind,
      x: Math.round(h.x),
      y: Math.round(h.y),
      radius: h.radius,
      color: h.color,
      active: h.life <= h.activeAt,
    })),
    telegraphs: wb.telegraphs.map((t) => ({
      id: t.id,
      shape: t.shape, // 'circle' | 'line' | 'cone' | 'ring'
      x: Math.round(t.x),
      y: Math.round(t.y),
      radius: t.radius || 0,
      innerRadius: t.innerRadius || 0,
      angle: Number((t.angle || 0).toFixed(3)),
      length: t.length || 0,
      width: t.width || 0,
      spread: t.spread || 0,
      color: t.color,
      progress: Math.max(0, Math.min(1, 1 - t.timer / Math.max(0.05, t.duration))),
    })),
  };
}

/**
 * Triggers a Guardian's 10-second Summoning / Entrance Animation + Join Grace Window.
 */
export function awakenGuardian(wb, guardianId, broadcast, announcePrefix = '') {
  const g = wb.guardians[guardianId];
  if (!g) return { ok: false, message: 'Unknown Guardian.' };

  // Re-initialize fresh boss stats if dead or dormant
  const fresh = BOSS_FACTORIES[guardianId]();
  Object.assign(g, fresh, {
    alive: true,
    sealed: false,
    state: 'entering',
    entranceProgress: 0,
    lockTimer: BOSS_LOCK_GRACE_SEC,
    arenaLocked: false,
    animState: 'summon',
    animTimer: BOSS_LOCK_GRACE_SEC,
    damageContributors: new Set(),
  });

  // Ensure its region gate is open so players can rush in during the 10s grace window!
  if (g.regionId && wb.regions[g.regionId]) {
    wb.regions[g.regionId].gateOpen = true;
    for (const o of wb.regions[g.regionId].objectives) o.completed = true;
  } else if (guardianId === 'primordial_king') {
    wb.altar.throneOpen = true;
  }

  broadcast({
    type: 'chat_msg',
    channel: 'world',
    sender: 'WORLD',
    text: `${announcePrefix}⚔ ${g.name} is awakening! Arena locks in ${BOSS_LOCK_GRACE_SEC}s — hurry inside to join!`,
  });
  broadcast({
    type: 'spell_fx',
    x: g.homeX,
    y: g.homeY,
    radius: 130,
    color: g.themeColor || '#facc15',
    label: `${g.name.toUpperCase()} AWAKENING (${BOSS_LOCK_GRACE_SEC}s)!`,
  });
  return { ok: true, guardian: g };
}

export function markObjectiveKill(wb, regionId, mobX, mobY, broadcast) {
  const rState = wb.regions[regionId];
  if (!rState || rState.gateOpen) return;

  let nearest = null;
  let bestDist = 480;
  for (const obj of rState.objectives) {
    if (obj.completed) continue;
    const d = Math.hypot(mobX - obj.x, mobY - obj.y);
    if (d < bestDist) {
      bestDist = d;
      nearest = obj;
    }
  }
  if (!nearest) return;

  nearest.kills += 1;
  if (nearest.kills >= nearest.requiredKills) {
    nearest.completed = true;
    rState.threatLevel = Math.min(5, rState.threatLevel + 1);
    broadcast({
      type: 'chat_msg',
      channel: 'world',
      sender: 'WORLD',
      text: `✦ [${REGIONS[regionId].name}] ${nearest.label} cleared!`,
    });

    if (rState.objectives.every((o) => o.completed)) {
      rState.gateOpen = true;
      const g = wb.guardians[REGIONS[regionId].guardianId];
      if (g) {
        g.sealed = false;
        if (g.state === 'dormant') g.alive = true;
      }
      broadcast({
        type: 'chat_msg',
        channel: 'world',
        sender: 'WORLD',
        text: `⚡ All objectives in ${REGIONS[regionId].name} cleared! The Guardian Gate is OPEN! Step inside to summon the Guardian.`,
      });
    }
  }
}

export function enforceRegionGatesAndLockdown(wb, player, prevX, prevY, isAdminBypass = false) {
  const cx = player.x + 16;
  const cy = player.y + 20;
  const prevCx = prevX + 16;
  const prevCy = prevY + 20;

  if (isAdminBypass) return { blocked: false };

  // 1. Linear Biome Progression Check (Cannot enter Tier N+1 without defeating Tier N Guardian)
  const targetRegId = (() => {
    for (const reg of Object.values(REGIONS)) {
      if (reg.bounds.some((b) => rectContains(b, cx, cy, 0))) return reg.id;
    }
    return null;
  })();

  if (targetRegId) {
    const check = checkPlayerBiomeUnlock(targetRegId, player.defeatedGuardians, false);
    if (!check.ok) {
      return { blocked: true, reason: check.reason };
    }
  }

  // 2. Active Boss Arena Lockdown Walls (Once locked, no one inside can leave, and no one outside can enter!)
  for (const g of Object.values(wb.guardians)) {
    if (!g.alive || !g.arenaLocked) continue;
    const ar = getGuardianArenaRect(g);
    if (!ar) continue;
    const wasInside = rectContains(ar, prevCx, prevCy, -6);
    const nowInside = rectContains(ar, cx, cy, -6);
    if (wasInside && !nowInside) {
      return { blocked: true, reason: `LOCKED IN BATTLE with ${g.name}! Defeat the Guardian to break the seal!` };
    }
    if (!wasInside && nowInside) {
      return { blocked: true, reason: `${g.name}'s Arena is SEALED IN COMBAT! Wait for the battle to finish.` };
    }
  }

  // 3. Objective Gates (Before clearing objectives)
  for (const reg of Object.values(REGIONS)) {
    const rState = wb.regions[reg.id];
    if (!rState?.gateOpen) {
      if (rectContains(reg.gate, cx, cy, 12) || rectContains(reg.arena, cx, cy, 12)) {
        return { blocked: true, reason: `${reg.name} Gate Locked — Clear all objectives first!` };
      }
      if (reg.id === 'frozen_kingdom' && rectContains(reg.bounds[0], cx, cy, 0)) {
        if (!rState.objectives[0].completed && cx < rState.objectives[0].x - 24) {
          return { blocked: true, reason: 'Clear the First Ice Gate patrol first!' };
        }
        if (!rState.objectives[1].completed && cx < rState.objectives[1].x - 24) {
          return { blocked: true, reason: 'Clear the Second Citadel Gate patrol first!' };
        }
      }
    }
  }

  // 4. Hollow Throne Ancient Seal Gate
  if (!wb.altar.throneOpen) {
    if (rectContains(HOLLOW_THRONE.gate, cx, cy, 14) || rectContains(HOLLOW_THRONE.arena, cx, cy, 14)) {
      return { blocked: true, reason: 'The Hollow Throne is sealed! Socket all 5 Guardian Gems at the Ancient Seal Altar.' };
    }
  }

  return { blocked: false };
}

export function trySocketAltarGems(wb, player, removeItemByItemId, broadcast) {
  const cx = player.x + 16;
  const cy = player.y + 20;
  if (Math.hypot(cx - ANCIENT_SEAL_ALTAR.x, cy - ANCIENT_SEAL_ALTAR.y) > ANCIENT_SEAL_ALTAR.interactRadius + 24) {
    return { ok: false, message: 'Move closer to the Ancient Seal Altar.' };
  }
  if (wb.altar.throneOpen) {
    return { ok: true, message: 'The Ancient Seal is already broken! Enter The Hollow Throne north.' };
  }

  let socketed = 0;
  for (const gemId of ANCIENT_SEAL_ALTAR.gemOrder) {
    if (wb.altar.socketedGems.includes(gemId)) continue;
    if (removeItemByItemId(player, gemId)) {
      wb.altar.socketedGems.push(gemId);
      socketed += 1;
    }
  }

  if (socketed === 0) {
    return {
      ok: false,
      message: `Need Guardian Gems (${wb.altar.socketedGems.length}/5 socketed). Defeat all 5 Regional Guardians!`,
    };
  }

  if (wb.altar.socketedGems.length >= 5) {
    wb.altar.throneOpen = true;
    wb.guardians.primordial_king.sealed = false;
    broadcast({
      type: 'chat_msg',
      channel: 'world',
      sender: 'WORLD',
      text: '👑 ALL 5 GUARDIAN GEMS SOCKETED! The Ancient Seal shatters — THE HOLLOW THRONE IS OPEN!',
    });
    return { ok: true, message: 'ALL 5 GEMS SOCKETED! The Hollow Throne is now OPEN!' };
  }

  return {
    ok: true,
    message: `Socketed ${socketed} gem(s)! (${wb.altar.socketedGems.length}/5)`,
  };
}

export function damageGuardian(wb, guardianId, attacker, amount, damageType, isCrit, hooks) {
  const g = wb.guardians[guardianId];
  if (!g || !g.alive || g.sealed) return false;

  // Invulnerable while summoning / playing entrance animation!
  if (g.state === 'entering') {
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y - 36,
      radius: 26,
      color: '#38bdf8',
      label: `SUMMONING (${Math.ceil(g.lockTimer)}s)`,
    });
    return false;
  }

  // If dormant and struck, trigger its 10s entrance sequence!
  if (g.state === 'dormant') {
    awakenGuardian(wb, guardianId, hooks.broadcast);
    return false;
  }

  let dmg = Math.max(1, Number(amount) || 1);
  if (g.stoneSkin) dmg *= 0.35;
  if (g.coreExposed) dmg *= 1.6;
  if (g.shieldUp && damageType === 'physical') dmg *= 0.25;
  dmg = Math.max(1, Math.round(dmg * 10) / 10);

  g.hp = Math.max(0, Math.round((g.hp - dmg) * 10) / 10);
  g.damageContributors.add(attacker.id);

  // Primordial King 3-Phase Shifts
  if (g.id === 'primordial_king') {
    const ratio = g.hp / g.maxHp;
    if (g.phase === 1 && ratio <= 0.65) {
      g.phase = 2;
      g.animState = 'phase_shift';
      g.animTimer = 1.6;
      hooks.broadcast({ type: 'chat_msg', channel: 'world', sender: 'WORLD', text: '👑 The Primordial King enters PHASE 2: AWAKENING OF THE FIVE CORES!' });
      hooks.broadcast({ type: 'spell_fx', x: g.x, y: g.y, radius: 190, color: '#a855f7', label: 'PHASE 2: ELEMENTAL FUSION!' });
    } else if (g.phase === 2 && ratio <= 0.3) {
      g.phase = 3;
      g.enraged = true;
      g.animState = 'phase_shift';
      g.animTimer = 2.0;
      hooks.broadcast({ type: 'chat_msg', channel: 'world', sender: 'WORLD', text: '👑 The Primordial King SHATTERS HIS CROWN — PHASE 3: ABYSSAL APOCALYPSE!' });
      hooks.broadcast({ type: 'spell_fx', x: g.x, y: g.y, radius: 240, color: '#ef4444', label: 'PHASE 3: CROWN SHATTERED!' });
    }
  }

  hooks.broadcast({
    type: 'guardian_damaged',
    guardianId: g.id,
    attackerId: attacker.id,
    amount: dmg,
    hp: Math.round(g.hp),
    maxHp: g.maxHp,
    isCrit: Boolean(isCrit),
    exposed: Boolean(g.coreExposed),
  });

  if (g.hp <= 0) {
    g.alive = false;
    g.state = 'dead';
    g.arenaLocked = false;
    g.respawnTimer = g.id === 'primordial_king' ? 300 : 180;
    wb.telegraphs = wb.telegraphs.filter((t) => t.ownerId !== g.id);

    const loot = GUARDIAN_LOOT[g.id];
    if (loot) {
      for (const pid of g.damageContributors) {
        hooks.rewardGuardianKiller(pid, g.id, g.name, loot);
      }
    }
    if (g.id === 'primordial_king') {
      wb.altar.portalOpen = true;
      hooks.broadcast({
        type: 'chat_msg',
        channel: 'world',
        sender: 'WORLD',
        text: '🌌 THE PRIMORDIAL KING HAS FALLEN! A Portal to THE FORGOTTEN CONTINENT (Act II) has opened!',
      });
    } else {
      hooks.broadcast({
        type: 'chat_msg',
        channel: 'world',
        sender: 'WORLD',
        text: `🏆 ${g.name} has been DEFEATED! The Arena Seal has shattered and the next Lost Region is now unlocked!`,
      });
    }
    g.damageContributors.clear();
  }
  return true;
}

export function tickWorldBossesAndHazards(wb, dt, playersMap, hooks) {
  const activePlayers = [...playersMap.values()].filter((p) => !p.dead && !p.inDuel);

  // 1. Update Telegraphed Boss Attacks (detonate when timer hits 0)
  for (let i = wb.telegraphs.length - 1; i >= 0; i -= 1) {
    const t = wb.telegraphs[i];
    t.timer -= dt;
    if (t.timer <= 0) {
      wb.telegraphs.splice(i, 1);
      if (typeof t.onDetonate === 'function') {
        t.onDetonate(activePlayers, hooks);
      }
    }
  }

  // 2. Tick Every Guardian (Respawn -> Trigger Grace -> 10s Entrance -> Lockdown -> Custom Boss AI)
  for (const g of Object.values(wb.guardians)) {
    if (!g.alive) {
      g.respawnTimer -= dt;
      if (g.respawnTimer <= 0) {
        const fresh = BOSS_FACTORIES[g.id]();
        Object.assign(g, fresh, {
          sealed: g.id === 'primordial_king' ? !wb.altar.throneOpen : !wb.regions[g.regionId]?.gateOpen,
        });
      }
      continue;
    }
    if (g.sealed) continue;

    const ar = getGuardianArenaRect(g);
    const insidePlayers = ar
      ? activePlayers.filter((p) => rectContains(ar, p.x + 16, p.y + 20, -10))
      : [];

    // Dormant -> Player enters arena -> Start 10-second Summoning / Entrance Animation + Join Grace Window!
    if (g.state === 'dormant') {
      if (insidePlayers.length > 0) {
        awakenGuardian(wb, g.id, hooks.broadcast);
      }
      continue;
    }

    // 10-Second Entrance Animation & Join Grace Window (walls stay OPEN while countdown ticks down)
    if (g.state === 'entering') {
      g.lockTimer = Math.max(0, g.lockTimer - dt);
      g.entranceProgress = Math.max(0, Math.min(1, 1 - g.lockTimer / BOSS_LOCK_GRACE_SEC));
      g.animState = 'summon';
      g.animTimer = g.lockTimer;

      // Announce 3-2-1 countdown pulses
      const secNow = Math.ceil(g.lockTimer);
      if (secNow !== g._lastAnnouncedSec && (secNow === 5 || secNow === 3 || secNow === 2 || secNow === 1)) {
        g._lastAnnouncedSec = secNow;
        hooks.broadcast({
          type: 'spell_fx',
          x: g.x,
          y: g.y - 40,
          radius: 75,
          color: g.themeColor || '#facc15',
          label: `ARENA LOCKS IN ${secNow}s!`,
        });
      }

      if (g.lockTimer <= 0) {
        g.state = 'fighting';
        g.entranceProgress = 1;
        g.arenaLocked = true;
        g.animState = 'roar';
        g.animTimer = 0.8;
        hooks.broadcast({
          type: 'spell_fx',
          x: g.x,
          y: g.y,
          radius: 170,
          color: g.themeColor || '#ef4444',
          label: `${g.name.toUpperCase()} — ARENA SEALED!`,
        });
        hooks.broadcast({
          type: 'chat_msg',
          channel: 'world',
          sender: 'WORLD',
          text: `🔒 ${g.name}'s Arena is now LOCKED! Fight until victory!`,
        });
      }
      continue;
    }

    // Fighting State: If all players inside died / wiped, reset boss & unlock walls
    if (g.state === 'fighting') {
      if (insidePlayers.length === 0) {
        const fresh = BOSS_FACTORIES[g.id]();
        Object.assign(g, fresh, { sealed: false, state: 'dormant', arenaLocked: false });
        wb.telegraphs = wb.telegraphs.filter((t) => t.ownerId !== g.id);
        hooks.broadcast({
          type: 'chat_msg',
          channel: 'world',
          sender: 'WORLD',
          text: `🔓 All challengers fell — ${g.name} returns to slumber and the Arena Seal opens.`,
        });
        continue;
      }

      if (g.animTimer > 0) {
        g.animTimer = Math.max(0, g.animTimer - dt);
        if (g.animTimer <= 0) g.animState = 'idle';
      }

      // Run this boss's dedicated AI module from ./bosses/
      const ticker = BOSS_TICKERS[g.id];
      if (ticker) {
        ticker(g, dt, insidePlayers, wb, hooks);
      }
    }
  }

  // 3. Ambient Regional Hazards (Falling Rocks, Poison Pools, Volcanic Heat Zones)
  wb.hazardSpawnTimer += dt;
  if (wb.hazardSpawnTimer >= 2.8) {
    wb.hazardSpawnTimer = 0;
    for (const p of activePlayers) {
      const px = p.x + 16;
      const py = p.y + 20;
      if (rectContains(REGIONS.shattered_highlands.bounds[0], px, py, 0)) {
        wb.hazards.push({ id: `hz_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, kind: 'falling_rock', x: px + (Math.random() - 0.5) * 140, y: py + (Math.random() - 0.5) * 140, radius: 44, color: '#f97316', life: 2.3, activeAt: 0.7, hitDone: false, damage: 12 });
      } else if (rectContains(REGIONS.venomwood.bounds[0], px, py, 0)) {
        wb.hazards.push({ id: `hz_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, kind: 'poison_pool', x: px + (Math.random() - 0.5) * 160, y: py + (Math.random() - 0.5) * 160, radius: 50, color: '#22c55e', life: 4.5, activeAt: 3.4, hitDone: false, damage: 4, poison: true });
      } else if (REGIONS.ashen_wastes.bounds.some((b) => rectContains(b, px, py, 0))) {
        wb.hazards.push({ id: `hz_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, kind: 'heat_zone', x: px + (Math.random() - 0.5) * 150, y: py + (Math.random() - 0.5) * 150, radius: 56, color: '#ef4444', life: 2.5, activeAt: 0.8, hitDone: false, damage: 15 });
      }
    }
    if (wb.hazards.length > 26) wb.hazards.splice(0, wb.hazards.length - 26);
  }

  for (let i = wb.hazards.length - 1; i >= 0; i -= 1) {
    const h = wb.hazards[i];
    h.life -= dt;
    if (h.life <= h.activeAt && !h.hitDone) {
      h.hitDone = true;
      for (const p of activePlayers) {
        if (Math.hypot(p.x + 16 - h.x, p.y + 20 - h.y) <= h.radius) {
          hooks.damagePlayer(p, h.damage, 'magical', h.kind === 'falling_rock' ? 'Falling Boulder' : h.kind === 'poison_pool' ? 'Venom Pool' : 'Volcanic Eruption', h.kind);
          if (h.poison) hooks.poisonPlayer(p, 3, 5);
        }
      }
    }
    if (h.life <= 0) wb.hazards.splice(i, 1);
  }
}
