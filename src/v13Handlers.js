import {
  ADMIN_EMAIL,
  BIOME_MOB_DEFS,
  BIOME_PATROL_SPAWNS,
  REGIONS,
  TELEPORT_POINTS,
  rectContains,
} from './worldConfig.js';
import {
  awakenGuardian,
  enforceRegionGatesAndLockdown,
  markObjectiveKill,
} from './bossAI.js';

const PALADIN_BUFF_MS = 8000;
const PALADIN_CD_MS = 18000;
const ASSASSIN_STEALTH_MS = 6000;
const ASSASSIN_CD_MS = 16000;

export function isServerAdmin(player) {
  return String(player?.email || '').trim().toLowerCase() === ADMIN_EMAIL;
}

/**
 * Ensures a player object has v13 progression & admin fields initialized.
 */
export function initV13PlayerFields(player, rawMsg = {}) {
  if (typeof rawMsg.email === 'string' && rawMsg.email.trim()) {
    player.email = rawMsg.email.trim().toLowerCase();
  }
  if (!(player.defeatedGuardians instanceof Set)) {
    player.defeatedGuardians = new Set(
      Array.isArray(rawMsg.defeatedGuardians) ? rawMsg.defeatedGuardians : []
    );
  }
  if (typeof player.adminGodMode !== 'boolean') player.adminGodMode = false;
  if (typeof player.adminBypassGates !== 'boolean') player.adminBypassGates = false;
  if (!Number.isFinite(player.paladinSkillReadyAt)) player.paladinSkillReadyAt = 0;
  if (!Number.isFinite(player.assassinSkillReadyAt)) player.assassinSkillReadyAt = 0;
  if (!Number.isFinite(player.divineBuffUntil)) player.divineBuffUntil = 0;
  if (!Number.isFinite(player.shadowStepUntil)) player.shadowStepUntil = 0;
}

/**
 * Spawns dense biome patrol packs + objective guardian mobs across all 5 Lost Regions.
 */
export function spawnAllBiomeMobs(mobsMap) {
  let seq = 1;
  const makeMob = (typeKey, x, y, extra = {}) => {
    const def = BIOME_MOB_DEFS[typeKey];
    if (!def) return null;
    const id = `bmob_${typeKey}_${seq++}`;
    const mob = {
      id,
      typeKey,
      kind: def.kind,
      regionId: def.regionId,
      tier: def.tier,
      label: def.label,
      homeX: x,
      homeY: y,
      x,
      y,
      vx: 0,
      vy: 0,
      hp: def.maxHp,
      maxHp: def.maxHp,
      damage: def.damage,
      damageType: def.damageType,
      speed: def.speed,
      radius: def.radius,
      aggroRange: def.aggroRange,
      attackRange: def.attackRange,
      attackCooldown: def.attackCooldown,
      ranged: Boolean(def.ranged),
      projKind: def.projKind || '',
      poisonDps: def.poisonDps || 0,
      webOnHit: Boolean(def.webOnHit),
      xpReward: def.xpReward,
      coinMin: def.coinMin,
      coinMax: def.coinMax,
      alive: true,
      aggro: false,
      attackTimer: 0,
      respawnTimer: 0,
      wanderTimer: Math.random() * 2.5,
      wanderAngle: Math.random() * Math.PI * 2,
      isBiomeMob: true,
      tempAdd: Boolean(extra.tempAdd),
      objectiveId: extra.objectiveId || '',
    };
    mobsMap.set(id, mob);
    return mob;
  };

  // 1. Road & Vanguard Patrol Packs
  for (const sp of BIOME_PATROL_SPAWNS) {
    makeMob(sp.typeKey, sp.x, sp.y);
  }

  // 2. Dense Objective Guard Clusters around every Watchtower, Web Nest, Shrine, Ice Gate & Obelisk
  const regionMobPools = {
    shattered_highlands: ['canyon_beetle', 'basalt_sentinel', 'amber_shardling'],
    venomwood: ['moss_stalker', 'spore_pod', 'canopy_widow'],
    hollow_mire: ['lantern_wraith', 'bog_husk', 'hex_acolyte'],
    frozen_kingdom: ['glacial_wolf', 'rime_halberdier', 'frostbinder'],
    ashen_wastes: ['cinder_imp', 'charred_knight', 'pyroclast'],
  };

  for (const reg of Object.values(REGIONS)) {
    const pool = regionMobPools[reg.id] || [];
    for (const obj of reg.objectives) {
      const count = obj.guardCount || 4;
      for (let i = 0; i < count; i += 1) {
        const ang = (i / count) * Math.PI * 2 + 0.35;
        const dist = 95 + (i % 2) * 55;
        const typeKey = pool[i % pool.length];
        makeMob(
          typeKey,
          Math.round(obj.x + Math.cos(ang) * dist),
          Math.round(obj.y + Math.sin(ang) * dist),
          { objectiveId: obj.id }
        );
      }
    }
  }
}

