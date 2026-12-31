import {
  AFK_ZONE,
  ARENA_SPAWN_P1,
  ARENA_SPAWN_P2,
  ARENA_ZONE,
  DUEL_BOX,
  PLAZA_FOUNTAIN,
  REGIONS,
  SAFE_ZONE,
  SERVER_VERSION,
  SPAWN_POS,
  isPointInAfkZone,
  isPointInDuelBox,
  isPointInSafeZone,
} from './worldConfig.js';
import {
  createWorldBossState,
  damageGuardian,
  serializeWorldBossState,
  tickWorldBossesAndHazards,
  trySocketAltarGems,
} from './bossAI.js';
import {
  checkV13MovementGates,
  createBossAndMobHooks,
  handleAdminCommand,
  handleClassActiveSkill,
  initV13PlayerFields,
  spawnAllBiomeMobs,
  tickBiomeMobs,
} from './v13Handlers.js';

const MAX_PLAYERS_PER_SERVER = 40;
const BALANCE_THRESHOLD = 25;
const SERVER_IDS = ['server-1', 'server-2', 'server-3', 'server-4', 'server-5'];
const SERVER_NAMES = {
  'server-1': 'Server 1',
  'server-2': 'Server 2',
  'server-3': 'Server 3',
  'server-4': 'Server 4',
  'server-5': 'Server 5',
};

const MAX_BAG_ITEMS = 32;
const HOTBAR_SLOTS = 5;
const MAX_PETS = 3;
const AFK_COIN_INTERVAL_SEC = 60;
const AFK_COIN_REWARD = 3;
const SAFE_HEAL_INTERVAL_SEC = 3;
const SAFE_HEAL_AMOUNT = 10;
const SPEED_POTION_DURATION_SEC = 18;
const INVIS_POTION_DURATION_SEC = 12;
const FOUNTAIN_MOSAIC_RADIUS = 172;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// --- Server-Authoritative Class, Item, 14-Quest & Mainland Mob Tables ---
const CLASS_CONFIG = {
  basic_swordsman: { reqLevel: 1, cost: 0, starterWeapon: 'wood_sword', starterArmor: 'leather_tunic' },
  archer: { reqLevel: 2, cost: 25, starterWeapon: 'short_bow', starterArmor: 'leather_tunic' },
  wizard: { reqLevel: 5, cost: 60, starterWeapon: 'apprentice_staff', starterArmor: 'cloth_robe' },
  tamer: { reqLevel: 10, cost: 120, starterWeapon: 'tamer_staff', starterArmor: 'cloth_robe' },
  paladin: { reqLevel: 15, cost: 220, starterWeapon: 'initiate_mace', starterArmor: 'iron_plate' },
  assassin: { reqLevel: 20, cost: 350, starterWeapon: 'iron_daggers', starterArmor: 'shadow_cloak' },
};

const BOSS_ONLY_ITEMS = new Set([
  'primordial_staff',
  'devourer_maul',
  'kings_blade',
  'venomfang_daggers',
  'golem_plate',
  'coven_robes',
  'frostguard_aegis',
  'primordial_crown',
  'ancient_core',
  'venom_core',
  'cursed_essence',
  'frost_shard',
  'primordial_heart',
]);

const ITEM_CATALOG = {
  // Swordsman
  wood_sword: { type: 'weapon', classReq: 'basic_swordsman', price: 15, unlockLevel: 1, maxStack: 1 },
  wooden_sword: { type: 'weapon', classReq: 'basic_swordsman', price: 15, unlockLevel: 1, maxStack: 1 },
  stone_sword: { type: 'weapon', classReq: 'basic_swordsman', price: 35, unlockLevel: 2, maxStack: 1 },
  iron_sword: { type: 'weapon', classReq: 'basic_swordsman', price: 90, unlockLevel: 5, maxStack: 1 },
  steel_sword: { type: 'weapon', classReq: 'basic_swordsman', price: 140, unlockLevel: 7, maxStack: 1 },
  obsidian_blade: { type: 'weapon', classReq: 'basic_swordsman', price: 220, unlockLevel: 10, maxStack: 1 },
  // Archer
  short_bow: { type: 'weapon', classReq: 'archer', price: 20, unlockLevel: 2, maxStack: 1 },
  wooden_bow: { type: 'weapon', classReq: 'archer', price: 20, unlockLevel: 2, maxStack: 1 },
  hunter_bow: { type: 'weapon', classReq: 'archer', price: 50, unlockLevel: 3, maxStack: 1 },
  reinforced_bow: { type: 'weapon', classReq: 'archer', price: 65, unlockLevel: 4, maxStack: 1 },
  shredder_bow: { type: 'weapon', classReq: 'archer', price: 150, unlockLevel: 8, maxStack: 1 },
  viper_longbow: { type: 'weapon', classReq: 'archer', price: 280, unlockLevel: 14, maxStack: 1 },
  // Wizard
  apprentice_staff: { type: 'weapon', classReq: 'wizard', price: 25, unlockLevel: 5, maxStack: 1 },
  novice_staff: { type: 'weapon', classReq: 'wizard', price: 25, unlockLevel: 5, maxStack: 1 },
  fire_staff: { type: 'weapon', classReq: 'wizard', price: 65, unlockLevel: 6, maxStack: 1 },
  water_staff: { type: 'weapon', classReq: 'wizard', price: 80, unlockLevel: 7, maxStack: 1 },
  tide_staff: { type: 'weapon', classReq: 'wizard', price: 80, unlockLevel: 7, maxStack: 1 },
  storm_staff: { type: 'weapon', classReq: 'wizard', price: 175, unlockLevel: 11, maxStack: 1 },
  sovereign_staff: { type: 'weapon', classReq: 'wizard', price: 340, unlockLevel: 16, maxStack: 1 },
  primordial_staff: { type: 'weapon', classReq: 'wizard', price: 0, bossDrop: true, maxStack: 1 },
  // Tamer
  tamer_staff: { type: 'weapon', classReq: 'tamer', price: 40, unlockLevel: 10, maxStack: 1 },
  beast_staff: { type: 'weapon', classReq: 'tamer', price: 140, unlockLevel: 13, maxStack: 1 },
  alpha_staff: { type: 'weapon', classReq: 'tamer', price: 260, unlockLevel: 16, maxStack: 1 },
  // Paladin
  initiate_mace: { type: 'weapon', classReq: 'paladin', price: 60, unlockLevel: 15, maxStack: 1 },
  radiant_hammer: { type: 'weapon', classReq: 'paladin', price: 160, unlockLevel: 17, maxStack: 1 },
  sunfire_blade: { type: 'weapon', classReq: 'paladin', price: 240, unlockLevel: 18, maxStack: 1 },
  seraphim_greatsword: { type: 'weapon', classReq: 'paladin', price: 320, unlockLevel: 20, maxStack: 1 },
  devourer_maul: { type: 'weapon', classReq: 'paladin', price: 0, bossDrop: true, maxStack: 1 },
  kings_blade: { type: 'weapon', classReq: 'paladin', price: 0, bossDrop: true, maxStack: 1 },
  // Assassin
  iron_daggers: { type: 'weapon', classReq: 'assassin', price: 60, unlockLevel: 20, maxStack: 1 },
  steel_daggers: { type: 'weapon', classReq: 'assassin', price: 110, unlockLevel: 21, maxStack: 1 },
  venom_fangs: { type: 'weapon', classReq: 'assassin', price: 165, unlockLevel: 22, maxStack: 1 },
  nightblade_daggers: { type: 'weapon', classReq: 'assassin', price: 280, unlockLevel: 25, maxStack: 1 },
  eclipse_twins: { type: 'weapon', classReq: 'assassin', price: 420, unlockLevel: 28, maxStack: 1 },
  venomfang_daggers: { type: 'weapon', classReq: 'assassin', price: 0, bossDrop: true, maxStack: 1 },
  // Armor
  leather_tunic: { type: 'armor', price: 20, bonusHp: 15, maxStack: 1 },
  leather_armor: { type: 'armor', price: 25, bonusHp: 15, maxStack: 1 },
  cloth_robe: { type: 'armor', price: 20, bonusHp: 10, maxStack: 1 },
  apprentice_robe: { type: 'armor', price: 30, bonusHp: 15, maxStack: 1 },
  chainmail: { type: 'armor', price: 75, bonusHp: 35, maxStack: 1 },
  chainmail_armor: { type: 'armor', price: 75, bonusHp: 35, maxStack: 1 },
  iron_plate: { type: 'armor', price: 140, bonusHp: 60, maxStack: 1 },
  iron_armor: { type: 'armor', price: 140, bonusHp: 60, maxStack: 1 },
  mage_mantle: { type: 'armor', price: 110, bonusHp: 35, maxStack: 1 },
  shadow_cloak: { type: 'armor', price: 150, bonusHp: 40, maxStack: 1 },
  obsidian_plate: { type: 'armor', price: 280, bonusHp: 100, maxStack: 1 },
  obsidian_armor: { type: 'armor', price: 280, bonusHp: 100, maxStack: 1 },
  golem_plate: { type: 'armor', price: 0, bonusHp: 120, bossDrop: true, maxStack: 1 },
  coven_robes: { type: 'armor', price: 0, bonusHp: 85, bossDrop: true, maxStack: 1 },
  frostguard_aegis: { type: 'armor', price: 0, bonusHp: 140, bossDrop: true, maxStack: 1 },
  primordial_crown: { type: 'armor', price: 0, bonusHp: 200, bossDrop: true, maxStack: 1 },
  // Consumables (with all common aliases)
  heal_potion: { type: 'consumable', effect: 'heal', healAmount: 25, price: 12, maxStack: 10 },
  health_potion: { type: 'consumable', effect: 'heal', healAmount: 25, price: 12, maxStack: 10 },
  minor_heal_potion: { type: 'consumable', effect: 'heal', healAmount: 25, price: 12, maxStack: 10 },
  greater_heal_potion: { type: 'consumable', effect: 'heal', healAmount: 60, price: 30, maxStack: 10 },
  greater_health_potion: { type: 'consumable', effect: 'heal', healAmount: 60, price: 30, maxStack: 10 },
  speed_potion: { type: 'consumable', effect: 'speed', durationSec: SPEED_POTION_DURATION_SEC, price: 20, maxStack: 10 },
  swiftness_potion: { type: 'consumable', effect: 'speed', durationSec: SPEED_POTION_DURATION_SEC, price: 20, maxStack: 10 },
  invis_potion: { type: 'consumable', effect: 'invisibility', durationSec: INVIS_POTION_DURATION_SEC, price: 35, maxStack: 5 },
  invisibility_potion: { type: 'consumable', effect: 'invisibility', durationSec: INVIS_POTION_DURATION_SEC, price: 35, maxStack: 5 },
  // Guardian Gems (Altar Keys)
  ancient_core: { type: 'material', price: 0, bossDrop: true, maxStack: 5 },
  venom_core: { type: 'material', price: 0, bossDrop: true, maxStack: 5 },
  cursed_essence: { type: 'material', price: 0, bossDrop: true, maxStack: 5 },
  frost_shard: { type: 'material', price: 0, bossDrop: true, maxStack: 5 },
  primordial_heart: { type: 'material', price: 0, bossDrop: true, maxStack: 5 },
};

