import { REGIONS } from '../worldConfig.js';

const ARENA = REGIONS.shattered_highlands.arena;

function clampArena(x, y) {
  return {
    x: Math.max(ARENA.x + 56, Math.min(ARENA.x + ARENA.w - 56, x)),
    y: Math.max(ARENA.y + 56, Math.min(ARENA.y + ARENA.h - 56, y)),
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

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function createStoneGolemBoss() {
  return {
    id: 'guardian_stone_golem',
    regionId: 'shattered_highlands',
    name: 'Corrupted Stone Golem',
    themeColor: '#f97316',
    homeX: ARENA.spawnX,
    homeY: ARENA.spawnY,
    x: ARENA.spawnX,
    y: ARENA.spawnY,
    hp: 950,
    maxHp: 950,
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
    meleeCd: 1.6,
    slamCd: 5.0,
    boulderCd: 7.5,
    armorCycleCd: 13.0,
    armorStateTimer: 0,
    boulderWaveLeft: 0,
    boulderWaveTick: 0,
  };
}

export function tickStoneGolem(g, dt, insidePlayers, wb, hooks) {
  const { target, dist } = pickNearest(g, insidePlayers);
  if (!target) return;

  const hpRatio = g.hp / g.maxHp;
  if (hpRatio <= 0.45 && !g.enraged) {
    g.enraged = true;
    g.phase = 2;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 150,
      color: '#a855f7',
      label: 'GOLEM CORE OVERDRIVE!',
    });
  }

  const speedMult = g.enraged ? 1.28 : 1.0;
  const tx = target.x + 16;
  const ty = target.y + 20;
  g.facingAngle = Math.atan2(ty - g.y, tx - g.x);

  // Cooldowns
  g.meleeCd = Math.max(0, g.meleeCd - dt);
  g.slamCd = Math.max(0, g.slamCd - dt);
  g.boulderCd = Math.max(0, g.boulderCd - dt);
  g.armorCycleCd = Math.max(0, g.armorCycleCd - dt);

  // 1. Stone Skin -> Shockwave Nova -> Overheated Core Exposed vulnerability window
  if (g.stoneSkin) {
    g.armorStateTimer -= dt;
    if (g.armorStateTimer <= 0) {
      g.stoneSkin = false;
      g.coreExposed = true;
      g.armorStateTimer = 5.5;
      g.animState = 'stunned';
      g.animTimer = 5.5;
      // Release overloaded shockwave ring as Stone Skin shatters
      wb.telegraphs.push({
        id: `sg_nova_${Date.now()}`,
        ownerId: g.id,
        shape: 'circle',
        x: g.x,
        y: g.y,
        radius: 185,
        color: '#a855f7',
        timer: 1.05,
        duration: 1.05,
        onDetonate: (players, h) => {
          h.broadcast({ type: 'spell_fx', x: g.x, y: g.y, radius: 185, color: '#a855f7', label: 'CORE OVERLOAD — PUNISH NOW!' });
          for (const p of players) {
            if (Math.hypot(p.x + 16 - g.x, p.y + 20 - g.y) <= 185) {
              h.damagePlayer(p, 24, 'magical', g.name, g.id);
            }
          }
        },
      });
    }
  } else if (g.coreExposed) {
    g.armorStateTimer -= dt;
    if (g.armorStateTimer <= 0) {
      g.coreExposed = false;
      g.animState = 'idle';
      g.armorCycleCd = g.enraged ? 11.5 : 15.0;
    }
  } else if (g.armorCycleCd <= 0 && hpRatio < 0.85) {
    g.stoneSkin = true;
    g.armorStateTimer = 5.5;
    g.animState = 'charge';
    g.animTimer = 5.5;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 95,
      color: '#94a3b8',
      label: 'STONE SKIN (-65% DMG)!',
    });
  }

  // Movement (pauses briefly during slam windup or core exposure)
  if (!g.coreExposed && g.animState !== 'slam' && dist > 62) {
    const moveSpeed = (g.stoneSkin ? 42 : 66) * speedMult;
    const next = clampArena(
      g.x + Math.cos(g.facingAngle) * moveSpeed * dt,
      g.y + Math.sin(g.facingAngle) * moveSpeed * dt
    );
    g.x = next.x;
    g.y = next.y;
  }

  if (g.coreExposed) return;

  // 2. Telegraphed Crushing Fist Cleave (Close Range Cone)
  if (g.meleeCd <= 0 && dist <= 130) {
    g.meleeCd = g.enraged ? 2.1 : 2.8;
    g.animState = 'attack';
    g.animTimer = 0.75;
    const ang = g.facingAngle;
    const ox = g.x;
    const oy = g.y;
    wb.telegraphs.push({
      id: `sg_cleave_${Date.now()}`,
      ownerId: g.id,
      shape: 'cone',
      x: ox,
      y: oy,
      radius: 138,
      angle: ang,
      spread: 1.15,
      color: '#f97316',
      timer: 0.75,
      duration: 0.75,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: ox + Math.cos(ang) * 70, y: oy + Math.sin(ang) * 70, radius: 68, color: '#f97316' });
        for (const p of players) {
          const px = p.x + 16;
          const py = p.y + 20;
          const d = Math.hypot(px - ox, py - oy);
          if (d <= 138 && angleDiff(Math.atan2(py - oy, px - ox), ang) <= 0.62) {
            h.damagePlayer(p, g.enraged ? 22 : 17, 'physical', g.name, g.id);
          }
        }
      },
    });
  }

  // 3. Double Tectonic Quake (Inner Slam Circle -> Outer Expanding Ring!)
  if (g.slamCd <= 0) {
    g.slamCd = g.enraged ? 5.6 : 7.4;
    g.animState = 'slam';
    g.animTimer = 1.2;
    const sx = g.x;
    const sy = g.y;

    // Wave 1: Inner Impact Circle
    wb.telegraphs.push({
      id: `sg_slam_in_${Date.now()}`,
      ownerId: g.id,
      shape: 'circle',
      x: sx,
      y: sy,
      radius: 145,
      color: '#ef4444',
      timer: 1.1,
      duration: 1.1,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: sx, y: sy, radius: 145, color: '#f97316', label: 'SEISMIC SLAM!' });
        for (const p of players) {
          if (Math.hypot(p.x + 16 - sx, p.y + 20 - sy) <= 145) {
            h.damagePlayer(p, g.enraged ? 26 : 20, 'physical', g.name, g.id);
          }
        }
        // Wave 2: Outer Expanding Quake Ring (dodge INTO the center to stay safe!)
        wb.telegraphs.push({
          id: `sg_slam_out_${Date.now()}`,
          ownerId: g.id,
          shape: 'ring',
          x: sx,
          y: sy,
          innerRadius: 135,
          radius: 285,
          color: '#fb923c',
          timer: 1.05,
          duration: 1.05,
          onDetonate: (pl2, h2) => {
            h2.broadcast({ type: 'spell_fx', x: sx, y: sy, radius: 280, color: '#fb923c' });
            for (const p of pl2) {
              const d = Math.hypot(p.x + 16 - sx, p.y + 20 - sy);
              if (d >= 130 && d <= 285) {
                h2.damagePlayer(p, g.enraged ? 24 : 18, 'physical', g.name, g.id);
              }
            }
          },
        });
      },
    });
  }

  // 4. Staggered Falling Crystal Boulder Salvo + Amethyst Shard Fan
  if (g.boulderCd <= 0) {
    g.boulderCd = g.enraged ? 6.2 : 8.5;
    g.boulderWaveLeft = g.enraged ? 4 : 3;
    g.boulderWaveTick = 0;

    // Also fire a 5-way crystal shard spread toward target
    const baseAng = g.facingAngle;
    for (let i = -2; i <= 2; i += 1) {
      const a = baseAng + i * 0.24;
      hooks.spawnBossProjectile?.({
        ownerId: `mob:${g.id}`,
        kind: 'fire_bolt',
        x: g.x + Math.cos(a) * 32,
        y: g.y + Math.sin(a) * 32,
        vx: Math.cos(a) * 265,
        vy: Math.sin(a) * 265,
        angle: a,
        damage: g.enraged ? 15 : 12,
        damageType: 'magical',
        radius: 8,
        maxDist: 520,
      });
    }
  }

  if (g.boulderWaveLeft > 0) {
    g.boulderWaveTick -= dt;
    if (g.boulderWaveTick <= 0) {
      g.boulderWaveLeft -= 1;
      g.boulderWaveTick = 0.55;
      for (const p of insidePlayers) {
        const bx = Math.max(ARENA.x + 40, Math.min(ARENA.x + ARENA.w - 40, p.x + 16 + (Math.random() - 0.5) * 65));
        const by = Math.max(ARENA.y + 40, Math.min(ARENA.y + ARENA.h - 40, p.y + 20 + (Math.random() - 0.5) * 65));
        wb.telegraphs.push({
          id: `sg_rock_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          ownerId: g.id,
          shape: 'circle',
          x: bx,
          y: by,
          radius: 56,
          color: '#f97316',
          timer: 1.0,
          duration: 1.0,
          onDetonate: (players, h) => {
            h.broadcast({ type: 'spell_fx', x: bx, y: by, radius: 56, color: '#f97316' });
            for (const pl of players) {
              if (Math.hypot(pl.x + 16 - bx, pl.y + 20 - by) <= 56) {
                h.damagePlayer(pl, 16, 'physical', 'Falling Crystal Boulder', g.id);
              }
            }
          },
        });
      }
    }
  }
}