/**
 * Ticks all biome mobs (chasing, ranged bolts, poison/web hits, respawning).
 */
export function tickBiomeMobs(mobsMap, dt, playersMap, hooks) {
  const activePlayers = [...playersMap.values()].filter((p) => !p.dead && !p.inDuel);

  for (const [id, m] of mobsMap.entries()) {
    if (!m.isBiomeMob) continue;

    if (!m.alive) {
      if (m.tempAdd) {
        mobsMap.delete(id);
        continue;
      }
      m.respawnTimer -= dt;
      if (m.respawnTimer <= 0) {
        m.alive = true;
        m.hp = m.maxHp;
        m.x = m.homeX;
        m.y = m.homeY;
        m.vx = 0;
        m.vy = 0;
        m.aggro = false;
      }
      continue;
    }

    if (m.attackTimer > 0) m.attackTimer = Math.max(0, m.attackTimer - dt);

    // Find closest player in aggro range
    let target = null;
    let bestD = m.aggroRange;
    for (const p of activePlayers) {
      if (p.invisible || p.shadowStepped) continue;
      const d = Math.hypot(p.x + 16 - m.x, p.y + 20 - m.y);
      if (d < bestD) {
        bestD = d;
        target = p;
      }
    }

    // Leash back if too far from home
    const distHome = Math.hypot(m.x - m.homeX, m.y - m.homeY);
    if (!target || distHome > 460) {
      m.aggro = false;
      if (distHome > 26) {
        const backAng = Math.atan2(m.homeY - m.y, m.homeX - m.x);
        m.vx = Math.cos(backAng) * m.speed * 0.75;
        m.vy = Math.sin(backAng) * m.speed * 0.75;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
      } else {
        m.wanderTimer -= dt;
        if (m.wanderTimer <= 0) {
          m.wanderTimer = 1.6 + Math.random() * 2.2;
          m.wanderAngle = Math.random() * Math.PI * 2;
        }
        m.vx = Math.cos(m.wanderAngle) * 18;
        m.vy = Math.sin(m.wanderAngle) * 18;
        const nx = m.x + m.vx * dt;
        const ny = m.y + m.vy * dt;
        if (Math.hypot(nx - m.homeX, ny - m.homeY) < 75) {
          m.x = nx;
          m.y = ny;
        } else {
          m.vx = 0;
          m.vy = 0;
        }
      }
      continue;
    }

    m.aggro = true;
    const ang = Math.atan2(target.y + 20 - m.y, target.x + 16 - m.x);
    if (bestD > m.attackRange * 0.85) {
      m.vx = Math.cos(ang) * m.speed;
      m.vy = Math.sin(ang) * m.speed;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
    } else {
      m.vx = 0;
      m.vy = 0;
    }

    if (bestD <= m.attackRange + 14 && m.attackTimer <= 0) {
      m.attackTimer = m.attackCooldown;
      if (m.ranged) {
        hooks.spawnBossProjectile({
          ownerId: `mob:${m.id}`,
          kind: m.projKind || 'arcane_bolt',
          x: m.x + Math.cos(ang) * (m.radius + 6),
          y: m.y + Math.sin(ang) * (m.radius + 6),
          vx: Math.cos(ang) * 285,
          vy: Math.sin(ang) * 285,
          angle: ang,
          damage: m.damage,
          damageType: m.damageType,
          radius: 7,
          maxDist: m.attackRange + 130,
        });
        hooks.damagePlayer(target, m.damage, m.damageType, m.label, m.id);
        if (m.poisonDps > 0) hooks.poisonPlayer(target, m.poisonDps, 5);
      } else {
        hooks.damagePlayer(target, m.damage, m.damageType, m.label, m.id);
        if (m.webOnHit && Math.random() < 0.32) hooks.webPlayer(target, 10);
      }
    }
  }
}