// 14 Rich Quests spanning Mainland + all 5 Lost Regions (exact 1:1 IDs with client questsData.js!)
const QUEST_POOL = {
  q_mainland_slimes: { id: 'q_mainland_slimes', targetKinds: ['slime'], targetCount: 6, coinReward: 40, xpReward: 95 },
  q_mainland_spiders: { id: 'q_mainland_spiders', targetKinds: ['spider', 'stalker', 'widow'], targetCount: 5, coinReward: 70, xpReward: 170 },
  q_mainland_golems: { id: 'q_mainland_golems', targetKinds: ['golem', 'sentinel'], targetCount: 4, coinReward: 115, xpReward: 270 },
  q_mainland_witches: { id: 'q_mainland_witches', targetKinds: ['witch', 'acolyte', 'wraith'], targetCount: 4, coinReward: 150, xpReward: 350 },
  q_highlands_beetles: { id: 'q_highlands_beetles', targetKinds: ['beetle', 'shardling'], targetCount: 6, coinReward: 165, xpReward: 380 },
  q_highlands_sentinels: { id: 'q_highlands_sentinels', targetKinds: ['sentinel'], targetCount: 5, coinReward: 220, xpReward: 480 },
  q_venomwood_stalkers: { id: 'q_venomwood_stalkers', targetKinds: ['stalker', 'sporepod'], targetCount: 6, coinReward: 260, xpReward: 560 },
  q_venomwood_widows: { id: 'q_venomwood_widows', targetKinds: ['widow'], targetCount: 4, coinReward: 310, xpReward: 680 },
  q_mire_wraiths: { id: 'q_mire_wraiths', targetKinds: ['wraith', 'acolyte'], targetCount: 6, coinReward: 360, xpReward: 780 },
  q_mire_husks: { id: 'q_mire_husks', targetKinds: ['husk'], targetCount: 5, coinReward: 420, xpReward: 900 },
  q_frozen_wolves: { id: 'q_frozen_wolves', targetKinds: ['frostwolf', 'frostbinder'], targetCount: 6, coinReward: 490, xpReward: 1050 },
  q_frozen_halberdiers: { id: 'q_frozen_halberdiers', targetKinds: ['halberdier'], targetCount: 5, coinReward: 580, xpReward: 1220 },
  q_ashen_imps: { id: 'q_ashen_imps', targetKinds: ['cinderimp', 'pyroclast'], targetCount: 6, coinReward: 680, xpReward: 1450 },
  q_ashen_knights: { id: 'q_ashen_knights', targetKinds: ['charredknight'], targetCount: 5, coinReward: 820, xpReward: 1750 },
};

const MAINLAND_MOBS = [
  { typeKey: 'slime_E', kind: 'slime', label: 'E-Rank Slime', maxHp: 20, damage: 3, speed: 55, radius: 14, xpReward: 15, coinMin: 1, coinMax: 3, distMin: 260, distMax: 520, count: 14 },
  { typeKey: 'spider_D', kind: 'spider', label: 'D-Rank Spider', maxHp: 38, damage: 6, speed: 86, radius: 16, xpReward: 32, coinMin: 3, coinMax: 6, distMin: 540, distMax: 840, count: 12, webOnHit: true },
  { typeKey: 'golem_C', kind: 'golem', label: 'C-Rank Golem', maxHp: 78, damage: 11, speed: 52, radius: 22, xpReward: 62, coinMin: 6, coinMax: 11, distMin: 860, distMax: 1260, count: 10 },
  { typeKey: 'witch_B', kind: 'witch', label: 'B-Rank Marsh Witch', maxHp: 92, damage: 12, damageType: 'magical', speed: 68, radius: 18, xpReward: 85, coinMin: 9, coinMax: 16, distMin: 1320, distMax: 1820, count: 10, ranged: true, poisonDps: 3 },
];

function getXpToNext(level) {
  return Math.floor(100 * Math.pow(1.22, Math.max(0, level - 1)));
}

function getQuestSlot() {
  return Math.floor(Date.now() / (20 * 60 * 1000));
}

function ceilCoins(n) {
  return Math.max(0, Math.ceil(Number(n) || 0));
}

function makeUid(prefix = 'it') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// Resolves any shop item cleanly using server catalog OR validated shop metadata fallback
function resolveItemDef(itemId, clientMeta = null) {
  if (!itemId || typeof itemId !== 'string') return null;
  if (ITEM_CATALOG[itemId]) return ITEM_CATALOG[itemId];
  if (BOSS_ONLY_ITEMS.has(itemId)) return null;

  if (clientMeta && typeof clientMeta === 'object') {
    const allowedTypes = new Set(['weapon', 'armor', 'consumable']);
    const type = String(clientMeta.type || '');
    const price = Math.floor(Number(clientMeta.price) || 0);
    if (allowedTypes.has(type) && price >= 5 && price <= 100000) {
      return {
        type,
        classReq: typeof clientMeta.classReq === 'string' ? clientMeta.classReq : undefined,
        price,
        unlockLevel: Math.max(1, Math.min(100, Math.floor(Number(clientMeta.unlockLevel) || 1))),
        bonusHp: type === 'armor' ? Math.max(0, Math.min(250, Math.floor(Number(clientMeta.bonusHp) || 0))) : 0,
        effect: type === 'consumable' ? String(clientMeta.effect || 'heal') : undefined,
        healAmount: type === 'consumable' ? Math.max(5, Math.min(150, Math.floor(Number(clientMeta.healAmount) || 25))) : 0,
        durationSec: type === 'consumable' ? Math.max(3, Math.min(45, Math.floor(Number(clientMeta.durationSec) || 15))) : 0,
        maxStack: type === 'consumable' ? Math.max(1, Math.min(20, Math.floor(Number(clientMeta.maxStack) || 10))) : 1,
      };
    }
  }
  return null;
}

// ============================================================================
// WORKER ENTRYPOINT (/servers & /ws routing)
// ============================================================================
export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (url.pathname === '/servers') {
      const servers = await Promise.all(
        SERVER_IDS.map(async (id) => {
          try {
            const stub = env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(id));
            const res = await stub.fetch('https://internal/meta');
            const data = await res.json();
            return {
              id,
              name: SERVER_NAMES[id] || id,
              temp: false,
              players: Number(data.players) || 0,
              maxPlayers: MAX_PLAYERS_PER_SERVER,
              balanceThreshold: BALANCE_THRESHOLD,
              full: (Number(data.players) || 0) >= MAX_PLAYERS_PER_SERVER,
            };
          } catch {
            return {
              id,
              name: SERVER_NAMES[id] || id,
              temp: false,
              players: 0,
              maxPlayers: MAX_PLAYERS_PER_SERVER,
              balanceThreshold: BALANCE_THRESHOLD,
              full: false,
            };
          }
        })
      );

      return new Response(
        JSON.stringify({
          ok: true,
          version: SERVER_VERSION,
          maxPlayersPerServer: MAX_PLAYERS_PER_SERVER,
          balanceThreshold: BALANCE_THRESHOLD,
          servers,
        }),
        { headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    if (url.pathname === '/ws') {
      let roomId = url.searchParams.get('room') || 'auto';
      if (roomId === 'auto' || !SERVER_IDS.includes(roomId)) {
        let bestId = SERVER_IDS[0];
        let bestCount = Infinity;
        for (const id of SERVER_IDS) {
          try {
            const stub = env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(id));
            const res = await stub.fetch('https://internal/meta');
            const data = await res.json();
            const count = Number(data.players) || 0;
            if (count < BALANCE_THRESHOLD) {
              bestId = id;
              break;
            }
            if (count < bestCount && count < MAX_PLAYERS_PER_SERVER) {
              bestCount = count;
              bestId = id;
            }
          } catch {
            bestId = id;
            break;
          }
        }
        roomId = bestId;
      }

      const forwardUrl = new URL(request.url);
      forwardUrl.searchParams.set('room', roomId);
      const stub = env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(roomId));
      return stub.fetch(new Request(forwardUrl.toString(), request));
    }

    return new Response(
      JSON.stringify({ ok: true, service: 'rpgreborn-arena', version: SERVER_VERSION }),
      { headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
    );
  },
};

