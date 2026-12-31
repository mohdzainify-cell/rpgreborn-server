import { HOLLOW_THRONE } from '../worldConfig.js';

const THRONE = HOLLOW_THRONE.arena;
const MAX_DAIS_RADIUS = THRONE.radius - 75;

function clampToThroneDais(x, y) {
  const dx = x - THRONE.cx;
  const dy = y - THRONE.cy;
  const d = Math.hypot(dx, dy);
  if (d <= MAX_DAIS_RADIUS) return { x, y };
  return {
    x: THRONE.cx + (dx / d) * MAX_DAIS_RADIUS,
    y: THRONE.cy + (dy / d) * MAX_DAIS_RADIUS,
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

const ELEMENTAL_CORES = [
  { id: 'earth', color: '#f97316', proj: 'fire_bolt', label: 'CORE OF EARTH' },
  { id: 'venom', color: '#22c55e', proj: 'witch_poison', label: 'CORE OF VENOM' },
  { id: 'void', color: '#a855f7', proj: 'arcane_bolt', label: 'CORE OF THE VOID' },
  { id: 'frost', color: '#38bdf8', proj: 'ice_bolt', label: 'CORE OF FROST' },
  { id: 'magma', color: '#ef4444', proj: 'primordial_bolt', label: 'CORE OF ASH' },
];

export function createPrimordialKingBoss() {
  return {
    id: 'primordial_king',
    regionId: 'hollow_throne',
    name: 'The Primordial King',
    themeColor: '#f43f5e',
    homeX: THRONE.cx,
    homeY: THRONE.cy,
    x: THRONE.cx,
    y: THRONE.cy,
    hp: 4800,
    maxHp: 4800,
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
    beamStarCd: 6.0,
    eclipseRingCd: 8.5,
    barrageCd: 4.0,
    teleportStrikeCd: 9.0,
    coreIndex: 0,
    spiralAngle: 0,
  };
}

export function tickPrimordialKing(g, dt, insidePlayers, wb, hooks) {
  const { target, dist } = pickNearest(g, insidePlayers);
  if (!target) return;

  const p2 = g.phase >= 2;
  const p3 = g.phase >= 3;
  const tx = target.x + 16;
  const ty = target.y + 20;
  g.facingAngle = Math.atan2(ty - g.y, tx - g.x);

  g.cleaveCd = Math.max(0, g.cleaveCd - dt);
  g.beamStarCd = Math.max(0, g.beamStarCd - dt);
  g.eclipseRingCd = Math.max(0, g.eclipseRingCd - dt);
  g.barrageCd = Math.max(0, g.barrageCd - dt);
  g.teleportStrikeCd = Math.max(0, g.teleportStrikeCd - dt);

  // Brief regal pause during Phase Transition shockwave
  if (g.animState === 'phase_shift') return;

  // Regal Floating Glide across The Hollow Throne dais
  if (g.animState !== 'cast' && g.animState !== 'slam' && dist > 86) {
    const spd = p3 ? 132 : p2 ? 105 : 82;
    const next = clampToThroneDais(
      g.x + Math.cos(g.facingAngle) * spd * dt,
      g.y + Math.sin(g.facingAngle) * spd * dt
    );
    g.x = next.x;
    g.y = next.y;
  }

  // 1. Sovereign Greatsword Judgment Cone (Close/Mid Range)
  if (g.cleaveCd <= 0 && dist <= 195) {
    g.cleaveCd = p3 ? 1.9 : p2 ? 2.4 : 3.0;
    g.animState = 'attack';
    g.animTimer = 0.8;
    const ox = g.x;
    const oy = g.y;
    const ang = g.facingAngle;

    wb.telegraphs.push({
      id: `pk_cleave_${Date.now()}`,
      ownerId: g.id,
      shape: 'cone',
      x: ox,
      y: oy,
      radius: 205,
      angle: ang,
      spread: 1.45,
      color: p3 ? '#ef4444' : '#facc15',
      timer: p3 ? 0.65 : 0.82,
      duration: p3 ? 0.65 : 0.82,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: ox + Math.cos(ang) * 105, y: oy + Math.sin(ang) * 105, radius: 95, color: p3 ? '#f43f5e' : '#facc15', label: 'SOVEREIGN JUDGMENT!' });
        for (const p of players) {
          const px = p.x + 16;
          const py = p.y + 20;
          const d = Math.hypot(px - ox, py - oy);
          if (d <= 205 && angleDiff(Math.atan2(py - oy, px - ox), ang) <= 0.78) {
            h.damagePlayer(p, p3 ? 38 : p2 ? 32 : 26, 'physical', g.name, g.id);
          }
        }
      },
    });
  }

  // 2. Five-Core Elemental Barrage (Cycles through all 5 Guardian elements in Phase 2 & 3!)
  if (g.barrageCd <= 0) {
    g.barrageCd = p3 ? 2.2 : p2 ? 3.1 : 4.2;
    g.spiralAngle += 0.38;
    const core = ELEMENTAL_CORES[g.coreIndex % ELEMENTAL_CORES.length];
    g.coreIndex += 1;

    const count = p3 ? 12 : p2 ? 9 : 6;
    for (let i = 0; i < count; i += 1) {
      const a = g.spiralAngle + (i / count) * Math.PI * 2;
      const elem = p3 ? ELEMENTAL_CORES[i % ELEMENTAL_CORES.length] : core;
      hooks.spawnBossProjectile?.({
        ownerId: `mob:${g.id}`,
        kind: elem.proj,
        x: g.x + Math.cos(a) * 34,
        y: g.y + Math.sin(a) * 34,
        vx: Math.cos(a) * (p3 ? 315 : 270),
        vy: Math.sin(a) * (p3 ? 315 : 270),
        angle: a,
        damage: p3 ? 22 : 18,
        damageType: 'magical',
        radius: 9,
        maxDist: 640,
      });
    }
  }

  // 3. Five-Pillar Elemental Cataclysm Star (5 Giant Beams aligned with the 5 Elemental Pillars!)
  if (g.beamStarCd <= 0) {
    g.beamStarCd = p3 ? 5.2 : p2 ? 6.8 : 8.5;
    g.animState = 'cast';
    g.animTimer = 1.25;
    const ox = g.x;
    const oy = g.y;
    const rot = g.facingAngle;

    for (let k = 0; k < 5; k += 1) {
      const elem = ELEMENTAL_CORES[k];
      const a = rot + (k / 5) * Math.PI * 2;
      const len = 620;
      const ex = ox + Math.cos(a) * len;
      const ey = oy + Math.sin(a) * len;

      wb.telegraphs.push({
        id: `pk_star_${Date.now()}_${k}`,
        ownerId: g.id,
        shape: 'line',
        x: ox,
        y: oy,
        angle: a,
        length: len,
        width: p3 ? 62 : 52,
        color: elem.color,
        timer: p3 ? 1.0 : 1.25,
        duration: p3 ? 1.0 : 1.25,
        onDetonate: (players, h) => {
          if (k === 0) {
            h.broadcast({ type: 'spell_fx', x: ox, y: oy, radius: 170, color: '#f43f5e', label: 'FIVE-CORE CATACLYSM!' });
          }
          for (const p of players) {
            if (pointToSegDist(p.x + 16, p.y + 20, ox, oy, ex, ey) <= (p3 ? 34 : 28)) {
              h.damagePlayer(p, p3 ? 34 : 26, 'magical', `${g.name} (${elem.label})`, g.id);
              if (elem.id === 'venom') h.poisonPlayer(p, 5, 5);
            }
          }
        },
      });
    }
  }

  // 4. Abyssal Eclipse Double-Ring Collapse (Phase 1+: Outer -> Inner; Phase 3 adds Pillar Blasts!)
  if (g.eclipseRingCd <= 0) {
    g.eclipseRingCd = p3 ? 7.0 : p2 ? 9.2 : 11.5;
    g.animState = 'slam';
    g.animTimer = 1.45;
    const cx = THRONE.cx;
    const cy = THRONE.cy;

    // Ring 1: Outer Dais Collapse (Sprint inside inner gold dais!)
    wb.telegraphs.push({
      id: `pk_ring_out_${Date.now()}`,
      ownerId: g.id,
      shape: 'ring',
      x: cx,
      y: cy,
      innerRadius: 215,
      radius: THRONE.radius,
      color: '#a855f7',
      timer: 1.5,
      duration: 1.5,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: cx, y: cy, radius: 480, color: '#a855f7', label: 'ECLIPSE COLLAPSE — CENTER SAFE!' });
        for (const p of players) {
          const d = Math.hypot(p.x + 16 - cx, p.y + 20 - cy);
          if (d >= 210) {
            h.damagePlayer(p, p3 ? 40 : 32, 'magical', 'Abyssal Eclipse', g.id);
          }
        }
        // Ring 2: Inner Gold Dais Supernova (Now sprint OUT!)
        wb.telegraphs.push({
          id: `pk_ring_in_${Date.now()}`,
          ownerId: g.id,
          shape: 'circle',
          x: cx,
          y: cy,
          radius: 235,
          color: '#ef4444',
          timer: 1.25,
          duration: 1.25,
          onDetonate: (pl2, h2) => {
            h2.broadcast({ type: 'spell_fx', x: cx, y: cy, radius: 245, color: '#ef4444', label: 'THRONE SUPERNOVA!' });
            for (const p of pl2) {
              if (Math.hypot(p.x + 16 - cx, p.y + 20 - cy) <= 235) {
                h2.damagePlayer(p, p3 ? 42 : 34, 'magical', 'Throne Supernova', g.id);
              }
            }
          },
        });
      },
    });
  }

  // 5. Phase 2 & 3: Shadow-Blink Execution Strike (Teleports behind target & drops Abyssal Rift)
  if (p2 && g.teleportStrikeCd <= 0) {
    g.teleportStrikeCd = p3 ? 5.8 : 8.5;
    const blinkPos = clampToThroneDais(
      tx + Math.cos(g.facingAngle) * 95,
      ty + Math.sin(g.facingAngle) * 95
    );
    g.x = blinkPos.x;
    g.y = blinkPos.y;
    g.animState = 'slam';
    g.animTimer = 0.95;

    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 120,
      color: '#f43f5e',
      label: 'ABYSSAL BLINK!',
    });

    for (const p of insidePlayers) {
      const rx = p.x + 16;
      const ry = p.y + 20;
      wb.telegraphs.push({
        id: `pk_rift_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        ownerId: g.id,
        shape: 'circle',
        x: rx,
        y: ry,
        radius: p3 ? 92 : 76,
        color: '#f43f5e',
        timer: p3 ? 0.85 : 1.0,
        duration: p3 ? 0.85 : 1.0,
        onDetonate: (players, h) => {
          h.broadcast({ type: 'spell_fx', x: rx, y: ry, radius: 85, color: '#ef4444' });
          for (const pl of players) {
            if (Math.hypot(pl.x + 16 - rx, pl.y + 20 - ry) <= (p3 ? 92 : 76)) {
              h.damagePlayer(pl, p3 ? 34 : 26, 'magical', 'Abyssal Rift', g.id);
            }
          }
        },
      });
    }
  }
}