/**
 * Handles Paladin R (Divine Aegis) and Assassin R (Shadow Step) reliably with clear feedback.
 */
export function handleClassActiveSkill(msg, player, sendTo, broadcast) {
  const now = Date.now();

  if (msg.type === 'paladin_skill') {
    if (player.classId !== 'paladin' || player.dead) return true;
    if (now < (player.paladinSkillReadyAt || 0)) {
      const rem = Math.max(1, Math.ceil((player.paladinSkillReadyAt - now) / 1000));
      sendTo(player.id, {
        type: 'spell_fx',
        x: player.x + 16,
        y: player.y - 16,
        radius: 26,
        color: '#94a3b8',
        label: `AEGIS CD: ${rem}s`,
      });
      return true;
    }

    const maxHp = Number(player.maxHp) || 100;
    const healAmt = Math.min(Math.round(maxHp * 0.3), Math.max(0, maxHp - (Number(player.hp) || 0)));
    player.hp = Math.min(maxHp, (Number(player.hp) || 0) + healAmt);
    player.divineBuffUntil = now + PALADIN_BUFF_MS;
    player.paladinSkillReadyAt = now + PALADIN_CD_MS;
    player.divineBuffed = true;
    player.poisoned = false;

    sendTo(player.id, {
      type: 'paladin_skill_used',
      hp: Math.round(player.hp * 10) / 10,
      healAmount: Math.round(healAmt),
      buffUntil: player.divineBuffUntil,
      cooldownUntil: player.paladinSkillReadyAt,
    });
    broadcast({
      type: 'spell_fx',
      x: player.x + 16,
      y: player.y + 20,
      radius: 56,
      color: '#facc15',
      label: 'DIVINE AEGIS!',
    });
    return true;
  }

  if (msg.type === 'assassin_skill') {
    if (player.classId !== 'assassin' || player.dead) return true;
    if (now < (player.assassinSkillReadyAt || 0)) {
      const rem = Math.max(1, Math.ceil((player.assassinSkillReadyAt - now) / 1000));
      sendTo(player.id, {
        type: 'spell_fx',
        x: player.x + 16,
        y: player.y - 16,
        radius: 26,
        color: '#94a3b8',
        label: `STEALTH CD: ${rem}s`,
      });
      return true;
    }

    player.shadowStepUntil = now + ASSASSIN_STEALTH_MS;
    player.assassinSkillReadyAt = now + ASSASSIN_CD_MS;
    player.shadowStepped = true;

    sendTo(player.id, {
      type: 'assassin_skill_used',
      stealthUntil: player.shadowStepUntil,
      cooldownUntil: player.assassinSkillReadyAt,
      durationSec: Math.round(ASSASSIN_STEALTH_MS / 1000),
    });
    broadcast({
      type: 'spell_fx',
      x: player.x + 16,
      y: player.y + 20,
      radius: 48,
      color: '#f43f5e',
      label: 'SHADOW STEP!',
    });
    return true;
  }

  return false;
}

/**
 * Handles all server-authoritative Admin Console commands for viberfire1234@gmail.com.
 */
