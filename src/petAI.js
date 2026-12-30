import {
  ARENA_INNER,
  COMBAT_TAG_MS,
  MOB_RESPAWN_MS,
  MOB_TYPES,
  PET_TARGET_TIMEOUT_MS,
  QUEST_DEFS,
  SPAWN_SHIELD_MS,
  WORLD_H,
  WORLD_W,
  circleHitsObstacle,
  ensureQuestSlot,
  isPointInSafeZone,
} from "./worldConfig.js";

export function movePetWithAvoidance(pet, dx, dy, speed, dt, r, allowSafeZone = true, inDuel = false) {
  const dist = Math.hypot(dx, dy);
  if (dist < 2) { pet.vx = 0; pet.vy = 0; return; }
  const step = Math.min(dist, speed * dt);
  if (inDuel) {
    pet.x = Math.max(ARENA_INNER.minX + 12, Math.min(ARENA_INNER.maxX + 12, pet.x + (dx / dist) * step));
    pet.y = Math.max(ARENA_INNER.minY + 12, Math.min(ARENA_INNER.maxY + 12, pet.y + (dy / dist) * step));
    pet.vx = (dx / dist) * speed;
    pet.vy = (dy / dist) * speed;
    return;
  }
  for (const [cx, cy] of [[dx, dy], [dx, 0], [0, dy], [-dy, dx], [dy, -dx]]) {
    const l = Math.hypot(cx, cy);
    if (l < 0.05) continue;
    const nx = Math.max(66, Math.min(WORLD_W - 66, pet.x + (cx / l) * step));
    const ny = Math.max(66, Math.min(WORLD_H - 66, pet.y + (cy / l) * step));
    if (!allowSafeZone && isPointInSafeZone(nx, ny, 0)) continue;
    if (!circleHitsObstacle(nx, ny, r, false)) {
      pet.x = nx;
      pet.y = ny;
      pet.vx = (cx / l) * speed;
      pet.vy = (cy / l) * speed;
      return;
    }
  }
  pet.vx = 0;
  pet.vy = 0;
}

// Summon a stored pet right beside the Tamer
export function handleSummonPet(room, sock, meta, petId, now) {
  if (meta.classId !== "tamer" || meta.isDead) return;
  const pet = (meta.pets || []).find((p) => p.id === petId);
  if (!pet) return;
  pet.summoned = true;
  pet.recalling = false;
  const ang = Math.random() * Math.PI * 2;
  pet.x = meta.x + 16 + Math.cos(ang) * 32;
  pet.y = meta.y + 20 + Math.sin(ang) * 32;
  pet.vx = 0;
  pet.vy = 0;
  room.sendInvSync(sock, meta);
  room.broadcast({ type: "state", ...room.buildPlayerPayload(meta, now) }, sock);
  try { sock.send(JSON.stringify({ type: "pet_status", message: `Summoned ${pet.label}!` })); } catch {}
}

// Call Back: that exact pet runs back to the player, then gets stored until summoned again
export function handleRecallPet(room, sock, meta, petId) {
  if (meta.classId !== "tamer" || meta.isDead) return;
  const pet = (meta.pets || []).find((p) => p.id === petId);
  if (!pet || !pet.summoned) return;
  pet.recalling = true;
  room.sendInvSync(sock, meta);
  try { sock.send(JSON.stringify({ type: "pet_status", message: `Calling back ${pet.label}...` })); } catch {}
}