// ============================================================================
// DURABLE OBJECT 1: SOCIAL HUB (Persistent Wishing Fountain, Friends, Market)
// ============================================================================
export class SocialHub {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.profiles = new Map();
    this.listings = new Map();
    this.fountain = null; // { totalCoins: number, donors: { [accountId]: { accountId, username, total } } }
  }

  async ensureFountainLoaded() {
    if (this.fountain) return this.fountain;
    const stored = await this.state.storage.get('wishing_fountain_v1');
    this.fountain =
      stored && typeof stored === 'object'
        ? { totalCoins: ceilCoins(stored.totalCoins), donors: stored.donors || {} }
        : { totalCoins: 0, donors: {} };

    // One-time cleanup of triplleT's test donation
    const cleaned = await this.state.storage.get('wishing_fountain_cleaned_tripllet_v1');
    if (!cleaned) {
      for (const [accId, entry] of Object.entries(this.fountain.donors)) {
        if (String(entry?.username || '').trim().toLowerCase() === 'tripllet') {
          delete this.fountain.donors[accId];
        }
      }
      this.fountain.totalCoins = Object.values(this.fountain.donors).reduce(
        (sum, d) => sum + ceilCoins(d?.total),
        0
      );
      await this.state.storage.put('wishing_fountain_v1', this.fountain);
      await this.state.storage.put('wishing_fountain_cleaned_tripllet_v1', true);
    }
    return this.fountain;
  }


  formatFountainStats(accountId = '') {
    const f = this.fountain || { totalCoins: 0, donors: {} };
    const allDonors = Object.values(f.donors || {})
      .filter((d) => d && d.total > 0)
      .sort((a, b) => b.total - a.total);
    const myDonated = accountId && f.donors?.[accountId] ? ceilCoins(f.donors[accountId].total) : 0;
    return {
      totalCoins: ceilCoins(f.totalCoins),
      topDonors: allDonors.slice(0, 10).map((d) => ({
        accountId: d.accountId,
        username: d.username || 'Traveler',
        total: ceilCoins(d.total),
      })),
      myDonated,
    };
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/ping') {
      return Response.json({ ok: true, version: SERVER_VERSION });
    }

    if (request.method === 'POST' && url.pathname === '/rpc') {
      const body = await request.json().catch(() => ({}));
      const action = body.action || '';

      // --- Persistent Wishing Fountain ---
      if (action === 'fountain_get') {
        await this.ensureFountainLoaded();
        return Response.json({ ok: true, stats: this.formatFountainStats(body.accountId || '') });
      }
      if (action === 'fountain_donate') {
        const f = await this.ensureFountainLoaded();
        const amt = Math.max(1, Math.floor(Number(body.amount) || 0));
        const accId = String(body.accountId || 'anon');
        const uname = String(body.username || 'Traveler').slice(0, 24);
        f.totalCoins = ceilCoins(f.totalCoins + amt);
        const prev = f.donors[accId] || { accountId: accId, username: uname, total: 0 };
        prev.username = uname;
        prev.total = ceilCoins(prev.total + amt);
        f.donors[accId] = prev;
        await this.state.storage.put('wishing_fountain_v1', f);
        return Response.json({ ok: true, stats: this.formatFountainStats(accId) });
      }

      // --- Profiles & Market ---
      if (action === 'upsert_profile' && body.accountId) {
        const prev = this.profiles.get(body.accountId) || { friends: [], friendRequests: [], titles: [] };
        this.profiles.set(body.accountId, { ...prev, ...body.data, updatedAt: Date.now() });
        return Response.json({ ok: true });
      }
      if (action === 'get_profile') {
        const p = body.accountId
          ? this.profiles.get(body.accountId)
          : [...this.profiles.values()].find((x) => (x.username || '').toLowerCase() === String(body.username || '').toLowerCase());
        return Response.json({ ok: Boolean(p), profile: p || null });
      }
      if (action === 'list_market') {
        return Response.json({ ok: true, listings: [...this.listings.values()] });
      }
      if (action === 'add_listing' && body.listing?.id) {
        this.listings.set(body.listing.id, body.listing);
        return Response.json({ ok: true, listings: [...this.listings.values()] });
      }
      if (action === 'remove_listing' && body.listingId) {
        const removed = this.listings.get(body.listingId) || null;
        this.listings.delete(body.listingId);
        return Response.json({ ok: Boolean(removed), listing: removed, listings: [...this.listings.values()] });
      }
    }

    return Response.json({ ok: false });
  }
}