export function handleAdminCommand(msg, player, ctx) {
  if (msg.type !== 'admin_cmd') return false;
  if (!isServerAdmin(player)) {
    ctx.sendTo(player.id, {
      type: 'spell_fx',
      x: player.x + 16,
      y: player.y - 24,
      radius: 24,
      color: '#ef4444',
      label: 'UNAUTHORIZED',
    });
    return true;
  }

  const cmd = String(msg.cmd || '');

  if (cmd === 'god_mode') {
    player.adminGodMode = Boolean(msg.enabled);
    if (player.adminGodMode) {
      player.hp = player.maxHp || 100;
      player.webHp = 0;
      player.poisoned = false;
    }
    ctx.sendInventorySync(player);
    return true;
  }

  if (cmd === 'bypass_gates') {
    player.adminBypassGates = Boolean(msg.enabled);
    return true;
  }

  if (cmd === 'add_coins') {
    const amt = Math.max(1, Math.min(1000000, Math.floor(Number(msg.amount) || 0)));
    player.coins = Math.ceil((Number(player.coins) || 0) + amt);
    ctx.sendInventorySync(player);
    ctx.sendTo(player.id, {
      type: 'spell_fx',
      x: player.x + 16,
      y: player.y - 30,
      radius: 42,
      color: '#facc15',
      label: `ADMIN +${amt} COINS`,
    });
    return true;
  }

  if (cmd === 'set_level') {
    const nextLvl = Math.max(1, Math.min(999, Math.floor(Number(msg.level) || 1)));
    player.level = nextLvl;
    player.xp = 0;
    if (typeof ctx.unlockGearForLevel === 'function') {
      ctx.unlockGearForLevel(player);
    }
    ctx.sendInventorySync(player);
    ctx.sendTo(player.id, {
      type: 'spell_fx',
      x: player.x + 16,
      y: player.y - 30,
      radius: 46,
      color: '#4ade80',
      label: `ADMIN LVL ${nextLvl}`,
    });
    return true;
  }

  if (cmd === 'summon_guardian') {
    const res = awakenGuardian(ctx.worldBosses, String(msg.guardianId || ''), ctx.broadcast, '[ADMIN] ');
    if (!res.ok) {
      ctx.sendTo(player.id, {
        type: 'spell_fx',
        x: player.x + 16,
        y: player.y - 24,
        radius: 30,
        color: '#ef4444',
        label: res.message,
      });
    }
    return true;
  }

  if (cmd === 'unlock_all_biomes') {
    for (const reg of Object.values(REGIONS)) {
      player.defeatedGuardians.add(reg.guardianId);
      const rs = ctx.worldBosses.regions[reg.id];
      if (rs) {
        rs.gateOpen = true;
        for (const o of rs.objectives) {
          o.completed = true;
          o.kills = o.requiredKills;
        }
      }
      const g = ctx.worldBosses.guardians[reg.guardianId];
      if (g) g.sealed = false;
    }
    ctx.worldBosses.altar.throneOpen = true;
    ctx.worldBosses.altar.socketedGems = [
      'ancient_core', 'venom_core', 'cursed_essence', 'frost_shard', 'primordial_heart',
    ];
    if (ctx.worldBosses.guardians.primordial_king) {
      ctx.worldBosses.guardians.primordial_king.sealed = false;
    }
    ctx.sendInventorySync(player);
    ctx.broadcast({
      type: 'chat_msg',
      channel: 'world',
      sender: 'WORLD',
      text: '🔓 [ADMIN] All 5 Lost Regions, Bridges, Guardian Gates & The Hollow Throne are now UNLOCKED!',
    });
    return true;
  }

  if (cmd === 'teleport') {
    const pt = TELEPORT_POINTS[String(msg.targetId || '')];
    if (!pt) return true;
    player.x = pt.x;
    player.y = pt.y;
    player.vx = 0;
    player.vy = 0;
    ctx.sendTo(player.id, {
      type: 'teleport_to',
      x: pt.x,
      y: pt.y,
      message: `TELEPORTED: ${pt.label.toUpperCase()}`,
    });
    return true;
  }

  return true;
}

/**
 * Builds the hooks object consumed by bossAI.js and tickBiomeMobs().
 */