// Tamed mobs can unleash their real abilities (web trap, poison flask, heavy slam, frost/fire/crystal bolts, charge, self-heal) on mobs, guardians & players!
function triggerPetAbility(room, pm, sock, pet, pCfg, targetKind, targetObj, distToTarget, inDuel, now) {
  const abilities = Array.isArray(pCfg.abilities) ? pCfg.abilities : [];
  if (abilities.length === 0) return false;
  if (now - (pet.lastAbilityAt || 0) < 5500) return false;

  // Self-heal ability for tamed Witches when below 60% HP
  if (abilities.includes("self_heal") && pet.hp < pet.maxHp * 0.60) {
    pet.lastAbilityAt = now;
    const healAmt = Math.min(pet.maxHp - pet.hp, Math.round(pet.maxHp * 0.22));
    pet.hp = Math.min(pet.maxHp, pet.hp + healAmt);
    room.broadcast({ type: "spell_fx", x: Math.round(pet.x), y: Math.round(pet.y), radius: 28, color: "#4ade80", label: `${pet.label} HEAL +${healAmt}` });
    return true;
  }

  const tx = targetKind === "player" ? targetObj.meta.x + 16 : targetObj.x;
  const ty = targetKind === "player" ? targetObj.meta.y + 20 : targetObj.y;
  const ang = Math.atan2(ty - pet.y, tx - pet.x);

  // Spider Web Trap against players or mobs (slows/roots)
  if (abilities.includes("web_trap") && distToTarget <= 115) {
    pet.lastAbilityAt = now;
    if (targetKind === "player") {
      const tMeta = targetObj.meta;
      if ((tMeta.webHp || 0) <= 0) {
        tMeta.webHp = Math.min(18, pCfg.webHp || 10);
        try { targetObj.sock.send(JSON.stringify({ type: "webbed", webHp: tMeta.webHp, maxWebHp: tMeta.webHp, mobId: `pet:${pet.id}` })); } catch {}
        room.broadcast({ type: "state", ...room.buildPlayerPayload(tMeta, now) });
      }
    } else if (targetKind === "mob" || targetKind === "guardian") {
      targetObj.slowUntil = now + 3500;
      room.broadcast({ type: "spell_fx", x: Math.round(tx), y: Math.round(ty), radius: 34, color: "#e2e8f0", label: "WEBBED!" });
    }
    return true;
  }

  // Witch Poison Flask / Toxic Shroom Poison Cloud / Venom Bite
  if ((abilities.includes("poison_flask") || abilities.includes("poison_cloud") || abilities.includes("venom_bite")) && distToTarget <= (pCfg.isWitch ? 230 : 120)) {
    pet.lastAbilityAt = now;
    if (pCfg.isWitch) {
      room.broadcast({ type: "projectile", ownerId: `pet:${pet.id}`, inDuel, kind: "witch_poison", x: pet.x, y: pet.y, vx: Math.cos(ang) * 310, vy: Math.sin(ang) * 310, angle: ang, damage: 0, damageType: "magical", radius: 7, maxDist: Math.min(240, distToTarget + 16) });
    } else {
      room.broadcast({ type: "spell_fx", x: Math.round(tx), y: Math.round(ty), radius: 52, color: "#84cc16", label: "VENOM!" });
    }
    if (targetKind === "player") {
      targetObj.meta.poisonUntil = now + 5000;
      try { targetObj.sock.send(JSON.stringify({ type: "poisoned", dps: 3, durationSec: 5, label: `${pm.username}'s ${pet.label}` })); } catch {}
    } else if (targetKind === "mob" || targetKind === "guardian") {
      const extraDmg = Math.max(4, Math.round(pCfg.damage * 0.6));
      applyPetDamageToTarget(room, pm, sock, pet, targetKind, targetObj, extraDmg, "magical", now);
    }
    return true;
  }

  // Golem / Brute / Knight Heavy AoE Slam or Fire Burst
  if ((abilities.includes("heavy_slam") || abilities.includes("fire_burst")) && distToTarget <= 74) {
    pet.lastAbilityAt = now;
    const slamDmg = Math.round(pCfg.damage * 1.45 * 10) / 10;
    const col = abilities.includes("fire_burst") ? "#f97316" : "#f59e0b";
    room.broadcast({ type: "spell_fx", x: Math.round(pet.x), y: Math.round(pet.y), radius: 74, color: col, label: abilities.includes("fire_burst") ? "FIRE BURST!" : "SLAM!" });
    if (targetKind === "player") {
      sendPetHitToPlayer(room, pm, pet, targetObj, slamDmg, abilities.includes("fire_burst") ? "magical" : "physical", inDuel, now);
    } else {
      applyPetDamageToTarget(room, pm, sock, pet, targetKind, targetObj, slamDmg, "physical", now);
    }
    return true;
  }

  // Beetle / Hound / Wolf Charge Lunge
  if (abilities.includes("charge") && distToTarget >= 55 && distToTarget <= 175) {
    pet.lastAbilityAt = now;
    pet.x = tx - Math.cos(ang) * 26;
    pet.y = ty - Math.sin(ang) * 26;
    const chargeDmg = Math.round(pCfg.damage * 1.35 * 10) / 10;
    room.broadcast({ type: "spell_fx", x: Math.round(tx), y: Math.round(ty), radius: 34, color: "#fbbf24", label: "CHARGE!" });
    if (targetKind === "player") sendPetHitToPlayer(room, pm, pet, targetObj, chargeDmg, "physical", inDuel, now);
    else applyPetDamageToTarget(room, pm, sock, pet, targetKind, targetObj, chargeDmg, "physical", now);
    return true;
  }

  // Ranged Elemental Shots (Ruin Archer, Frost Mage, Hex Caster, Flame Cultist)
  if (abilities.includes("crystal_shot") || abilities.includes("ice_bolt") || abilities.includes("dark_bolt") || abilities.includes("fire_bolt")) {
    pet.lastAbilityAt = now;
    const kind = abilities.includes("ice_bolt") ? "water_bolt" : abilities.includes("fire_bolt") ? "fire_bolt" : abilities.includes("dark_bolt") ? "arcane_bolt" : "arrow";
    const dmg = Math.round(pCfg.damage * 1.25 * 10) / 10;
    room.broadcast({ type: "projectile", ownerId: `pet:${pet.id}`, inDuel, kind, x: pet.x, y: pet.y, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340, angle: ang, damage: 0, damageType: "magical", radius: 6, maxDist: Math.min(260, distToTarget + 18) });
    if (targetKind === "player") sendPetHitToPlayer(room, pm, pet, targetObj, dmg, "magical", inDuel, now);
    else applyPetDamageToTarget(room, pm, sock, pet, targetKind, targetObj, dmg, "magical", now);
    return true;
  }

  return false;
}