// ============================================================================
// DURABLE OBJECT 2: ARENA ROOM (Live World, Mobs, 6 Bosses, Fountain, Quests)
// ============================================================================
export class ArenaRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.roomId = 'server-1';

    this.sockets = new Map();
    this.players = new Map();
    this.accountToClient = new Map();
    this.mobs = new Map();
    this.droppedCoins = new Map();
    this.droppedItems = new Map();
    this.stalls = new Map();
    this.itemDefCache = new Map(); // caches resolved shop item metadata per itemId

    this.worldBosses = createWorldBossState();
    this.fountainStats = { totalCoins: 0, topDonors: [] };
    this.fountainLoaded = false;

    this.duelQueue = [];
    this.duelLobby = null;
    this.activeDuel = null;

    this.tickHandle = null;
    this.lastTickMs = Date.now();
    this.broadcastAccum = 0;

    this.spawnMainlandMobs();
    spawnAllBiomeMobs(this.mobs);
  }

  getSocialStub() {
    return this.env.SOCIAL_HUB.get(this.env.SOCIAL_HUB.idFromName('global-social-hub'));
  }

  async ensureFountainSynced(accountId = '') {
    try {
      const res = await this.getSocialStub().fetch('https://internal/rpc', {
        method: 'POST',
        body: JSON.stringify({ action: 'fountain_get', accountId }),
      });
      const data = await res.json();
      if (data?.ok && data.stats) {
        this.fountainStats = {
          totalCoins: data.stats.totalCoins,
          topDonors: data.stats.topDonors,
        };
        this.fountainLoaded = true;
        return data.stats;
      }
    } catch {}
    return { ...this.fountainStats, myDonated: 0 };
  }

  async processFountainDonation(player, rawAmount) {
    const amt = Math.min(player.coins, Math.max(1, Math.floor(Number(rawAmount) || 0)));
    if (amt <= 0) return;

    player.coins = ceilCoins(player.coins - amt);
    this.sendInventorySync(player);

    let stats = { ...this.fountainStats, totalCoins: ceilCoins((this.fountainStats.totalCoins || 0) + amt), myDonated: amt };
    try {
      const res = await this.getSocialStub().fetch('https://internal/rpc', {
        method: 'POST',
        body: JSON.stringify({
          action: 'fountain_donate',
          accountId: player.accountId,
          username: player.username,
          amount: amt,
        }),
      });
      const data = await res.json();
      if (data?.ok && data.stats) {
        stats = data.stats;
        this.fountainStats = {
          totalCoins: stats.totalCoins,
          topDonors: stats.topDonors,
        };
      }
    } catch {}

    const targetAng = Math.random() * Math.PI * 2;
    const toX = Math.round(PLAZA_FOUNTAIN.x + Math.cos(targetAng) * (14 + Math.random() * 24));
    const toY = Math.round(PLAZA_FOUNTAIN.y + Math.sin(targetAng) * (10 + Math.random() * 16));

    this.broadcast({
      type: 'fountain_toss',
      donorId: player.id,
      username: player.username,
      amount: amt,
      fromX: Math.round(player.x + 16),
      fromY: Math.round(player.y + 18),
      toX,
      toY,
      stats: { totalCoins: stats.totalCoins, topDonors: stats.topDonors },
    });

    this.sendTo(player.id, {
      type: 'fountain_sync',
      ...stats,
    });
  }

  spawnMainlandMobs() {
    let idx = 1;
    const cx = SAFE_ZONE.x + SAFE_ZONE.w / 2;
    const cy = SAFE_ZONE.y + SAFE_ZONE.h / 2;

    for (const def of MAINLAND_MOBS) {
      for (let i = 0; i < def.count; i += 1) {
        const ang = (i / def.count) * Math.PI * 2 + (idx % 3) * 0.25;
        const dist = def.distMin + ((i * 73) % Math.max(40, def.distMax - def.distMin));
        const x = Math.max(3320, Math.min(10680, Math.round(cx + Math.cos(ang) * (dist + SAFE_ZONE.w * 0.48))));
        const y = Math.max(2620, Math.min(7380, Math.round(cy + Math.sin(ang) * (dist + SAFE_ZONE.h * 0.48))));
        if (isPointInSafeZone(x, y, 80)) continue;

        const id = `mmob_${def.typeKey}_${idx++}`;
        this.mobs.set(id, {
          id,
          typeKey: def.typeKey,
          kind: def.kind,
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
          damageType: def.damageType || 'physical',
          speed: def.speed,
          radius: def.radius,
          aggroRange: 250,
          attackRange: def.ranged ? 200 : 32,
          attackCooldown: def.ranged ? 1.8 : 1.2,
          ranged: Boolean(def.ranged),
          poisonDps: def.poisonDps || 0,
          webOnHit: Boolean(def.webOnHit),
          xpReward: def.xpReward,
          coinMin: def.coinMin,
          coinMax: def.coinMax,
          alive: true,
          aggro: false,
          attackTimer: 0,
          respawnTimer: 0,
          wanderTimer: Math.random() * 2,
          wanderAngle: Math.random() * Math.PI * 2,
          isBiomeMob: false,
        });
      }
    }
  }

  ensureTickRunning() {
    if (this.tickHandle) return;
    this.lastTickMs = Date.now();
    this.tickHandle = setInterval(() => {
      const now = Date.now();
      const dt = Math.min(0.25, Math.max(0.02, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;
      this.tick(dt);
    }, 100);
  }

  stopTickIfEmpty() {
    if (this.players.size === 0 && this.tickHandle) {
      clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
  }

  sendTo(clientId, obj) {
    const ws = this.sockets.get(clientId);
    if (!ws || ws.readyState !== 1) return;
    try {
      ws.send(JSON.stringify(obj));
    } catch {}
  }

  broadcast(obj, excludeId = '') {
    const raw = JSON.stringify(obj);
    for (const [id, ws] of this.sockets.entries()) {
      if (id === excludeId || ws.readyState !== 1) continue;
      try {
        ws.send(raw);
      } catch {}
    }
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/meta') {
      return Response.json({
        roomId: this.roomId,
        version: SERVER_VERSION,
        players: this.players.size,
      });
    }

    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426, headers: CORS_HEADERS });
    }

    this.roomId = url.searchParams.get('room') || this.roomId;
    const clientId = url.searchParams.get('clientId') || makeUid('cl');
    const accountId = url.searchParams.get('accountId') || clientId;
    const username = (url.searchParams.get('username') || 'Traveler').slice(0, 24);

    if (!this.fountainLoaded) {
      await this.ensureFountainSynced(accountId);
    }

    const prevClient = this.accountToClient.get(accountId);
    if (prevClient && prevClient !== clientId) {
      this.sendTo(prevClient, { type: 'kicked', reason: 'Signed in from another device/tab.' });
      try {
        this.sockets.get(prevClient)?.close(4001, 'Duplicate login');
      } catch {}
      this.removePlayer(prevClient);
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    const player = {
      id: clientId,
      accountId,
      username,
      email: '',
      x: SPAWN_POS.x,
      y: SPAWN_POS.y,
      vx: 0,
      vy: 0,
      hp: 100,
      maxHp: 100,
      level: 1,
      xp: 0,
      coins: 0,
      classId: 'basic_swordsman',
      archerUnlocked: false,
      wizardUnlocked: false,
      tamerUnlocked: false,
      paladinUnlocked: false,
      assassinUnlocked: false,
      unlockedWeapons: [],
      inventory: [],
      equipped: { weapon: null, armor: null },
      hotbar: Array(HOTBAR_SLOTS).fill(null),
      pets: [],
      activeQuest: null,
      completedQuests: [],
      completedDayUTC: getQuestSlot(),
      dead: false,
      inDuel: false,
      sitting: false,
      facing: 'right',
      aimAngle: 0,
      useAimAngle: false,
      walkPhase: 0,
      swingTimer: 0,
      block: false,
      spawnProtected: true,
      webHp: 0,
      speedBoostUntil: 0,
      invisibleUntil: 0,
      divineBuffUntil: 0,
      shadowStepUntil: 0,
      paladinSkillReadyAt: 0,
      assassinSkillReadyAt: 0,
      afkTimer: 0,
      safeHealTimer: 0,
      combatUntil: 0,
      emote: '',
      emoteUntil: 0,
      guildTag: '',
      defeatedGuardians: new Set(),
      adminGodMode: false,
      adminBypassGates: false,
    };

    this.sockets.set(clientId, server);
    this.players.set(clientId, player);
    this.accountToClient.set(accountId, clientId);
    this.ensureTickRunning();

    server.addEventListener('message', (evt) => {
      let msg;
      try {
        msg = JSON.parse(String(evt.data || ''));
      } catch {
        return;
      }
      if (msg?.type) this.handleMessage(player, msg);
    });

    server.addEventListener('close', () => this.removePlayer(clientId));
    server.addEventListener('error', () => this.removePlayer(clientId));

    const fStats = await this.ensureFountainSynced(accountId);

    this.sendTo(clientId, {
      type: 'snapshot',
      serverVersion: SERVER_VERSION,
      roomId: this.roomId,
      serverName: SERVER_NAMES[this.roomId] || this.roomId,
      players: [...this.players.values()].filter((p) => p.id !== clientId).map((p) => this.serializePlayer(p)),
      mobs: [...this.mobs.values()].map((m) => this.serializeMob(m)),
      coins: [...this.droppedCoins.values()],
      items: [...this.droppedItems.values()],
      stalls: [...this.stalls.values()],
      availableQuests: Object.keys(QUEST_POOL),
      worldBosses: serializeWorldBossState(this.worldBosses),
      fountain: fStats,
      arenaBorder: this.activeDuel?.border || null,
    });

    return new Response(null, { status: 101, webSocket: client });
  }

  removePlayer(clientId) {
    const p = this.players.get(clientId);
    if (!p) return;
    if (this.accountToClient.get(p.accountId) === clientId) {
      this.accountToClient.delete(p.accountId);
    }
    this.players.delete(clientId);
    this.sockets.delete(clientId);
    this.stalls.delete(clientId);
    this.leaveDuelOrQueue(p, true);
    this.broadcast({ type: 'leave', id: clientId });
    this.stopTickIfEmpty();
  }

  serializePlayer(p) {
    const now = Date.now();
    const eqW = p.inventory.find((i) => i.uid === p.equipped?.weapon);
    const eqA = p.inventory.find((i) => i.uid === p.equipped?.armor);
    return {
      id: p.id,
      accountId: p.accountId,
      username: p.username,
      guildTag: p.guildTag || '',
      x: Math.round(p.x),
      y: Math.round(p.y),
      vx: p.vx,
      vy: p.vy,
      hp: Math.round(p.hp * 10) / 10,
      maxHp: p.maxHp,
      level: p.level,
      classId: p.classId,
      weaponId: eqW ? eqW.itemId : null,
      armorId: eqA ? eqA.itemId : null,
      dead: Boolean(p.dead),
      inDuel: Boolean(p.inDuel),
      sitting: Boolean(p.sitting),
      facing: p.facing,
      aimAngle: p.aimAngle,
      useAimAngle: p.useAimAngle,
      walkPhase: p.walkPhase,
      swingTimer: p.swingTimer,
      block: p.block,
      spawnProtected: p.spawnProtected,
      webHp: p.webHp,
      speedBoosted: now < (p.speedBoostUntil || 0),
      invisible: now < (p.invisibleUntil || 0),
      divineBuffed: p.classId === 'paladin' && now < (p.divineBuffUntil || 0),
      shadowStepped: p.classId === 'assassin' && now < (p.shadowStepUntil || 0),
      poisoned: Boolean(p.poisoned),
      emote: now < (p.emoteUntil || 0) ? p.emote : '',
      pets: p.classId === 'tamer' ? p.pets : [],
    };
  }

  serializeMob(m) {
    return {
      id: m.id,
      typeKey: m.typeKey,
      kind: m.kind,
      regionId: m.regionId || 'mainland',
      tier: m.tier || 'E',
      label: m.label,
      x: Math.round(m.x),
      y: Math.round(m.y),
      vx: Math.round(m.vx || 0),
      vy: Math.round(m.vy || 0),
      hp: Math.round(m.hp),
      maxHp: m.maxHp,
      alive: m.alive,
      aggro: m.aggro,
    };
  }

  getDefForItem(itemId) {
    return ITEM_CATALOG[itemId] || this.itemDefCache.get(itemId) || null;
  }

  computeMaxHp(p) {
    const eqA = p.inventory.find((i) => i.uid === p.equipped?.armor);
    const def = eqA ? this.getDefForItem(eqA.itemId) : null;
    return 100 + (def?.bonusHp || 0);
  }

  unlockGearForLevel(p) {
    const set = new Set(p.unlockedWeapons || []);
    const newlyUnlocked = [];
    for (const [id, def] of Object.entries(ITEM_CATALOG)) {
      if (def.unlockLevel && p.level >= def.unlockLevel && !set.has(id)) {
        set.add(id);
        newlyUnlocked.push(id);
      }
    }
    p.unlockedWeapons = [...set];
    if (newlyUnlocked.length > 0) {
      this.sendTo(p.id, { type: 'weapon_unlocked', itemIds: newlyUnlocked });
    }
  }

  addXpToPlayer(p, amount) {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    if (gain <= 0) return;
    p.xp += gain;
    let need = getXpToNext(p.level);
    while (p.xp >= need) {
      p.xp -= need;
      p.level += 1;
      need = getXpToNext(p.level);
      this.unlockGearForLevel(p);
    }
  }

  grantItemToPlayer(p, itemId, source = '', resolvedDef = null) {
    const def = resolvedDef || this.getDefForItem(itemId);
    if (!def) return false;
    if (resolvedDef && !ITEM_CATALOG[itemId]) this.itemDefCache.set(itemId, resolvedDef);

    if ((def.maxStack || 1) > 1) {
      const existing = p.inventory.find((i) => i.itemId === itemId && (i.qty || 1) < def.maxStack);
      if (existing) {
        existing.qty = Math.min(def.maxStack, (existing.qty || 1) + 1);
        return true;
      }
    }
    if (p.inventory.length >= MAX_BAG_ITEMS) return false;
    p.inventory.push({ uid: makeUid('it'), itemId, qty: 1, starter: false, source });
    return true;
  }

  removeItemByItemId(p, itemId) {
    const idx = p.inventory.findIndex((i) => i.itemId === itemId);
    if (idx === -1) return false;
    const item = p.inventory[idx];
    if ((item.qty || 1) > 1) item.qty -= 1;
    else {
      if (p.equipped.weapon === item.uid) p.equipped.weapon = null;
      if (p.equipped.armor === item.uid) p.equipped.armor = null;
      p.hotbar = p.hotbar.map((u) => (u === item.uid ? null : u));
      p.inventory.splice(idx, 1);
    }
    return true;
  }

  sendInventorySync(p) {
    p.maxHp = this.computeMaxHp(p);
    p.hp = Math.min(p.maxHp, p.hp);
    this.sendTo(p.id, {
      type: 'inventory_sync',
      classId: p.classId,
      archerUnlocked: p.archerUnlocked,
      wizardUnlocked: p.wizardUnlocked,
      tamerUnlocked: p.tamerUnlocked,
      paladinUnlocked: p.paladinUnlocked,
      assassinUnlocked: p.assassinUnlocked,
      unlockedWeapons: p.unlockedWeapons,
      defeatedGuardians: [...(p.defeatedGuardians || [])],
      pets: p.pets,
      level: p.level,
      xp: p.xp,
      coins: ceilCoins(p.coins),
      inventory: p.inventory,
      equipped: p.equipped,
      hotbar: p.hotbar,
      hp: Math.round(p.hp * 10) / 10,
      maxHp: p.maxHp,
    });
  }

  sendQuestSync(p) {
    this.sendTo(p.id, {
      type: 'quest_sync',
      availableQuests: Object.keys(QUEST_POOL),
      activeQuest: p.activeQuest,
      completedQuests: p.completedQuests,
      completedDayUTC: p.completedDayUTC,
    });
  }

  getV13Hooks() {
    return createBossAndMobHooks({
      playersMap: this.players,
      mobsMap: this.mobs,
      worldBosses: this.worldBosses,
      sendTo: (id, m) => this.sendTo(id, m),
      broadcast: (m) => this.broadcast(m),
      grantItemToPlayer: (p, itemId, src) => this.grantItemToPlayer(p, itemId, src),
      addXpToPlayer: (p, xp) => this.addXpToPlayer(p, xp),
      sendInventorySync: (p) => this.sendInventorySync(p),
    });
  }

  handleMessage(player, msg) {
    const type = msg.type;

    if (type === 'ping') {
      this.sendTo(player.id, { type: 'pong', t: msg.t });
      return;
    }

    if (type === 'sync_profile') {
      initV13PlayerFields(player, msg);
      if (CLASS_CONFIG[msg.classId]) player.classId = msg.classId;
      player.archerUnlocked = Boolean(msg.archerUnlocked || player.archerUnlocked);
      player.wizardUnlocked = Boolean(msg.wizardUnlocked || player.wizardUnlocked);
      player.tamerUnlocked = Boolean(msg.tamerUnlocked || player.tamerUnlocked);
      player.paladinUnlocked = Boolean(msg.paladinUnlocked || player.paladinUnlocked);
      player.assassinUnlocked = Boolean(msg.assassinUnlocked || player.assassinUnlocked);
      player.level = Math.max(player.level, Math.max(1, Math.floor(Number(msg.level) || 1)));
      player.xp = Math.max(0, Math.floor(Number(msg.xp) || 0));
      player.coins = Math.max(player.coins, ceilCoins(msg.coins));
      if (Array.isArray(msg.inventory) && player.inventory.length === 0) {
        player.inventory = msg.inventory.filter((i) => i && typeof i.itemId === 'string').slice(0, MAX_BAG_ITEMS);
        player.equipped = msg.equipped || { weapon: null, armor: null };
        player.hotbar = Array.isArray(msg.hotbar) ? msg.hotbar.slice(0, HOTBAR_SLOTS) : Array(HOTBAR_SLOTS).fill(null);
      }
      if (Array.isArray(msg.pets) && player.pets.length === 0) {
        player.pets = msg.pets.slice(0, MAX_PETS);
      }
      if (msg.activeQuest && QUEST_POOL[msg.activeQuest.id]) player.activeQuest = msg.activeQuest;
      if (Array.isArray(msg.completedQuests)) {
        player.completedQuests = msg.completedQuests.filter((id) => Boolean(QUEST_POOL[id]));
      }
      player.completedDayUTC = msg.completedDayUTC || getQuestSlot();
      this.unlockGearForLevel(player);
      player.maxHp = this.computeMaxHp(player);
      player.hp = player.maxHp;
      this.sendInventorySync(player);
      this.sendQuestSync(player);
      return;
    }

    if (handleClassActiveSkill(msg, player, (id, m) => this.sendTo(id, m), (m) => this.broadcast(m))) {
      return;
    }

    if (
      handleAdminCommand(msg, player, {
        worldBosses: this.worldBosses,
        sendTo: (id, m) => this.sendTo(id, m),
        broadcast: (m) => this.broadcast(m),
        sendInventorySync: (p) => this.sendInventorySync(p),
        unlockGearForLevel: (p) => this.unlockGearForLevel(p),
      })
    ) {
      return;
    }

    // --- Wishing Fountain Endpoints ---
    if (type === 'fountain_get') {
      this.ensureFountainSynced(player.accountId).then((stats) => {
        this.sendTo(player.id, { type: 'fountain_sync', ...stats });
      });
      return;
    }

    if (type === 'fountain_donate' && !player.inDuel && !player.dead) {
      const dist = Math.hypot(player.x + 16 - PLAZA_FOUNTAIN.x, player.y + 20 - PLAZA_FOUNTAIN.y);
      if (dist <= FOUNTAIN_MOSAIC_RADIUS + 40) {
        this.processFountainDonation(player, msg.amount);
      }
      return;
    }

    if (type === 'state') {
      const prevX = player.x;
      const prevY = player.y;
      player.x = Number.isFinite(Number(msg.x)) ? Number(msg.x) : player.x;
      player.y = Number.isFinite(Number(msg.y)) ? Number(msg.y) : player.y;
      player.vx = Number(msg.vx) || 0;
      player.vy = Number(msg.vy) || 0;
      player.facing = msg.facing || player.facing;
      player.aimAngle = Number(msg.aimAngle) || 0;
      player.useAimAngle = Boolean(msg.useAimAngle);
      player.walkPhase = Number(msg.walkPhase) || 0;
      player.swingTimer = Number(msg.swingTimer) || 0;
      player.block = Boolean(msg.block);
      player.spawnProtected = Boolean(msg.spawnProtected);
      player.dead = Boolean(msg.dead);
      player.sitting = Boolean(msg.sitting);

      if (!player.inDuel && checkV13MovementGates(this.worldBosses, player, prevX, prevY, (id, m) => this.sendTo(id, m))) {
        return;
      }

      if (!player.inDuel && !player.dead && !this.activeDuel && isPointInDuelBox(player.x + 16, player.y + 20, 0)) {
        this.tryJoinDuelQueue(player);
      }

      this.broadcast({ type: 'state', ...this.serializePlayer(player) }, player.id);
      return;
    }

    if (type === 'projectile') {
      this.broadcast({ ...msg, ownerId: player.id, inDuel: player.inDuel }, player.id);
      return;
    }

    if (type === 'hit') {
      const target = this.players.get(msg.targetId);
      if (!target || target.dead || target.adminGodMode) return;
      player.combatUntil = Date.now() + 8000;
      target.combatUntil = Date.now() + 8000;
      this.sendTo(target.id, {
        type: 'hit',
        hitId: msg.hitId || '',
        attackerId: player.id,
        attackerName: player.username,
        targetId: target.id,
        amount: Number(msg.amount) || 1,
        damageType: msg.damageType === 'magical' ? 'magical' : 'physical',
        hitKind: msg.hitKind || 'projectile',
        isCrit: Boolean(msg.isCrit),
        inDuel: Boolean(player.inDuel && target.inDuel),
      });
      return;
    }

    if (type === 'hit_result') {
      if (msg.attackerId) this.sendTo(msg.attackerId, msg);
      return;
    }

    if (type === 'web_hit') {
      player.webHp = Math.max(0, Math.round((player.webHp - (Number(msg.amount) || 1)) * 10) / 10);
      this.sendTo(player.id, { type: 'web_update', webHp: player.webHp });
      return;
    }

    if (type === 'mob_hit') {
      const mob = this.mobs.get(msg.mobId);
      if (!mob || !mob.alive || player.dead || player.inDuel) return;
      const dmg = Math.max(0.5, Number(msg.amount) || 1);
      mob.hp = Math.max(0, Math.round((mob.hp - dmg) * 10) / 10);
      mob.aggro = true;
      player.combatUntil = Date.now() + 8000;
      this.broadcast({
        type: 'mob_damaged',
        mobId: mob.id,
        attackerId: player.id,
        amount: dmg,
        hp: Math.round(mob.hp),
        damageType: msg.damageType || 'physical',
        isCrit: Boolean(msg.isCrit),
      });
      if (mob.hp <= 0) this.killMob(mob, player);
      return;
    }

    if (type === 'guardian_hit') {
      if (player.dead || player.inDuel) return;
      player.combatUntil = Date.now() + 8000;
      damageGuardian(
        this.worldBosses,
        msg.guardianId,
        player,
        Number(msg.amount) || 1,
        msg.damageType === 'magical' ? 'magical' : 'physical',
        Boolean(msg.isCrit),
        this.getV13Hooks()
      );
      return;
    }

    if (type === 'altar_socket_gem') {
      const res = trySocketAltarGems(
        this.worldBosses,
        player,
        (p, itemId) => this.removeItemByItemId(p, itemId),
        (m) => this.broadcast(m)
      );
      this.sendTo(player.id, { type: 'altar_result', ...res });
      if (res.ok) this.sendInventorySync(player);
      return;
    }

    // --- Fixed Shop Buy Handler (Recognizes ALL Shop Items!) ---
    if (type === 'buy_item') {
      const def = resolveItemDef(msg.itemId, msg.itemMeta);
      if (!def || def.bossDrop || def.price <= 0) {
        this.sendTo(player.id, { type: 'store_result', ok: false, message: 'Item not available in shop.' });
        return;
      }
      if (def.unlockLevel && player.level < def.unlockLevel) {
        this.sendTo(player.id, { type: 'store_result', ok: false, message: `Requires Level ${def.unlockLevel}.` });
        return;
      }
      if (player.coins < def.price) {
        this.sendTo(player.id, { type: 'store_result', ok: false, message: `Need ${def.price} coins.` });
        return;
      }
      if (!this.grantItemToPlayer(player, msg.itemId, 'Shop', def)) {
        this.sendTo(player.id, { type: 'store_result', ok: false, message: 'Inventory is full!' });
        return;
      }
      player.coins = ceilCoins(player.coins - def.price);
      this.sendInventorySync(player);
      this.sendTo(player.id, { type: 'store_result', ok: true, message: 'Purchased!' });
      return;
    }

    if (type === 'equip_item') {
      const entry = player.inventory.find((i) => i.uid === msg.uid);
      const def = entry ? this.getDefForItem(entry.itemId) || (msg.slot ? { type: msg.slot } : null) : null;
      if (!entry || !def || (def.type !== 'weapon' && def.type !== 'armor')) return;
      if (def.classReq && def.classReq !== player.classId) {
        this.sendTo(player.id, { type: 'inv_error', message: 'Wrong class for this item.' });
        return;
      }
      player.equipped[def.type] = entry.uid;
      this.sendInventorySync(player);
      return;
    }

    if (type === 'unequip_slot') {
      if (msg.slot === 'weapon' || msg.slot === 'armor') {
        player.equipped[msg.slot] = null;
        this.sendInventorySync(player);
      }
      return;
    }

    if (type === 'use_item') {
      const idx = player.inventory.findIndex((i) => i.uid === msg.uid);
      if (idx === -1) return;
      const entry = player.inventory[idx];
      const def = this.getDefForItem(entry.itemId);
      if (!def) return;

      if (def.type === 'weapon' || def.type === 'armor') {
        if (!def.classReq || def.classReq === player.classId) {
          player.equipped[def.type] = entry.uid;
          this.sendInventorySync(player);
        }
        return;
      }

      if (def.type === 'consumable') {
        if (def.effect === 'heal') {
          const heal = def.healAmount || 25;
          player.hp = Math.min(player.maxHp, player.hp + heal);
          this.sendTo(player.id, { type: 'potion_used', hp: player.hp, amount: heal });
        } else if (def.effect === 'speed') {
          const dur = def.durationSec || SPEED_POTION_DURATION_SEC;
          player.speedBoostUntil = Date.now() + dur * 1000;
          this.sendTo(player.id, { type: 'speed_boost', until: player.speedBoostUntil, durationSec: dur });
        } else if (def.effect === 'invisibility') {
          const dur = def.durationSec || INVIS_POTION_DURATION_SEC;
          player.invisibleUntil = Date.now() + dur * 1000;
          this.sendTo(player.id, { type: 'invis_boost', until: player.invisibleUntil, durationSec: dur });
        }
        if ((entry.qty || 1) > 1) entry.qty -= 1;
        else {
          player.hotbar = player.hotbar.map((u) => (u === entry.uid ? null : u));
          player.inventory.splice(idx, 1);
        }
        this.sendInventorySync(player);
      }
      return;
    }

    if (type === 'set_hotbar') {
      const slot = Math.floor(Number(msg.slot));
      if (slot >= 0 && slot < HOTBAR_SLOTS) {
        player.hotbar[slot] = msg.uid || null;
        this.sendInventorySync(player);
      }
      return;
    }

    // --- Drop Coin (Automatically tosses into Wishing Fountain if inside mosaic circle!) ---
    if (type === 'drop_coin' && !player.inDuel) {
      const amt = Math.min(player.coins, Math.max(1, Math.floor(Number(msg.amount) || 0)));
      if (amt <= 0) return;

      const distToFountain = Math.hypot(player.x + 16 - PLAZA_FOUNTAIN.x, player.y + 20 - PLAZA_FOUNTAIN.y);
      if (distToFountain <= FOUNTAIN_MOSAIC_RADIUS) {
        this.processFountainDonation(player, amt);
        return;
      }

      player.coins = ceilCoins(player.coins - amt);
      const coin = { id: makeUid('cn'), x: Math.round(player.x + 16), y: Math.round(player.y + 38), value: amt, ownerDropAt: Date.now() };
      this.droppedCoins.set(coin.id, coin);
      this.broadcast({ type: 'coin_spawn', coin });
      this.sendInventorySync(player);
      return;
    }

    if (type === 'drop_item' && !player.inDuel) {
      const idx = player.inventory.findIndex((i) => i.uid === msg.uid);
      if (idx === -1) return;
      const entry = player.inventory[idx];
      if (entry.starter) return;
      if (player.equipped.weapon === entry.uid) player.equipped.weapon = null;
      if (player.equipped.armor === entry.uid) player.equipped.armor = null;
      player.hotbar = player.hotbar.map((u) => (u === entry.uid ? null : u));
      player.inventory.splice(idx, 1);
      const drop = { id: makeUid('dr'), itemId: entry.itemId, qty: entry.qty || 1, x: Math.round(player.x + 16), y: Math.round(player.y + 38), droppedAt: Date.now() };
      this.droppedItems.set(drop.id, drop);
      this.broadcast({ type: 'item_spawn', item: drop });
      this.sendInventorySync(player);
      return;
    }

    if (type === 'change_class') {
      const cls = CLASS_CONFIG[msg.classId];
      if (!cls) return;
      const unlockKey = `${msg.classId}Unlocked`;
      if (msg.classId !== 'basic_swordsman' && !player[unlockKey]) {
        if (player.level < cls.reqLevel || player.coins < cls.cost) {
          this.sendTo(player.id, { type: 'class_error', message: `Requires LVL ${cls.reqLevel} & ${cls.cost} coins.` });
          return;
        }
        player.coins = ceilCoins(player.coins - cls.cost);
        player[unlockKey] = true;
      }
      const prevClass = player.classId;
      player.classId = msg.classId;
      if (prevClass !== msg.classId || player.inventory.length === 0) {
        player.inventory = player.inventory.filter((i) => !i.starter);
        const sw = { uid: makeUid('sw'), itemId: cls.starterWeapon, qty: 1, starter: true };
        const sa = { uid: makeUid('sa'), itemId: cls.starterArmor, qty: 1, starter: true };
        player.inventory.push(sw, sa);
        player.equipped = { weapon: sw.uid, armor: sa.uid };
      }
      player.maxHp = this.computeMaxHp(player);
      player.hp = player.maxHp;
      this.sendInventorySync(player);
      return;
    }

    // --- 14-Quest System ---
    if (type === 'accept_quest') {
      const q = QUEST_POOL[msg.questId];
      if (!q) {
        this.sendTo(player.id, { type: 'quest_result', ok: false, message: 'Quest not found.' });
        return;
      }
      if (player.activeQuest) {
        this.sendTo(player.id, { type: 'quest_result', ok: false, message: 'Already on an active quest.' });
        return;
      }
      if (player.completedQuests.includes(q.id)) {
        this.sendTo(player.id, { type: 'quest_result', ok: false, message: 'Already completed in this cycle.' });
        return;
      }
      player.activeQuest = { id: q.id, progress: 0 };
      this.sendQuestSync(player);
      this.sendTo(player.id, { type: 'quest_result', ok: true, message: 'Quest accepted!' });
      return;
    }
    if (type === 'abandon_quest') {
      player.activeQuest = null;
      this.sendQuestSync(player);
      this.sendTo(player.id, { type: 'quest_result', ok: true, message: 'Quest abandoned.' });
      return;
    }
    if (type === 'claim_quest') {
      const q = player.activeQuest ? QUEST_POOL[player.activeQuest.id] : null;
      if (!q || player.activeQuest.progress < q.targetCount) return;
      player.activeQuest = null;
      player.completedQuests.push(q.id);
      player.coins = ceilCoins(player.coins + q.coinReward);
      this.addXpToPlayer(player, q.xpReward);
      this.sendInventorySync(player);
      this.sendQuestSync(player);
      this.sendTo(player.id, { type: 'quest_result', ok: true, claimed: true, coinReward: q.coinReward, xpReward: q.xpReward, message: 'Reward claimed!' });
      return;
    }

    // --- Pets ---
    if (type === 'summon_pet') {
      const pet = player.pets.find((p) => p.id === msg.petId);
      if (pet) {
        pet.summoned = true; pet.recalling = false; pet.x = player.x + 28; pet.y = player.y + 20;
        this.sendInventorySync(player);
        this.sendTo(player.id, { type: 'pet_status', message: `Summoned ${pet.label}!` });
      }
      return;
    }
    if (type === 'recall_pet') {
      const pet = player.pets.find((p) => p.id === msg.petId);
      if (pet) {
        pet.summoned = false; pet.recalling = false;
        this.sendInventorySync(player);
        this.sendTo(player.id, { type: 'pet_status', message: `Recalled ${pet.label}.` });
      }
      return;
    }
    if (type === 'untame_pet') {
      const idx = player.pets.findIndex((p) => p.id === msg.petId);
      if (idx !== -1) {
        const [removed] = player.pets.splice(idx, 1);
        this.sendInventorySync(player);
        this.sendTo(player.id, { type: 'pet_untamed', label: removed.label });
      }
      return;
    }

    // --- Death & Respawn ---
    if (type === 'died') {
      if (player.inDuel) { this.finishDuel(player, false); return; }
      player.dead = true;
      player.hp = 0;
      const dropped = Math.max(0, player.coins - ceilCoins(player.coins * 0.75));
      player.coins = ceilCoins(player.coins - dropped);
      if (dropped > 0) {
        const coin = { id: makeUid('cn'), x: Math.round(player.x + 16), y: Math.round(player.y + 20), value: dropped, ownerDropAt: Date.now() };
        this.droppedCoins.set(coin.id, coin);
        this.broadcast({ type: 'coin_spawn', coin });
      }
      player.inventory = player.inventory.filter((i) => this.getDefForItem(i.itemId)?.type !== 'consumable');
      this.sendTo(player.id, { type: 'death_resolved', keptLevel: player.level, keptXp: player.xp, keptCoins: player.coins, droppedCoins: dropped });
      this.sendInventorySync(player);
      return;
    }

    if (type === 'respawn') {
      player.dead = false;
      player.sitting = false;
      player.x = SPAWN_POS.x;
      player.y = SPAWN_POS.y;
      player.maxHp = this.computeMaxHp(player);
      player.hp = player.maxHp;
      player.webHp = 0;
      player.poisoned = false;
      this.sendInventorySync(player);
      return;
    }

    // --- Duel Arena ---
    if (type === 'duel_toggle_bet' && this.duelLobby) {
      this.duelLobby.betEnabled = Boolean(msg.enabled);
      if (!this.duelLobby.betEnabled) this.duelLobby.betAmount = 0;
      this.duelLobby.ready.clear();
      this.broadcastDuelLobby();
      return;
    }
    if (type === 'duel_set_bet' && this.duelLobby) {
      const p1 = this.players.get(this.duelLobby.p1);
      const p2 = this.players.get(this.duelLobby.p2);
      const cap = Math.min(p1?.coins || 0, p2?.coins || 0);
      this.duelLobby.betAmount = Math.max(0, Math.min(cap, Math.floor(Number(msg.amount) || 0)));
      this.duelLobby.ready.clear();
      this.broadcastDuelLobby();
      return;
    }
    if (type === 'duel_ready' && this.duelLobby) {
      if (msg.ready) this.duelLobby.ready.add(player.id);
      else this.duelLobby.ready.delete(player.id);
      this.broadcastDuelLobby();
      if (this.duelLobby.ready.has(this.duelLobby.p1) && this.duelLobby.ready.has(this.duelLobby.p2)) {
        this.startDuelFromLobby();
      }
      return;
    }
    if (type === 'duel_leave') { this.leaveDuelOrQueue(player, false); return; }
    if (type === 'duel_defeat' && this.activeDuel) { this.finishDuel(player, false); return; }

    // --- Chat, Emotes, Stalls & Live Friend Requests ---
    if (type === 'chat_msg') {
      const text = String(msg.text || '').trim().slice(0, 180);
      if (!text) return;
      this.broadcast({ type: 'chat_msg', channel: msg.channel || 'world', sender: player.username, senderAccountId: player.accountId, text });
      return;
    }
    if (type === 'emote') {
      player.emote = String(msg.emote || '').slice(0, 16);
      player.emoteUntil = Date.now() + 3500;
      this.broadcast({ type: 'state', ...this.serializePlayer(player) });
      return;
    }
    if (type === 'friend_request') {
      const targetName = String(msg.targetUsername || msg.username || '').trim().toLowerCase();
      const target = [...this.players.values()].find((p) => p.username.toLowerCase() === targetName && p.id !== player.id);
      if (target) {
        this.sendTo(target.id, {
          type: 'friend_request_received',
          fromAccountId: player.accountId,
          fromUsername: player.username,
        });
      }
      return;
    }
    if (type === 'stall_open') {
      if (!isPointInSafeZone(player.x + 16, player.y + 20, 0)) return;
      this.stalls.set(player.id, {
        sellerId: player.id,
        sellerAccountId: player.accountId,
        title: String(msg.title || `${player.username}'s Stall`).slice(0, 32),
        x: Math.round(player.x + 16),
        y: Math.round(player.y + 20),
        items: Array.isArray(msg.items) ? msg.items.slice(0, 8) : [],
      });
      this.broadcast({ type: 'stalls_sync', stalls: [...this.stalls.values()] });
      return;
    }
    if (type === 'stall_close') {
      this.stalls.delete(player.id);
      this.broadcast({ type: 'stalls_sync', stalls: [...this.stalls.values()] });
      return;
    }
  }

  killMob(mob, killer) {
    mob.alive = false;
    mob.hp = 0;
    mob.respawnTimer = mob.isBiomeMob ? 24 : 14;
    this.broadcast({ type: 'mob_killed', mobId: mob.id });

    if (killer) {
      this.addXpToPlayer(killer, mob.xpReward || 15);
      this.sendTo(killer.id, { type: 'mob_kill_reward', xpGained: mob.xpReward || 15 });

      if (killer.activeQuest && QUEST_POOL[killer.activeQuest.id]) {
        const qDef = QUEST_POOL[killer.activeQuest.id];
        if (qDef.targetKinds.includes(mob.kind) && killer.activeQuest.progress < qDef.targetCount) {
          killer.activeQuest.progress += 1;
          this.sendQuestSync(killer);
        }
      }

      const coinVal = (mob.coinMin || 1) + Math.floor(Math.random() * Math.max(1, (mob.coinMax || 3) - (mob.coinMin || 1) + 1));
      const coin = { id: makeUid('cn'), x: Math.round(mob.x), y: Math.round(mob.y), value: coinVal, ownerDropAt: 0 };
      this.droppedCoins.set(coin.id, coin);
      this.broadcast({ type: 'coin_spawn', coin });

      if (mob.isBiomeMob && !mob.tempAdd) {
        this.getV13Hooks().onBiomeMobKilled(mob);
      }
      this.sendInventorySync(killer);
    }
  }

  tryJoinDuelQueue(player) {
    if (this.duelLobby || this.activeDuel) return;
    if (!this.duelQueue.includes(player.id)) this.duelQueue.push(player.id);
    this.duelQueue = this.duelQueue.filter((id) => this.players.has(id) && !this.players.get(id).dead);
    if (this.duelQueue.length >= 2) {
      const [p1, p2] = this.duelQueue.splice(0, 2);
      this.duelLobby = { p1, p2, betEnabled: false, betAmount: 0, ready: new Set() };
      this.broadcastDuelLobby();
    }
  }

  broadcastDuelLobby() {
    if (!this.duelLobby) return;
    const p1 = this.players.get(this.duelLobby.p1);
    const p2 = this.players.get(this.duelLobby.p2);
    if (!p1 || !p2) { this.duelLobby = null; return; }
    const payload = {
      type: 'duel_state',
      p1: { id: p1.id, username: p1.username, level: p1.level, classId: p1.classId, coins: p1.coins, ready: this.duelLobby.ready.has(p1.id) },
      p2: { id: p2.id, username: p2.username, level: p2.level, classId: p2.classId, coins: p2.coins, ready: this.duelLobby.ready.has(p2.id) },
      betEnabled: this.duelLobby.betEnabled,
      betAmount: this.duelLobby.betAmount,
    };
    this.sendTo(p1.id, payload);
    this.sendTo(p2.id, payload);
  }

  startDuelFromLobby() {
    const lob = this.duelLobby;
    this.duelLobby = null;
    const p1 = this.players.get(lob.p1);
    const p2 = this.players.get(lob.p2);
    if (!p1 || !p2) return;
    const bet = lob.betEnabled ? Math.min(lob.betAmount, p1.coins, p2.coins) : 0;
    if (bet > 0) { p1.coins -= bet; p2.coins -= bet; this.sendInventorySync(p1); this.sendInventorySync(p2); }
    p1.inDuel = true; p1.sitting = false; p1.x = ARENA_SPAWN_P1.x; p1.y = ARENA_SPAWN_P1.y; p1.hp = p1.maxHp;
    p2.inDuel = true; p2.sitting = false; p2.x = ARENA_SPAWN_P2.x; p2.y = ARENA_SPAWN_P2.y; p2.hp = p2.maxHp;
    this.activeDuel = {
      p1: p1.id, p2: p2.id, betAmount: bet,
      border: { active: true, stage: 0, dps: 5, nextShrinkAt: Date.now() + 25000, safeRect: { minX: ARENA_ZONE.x + 18, maxX: ARENA_ZONE.x + ARENA_ZONE.w - 18, minY: ARENA_ZONE.y + 18, maxY: ARENA_ZONE.y + ARENA_ZONE.h - 18 } },
      borderTick: 0,
    };
    this.sendTo(p1.id, { type: 'duel_start', opponentId: p2.id, opponentName: p2.username, betAmount: bet, spawn: ARENA_SPAWN_P1, facing: 'right', border: this.activeDuel.border });
    this.sendTo(p2.id, { type: 'duel_start', opponentId: p1.id, opponentName: p1.username, betAmount: bet, spawn: ARENA_SPAWN_P2, facing: 'left', border: this.activeDuel.border });
  }

  finishDuel(loser, disconnected) {
    if (!this.activeDuel) return;
    const { p1, p2, betAmount } = this.activeDuel;
    const winnerId = loser.id === p1 ? p2 : p1;
    const winner = this.players.get(winnerId);
    this.activeDuel = null;
    if (winner) {
      winner.inDuel = false; winner.hp = winner.maxHp; winner.x = SPAWN_POS.x; winner.y = SPAWN_POS.y;
      if (betAmount > 0) winner.coins += betAmount * 2;
      this.sendInventorySync(winner);
      this.sendTo(winner.id, { type: 'duel_result', won: true, winnerName: winner.username, loserName: loser.username, betAmount, exitPos: SPAWN_POS });
    }
    if (!disconnected && loser) {
      loser.inDuel = false; loser.hp = loser.maxHp; loser.x = SPAWN_POS.x; loser.y = SPAWN_POS.y;
      this.sendInventorySync(loser);
      this.sendTo(loser.id, { type: 'duel_result', won: false, winnerName: winner?.username || 'Opponent', loserName: loser.username, betAmount, exitPos: SPAWN_POS });
    }
  }

  leaveDuelOrQueue(player, disconnected) {
    this.duelQueue = this.duelQueue.filter((id) => id !== player.id);
    if (this.duelLobby && (this.duelLobby.p1 === player.id || this.duelLobby.p2 === player.id)) {
      const otherId = this.duelLobby.p1 === player.id ? this.duelLobby.p2 : this.duelLobby.p1;
      this.duelLobby = null;
      this.sendTo(player.id, { type: 'duel_closed', reason: 'Left duel lobby.' });
      this.sendTo(otherId, { type: 'duel_closed', reason: `${player.username} left the duel lobby.` });
    }
    if (this.activeDuel && (this.activeDuel.p1 === player.id || this.activeDuel.p2 === player.id)) {
      this.finishDuel(player, disconnected);
    }
  }

  tick(dt) {
    const now = Date.now();
    const hooks = this.getV13Hooks();
    const activePlayers = [...this.players.values()].filter((p) => !p.dead && !p.inDuel);

    for (const p of activePlayers) {
      const cx = p.x + 16;
      const cy = p.y + 20;

      if (isPointInSafeZone(cx, cy, 0) && now >= (p.combatUntil || 0) && p.hp < p.maxHp) {
        p.safeHealTimer += dt;
        if (p.safeHealTimer >= SAFE_HEAL_INTERVAL_SEC) {
          p.safeHealTimer = 0;
          p.hp = Math.min(p.maxHp, p.hp + SAFE_HEAL_AMOUNT);
          this.sendTo(p.id, { type: 'safe_heal', hp: p.hp, amount: SAFE_HEAL_AMOUNT });
        }
      } else {
        p.safeHealTimer = 0;
      }

      if (isPointInAfkZone(cx, cy)) {
        p.afkTimer += dt;
        if (p.afkTimer >= AFK_COIN_INTERVAL_SEC) {
          p.afkTimer = 0;
          p.coins = ceilCoins(p.coins + AFK_COIN_REWARD);
          this.sendTo(p.id, { type: 'afk_coin', amount: AFK_COIN_REWARD, coins: p.coins });
        }
      } else {
        p.afkTimer = 0;
      }

      for (const [cid, c] of this.droppedCoins.entries()) {
        if (now - (c.ownerDropAt || 0) < 600) continue;
        if (Math.hypot(cx - c.x, cy - c.y) <= 34) {
          this.droppedCoins.delete(cid);
          p.coins = ceilCoins(p.coins + c.value);
          this.broadcast({ type: 'coin_picked', coinId: cid, pickerId: p.id, value: c.value });
          this.sendInventorySync(p);
        }
      }

      for (const [did, d] of this.droppedItems.entries()) {
        if (now - (d.droppedAt || 0) < 600) continue;
        if (Math.hypot(cx - d.x, cy - d.y) <= 34 && this.grantItemToPlayer(p, d.itemId, 'Ground')) {
          this.droppedItems.delete(did);
          this.broadcast({ type: 'item_picked', dropId: did, pickerId: p.id, itemId: d.itemId });
          this.sendInventorySync(p);
        }
      }
    }

    // Mainland Mobs AI
    for (const m of this.mobs.values()) {
      if (m.isBiomeMob) continue;
      if (!m.alive) {
        m.respawnTimer -= dt;
        if (m.respawnTimer <= 0) {
          m.alive = true; m.hp = m.maxHp; m.x = m.homeX; m.y = m.homeY; m.vx = 0; m.vy = 0; m.aggro = false;
        }
        continue;
      }
      if (m.attackTimer > 0) m.attackTimer = Math.max(0, m.attackTimer - dt);
      let target = null;
      let bestD = m.aggroRange;
      for (const p of activePlayers) {
        if (isPointInSafeZone(p.x + 16, p.y + 20, 0) || now < (p.invisibleUntil || 0) || now < (p.shadowStepUntil || 0)) continue;
        const d = Math.hypot(p.x + 16 - m.x, p.y + 20 - m.y);
        if (d < bestD) { bestD = d; target = p; }
      }
      if (!target || Math.hypot(m.x - m.homeX, m.y - m.homeY) > 420) {
        m.aggro = false;
        const dh = Math.hypot(m.x - m.homeX, m.y - m.homeY);
        if (dh > 20) {
          const a = Math.atan2(m.homeY - m.y, m.homeX - m.x);
          m.vx = Math.cos(a) * m.speed * 0.7; m.vy = Math.sin(a) * m.speed * 0.7;
          m.x += m.vx * dt; m.y += m.vy * dt;
        } else { m.vx = 0; m.vy = 0; }
      } else {
        m.aggro = true;
        const a = Math.atan2(target.y + 20 - m.y, target.x + 16 - m.x);
        if (bestD > m.attackRange * 0.85) {
          const nx = m.x + Math.cos(a) * m.speed * dt;
          const ny = m.y + Math.sin(a) * m.speed * dt;
          if (!isPointInSafeZone(nx, ny, 24)) { m.x = nx; m.y = ny; m.vx = Math.cos(a) * m.speed; m.vy = Math.sin(a) * m.speed; }
        } else { m.vx = 0; m.vy = 0; }
        if (bestD <= m.attackRange + 14 && m.attackTimer <= 0) {
          m.attackTimer = m.attackCooldown;
          hooks.damagePlayer(target, m.damage, m.damageType, m.label, m.id);
          if (m.poisonDps > 0) hooks.poisonPlayer(target, m.poisonDps, 5);
          if (m.webOnHit && Math.random() < 0.25) hooks.webPlayer(target, 10);
        }
      }
    }

    tickBiomeMobs(this.mobs, dt, this.players, hooks);
    tickWorldBossesAndHazards(this.worldBosses, dt, this.players, hooks);

    if (this.activeDuel?.border?.active) {
      const b = this.activeDuel.border;
      if (now >= b.nextShrinkAt && b.stage < 4) {
        b.stage += 1; b.dps = 5 + b.stage * 4; b.nextShrinkAt = now + 20000;
        const inset = b.stage * 58;
        b.safeRect = { minX: ARENA_ZONE.x + 18 + inset, maxX: ARENA_ZONE.x + ARENA_ZONE.w - 18 - inset, minY: ARENA_ZONE.y + 18 + inset, maxY: ARENA_ZONE.y + ARENA_ZONE.h - 18 - inset };
      }
      if (b.stage > 0) {
        this.activeDuel.borderTick += dt;
        if (this.activeDuel.borderTick >= 1.0) {
          this.activeDuel.borderTick -= 1.0;
          for (const pid of [this.activeDuel.p1, this.activeDuel.p2]) {
            const dp = this.players.get(pid);
            if (!dp || dp.dead) continue;
            const px = dp.x + 16; const py = dp.y + 20;
            if (px < b.safeRect.minX || px > b.safeRect.maxX || py < b.safeRect.minY || py > b.safeRect.maxY) {
              this.sendTo(dp.id, { type: 'arena_border_hit', amount: b.dps });
            }
          }
        }
      }
    }

    this.broadcastAccum += dt;
    if (this.broadcastAccum >= 0.2) {
      this.broadcastAccum = 0;
      this.broadcast({ type: 'mobs_tick', mobs: [...this.mobs.values()].map((m) => this.serializeMob(m)) });
      const wbSnap = serializeWorldBossState(this.worldBosses);
      this.broadcast({ type: 'world_boss_tick', ...wbSnap });
      this.broadcast({
        type: 'arena_meta',
        queueCount: this.duelLobby ? 2 : this.duelQueue.length,
        busy: Boolean(this.activeDuel),
        border: this.activeDuel?.border || null,
      });
    }
  }
}
