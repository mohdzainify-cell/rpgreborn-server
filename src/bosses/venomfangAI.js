import { REGIONS } from '../worldConfig.js';

const ARENA = REGIONS.venomwood.arena;

function clampArena(x, y) {
  return {
    x: Math.max(ARENA.x + 60, Math.min(ARENA.x + ARENA.w - 60, x)),
    y: Math.max(ARENA.y + 60, Math.min(ARENA.y + ARENA.h - 60, y)),
  };
}

function pickNearest(g, players) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x + 16 - g.x, p.y + 20 - g.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { target: best, dist: bestD };
}

function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function createVenomfangBoss() {
  return {
    id: 'guardian_venomfang',
    regionId: 'venomwood',
    name: 'Venomfang Spider',
    themeColor: '#22c55e',
    homeX: ARENA.spawnX,
    homeY: ARENA.spawnY,
    x: ARENA.spawnX,
    y: ARENA.spawnY,
    hp: 1350,
    maxHp: 1350,
    alive: true,
    sealed: true,
    state: 'dormant',
    entranceProgress: 0,
    lockTimer: 0,
    arenaLocked: false,
    phase: 1,
    animState: 'idle',
    animTimer: 0,
    facingAngle: 0,
    stoneSkin: false,
    coreExposed: false,
    shieldUp: false,
    enraged: false,
    clones: [],
    respawnTimer: 0,
    damageContributors: new Set(),

    // AI timers
    lungeCd: 4.0,
    webTrapCd: 6.5,
    acidConeCd: 5.5,
    broodCd: 12.0,
    biteCd: 1.4,
    strafeSign: 1,
    strafeSwitchCd: 2.5,
    pendingDash: null,
  };
}

