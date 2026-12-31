import { REGIONS } from '../worldConfig.js';

const ARENA = REGIONS.ashen_wastes.arena;

function clampArena(x, y) {
  return {
    x: Math.max(ARENA.x + 80, Math.min(ARENA.x + ARENA.w - 80, x)),
    y: Math.max(ARENA.y + 80, Math.min(ARENA.y + ARENA.h - 80, y)),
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

export function createMarshDevourerBoss() {
  return {
    id: 'guardian_marsh_devourer',
    regionId: 'ashen_wastes',
    name: 'Marsh Devourer',
    themeColor: '#ef4444',
    homeX: ARENA.spawnX,
    homeY: ARENA.spawnY,
    x: ARENA.spawnX,
    y: ARENA.spawnY,
    hp: 2650,
    maxHp: 2650,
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
    chompCd: 1.9,
    leapSlamCd: 5.5,
    fissureCd: 7.2,
    meteorCd: 8.5,
    devourCd: 11.5,
    impSummonCd: 15.0,
    meteorWavesLeft: 0,
    meteorTick: 0,
  };
}

export function tickMarshDevourer(g, dt, insidePlayers, wb, hooks) {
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
      radius: 230,
      color: '#ef4444',
      label: 'VOLCANIC DEVOURER ENRAGED!',
    });
  }

  const tx = target.x + 16;
  const ty = target.y + 20;
  g.facingAngle = Math.atan2(ty - g.y, tx - g.x);

  g.chompCd = Math.max(0, g.chompCd - dt);
  g.leapSlamCd = Math.max(0, g.leapSlamCd - dt);
  g.fissureCd = Math.max(0, g.fissureCd - dt);
  g.meteorCd = Math.max(0, g.meteorCd - dt);
  g.devourCd = Math.max(0, g.devourCd - dt);
  g.impSummonCd = Math.max(0, g.impSummonCd - dt);

  // Relentless Stalking Movement
  if (g.animState !== 'slam' && g.animState !== 'cast' && dist > 72) {
    const spd = g.enraged ? 114 : 84;
    const next = clampArena(
      g.x + Math.cos(g.facingAngle) * spd * dt,
      g.y + Math.sin(g.facingAngle) * spd * dt
    );
    g.x = next.x;
    g.y = next.y;
  }

  // 1. Abyssal Maw Chomp (Heavy Melee + Life-Drain Heal on Hit)
  if (g.chompCd <= 0 && dist <= 92) {
    g.chompCd = g.enraged ? 1.55 : 2.1;
    g.animState = 'attack';
    g.animTimer = 0.45;
    hooks.damagePlayer(target, g.enraged ? 30 : 23, 'physical', g.name, g.id);
    g.hp = Math.min(g.maxHp, g.hp + 25);
    hooks.broadcast({ type: 'spell_fx', x: g.x, y: g.y - 26, radius: 42, color: '#ef4444', label: '+25 HP DRAIN' });
  }

  // 2. Magma Leap Slam (Leaps onto target's position -> Crater Blast + Expanding Fire Ring!)
  if (g.leapSlamCd <= 0) {
    g.leapSlamCd = g.enraged ? 5.2 : 7.0;
    g.animState = 'slam';
    g.animTimer = 1.15;
    const land = clampArena(tx, ty);

    wb.telegraphs.push({
      id: `md_leap_${Date.now()}`,
      ownerId: g.id,
      shape: 'circle',
      x: land.x,
      y: land.y,
      radius: 155,
      color: '#ef4444',
      timer: 1.05,
      duration: 1.05,
      onDetonate: (players, h) => {
        g.x = land.x;
        g.y = land.y;
        h.broadcast({ type: 'spell_fx', x: land.x, y: land.y, radius: 165, color: '#f97316', label: 'CALDERA CRASH!' });
        for (const p of players) {
          if (Math.hypot(p.x + 16 - land.x, p.y + 20 - land.y) <= 155) {
            h.damagePlayer(p, g.enraged ? 36 : 28, 'physical', g.name, g.id);
          }
        }
        // Scatter 10 molten fireballs radially on landing
        for (let i = 0; i < 10; i += 1) {
          const a = (i / 10) * Math.PI * 2;
          h.spawnBossProjectile?.({
            ownerId: `mob:${g.id}`,
            kind: 'fire_bolt',
            x: land.x + Math.cos(a) * 32,
            y: land.y + Math.sin(a) * 32,
            vx: Math.cos(a) * 285,
            vy: Math.sin(a) * 285,
            angle: a,
            damage: 18,
            damageType: 'magical',
            radius: 9,
            maxDist: 560,
          });
        }
      },
    });
  }

  // 3. Volcanic Tectonic Fissures (4-Way or 8-Way Cross Magma Lines)
  if (g.fissureCd <= 0) {
    g.fissureCd = g.enraged ? 6.2 : 8.4;
    g.animState = 'cast';
    g.animTimer = 1.15;
    const ox = g.x;
    const oy = g.y;
    const rays = g.enraged ? 8 : 4;
    const base = g.facingAngle;

    for (let r = 0; r < rays; r += 1) {
      const a = base + (r / rays) * Math.PI * 2;
      const len = 540;
      const ex = ox + Math.cos(a) * len;
      const ey = oy + Math.sin(a) * len;
      wb.telegraphs.push({
        id: `md_fis_${Date.now()}_${r}`,
        ownerId: g.id,
        shape: 'line',
        x: ox,
        y: oy,
        angle: a,
        length: len,
        width: 58,
        color: '#f97316',
        timer: 1.1,
        duration: 1.1,
        onDetonate: (players, h) => {
          if (r === 0) {
            h.broadcast({ type: 'spell_fx', x: ox, y: oy, radius: 150, color: '#ef4444', label: 'MAGMA RIFT ERUPTION!' });
          }
          for (const p of players) {
            if (pointToSegDist(p.x + 16, p.y + 20, ox, oy, ex, ey) <= 32) {
              h.damagePlayer(p, g.enraged ? 30 : 24, 'magical', 'Volcanic Fissure', g.id);
            }
          }
        },
      });
    }
  }

  // 4. Devouring Maw Nova (Massive Ring + Pull-In Threat)
  if (g.devourCd <= 0) {
    g.devourCd = g.enraged ? 9.5 : 13.0;
    g.animState = 'roar';
    g.animTimer = 1.4;
    const cx = g.x;
    const cy = g.y;
    hooks.broadcast({ type: 'spell_fx', x: cx, y: cy, radius: 220, color: '#dc2626', label: 'ABYSSAL DEVOUR — GET BACK!' });

    wb.telegraphs.push({
      id: `md_devour_${Date.now()}`,
      ownerId: g.id,
      shape: 'circle',
      x: cx,
      y: cy,
      radius: 230,
      color: '#dc2626',
      timer: 1.35,
      duration: 1.35,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: cx, y: cy, radius: 235, color: '#ef4444', label: 'DEVOURER MAW!' });
        for (const p of players) {
          if (Math.hypot(p.x + 16 - cx, p.y + 20 - cy) <= 230) {
            h.damagePlayer(p, g.enraged ? 40 : 32, 'physical', g.name, g.id);
            g.hp = Math.min(g.maxHp, g.hp + 45);
          }
        }
      },
    });
  }

  // 5. Rolling Caldera Meteor Barrage
  if (g.meteorCd <= 0) {
    g.meteorCd = g.enraged ? 7.5 : 10.2;
    g.meteorWavesLeft = g.enraged ? 5 : 3;
    g.meteorTick = 0;
  }

  if (g.meteorWavesLeft > 0) {
    g.meteorTick -= dt;
    if (g.meteorTick <= 0) {
      g.meteorWavesLeft -= 1;
      g.meteorTick = 0.5;
      for (const p of insidePlayers) {
        const mx = Math.max(ARENA.x + 60, Math.min(ARENA.x + ARENA.w - 60, p.x + 16 + (Math.random() - 0.5) * 90));
        const my = Math.max(ARENA.y + 60, Math.min(ARENA.y + ARENA.h - 60, p.y + 20 + (Math.random() - 0.5) * 90));
        wb.telegraphs.push({
          id: `md_met_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          ownerId: g.id,
          shape: 'circle',
          x: mx,
          y: my,
          radius: 74,
          color: '#fb923c',
          timer: 0.95,
          duration: 0.95,
          onDetonate: (players, h) => {
            h.broadcast({ type: 'spell_fx', x: mx, y: my, radius: 74, color: '#f97316' });
            for (const pl of players) {
              if (Math.hypot(pl.x + 16 - mx, pl.y + 20 - my) <= 74) {
                h.damagePlayer(pl, 24, 'magical', 'Volcanic Meteor', g.id);
              }
            }
          },
        });
      }
    }
  }

  // 6. Cinder Imp Adds below 60% HP
  if (hpRatio <= 0.6 && g.impSummonCd <= 0) {
    g.impSummonCd = 18.0;
    for (let i = 0; i < 2; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = clampArena(g.x + Math.cos(a) * 180, g.y + Math.sin(a) * 180);
      hooks.spawnTempMob?.('cinder_imp', sp.x, sp.y, 'ashen_wastes');
    }
  }
}
