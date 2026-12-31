import { REGIONS } from '../worldConfig.js';

const ARENA = REGIONS.hollow_mire.arena;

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

export function createMarshWitchBoss() {
  return {
    id: 'guardian_marsh_witch',
    regionId: 'hollow_mire',
    name: 'Marsh Witch',
    themeColor: '#a855f7',
    homeX: ARENA.spawnX,
    homeY: ARENA.spawnY,
    x: ARENA.spawnX,
    y: ARENA.spawnY,
    hp: 1700,
    maxHp: 1700,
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
    blinkCd: 5.5,
    spiralCd: 3.4,
    hexNovaCd: 7.5,
    cursePuddleCd: 6.0,
    wraithCd: 14.0,
    spiralOffset: 0,
  };
}

export function tickMarshWitch(g, dt, insidePlayers, wb, hooks) {
  const { target } = pickNearest(g, insidePlayers);
  if (!target) return;

  const hpRatio = g.hp / g.maxHp;
  if (hpRatio <= 0.35 && !g.enraged) {
    g.enraged = true;
    g.phase = 2;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 195,
      color: '#e879f9',
      label: 'COVEN BLOOD RITUAL — ENRAGED!',
    });
  }

  const tx = target.x + 16;
  const ty = target.y + 20;
  g.facingAngle = Math.atan2(ty - g.y, tx - g.x);

  g.blinkCd = Math.max(0, g.blinkCd - dt);
  g.spiralCd = Math.max(0, g.spiralCd - dt);
  g.hexNovaCd = Math.max(0, g.hexNovaCd - dt);
  g.cursePuddleCd = Math.max(0, g.cursePuddleCd - dt);
  g.wraithCd = Math.max(0, g.wraithCd - dt);

  // Subtle floating hover around the hexagram circle
  const hoverAng = Math.atan2(g.y - ARENA.spawnY, g.x - ARENA.spawnX) + dt * (g.enraged ? 0.55 : 0.32);
  const hoverRad = Math.min(340, Math.max(120, Math.hypot(g.x - ARENA.spawnX, g.y - ARENA.spawnY)));
  g.x = ARENA.spawnX + Math.cos(hoverAng) * hoverRad;
  g.y = ARENA.spawnY + Math.sin(hoverAng) * hoverRad;

  // 1. Arcane Hexagram Blink + Mirror Clones
  if (g.blinkCd <= 0) {
    g.blinkCd = g.enraged ? 5.0 : 7.2;
    const hexSlots = 6;
    const picked = Math.floor(Math.random() * hexSlots);
    const cloneCount = g.enraged ? 3 : 2;
    const aMain = (picked / hexSlots) * Math.PI * 2;
    g.x = ARENA.spawnX + Math.cos(aMain) * 290;
    g.y = ARENA.spawnY + Math.sin(aMain) * 290;

    g.clones = [];
    for (let c = 1; c <= cloneCount; c += 1) {
      const aClone = ((picked + c * 2) % hexSlots / hexSlots) * Math.PI * 2;
      g.clones.push({
        x: ARENA.spawnX + Math.cos(aClone) * 290,
        y: ARENA.spawnY + Math.sin(aClone) * 290,
      });
    }
    g.animState = 'cast';
    g.animTimer = 0.8;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 90,
      color: '#c084fc',
      label: 'MIRROR COVEN BLINK!',
    });
  }

  // 2. Rotating Arcane & Poison Bolt Spiral (Witch + Her Mirror Clones all fire!)
  if (g.spiralCd <= 0) {
    g.spiralCd = g.enraged ? 2.4 : 3.3;
    g.spiralOffset += 0.45;
    const boltCount = g.enraged ? 10 : 7;
    for (let i = 0; i < boltCount; i += 1) {
      const a = g.spiralOffset + (i / boltCount) * Math.PI * 2;
      hooks.spawnBossProjectile?.({
        ownerId: `mob:${g.id}`,
        kind: i % 2 === 0 ? 'arcane_bolt' : 'witch_poison',
        x: g.x + Math.cos(a) * 24,
        y: g.y + Math.sin(a) * 24,
        vx: Math.cos(a) * 250,
        vy: Math.sin(a) * 250,
        angle: a,
        damage: g.enraged ? 17 : 14,
        damageType: 'magical',
        radius: 8,
        maxDist: 560,
      });
    }
    // Each mirror clone fires an aimed hex bolt at the nearest player
    for (const cl of g.clones) {
      const ca = Math.atan2(ty - cl.y, tx - cl.x);
      hooks.spawnBossProjectile?.({
        ownerId: `mob:${g.id}`,
        kind: 'arcane_bolt',
        x: cl.x + Math.cos(ca) * 18,
        y: cl.y + Math.sin(ca) * 18,
        vx: Math.cos(ca) * 285,
        vy: Math.sin(ca) * 285,
        angle: ca,
        damage: 12,
        damageType: 'magical',
        radius: 7,
        maxDist: 540,
      });
    }
  }

  // 3. Alternating Hexagram Ring Nova (Safe Inner vs Safe Outer Pulse)
  if (g.hexNovaCd <= 0) {
    g.hexNovaCd = g.enraged ? 6.8 : 9.2;
    g.animState = 'cast';
    g.animTimer = 1.3;
    const cx = ARENA.spawnX;
    const cy = ARENA.spawnY;

    // Outer Coven Ring detonates first (rush into center circle to dodge!)
    wb.telegraphs.push({
      id: `mw_ring_${Date.now()}`,
      ownerId: g.id,
      shape: 'ring',
      x: cx,
      y: cy,
      innerRadius: 175,
      radius: 440,
      color: '#a855f7',
      timer: 1.45,
      duration: 1.45,
      onDetonate: (players, h) => {
        h.broadcast({ type: 'spell_fx', x: cx, y: cy, radius: 420, color: '#9333ea', label: 'HEXAGRAM ERUPTION!' });
        for (const p of players) {
          const d = Math.hypot(p.x + 16 - cx, p.y + 20 - cy);
          if (d >= 170 && d <= 445) {
            h.damagePlayer(p, g.enraged ? 28 : 22, 'magical', g.name, g.id);
            h.poisonPlayer(p, 5, 5);
          }
        }
        // Immediately follow with Center Blast (now sprint OUT of the center!)
        wb.telegraphs.push({
          id: `mw_core_${Date.now()}`,
          ownerId: g.id,
          shape: 'circle',
          x: cx,
          y: cy,
          radius: 195,
          color: '#e879f9',
          timer: 1.25,
          duration: 1.25,
          onDetonate: (pl2, h2) => {
            h2.broadcast({ type: 'spell_fx', x: cx, y: cy, radius: 195, color: '#e879f9' });
            for (const p of pl2) {
              if (Math.hypot(p.x + 16 - cx, p.y + 20 - cy) <= 195) {
                h2.damagePlayer(p, g.enraged ? 30 : 24, 'magical', g.name, g.id);
              }
            }
          },
        });
      },
    });
  }

  // 4. Targeted Cursed Mire Eruptions beneath every player
  if (g.cursePuddleCd <= 0) {
    g.cursePuddleCd = g.enraged ? 4.6 : 6.2;
    for (const p of insidePlayers) {
      const px = p.x + 16;
      const py = p.y + 20;
      wb.telegraphs.push({
        id: `mw_hex_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        ownerId: g.id,
        shape: 'circle',
        x: px,
        y: py,
        radius: 68,
        color: '#c084fc',
        timer: 1.0,
        duration: 1.0,
        onDetonate: (players, h) => {
          h.broadcast({ type: 'spell_fx', x: px, y: py, radius: 68, color: '#a855f7' });
          for (const pl of players) {
            if (Math.hypot(pl.x + 16 - px, pl.y + 20 - py) <= 68) {
              h.damagePlayer(pl, 18, 'magical', 'Cursed Hex', g.id);
              h.poisonPlayer(pl, 4, 6);
            }
          }
        },
      });
    }
  }

  // 5. Summon Lantern Wraiths below 55% HP
  if (hpRatio <= 0.55 && g.wraithCd <= 0) {
    g.wraithCd = 16.5;
    hooks.broadcast({
      type: 'spell_fx',
      x: g.x,
      y: g.y,
      radius: 110,
      color: '#e879f9',
      label: 'SPIRIT WRAITHS AWAKENED!',
    });
    for (let i = 0; i < 2; i += 1) {
      const a = Math.random() * Math.PI * 2;
      hooks.spawnTempMob?.('lantern_wraith', ARENA.spawnX + Math.cos(a) * 200, ARENA.spawnY + Math.sin(a) * 200, 'hollow_mire');
    }
  }
}