export function tickVenomfang(g, dt, insidePlayers, wb, hooks) {
  const { target, dist } = pickNearest(g, insidePlayers);
  if (!target) return;

  const hpRatio = g.hp / g.maxHp;
  if (hpRatio <= 0.35 && !g.enraged) {
    g.enraged = true;
    g.phase = 2;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 170,
      color: '#a855f7',
      label: 'VENOMFANG FRENZY!',
    });
  }

  // Handle active high-speed dash movement
  if (g.pendingDash) {
    g.pendingDash.time -= dt;
    const step = clampArena(g.x + g.pendingDash.vx * dt, g.y + g.pendingDash.vy * dt);
    g.x = step.x;
    g.y = step.y;
    if (g.pendingDash.time <= 0) {
      g.pendingDash = null;
      g.animState = 'idle';
    }
    return;
  }

  const tx = target.x + 16;
  const ty = target.y + 20;
  g.facingAngle = Math.atan2(ty - g.y, tx - g.x);

  g.lungeCd = Math.max(0, g.lungeCd - dt);
  g.webTrapCd = Math.max(0, g.webTrapCd - dt);
  g.acidConeCd = Math.max(0, g.acidConeCd - dt);
  g.broodCd = Math.max(0, g.broodCd - dt);
  g.biteCd = Math.max(0, g.biteCd - dt);
  g.strafeSwitchCd -= dt;
  if (g.strafeSwitchCd <= 0) {
    g.strafeSwitchCd = 2.2 + Math.random() * 1.4;
    g.strafeSign *= -1;
  }

  // Skittering predator movement (circles target erratically)
  if (g.animState !== 'charge' && g.animState !== 'cast') {
    const skitterSpeed = g.enraged ? 132 : 102;
    const moveAng = dist > 150 ? g.facingAngle : g.facingAngle + g.strafeSign * 1.05;
    const next = clampArena(
      g.x + Math.cos(moveAng) * skitterSpeed * dt,
      g.y + Math.sin(moveAng) * skitterSpeed * dt
    );
    g.x = next.x;
    g.y = next.y;
  }

  // 1. Quick Venom Fang Bite (Melee)
  if (g.biteCd <= 0 && dist <= 72) {
    g.biteCd = g.enraged ? 1.15 : 1.55;
    g.animState = 'attack';
    g.animTimer = 0.35;
    hooks.damagePlayer(target, g.enraged ? 18 : 14, 'physical', g.name, g.id);
    hooks.poisonPlayer(target, g.enraged ? 5 : 3, 5);
  }

  // 2. Telegraphed Predator Pounce Lunge (Long Line Telegraph)
  if (g.lungeCd <= 0 && dist >= 100) {
    g.lungeCd = g.enraged ? 4.4 : 6.2;
    g.animState = 'charge';
    g.animTimer = 0.9;
    const startX = g.x;
    const startY = g.y;
    const ang = g.facingAngle;
    const lungeLen = Math.min(390, Math.max(240, dist + 90));
    const endPos = clampArena(startX + Math.cos(ang) * lungeLen, startY + Math.sin(ang) * lungeLen);

    wb.telegraphs.push({
      id: `vf_lunge_${Date.now()}`,
      ownerId: g.id,
      shape: 'line',
      x: startX,
      y: startY,
      angle: ang,
      length: Math.hypot(endPos.x - startX, endPos.y - startY),
      width: 68,
      color: '#22c55e',
      timer: 0.85,
      duration: 0.85,
      onDetonate: (players, h) => {
        const dashDur = 0.28;
        g.pendingDash = {
          vx: (endPos.x - g.x) / dashDur,
          vy: (endPos.y - g.y) / dashDur,
          time: dashDur,
        };
        g.animState = 'dash';
        g.animTimer = dashDur;
        h.broadcast({ type: 'spell_fx', x: endPos.x, y: endPos.y, radius: 72, color: '#22c55e', label: 'VENOM POUNCE!' });
        for (const p of players) {
          if (pointToSegDist(p.x + 16, p.y + 20, startX, startY, endPos.x, endPos.y) <= 44) {
            h.damagePlayer(p, g.enraged ? 28 : 22, 'physical', g.name, g.id);
            h.poisonPlayer(p, 5, 6);
          }
        }
      },
    });
  }

  // 3. Acid Venom Spray Cone (Wide 75° Cone + Poison Bolts)
  if (g.acidConeCd <= 0) {
    g.acidConeCd = g.enraged ? 5.0 : 6.8;
    g.animState = 'cast';
    g.animTimer = 0.9;
    const ox = g.x;
    const oy = g.y;
    const ang = g.facingAngle;

    wb.telegraphs.push({
      id: `vf_cone_${Date.now()}`,
      ownerId: g.id,
      shape: 'cone',
      x: ox,
      y: oy,
      radius: 255,
      angle: ang,
      spread: 1.3,
      color: '#a3e635',
      timer: 0.95,
      duration: 0.95,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: ox + Math.cos(ang) * 120, y: oy + Math.sin(ang) * 120, radius: 95, color: '#84cc16', label: 'ACID SPRAY!' });
        for (let i = -3; i <= 3; i += 1) {
          const a = ang + i * 0.19;
          h.spawnBossProjectile?.({
            ownerId: `mob:${g.id}`,
            kind: 'witch_poison',
            x: ox + Math.cos(a) * 28,
            y: oy + Math.sin(a) * 28,
            vx: Math.cos(a) * 310,
            vy: Math.sin(a) * 310,
            angle: a,
            damage: 13,
            damageType: 'magical',
            radius: 8,
            maxDist: 360,
          });
        }
        for (const p of players) {
          const px = p.x + 16;
          const py = p.y + 20;
          const d = Math.hypot(px - ox, py - oy);
          if (d <= 255 && angleDiff(Math.atan2(py - oy, px - ox), ang) <= 0.68) {
            h.damagePlayer(p, 19, 'magical', 'Venomfang Acid', g.id);
            h.poisonPlayer(p, 5, 6);
          }
        }
      },
    });
  }

  // 4. Sticky Silk Web Snare Volley (Traps players in webs!)
  if (g.webTrapCd <= 0) {
    g.webTrapCd = g.enraged ? 7.2 : 9.4;
    for (const p of insidePlayers) {
      for (let w = 0; w < 2; w += 1) {
        const wx = Math.max(ARENA.x + 50, Math.min(ARENA.x + ARENA.w - 50, p.x + 16 + (w === 0 ? 0 : (Math.random() - 0.5) * 140)));
        const wy = Math.max(ARENA.y + 50, Math.min(ARENA.y + ARENA.h - 50, p.y + 20 + (w === 0 ? 0 : (Math.random() - 0.5) * 140)));
        wb.telegraphs.push({
          id: `vf_web_${Date.now()}_${w}_${Math.random().toString(36).slice(2, 5)}`,
          ownerId: g.id,
          shape: 'circle',
          x: wx,
          y: wy,
          radius: 66,
          color: '#e2e8f0',
          timer: 1.05,
          duration: 1.05,
          onDetonate: (players, h) => {
            h.broadcast({ type: 'spell_fx', x: wx, y: wy, radius: 66, color: '#cbd5e1', label: 'WEB SNARE!' });
            for (const pl of players) {
              if (Math.hypot(pl.x + 16 - wx, pl.y + 20 - wy) <= 66) {
                h.damagePlayer(pl, 12, 'physical', 'Silk Snare', g.id);
                h.webPlayer?.(pl, g.enraged ? 18 : 12);
              }
            }
          },
        });
      }
    }
  }

  // 5. Broodmother Hatchlings Summon (Below 65% HP)
  if (hpRatio <= 0.65 && g.broodCd <= 0) {
    g.broodCd = 16.0;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 120,
      color: '#a855f7',
      label: 'BROOD HATCHLINGS SUMMONED!',
    });
    for (let i = 0; i < 2; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = clampArena(g.x + Math.cos(a) * 110, g.y + Math.sin(a) * 110);
      hooks.spawnTempMob?.('moss_stalker', sp.x, sp.y, 'venomwood');
    }
  }
}
