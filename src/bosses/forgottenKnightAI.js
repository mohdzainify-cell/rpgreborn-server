import { REGIONS } from '../worldConfig.js';

const ARENA = REGIONS.frozen_kingdom.arena;

function clampArena(x, y) {
  return {
    x: Math.max(ARENA.x + 64, Math.min(ARENA.x + ARENA.w - 64, x)),
    y: Math.max(ARENA.y + 64, Math.min(ARENA.y + ARENA.h - 64, y)),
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

export function createForgottenKnightBoss() {
  return {
    id: 'guardian_forgotten_knight',
    regionId: 'frozen_kingdom',
    name: 'Forgotten Knight',
    themeColor: '#38bdf8',
    homeX: ARENA.spawnX,
    homeY: ARENA.spawnY,
    x: ARENA.spawnX,
    y: ARENA.spawnY,
    hp: 2150,
    maxHp: 2150,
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
    cleaveCd: 2.2,
    chargeCd: 5.5,
    snowflakeCd: 7.5,
    fortressCd: 12.0,
    fortressTimer: 0,
    guardSummonCd: 15.0,
    activeDash: null,
  };
}

export function tickForgottenKnight(g, dt, insidePlayers, wb, hooks) {
  const { target, dist } = pickNearest(g, insidePlayers);
  if (!target) return;

  const hpRatio = g.hp / g.maxHp;
  if (hpRatio <= 0.4 && !g.enraged) {
    g.enraged = true;
    g.phase = 2;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 195,
      color: '#38bdf8',
      label: 'OATH OF ETERNAL WINTER — PHASE 2!',
    });
  }

  // Handle active Glacial Lance Charge dash
  if (g.activeDash) {
    g.activeDash.time -= dt;
    const step = clampArena(g.x + g.activeDash.vx * dt, g.y + g.activeDash.vy * dt);
    g.x = step.x;
    g.y = step.y;
    if (g.activeDash.time <= 0) {
      g.activeDash = null;
      g.animState = 'idle';
    }
    return;
  }

  const tx = target.x + 16;
  const ty = target.y + 20;
  g.facingAngle = Math.atan2(ty - g.y, tx - g.x);

  g.cleaveCd = Math.max(0, g.cleaveCd - dt);
  g.chargeCd = Math.max(0, g.chargeCd - dt);
  g.snowflakeCd = Math.max(0, g.snowflakeCd - dt);
  g.fortressCd = Math.max(0, g.fortressCd - dt);
  g.guardSummonCd = Math.max(0, g.guardSummonCd - dt);

  // 1. Iron Fortress Shield Stance (Blocks 75% physical dmg, unleashes Frost Shockwave on finish)
  if (g.shieldUp) {
    g.fortressTimer -= dt;
    if (g.fortressTimer <= 0) {
      g.shieldUp = false;
      g.animState = 'cast';
      g.animTimer = 0.85;
      const sx = g.x;
      const sy = g.y;
      wb.telegraphs.push({
        id: `fk_shatter_${Date.now()}`,
        ownerId: g.id,
        shape: 'ring',
        x: sx,
        y: sy,
        innerRadius: 75,
        radius: 260,
        color: '#bae6fd',
        timer: 0.95,
        duration: 0.95,
        onDetonate: (players, h) => {
          h.broadcast({ type: 'spell_fx', x: sx, y: sy, radius: 250, color: '#38bdf8', label: 'SHIELD SHATTER NOVA!' });
          for (const p of players) {
            const d = Math.hypot(p.x + 16 - sx, p.y + 20 - sy);
            if (d >= 70 && d <= 265) {
              h.damagePlayer(p, g.enraged ? 28 : 22, 'magical', g.name, g.id);
            }
          }
          // Fire 8 radial frost shards
          for (let i = 0; i < 8; i += 1) {
            const a = (i / 8) * Math.PI * 2;
            h.spawnBossProjectile?.({
              ownerId: `mob:${g.id}`,
              kind: 'ice_bolt',
              x: sx + Math.cos(a) * 28,
              y: sy + Math.sin(a) * 28,
              vx: Math.cos(a) * 300,
              vy: Math.sin(a) * 300,
              angle: a,
              damage: 16,
              damageType: 'magical',
              radius: 8,
              maxDist: 560,
            });
          }
        },
      });
    }
  } else if (g.fortressCd <= 0 && hpRatio < 0.85) {
    g.shieldUp = true;
    g.fortressTimer = 4.5;
    g.fortressCd = g.enraged ? 13.0 : 16.5;
    g.animState = 'guard';
    g.animTimer = 4.5;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 100,
      color: '#bae6fd',
      label: 'IRON FORTRESS (-75% PHYS DMG)!',
    });
  }

  // Disciplined Knight March toward target
  if (g.animState !== 'charge' && dist > 68) {
    const moveSpd = g.shieldUp ? 54 : g.enraged ? 106 : 82;
    const next = clampArena(
      g.x + Math.cos(g.facingAngle) * moveSpd * dt,
      g.y + Math.sin(g.facingAngle) * moveSpd * dt
    );
    g.x = next.x;
    g.y = next.y;
  }

  // 2. Frostblade Greatsword Cleave (Wide Frontal Cone + Frost Wave)
  if (g.cleaveCd <= 0 && dist <= 160 && !g.shieldUp) {
    g.cleaveCd = g.enraged ? 2.2 : 3.0;
    g.animState = 'attack';
    g.animTimer = 0.8;
    const ox = g.x;
    const oy = g.y;
    const ang = g.facingAngle;

    wb.telegraphs.push({
      id: `fk_cleave_${Date.now()}`,
      ownerId: g.id,
      shape: 'cone',
      x: ox,
      y: oy,
      radius: 175,
      angle: ang,
      spread: 1.4,
      color: '#38bdf8',
      timer: 0.78,
      duration: 0.78,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: ox + Math.cos(ang) * 90, y: oy + Math.sin(ang) * 90, radius: 85, color: '#7dd3fc', label: 'GLACIAL CLEAVE!' });
        for (let i = -1; i <= 1; i += 1) {
          const a = ang + i * 0.25;
          h.spawnBossProjectile?.({
            ownerId: `mob:${g.id}`,
            kind: 'ice_bolt',
            x: ox + Math.cos(a) * 34,
            y: oy + Math.sin(a) * 34,
            vx: Math.cos(a) * 335,
            vy: Math.sin(a) * 335,
            angle: a,
            damage: 16,
            damageType: 'magical',
            radius: 9,
            maxDist: 440,
          });
        }
        for (const p of players) {
          const px = p.x + 16;
          const py = p.y + 20;
          const d = Math.hypot(px - ox, py - oy);
          if (d <= 175 && angleDiff(Math.atan2(py - oy, px - ox), ang) <= 0.74) {
            h.damagePlayer(p, g.enraged ? 28 : 22, 'physical', g.name, g.id);
          }
        }
      },
    });
  }

  // 3. Glacial Lance Charge (High-Speed Line Dash leaving Cryo Explosions behind)
  if (g.chargeCd <= 0 && !g.shieldUp) {
    g.chargeCd = g.enraged ? 5.2 : 7.0;
    g.animState = 'charge';
    g.animTimer = 0.95;
    const sx = g.x;
    const sy = g.y;
    const ang = g.facingAngle;
    const dashDist = Math.min(470, Math.max(290, dist + 130));
    const endPos = clampArena(sx + Math.cos(ang) * dashDist, sy + Math.sin(ang) * dashDist);

    wb.telegraphs.push({
      id: `fk_charge_${Date.now()}`,
      ownerId: g.id,
      shape: 'line',
      x: sx,
      y: sy,
      angle: ang,
      length: Math.hypot(endPos.x - sx, endPos.y - sy),
      width: 78,
      color: '#7dd3fc',
      timer: 0.92,
      duration: 0.92,
      onDetonate: (players, h) => {
        const dur = 0.3;
        g.activeDash = {
          vx: (endPos.x - g.x) / dur,
          vy: (endPos.y - g.y) / dur,
          time: dur,
        };
        g.animState = 'dash';
        g.animTimer = dur;
        h.broadcast({ type: 'spell_fx', x: endPos.x, y: endPos.y, radius: 95, color: '#38bdf8', label: 'GLACIAL LANCE!' });
        for (const p of players) {
          if (pointToSegDist(p.x + 16, p.y + 20, sx, sy, endPos.x, endPos.y) <= 46) {
            h.damagePlayer(p, g.enraged ? 32 : 25, 'physical', g.name, g.id);
          }
        }
      },
    });
  }

  // 4. 6-Pointed Snowflake Cryo-Lance Star (6 intersecting beams radiating from Knight!)
  if (g.snowflakeCd <= 0) {
    g.snowflakeCd = g.enraged ? 6.8 : 9.4;
    g.animState = 'cast';
    g.animTimer = 1.25;
    const ox = g.x;
    const oy = g.y;
    const baseRot = g.facingAngle;

    for (let arm = 0; arm < 6; arm += 1) {
      const a = baseRot + (arm / 6) * Math.PI * 2;
      const len = 460;
      const ex = ox + Math.cos(a) * len;
      const ey = oy + Math.sin(a) * len;
      wb.telegraphs.push({
        id: `fk_star_${Date.now()}_${arm}`,
        ownerId: g.id,
        shape: 'line',
        x: ox,
        y: oy,
        angle: a,
        length: len,
        width: 48,
        color: '#bae6fd',
        timer: 1.2,
        duration: 1.2,
        onDetonate: (players, h) => {
          if (arm === 0) {
            h.broadcast({ type: 'spell_fx', x: ox, y: oy, radius: 140, color: '#e0f2fe', label: 'SNOWFLAKE CATACLYSM!' });
          }
          for (const p of players) {
            if (pointToSegDist(p.x + 16, p.y + 20, ox, oy, ex, ey) <= 28) {
              h.damagePlayer(p, g.enraged ? 26 : 21, 'magical', 'Glacial Starbeam', g.id);
            }
          }
        },
      });
    }
  }

  // 5. Royal Cryo Guard Reinforcements below 60% HP
  if (hpRatio <= 0.6 && g.guardSummonCd <= 0) {
    g.guardSummonCd = 18.0;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 115,
      color: '#38bdf8',
      label: 'ROYAL FROSTGUARD SUMMONED!',
    });
    const sp1 = clampArena(g.x - 150, g.y);
    const sp2 = clampArena(g.x + 150, g.y);
    hooks.spawnTempMob?.('frostbinder', sp1.x, sp1.y, 'frozen_kingdom');
    hooks.spawnTempMob?.('glacial_wolf', sp2.x, sp2.y, 'frozen_kingdom');
  }
}