function sendPetHitToPlayer(room, pm, pet, targetPlayerObj, dmg, damageType, inDuel, now) {
  const tMeta = targetPlayerObj.meta;
  if (!inDuel) tMeta.combatUntil = now + COMBAT_TAG_MS;
  tMeta.lastAttackerId = pm.clientId;
  tMeta.lastAttackerName = `${pm.username}'s ${pet.label}`;
  tMeta.lastAttackerAt = now;
  const hitId = `pet_${pet.id}_${now}_${room.nextId()}`;
  try {
    targetPlayerObj.sock.send(JSON.stringify({
      type: "hit",
      hitId,
      attackerId: pm.clientId,
      attackerName: `${pm.username}'s ${pet.label}`,
      targetId: tMeta.clientId,
      amount: dmg,
      damageType,
      inDuel,
      t: now,
    }));
  } catch {}
}

function applyPetDamageToTarget(room, pm, sock, pet, targetKind, targetObj, dmg, damageType, now) {
  if (targetKind === "guardian" && room.bossManager) {
    room.bossManager.damageGuardian(targetObj.id, pm, sock, dmg, damageType, now);
    return;
  }
  if (targetKind === "mob" && targetObj.alive) {
    targetObj.hp = Math.max(0, Math.round((targetObj.hp - dmg) * 10) / 10);
    targetObj.aggro = true;
    targetObj.lastHitById = pm.clientId;
    targetObj.lastHitByPetId = pet.id;
    targetObj.lastHitAt = now;
    targetObj.alertUntil = now + 10000;
    room.broadcast({ type: "mob_damaged", mobId: targetObj.id, attackerId: pm.clientId, amount: dmg, hp: targetObj.hp, damageType });
    if (targetObj.hp <= 0) {
      const mCfg = MOB_TYPES[targetObj.typeKey] || MOB_TYPES.slime_E;
      targetObj.alive = false;
      targetObj.vx = 0;
      targetObj.vy = 0;
      targetObj.aggro = false;
      targetObj.respawnAt = now + MOB_RESPAWN_MS;
      room.broadcast({ type: "mob_killed", mobId: targetObj.id, killerId: pm.clientId });
      room.onMobKilled(targetObj, pm, sock, now);
      room.tryTameMob(pm, sock, targetObj, mCfg, now);
      room.spawnCoin(targetObj.x, targetObj.y, mCfg.coinDrop);
      room.grantXpToMeta(pm, mCfg.xpReward, sock);
      ensureQuestSlot(pm, now);
      if (pm.activeQuest) {
        const qd = QUEST_DEFS[pm.activeQuest.id];
        if (qd && qd.targetType === targetObj.typeKey && pm.activeQuest.progress < qd.targetCount) {
          pm.activeQuest.progress += 1;
          room.sendQuestSync(sock, pm, now);
        }
      }
      try { sock.send(JSON.stringify({ type: "mob_kill_reward", mobId: targetObj.id, xpGained: mCfg.xpReward })); } catch {}
      room.sendInvSync(sock, pm);
      pm.petTarget = null;
    }
  }
}