export function createBossAndMobHooks({
  playersMap,
  mobsMap,
  worldBosses,
  sendTo,
  broadcast,
  grantItemToPlayer,
  addXpToPlayer,
  sendInventorySync,
}) {
  return {
    broadcast,
    spawnBossProjectile(proj) {
      broadcast({
        type: 'projectile',
        ...proj,
        inDuel: false,
      });
    },
    spawnTempMob(typeKey, x, y, regionId) {
      const def = BIOME_MOB_DEFS[typeKey];
      if (!def) return;
      // Cap temp adds at 6 active so bosses don't flood the arena
      let tempCount = 0;
      for (const m of mobsMap.values()) if (m.tempAdd && m.alive) tempCount += 1;
      if (tempCount >= 6) return;

      const id = `badd_${typeKey}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      mobsMap.set(id, {
        id,
        typeKey,
        kind: def.kind,
        regionId: regionId || def.regionId,
        tier: def.tier,
        label: def.label,
        homeX: x,
        homeY: y,
        x,
        y,
        vx: 0,
        vy: 0,
        hp: Math.round(def.maxHp * 0.75),
        maxHp: Math.round(def.maxHp * 0.75),
        damage: def.damage,
        damageType: def.damageType,
        speed: def.speed,
        radius: def.radius,
        aggroRange: 520,
        attackRange: def.attackRange,
        attackCooldown: def.attackCooldown,
        ranged: Boolean(def.ranged),
        projKind: def.projKind || '',
        poisonDps: def.poisonDps || 0,
        webOnHit: Boolean(def.webOnHit),
        xpReward: Math.round(def.xpReward * 0.5),
        coinMin: 2,
        coinMax: 5,
        alive: true,
        aggro: true,
        attackTimer: 0.6,
        respawnTimer: 0,
        isBiomeMob: true,
        tempAdd: true,
      });
    },
    damagePlayer(target, amount, damageType, label, mobId) {
      if (!target || target.dead || target.adminGodMode) return;
      sendTo(target.id, {
        type: 'mob_hit',
        mobId: mobId || 'boss',
        amount,
        damageType: damageType || 'physical',
        label: label || 'Guardian',
      });
    },
    poisonPlayer(target, dps = 3, durationSec = 5) {
      if (!target || target.dead || target.adminGodMode) return;
      sendTo(target.id, { type: 'poisoned', dps, durationSec });
    },
    webPlayer(target, webHp = 12) {
      if (!target || target.dead || target.adminGodMode) return;
      target.webHp = Math.max(Number(target.webHp) || 0, webHp);
      sendTo(target.id, { type: 'webbed', webHp: target.webHp });
    },
    rewardGuardianKiller(playerId, guardianId, guardianName, loot) {
      const p = playersMap.get(playerId);
      if (!p) return;
      initV13PlayerFields(p);
      p.defeatedGuardians.add(guardianId);
      p.coins = Math.ceil((Number(p.coins) || 0) + (loot.coins || 0));
      if (typeof addXpToPlayer === 'function') addXpToPlayer(p, loot.xp || 0);
      const granted = [];
      if (loot.gem && typeof grantItemToPlayer === 'function') {
        grantItemToPlayer(p, loot.gem, guardianName);
        granted.push(loot.gem);
      }
      for (const itemId of loot.items || []) {
        if (typeof grantItemToPlayer === 'function') {
          grantItemToPlayer(p, itemId, guardianName);
          granted.push(itemId);
        }
      }
      sendTo(p.id, {
        type: 'guardian_reward',
        guardianId,
        guardianName,
        coins: loot.coins || 0,
        xp: loot.xp || 0,
        items: granted,
        title: loot.title || '',
      });
      sendInventorySync(p);
    },
    onBiomeMobKilled(mob) {
      if (mob?.regionId && !mob.tempAdd) {
        markObjectiveKill(worldBosses, mob.regionId, mob.x, mob.y, broadcast);
      }
    },
  };
}

export function checkV13MovementGates(worldBosses, player, prevX, prevY, sendTo) {
  const gateCheck = enforceRegionGatesAndLockdown(
    worldBosses,
    player,
    prevX,
    prevY,
    Boolean(player.adminBypassGates)
  );
  if (gateCheck.blocked) {
    player.x = prevX;
    player.y = prevY;
    sendTo(player.id, {
      type: 'gate_blocked',
      x: prevX,
      y: prevY,
      reason: gateCheck.reason,
    });
    return true;
  }
  return false;
}