export function tickAllPlayerPets(room, dt, now) {
  const petsOwnersSnap = [];

  for (const [sock, pm] of room.sessions.entries()) {
    if (pm.isDead || pm.classId !== "tamer" || !Array.isArray(pm.pets) || pm.pets.length === 0) continue;

    const ownerX = pm.x + 16;
    const ownerY = pm.y + 20;
    const inDuel = room.isActiveDuelist(pm.clientId);
    const inSafe = !inDuel && isPointInSafeZone(ownerX, ownerY, 0);

    if (inSafe || (pm.petTarget && now - (pm.petTargetAt || 0) > PET_TARGET_TIMEOUT_MS)) {
      pm.petTarget = null;
    }

    let targetKind = "";
    let targetObj = null;

    if (pm.petTarget && !inSafe) {
      if (!inDuel && pm.petTarget.kind === "mob") {
        const tm = room.mobs.get(pm.petTarget.id);
        if (tm && tm.alive && tm.spawnEpoch === pm.petTarget.epoch && !isPointInSafeZone(tm.x, tm.y, 0) && Math.hypot(tm.x - ownerX, tm.y - ownerY) <= 580) {
          targetKind = "mob";
          targetObj = tm;
        } else pm.petTarget = null;
      } else if (!inDuel && pm.petTarget.kind === "guardian" && room.bossManager) {
        const g = room.bossManager.guardians.get(pm.petTarget.id);
        if (g && g.alive && Math.hypot(g.x - ownerX, g.y - ownerY) <= 680) {
          targetKind = "guardian";
          targetObj = g;
        } else pm.petTarget = null;
      } else if (pm.petTarget.kind === "player") {
        const tp = room.findByClientId(pm.petTarget.id);
        const duelOk = inDuel && tp && room.isDuelOpponent(pm.clientId, tp.meta.clientId);
        const openOk = !inDuel && tp && !tp.meta.isDead && now - tp.meta.joinedAt >= SPAWN_SHIELD_MS && !isPointInSafeZone(tp.meta.x + 16, tp.meta.y + 20, 0);
        if (tp && !tp.meta.isDead && (duelOk || openOk) && Math.hypot(tp.meta.x + 16 - ownerX, tp.meta.y + 20 - ownerY) <= 580) {
          targetKind = "player";
          targetObj = tp;
        } else pm.petTarget = null;
      }
    }

    let syncNeeded = false;
    const activeVisiblePets = [];

    for (let i = pm.pets.length - 1; i >= 0; i -= 1) {
      const pet = pm.pets[i];
      if (!pet.summoned) continue;
      const pCfg = MOB_TYPES[pet.typeKey] || MOB_TYPES.slime_E;

      // Recall flow: pet sprints directly to owner, then gets stored when it arrives!
      if (pet.recalling) {
        const dOwner = Math.hypot(ownerX - pet.x, ownerY - pet.y);
        if (dOwner <= 30 || dOwner > 900) {
          pet.summoned = false;
          pet.recalling = false;
          pet.vx = 0;
          pet.vy = 0;
          syncNeeded = true;
          try { sock.send(JSON.stringify({ type: "pet_status", message: `${pet.label} returned & stored!` })); } catch {}
          continue;
        }
        movePetWithAvoidance(pet, ownerX - pet.x, ownerY - pet.y, 290, dt, 8, true, inDuel);
        activeVisiblePets.push(room.serializePet(pet));
        continue;
      }

      if (inSafe && pet.hp < pet.maxHp && now - (pet.lastHealAt || 0) >= 1000) {
        pet.lastHealAt = now;
        pet.hp = Math.min(pet.maxHp, Math.round((pet.hp + pet.maxHp * 0.1) * 10) / 10);
        syncNeeded = true;
      }

      if (targetObj) {
        const tx = targetKind === "player" ? targetObj.meta.x + 16 : targetObj.x;
        const ty = targetKind === "player" ? targetObj.meta.y + 20 : targetObj.y;
        const isRangedPet = Boolean(pCfg.isWitch || pCfg.ranged);
        const surroundAng = (i / Math.max(1, pm.pets.length)) * Math.PI * 2;
        const standOff = isRangedPet ? 140 : 28;
        const goalX = tx + Math.cos(surroundAng) * standOff;
        const goalY = ty + Math.sin(surroundAng) * standOff;
        const distToTarget = Math.hypot(tx - pet.x, ty - pet.y);
        const chaseSpeed = Math.max(125, pCfg.speed * 1.9);
        const atkRange = isRangedPet ? 215 : Math.max(46, pCfg.attackRange + 12);
        const atkCd = Math.max(850, Math.round(pCfg.attackCooldownMs * 0.85));

        if (distToTarget > (isRangedPet ? 155 : 32)) {
          movePetWithAvoidance(pet, goalX - pet.x, goalY - pet.y, chaseSpeed, dt, Math.max(10, pCfg.radius - 3), inDuel, inDuel);
        } else {
          pet.vx = 0;
          pet.vy = 0;
        }

        // First try the mob's signature ability; otherwise basic attack
        const usedAbility = triggerPetAbility(room, pm, sock, pet, pCfg, targetKind, targetObj, distToTarget, inDuel, now);
        if (!usedAbility && distToTarget <= atkRange && now - (pet.lastAtkAt || 0) >= atkCd) {
          pet.lastAtkAt = now;
          const pdmg = Math.max(2, pCfg.damage);
          if (!inDuel) pm.combatUntil = now + COMBAT_TAG_MS;
          if (isRangedPet) {
            const ang = Math.atan2(ty - pet.y, tx - pet.x);
            room.broadcast({ type: "projectile", ownerId: `pet:${pet.id}`, inDuel, kind: pCfg.projKind || "witch_bolt", x: pet.x, y: pet.y, vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320, angle: ang, damage: 0, damageType: "magical", radius: 6, maxDist: Math.min(230, distToTarget + 14) });
          }
          if (targetKind === "player") sendPetHitToPlayer(room, pm, pet, targetObj, pdmg, isRangedPet ? "magical" : "physical", inDuel, now);
          else applyPetDamageToTarget(room, pm, sock, pet, targetKind, targetObj, pdmg, isRangedPet ? "magical" : "physical", now);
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
          movePetWithAvoidance(pet, fx - pet.x, fy - pet.y, Math.max(150, Math.min(280, dFollow * 4.5)), dt, 8, true, inDuel);
        } else {
          pet.vx = 0; pet.vy = 0;
        }
      }

      activeVisiblePets.push(room.serializePet(pet));
    }

    if (syncNeeded) {
      room.sendInvSync(sock, pm);
      room.broadcast({ type: "state", ...room.buildPlayerPayload(pm, now) }, sock);
    }
    if (activeVisiblePets.length > 0) {
      petsOwnersSnap.push({ ownerId: pm.clientId, ownerName: pm.username, pets: activeVisiblePets });
    }
  }

  return petsOwnersSnap;
}
