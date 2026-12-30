import { ITEM_DEFS, MARKETPLACE_FEE_PCT, ceilCoins, jsonResponse } from "./worldConfig.js";

const MAX_PARTY_SIZE = 5;
const MAX_GUILD_SIZE = 40;
const PRESENCE_STALE_MS = 65000;
const FINDER_EXPIRE_MS = 15 * 60 * 1000;

export class SocialHub {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.loaded = false;
    this.profiles = {};       // accountId -> profile object
    this.usernameIndex = {};  // lowercase username -> accountId
    this.friends = {};        // accountId -> { list: [], incoming: [], blocked: [] }
    this.parties = {};        // partyId -> { id, leaderId, members: [], invites: [], goal: "" }
    this.partyByAccount = {}; // accountId -> partyId
    this.partyFinder = [];    // [{ id, partyId, leaderId, leaderName, goal, membersCount, maxMembers, serverId, serverName, createdAt }]
    this.guilds = {};         // guildId -> { id, name, tag, emblem, leaderId, announcement, xp, level, members: { accId: { role, joinedAt } }, invites: [] }
    this.guildByAccount = {}; // accountId -> guildId
    this.marketplace = [];    // [{ id, sellerId, sellerName, itemId, qty, source, price, rarity, createdAt }]
    this.marketEarnings = {}; // accountId -> pending coins from sold listings
    this.tradeLogs = [];      // last 150 server-verified trade records
    this.inbox = {};          // accountId -> [events...] (in-memory cross-server queue)
    this.seq = 1;
  }

  nextId(prefix = "soc") {
    return `${prefix}_${Date.now().toString(36)}_${this.seq++}`;
  }

  async ensureLoaded() {
    if (this.loaded) return;
    this.loaded = true;
    try {
      const saved = await this.state.storage.get("hub_v12");
      if (saved && typeof saved === "object") {
        this.profiles = saved.profiles || {};
        this.usernameIndex = saved.usernameIndex || {};
        this.friends = saved.friends || {};
        this.guilds = saved.guilds || {};
        this.guildByAccount = saved.guildByAccount || {};
        this.marketplace = Array.isArray(saved.marketplace) ? saved.marketplace : [];
        this.marketEarnings = saved.marketEarnings || {};
        this.tradeLogs = Array.isArray(saved.tradeLogs) ? saved.tradeLogs : [];
      }
    } catch {}
  }

  async persist() {
    try {
      await this.state.storage.put("hub_v12", {
        profiles: this.profiles,
        usernameIndex: this.usernameIndex,
        friends: this.friends,
        guilds: this.guilds,
        guildByAccount: this.guildByAccount,
        marketplace: this.marketplace,
        marketEarnings: this.marketEarnings,
        tradeLogs: this.tradeLogs.slice(-150),
      });
    } catch {}
  }

  ensureProfile(accountId, username = "") {
    if (!accountId) return null;
    let p = this.profiles[accountId];
    if (!p) {
      p = {
        accountId,
        username: username || "Adventurer",
        classId: "basic_swordsman",
        level: 1,
        title: "",
        playtimeSec: 0,
        guardiansDefeated: [],
        bossVictories: 0,
        equipped: { weaponId: null, armorId: null },
        tradeStats: { completed: 0, cancelled: 0, restrictions: "None" },
        statusPref: "online", // online | busy | hidden
        online: false,
        lastSeenAt: 0,
        serverId: "",
        serverName: "",
      };
      this.profiles[accountId] = p;
    }
    if (username) {
      const oldKey = (p.username || "").toLowerCase();
      if (oldKey && this.usernameIndex[oldKey] === accountId) delete this.usernameIndex[oldKey];
      p.username = username;
      this.usernameIndex[username.toLowerCase()] = accountId;
    }
    return p;
  }

  ensureFriends(accountId) {
    if (!this.friends[accountId]) {
      this.friends[accountId] = { list: [], incoming: [], blocked: [] };
    }
    return this.friends[accountId];
  }

  pushInbox(accountId, event) {
    if (!accountId) return;
    if (!this.inbox[accountId]) this.inbox[accountId] = [];
    this.inbox[accountId].push({ ...event, t: Date.now() });
    if (this.inbox[accountId].length > 50) this.inbox[accountId].shift();
  }

  getVisibleStatus(p, now = Date.now()) {
    if (!p) return "offline";
    const isFresh = p.online && now - (p.lastSeenAt || 0) < PRESENCE_STALE_MS;
    if (!isFresh || p.statusPref === "hidden") return "offline";
    return p.statusPref === "busy" ? "busy" : "online";
  }

  formatPublicProfile(accountId, now = Date.now()) {
    const p = this.profiles[accountId];
    if (!p) return null;
    const gId = this.guildByAccount[accountId];
    const g = gId ? this.guilds[gId] : null;
    const status = this.getVisibleStatus(p, now);
    return {
      accountId: p.accountId,
      username: p.username,
      classId: p.classId,
      level: p.level,
      title: p.title || "",
      status,
      statusPref: p.statusPref || "online",
      serverId: status === "offline" ? "" : p.serverId || "",
      serverName: status === "offline" ? "" : p.serverName || "",
      guildId: g ? g.id : "",
      guildName: g ? g.name : "",
      guildTag: g ? g.tag : "",
      guildEmblem: g ? g.emblem : "",
      playtimeHours: Math.floor((p.playtimeSec || 0) / 3600),
      playtimeMin: Math.floor(((p.playtimeSec || 0) % 3600) / 60),
      guardiansDefeated: Array.isArray(p.guardiansDefeated) ? p.guardiansDefeated : [],
      bossVictories: p.bossVictories || 0,
      equipped: p.equipped || { weaponId: null, armorId: null },
      tradeStats: p.tradeStats || { completed: 0, cancelled: 0, restrictions: "None" },
    };
  }

  formatFriendsSnapshot(accountId, now = Date.now()) {
    const f = this.ensureFriends(accountId);
    const list = f.list.map((fid) => {
      const pub = this.formatPublicProfile(fid, now);
      return pub || { accountId: fid, username: "Player", status: "offline", level: 1, classId: "basic_swordsman" };
    });
    const incoming = f.incoming.map((fid) => ({
      accountId: fid,
      username: this.profiles[fid]?.username || "Player",
      level: this.profiles[fid]?.level || 1,
    }));
    return {
      list,
      incoming,
      blocked: f.blocked,
      statusPref: this.profiles[accountId]?.statusPref || "online",
    };
  }

  formatParty(partyId, now = Date.now()) {
    const party = this.parties[partyId];
    if (!party) return null;
    return {
      id: party.id,
      leaderId: party.leaderId,
      goal: party.goal || "",
      members: party.members.map((accId) => {
        const p = this.profiles[accId];
        return {
          accountId: accId,
          username: p?.username || "Player",
          classId: p?.classId || "basic_swordsman",
          level: p?.level || 1,
          status: this.getVisibleStatus(p, now),
          serverId: p?.serverId || "",
          serverName: p?.serverName || "",
        };
      }),
    };
  }

  formatGuild(guildId, now = Date.now()) {
    const g = this.guilds[guildId];
    if (!g) return null;
    const members = Object.entries(g.members || {}).map(([accId, info]) => {
      const p = this.profiles[accId];
      return {
        accountId: accId,
        username: p?.username || "Player",
        classId: p?.classId || "basic_swordsman",
        level: p?.level || 1,
        role: info.role || "Member",
        status: this.getVisibleStatus(p, now),
        serverName: p?.serverName || "",
      };
    });
    return {
      id: g.id,
      name: g.name,
      tag: g.tag,
      emblem: g.emblem,
      leaderId: g.leaderId,
      announcement: g.announcement || "",
      level: g.level || 1,
      xp: g.xp || 0,
      maxMembers: MAX_GUILD_SIZE,
      members,
    };
  }

  broadcastPartyUpdate(partyId) {
    const party = this.parties[partyId];
    if (!party) return;
    const snap = this.formatParty(partyId);
    for (const accId of party.members) {
      this.pushInbox(accId, { type: "party_sync", party: snap });
    }
  }

  broadcastGuildUpdate(guildId) {
    const g = this.guilds[guildId];
    if (!g) return;
    const snap = this.formatGuild(guildId);
    for (const accId of Object.keys(g.members || {})) {
      this.pushInbox(accId, { type: "guild_sync", guild: snap });
    }
  }

  removeFromParty(accountId, reason = "") {
    const pId = this.partyByAccount[accountId];
    if (!pId) return;
    delete this.partyByAccount[accountId];
    const party = this.parties[pId];
    this.pushInbox(accountId, { type: "party_sync", party: null, reason });
    if (!party) return;
    party.members = party.members.filter((m) => m !== accountId);
    if (party.members.length === 0) {
      delete this.parties[pId];
      this.partyFinder = this.partyFinder.filter((f) => f.partyId !== pId);
      return;
    }
    if (party.leaderId === accountId) party.leaderId = party.members[0];
    this.broadcastPartyUpdate(pId);
  }

  async fetch(request) {
    await this.ensureLoaded();
    const url = new URL(request.url);
    const now = Date.now();
    let body = {};
    if (request.method === "POST") {
      try { body = await request.json(); } catch { body = {}; }
    }

    // 1. Presence & Profile Sync
    if (url.pathname === "/presence") {
      const accId = String(body.accountId || "");
      if (!accId) return jsonResponse({ ok: false }, 400);
      const p = this.ensureProfile(accId, String(body.username || "").trim());
      const wasOnline = this.getVisibleStatus(p, now) !== "offline";

      if (body.offline) {
        p.online = false;
      } else {
        p.online = true;
        p.lastSeenAt = now;
        if (body.classId) p.classId = String(body.classId);
        if (Number.isFinite(Number(body.level))) p.level = Math.max(1, Math.floor(Number(body.level)));
        if (body.serverId) p.serverId = String(body.serverId);
        if (body.serverName) p.serverName = String(body.serverName);
        if (body.equipped) p.equipped = body.equipped;
        if (Number.isFinite(Number(body.playtimeDeltaSec))) {
          p.playtimeSec = (p.playtimeSec || 0) + Math.max(0, Number(body.playtimeDeltaSec));
        }
        if (body.title) p.title = String(body.title).slice(0, 32);
        if (Array.isArray(body.guardiansDefeated)) {
          p.guardiansDefeated = [...new Set([...(p.guardiansDefeated || []), ...body.guardiansDefeated])];
        }
        if (Number.isFinite(Number(body.bossVictoriesAdd)) && Number(body.bossVictoriesAdd) > 0) {
          p.bossVictories = (p.bossVictories || 0) + Math.floor(Number(body.bossVictoriesAdd));
        }
      }

      const nowOnline = this.getVisibleStatus(p, now) !== "offline";
      if (!wasOnline && nowOnline) {
        const f = this.ensureFriends(accId);
        for (const fid of f.list) {
          this.pushInbox(fid, {
            type: "friend_online",
            accountId: accId,
            username: p.username,
            serverName: p.serverName,
          });
        }
      }

      await this.persist();
      const partyId = this.partyByAccount[accId];
      const guildId = this.guildByAccount[accId];
      return jsonResponse({
        ok: true,
        profile: this.formatPublicProfile(accId, now),
        friends: this.formatFriendsSnapshot(accId, now),
        party: partyId ? this.formatParty(partyId, now) : null,
        guild: guildId ? this.formatGuild(guildId, now) : null,
        pendingEarnings: ceilCoins(this.marketEarnings[accId] || 0),
      });
    }

    // 2. Poll Cross-Server Events for an entire ArenaRoom
    if (url.pathname === "/poll_events") {
      const ids = Array.isArray(body.accountIds) ? body.accountIds : [];
      const delivered = {};
      for (const id of ids) {
        if (this.profiles[id]) this.profiles[id].lastSeenAt = now;
        if (this.inbox[id]?.length) {
          delivered[id] = this.inbox[id];
          this.inbox[id] = [];
        }
      }
      return jsonResponse({ ok: true, events: delivered });
    }

    // 3. Profile Lookup & Search
    if (url.pathname === "/profile") {
      const targetAcc = String(body.targetAccountId || "");
      const targetName = String(body.username || "").trim().toLowerCase();
      const resolvedId = targetAcc || this.usernameIndex[targetName] || "";
      if (!resolvedId || !this.profiles[resolvedId]) {
        return jsonResponse({ ok: false, error: "Player not found." });
      }
      return jsonResponse({ ok: true, profile: this.formatPublicProfile(resolvedId, now) });
    }

    // 4. Friends & Block System
    if (url.pathname === "/friends") {
      const accId = String(body.accountId || "");
      const action = String(body.action || "");
      if (!accId) return jsonResponse({ ok: false, error: "Missing accountId." });
      const me = this.ensureProfile(accId, body.username);
      const myF = this.ensureFriends(accId);

      if (action === "list") {
        return jsonResponse({ ok: true, friends: this.formatFriendsSnapshot(accId, now) });
      }
      if (action === "set_status") {
        const pref = ["online", "busy", "hidden"].includes(body.statusPref) ? body.statusPref : "online";
        me.statusPref = pref;
        await this.persist();
        return jsonResponse({ ok: true, friends: this.formatFriendsSnapshot(accId, now) });
      }
      if (action === "block" || action === "unblock") {
        const tid = String(body.targetAccountId || this.usernameIndex[String(body.targetUsername || "").toLowerCase()] || "");
        if (!tid || tid === accId) return jsonResponse({ ok: false, error: "Invalid player." });
        if (action === "block") {
          if (!myF.blocked.includes(tid)) myF.blocked.push(tid);
          myF.list = myF.list.filter((id) => id !== tid);
          myF.incoming = myF.incoming.filter((id) => id !== tid);
          const otherF = this.ensureFriends(tid);
          otherF.list = otherF.list.filter((id) => id !== accId);
        } else {
          myF.blocked = myF.blocked.filter((id) => id !== tid);
        }
        await this.persist();
        return jsonResponse({ ok: true, friends: this.formatFriendsSnapshot(accId, now) });
      }
      if (action === "request") {
        const tid = String(body.targetAccountId || this.usernameIndex[String(body.targetUsername || "").trim().toLowerCase()] || "");
        if (!tid || tid === accId || !this.profiles[tid]) return jsonResponse({ ok: false, error: "Player not found." });
        const otherF = this.ensureFriends(tid);
        if (otherF.blocked.includes(accId)) return jsonResponse({ ok: false, error: "Cannot add this player." });
        if (myF.list.includes(tid)) return jsonResponse({ ok: false, error: "Already friends!" });
        if (!otherF.incoming.includes(accId)) otherF.incoming.push(accId);
        this.pushInbox(tid, { type: "friend_request", fromAccountId: accId, fromUsername: me.username, friends: this.formatFriendsSnapshot(tid, now) });
        await this.persist();
        return jsonResponse({ ok: true, message: `Friend request sent to ${this.profiles[tid].username}.`, friends: this.formatFriendsSnapshot(accId, now) });
      }
      if (action === "accept") {
        const tid = String(body.targetAccountId || "");
        if (!myF.incoming.includes(tid)) return jsonResponse({ ok: false, error: "No pending request." });
        myF.incoming = myF.incoming.filter((id) => id !== tid);
        if (!myF.list.includes(tid)) myF.list.push(tid);
        const otherF = this.ensureFriends(tid);
        otherF.incoming = otherF.incoming.filter((id) => id !== accId);
        if (!otherF.list.includes(accId)) otherF.list.push(accId);
        this.pushInbox(tid, { type: "friends_sync", friends: this.formatFriendsSnapshot(tid, now), notice: `${me.username} accepted your friend request!` });
        await this.persist();
        return jsonResponse({ ok: true, friends: this.formatFriendsSnapshot(accId, now) });
      }
      if (action === "decline") {
        const tid = String(body.targetAccountId || "");
        myF.incoming = myF.incoming.filter((id) => id !== tid);
        await this.persist();
        return jsonResponse({ ok: true, friends: this.formatFriendsSnapshot(accId, now) });
      }
      if (action === "remove") {
        const tid = String(body.targetAccountId || "");
        myF.list = myF.list.filter((id) => id !== tid);
        const otherF = this.ensureFriends(tid);
        otherF.list = otherF.list.filter((id) => id !== accId);
        this.pushInbox(tid, { type: "friends_sync", friends: this.formatFriendsSnapshot(tid, now) });
        await this.persist();
        return jsonResponse({ ok: true, friends: this.formatFriendsSnapshot(accId, now) });
      }
      return jsonResponse({ ok: false, error: "Unknown friend action." });
    }

    // 5. Cross-Server Whispers, Party Chat & Guild Chat
    if (url.pathname === "/chat_relay") {
      const fromAcc = String(body.accountId || "");
      const fromName = this.profiles[fromAcc]?.username || String(body.username || "Player");
      const channel = String(body.channel || "");
      const text = String(body.text || "").trim().slice(0, 180);
      if (!fromAcc || !text) return jsonResponse({ ok: false });

      if (channel === "whisper") {
        const tid = String(body.targetAccountId || this.usernameIndex[String(body.targetUsername || "").trim().toLowerCase()] || "");
        if (!tid || !this.profiles[tid]) return jsonResponse({ ok: false, error: "Player not found." });
        if (this.ensureFriends(tid).blocked.includes(fromAcc)) return jsonResponse({ ok: false, error: "Message blocked." });
        const targetName = this.profiles[tid].username;
        this.pushInbox(tid, { type: "chat_msg", channel: "whisper", fromAccountId: fromAcc, fromUsername: fromName, toUsername: targetName, text });
        return jsonResponse({ ok: true, toUsername: targetName, toAccountId: tid });
      }
      if (channel === "party") {
        const pId = this.partyByAccount[fromAcc];
        const party = pId ? this.parties[pId] : null;
        if (!party) return jsonResponse({ ok: false, error: "You are not in a party." });
        for (const memberAcc of party.members) {
          this.pushInbox(memberAcc, { type: "chat_msg", channel: "party", fromAccountId: fromAcc, fromUsername: fromName, text });
        }
        return jsonResponse({ ok: true });
      }
      if (channel === "guild") {
        const gId = this.guildByAccount[fromAcc];
        const guild = gId ? this.guilds[gId] : null;
        if (!guild) return jsonResponse({ ok: false, error: "You are not in a guild." });
        for (const memberAcc of Object.keys(guild.members || {})) {
          this.pushInbox(memberAcc, { type: "chat_msg", channel: "guild", fromAccountId: fromAcc, fromUsername: fromName, guildTag: guild.tag, text });
        }
        return jsonResponse({ ok: true });
      }
      return jsonResponse({ ok: false });
    }

    // 6. Cross-Server Party & Party Finder System (Up to 5 Members)
    if (url.pathname === "/party") {
      const accId = String(body.accountId || "");
      const action = String(body.action || "");
      const me = this.ensureProfile(accId, body.username);
      if (!me) return jsonResponse({ ok: false, error: "Missing identity." });

      if (action === "info") {
        const pId = this.partyByAccount[accId];
        return jsonResponse({ ok: true, party: pId ? this.formatParty(pId, now) : null });
      }
      if (action === "invite") {
        const tid = String(body.targetAccountId || this.usernameIndex[String(body.targetUsername || "").trim().toLowerCase()] || "");
        if (!tid || tid === accId || !this.profiles[tid]) return jsonResponse({ ok: false, error: "Player not found." });
        if (this.ensureFriends(tid).blocked.includes(accId)) return jsonResponse({ ok: false, error: "Cannot invite this player." });
        if (this.partyByAccount[tid]) return jsonResponse({ ok: false, error: "Player is already in a party." });

        let pId = this.partyByAccount[accId];
        if (!pId) {
          pId = this.nextId("pty");
          this.parties[pId] = { id: pId, leaderId: accId, members: [accId], invites: [], goal: "" };
          this.partyByAccount[accId] = pId;
        }
        const party = this.parties[pId];
        if (party.leaderId !== accId) return jsonResponse({ ok: false, error: "Only the party leader can invite." });
        if (party.members.length >= MAX_PARTY_SIZE) return jsonResponse({ ok: false, error: "Party is full (5/5)." });
        if (!party.invites.includes(tid)) party.invites.push(tid);
        this.pushInbox(tid, { type: "party_invite", partyId: pId, fromAccountId: accId, fromUsername: me.username, goal: party.goal });
        this.broadcastPartyUpdate(pId);
        return jsonResponse({ ok: true, message: `Party invite sent to ${this.profiles[tid].username}.`, party: this.formatParty(pId, now) });
      }
      if (action === "accept") {
        const pId = String(body.partyId || "");
        const party = this.parties[pId];
        if (!party) return jsonResponse({ ok: false, error: "Party no longer exists." });
        if (party.members.length >= MAX_PARTY_SIZE) return jsonResponse({ ok: false, error: "Party is already full." });
        if (!party.invites.includes(accId) && !body.fromFinder) return jsonResponse({ ok: false, error: "Invite expired." });
        if (this.partyByAccount[accId]) this.removeFromParty(accId);
        party.invites = party.invites.filter((i) => i !== accId);
        if (!party.members.includes(accId)) party.members.push(accId);
        this.partyByAccount[accId] = pId;
        this.broadcastPartyUpdate(pId);
        return jsonResponse({ ok: true, party: this.formatParty(pId, now) });
      }
      if (action === "leave") {
        this.removeFromParty(accId, "Left party.");
        return jsonResponse({ ok: true, party: null });
      }
      if (action === "kick") {
        const pId = this.partyByAccount[accId];
        const party = pId ? this.parties[pId] : null;
        const tid = String(body.targetAccountId || "");
        if (!party || party.leaderId !== accId || tid === accId) return jsonResponse({ ok: false, error: "Cannot kick member." });
        this.removeFromParty(tid, "Removed from party by leader.");
        return jsonResponse({ ok: true, party: this.formatParty(pId, now) });
      }
      if (action === "finder_list") {
        this.partyFinder = this.partyFinder.filter((f) => now - f.createdAt < FINDER_EXPIRE_MS && this.parties[f.partyId] && this.parties[f.partyId].members.length < MAX_PARTY_SIZE);
        const list = this.partyFinder.map((f) => ({
          ...f,
          membersCount: this.parties[f.partyId]?.members.length || 1,
          maxMembers: MAX_PARTY_SIZE,
        }));
        return jsonResponse({ ok: true, listings: list });
      }
      if (action === "finder_post") {
        const goal = String(body.goal || "Guardian Hunt").trim().slice(0, 48);
        let pId = this.partyByAccount[accId];
        if (!pId) {
          pId = this.nextId("pty");
          this.parties[pId] = { id: pId, leaderId: accId, members: [accId], invites: [], goal };
          this.partyByAccount[accId] = pId;
        }
        const party = this.parties[pId];
        if (party.leaderId !== accId) return jsonResponse({ ok: false, error: "Only the party leader can list in Party Finder." });
        party.goal = goal;
        this.partyFinder = this.partyFinder.filter((f) => f.partyId !== pId);
        this.partyFinder.push({
          id: this.nextId("pf"),
          partyId: pId,
          leaderId: accId,
          leaderName: me.username,
          goal,
          serverId: me.serverId || "server-1",
          serverName: me.serverName || "Server 1",
          createdAt: now,
        });
        this.broadcastPartyUpdate(pId);
        return jsonResponse({ ok: true, party: this.formatParty(pId, now) });
      }
      if (action === "finder_remove") {
        const pId = this.partyByAccount[accId];
        if (pId) this.partyFinder = this.partyFinder.filter((f) => f.partyId !== pId);
        return jsonResponse({ ok: true });
      }
      return jsonResponse({ ok: false, error: "Unknown party action." });
    }

    // 7. Guild System (30-40 Members, Custom Emblem, Ranks, Announcements, Guild XP)
    if (url.pathname === "/guild") {
      const accId = String(body.accountId || "");
      const action = String(body.action || "");
      const me = this.ensureProfile(accId, body.username);
      if (!me) return jsonResponse({ ok: false, error: "Missing identity." });

      if (action === "info") {
        const gId = this.guildByAccount[accId];
        return jsonResponse({ ok: true, guild: gId ? this.formatGuild(gId, now) : null });
      }
      if (action === "create") {
        if (this.guildByAccount[accId]) return jsonResponse({ ok: false, error: "Leave your current guild first." });
        const name = String(body.name || "").trim().slice(0, 22);
        const tag = String(body.tag || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
        const emblem = String(body.emblem || "⚔").slice(0, 4);
        if (name.length < 3 || tag.length < 2) return jsonResponse({ ok: false, error: "Name (3+) and Tag (2-4 chars) required." });
        const dup = Object.values(this.guilds).some((g) => g.name.toLowerCase() === name.toLowerCase());
        if (dup) return jsonResponse({ ok: false, error: "Guild name already taken." });
        const gId = this.nextId("gld");
        this.guilds[gId] = {
          id: gId, name, tag, emblem, leaderId: accId, announcement: `Welcome to ${name}!`,
          xp: 0, level: 1, members: { [accId]: { role: "Leader", joinedAt: now } }, invites: [],
        };
        this.guildByAccount[accId] = gId;
        await this.persist();
        return jsonResponse({ ok: true, guild: this.formatGuild(gId, now) });
      }
      if (action === "invite") {
        const gId = this.guildByAccount[accId];
        const g = gId ? this.guilds[gId] : null;
        if (!g) return jsonResponse({ ok: false, error: "Not in a guild." });
        const myRole = g.members[accId]?.role;
        if (myRole !== "Leader" && myRole !== "Officer") return jsonResponse({ ok: false, error: "Only Leaders & Officers can invite." });
        if (Object.keys(g.members).length >= MAX_GUILD_SIZE) return jsonResponse({ ok: false, error: "Guild is full (40/40)." });
        const tid = String(body.targetAccountId || this.usernameIndex[String(body.targetUsername || "").trim().toLowerCase()] || "");
        if (!tid || !this.profiles[tid]) return jsonResponse({ ok: false, error: "Player not found." });
        if (this.guildByAccount[tid]) return jsonResponse({ ok: false, error: "Player is already in a guild." });
        if (!g.invites.includes(tid)) g.invites.push(tid);
        this.pushInbox(tid, { type: "guild_invite", guildId: gId, guildName: g.name, guildTag: g.tag, fromUsername: me.username });
        await this.persist();
        return jsonResponse({ ok: true, message: `Invited ${this.profiles[tid].username} to ${g.name}.` });
      }
      if (action === "accept") {
        const gId = String(body.guildId || "");
        const g = this.guilds[gId];
        if (!g || !g.invites.includes(accId)) return jsonResponse({ ok: false, error: "Invite expired." });
        if (this.guildByAccount[accId]) return jsonResponse({ ok: false, error: "Already in a guild." });
        if (Object.keys(g.members).length >= MAX_GUILD_SIZE) return jsonResponse({ ok: false, error: "Guild is full." });
        g.invites = g.invites.filter((i) => i !== accId);
        g.members[accId] = { role: "Member", joinedAt: now };
        this.guildByAccount[accId] = gId;
        this.broadcastGuildUpdate(gId);
        await this.persist();
        return jsonResponse({ ok: true, guild: this.formatGuild(gId, now) });
      }
      if (action === "announcement") {
        const gId = this.guildByAccount[accId];
        const g = gId ? this.guilds[gId] : null;
        const myRole = g?.members[accId]?.role;
        if (!g || (myRole !== "Leader" && myRole !== "Officer")) return jsonResponse({ ok: false, error: "Permission denied." });
        g.announcement = String(body.text || "").trim().slice(0, 140);
        this.broadcastGuildUpdate(gId);
        await this.persist();
        return jsonResponse({ ok: true, guild: this.formatGuild(gId, now) });
      }
      if (action === "promote") {
        const gId = this.guildByAccount[accId];
        const g = gId ? this.guilds[gId] : null;
        const tid = String(body.targetAccountId || "");
        if (!g || g.leaderId !== accId || !g.members[tid] || tid === accId) return jsonResponse({ ok: false, error: "Only Leader can change ranks." });
        g.members[tid].role = g.members[tid].role === "Officer" ? "Member" : "Officer";
        this.broadcastGuildUpdate(gId);
        await this.persist();
        return jsonResponse({ ok: true, guild: this.formatGuild(gId, now) });
      }
      if (action === "kick" || action === "leave") {
        const gId = this.guildByAccount[accId];
        const g = gId ? this.guilds[gId] : null;
        if (!g) return jsonResponse({ ok: false, error: "Not in a guild." });
        const targetId = action === "leave" ? accId : String(body.targetAccountId || "");
        if (action === "kick") {
          const myRole = g.members[accId]?.role;
          if (myRole !== "Leader" && myRole !== "Officer") return jsonResponse({ ok: false, error: "Permission denied." });
          if (targetId === g.leaderId) return jsonResponse({ ok: false, error: "Cannot kick the Leader." });
        }
        delete g.members[targetId];
        delete this.guildByAccount[targetId];
        this.pushInbox(targetId, { type: "guild_sync", guild: null });
        const remaining = Object.keys(g.members);
        if (remaining.length === 0) {
          delete this.guilds[gId];
        } else {
          if (g.leaderId === targetId) {
            g.leaderId = remaining[0];
            g.members[remaining[0]].role = "Leader";
          }
          this.broadcastGuildUpdate(gId);
        }
        await this.persist();
        return jsonResponse({ ok: true, guild: action === "leave" ? null : this.formatGuild(gId, now) });
      }
      if (action === "add_xp") {
        const gId = this.guildByAccount[accId];
        const g = gId ? this.guilds[gId] : null;
        if (g) {
          g.xp = (g.xp || 0) + Math.max(0, Math.floor(Number(body.xp) || 0));
          while (g.xp >= g.level * 1000) { g.xp -= g.level * 1000; g.level += 1; }
          this.broadcastGuildUpdate(gId);
          await this.persist();
        }
        return jsonResponse({ ok: true });
      }
      return jsonResponse({ ok: false, error: "Unknown guild action." });
    }

    // 8. Global Marketplace (Search, Rarity Filter, Price Sort, 5% Anti-Inflation Fee, Coin Collection)
    if (url.pathname === "/marketplace") {
      const action = String(body.action || "");
      const accId = String(body.accountId || "");

      if (action === "list") {
        const q = String(body.search || "").trim().toLowerCase();
        const rarity = String(body.rarity || "all").toLowerCase();
        const sort = String(body.sort || "lowest");
        let list = [...this.marketplace];
        if (q) list = list.filter((l) => l.itemName.toLowerCase().includes(q) || l.itemId.toLowerCase().includes(q) || l.sellerName.toLowerCase().includes(q));
        if (rarity !== "all") list = list.filter((l) => (l.rarity || "common") === rarity);
        if (sort === "highest") list.sort((a, b) => b.price - a.price);
        else if (sort === "newest") list.sort((a, b) => b.createdAt - a.createdAt);
        else list.sort((a, b) => a.price - b.price);
        return jsonResponse({
          ok: true,
          listings: list.slice(0, 80),
          pendingEarnings: ceilCoins(this.marketEarnings[accId] || 0),
        });
      }
      if (action === "create") {
        const def = ITEM_DEFS[body.itemId];
        if (!def || !def.tradable) return jsonResponse({ ok: false, error: "Item is not tradable." });
        const price = Math.max(1, Math.min(500000, Math.floor(Number(body.price) || 0)));
        const listing = {
          id: this.nextId("mkt"),
          sellerId: accId,
          sellerName: String(body.sellerName || this.profiles[accId]?.username || "Seller"),
          itemId: body.itemId,
          itemName: String(body.itemName || body.itemId),
          qty: Math.max(1, Math.floor(Number(body.qty) || 1)),
          source: String(body.source || "Marketplace"),
          rarity: def.rarity || "common",
          price,
          createdAt: now,
        };
        this.marketplace.push(listing);
        await this.persist();
        return jsonResponse({ ok: true, listing });
      }
      if (action === "buy") {
        const lId = String(body.listingId || "");
        const idx = this.marketplace.findIndex((l) => l.id === lId);
        if (idx === -1) return jsonResponse({ ok: false, error: "Listing already sold or removed." });
        const listing = this.marketplace[idx];
        if (listing.sellerId === accId) return jsonResponse({ ok: false, error: "Cannot buy your own listing." });
        if (ceilCoins(body.buyerCoins) < listing.price) return jsonResponse({ ok: false, error: `Need ${listing.price} Coins.` });

        this.marketplace.splice(idx, 1);
        const fee = Math.max(1, Math.floor(listing.price * MARKETPLACE_FEE_PCT));
        const net = Math.max(1, listing.price - fee);
        this.marketEarnings[listing.sellerId] = ceilCoins((this.marketEarnings[listing.sellerId] || 0) + net);
        this.pushInbox(listing.sellerId, {
          type: "market_sold",
          itemName: listing.itemName,
          price: listing.price,
          net,
          fee,
          pendingEarnings: this.marketEarnings[listing.sellerId],
        });
        await this.persist();
        return jsonResponse({ ok: true, listing, fee, net });
      }
      if (action === "cancel") {
        const lId = String(body.listingId || "");
        const idx = this.marketplace.findIndex((l) => l.id === lId && l.sellerId === accId);
        if (idx === -1) return jsonResponse({ ok: false, error: "Listing not found." });
        const [removed] = this.marketplace.splice(idx, 1);
        await this.persist();
        return jsonResponse({ ok: true, listing: removed });
      }
      if (action === "claim_earnings") {
        const amt = ceilCoins(this.marketEarnings[accId] || 0);
        if (amt <= 0) return jsonResponse({ ok: false, error: "No coins to collect." });
        this.marketEarnings[accId] = 0;
        await this.persist();
        return jsonResponse({ ok: true, amount: amt });
      }
      return jsonResponse({ ok: false, error: "Unknown marketplace action." });
    }

    // 9. Verified Trade History & Audit Log
    if (url.pathname === "/trade_stats") {
      const aId = String(body.aAccountId || "");
      const bId = String(body.bAccountId || "");
      const completed = Boolean(body.completed);
      for (const id of [aId, bId]) {
        if (!id) continue;
        const p = this.ensureProfile(id);
        if (!p.tradeStats) p.tradeStats = { completed: 0, cancelled: 0, restrictions: "None" };
        if (completed) p.tradeStats.completed += 1;
        else p.tradeStats.cancelled += 1;
      }
      if (completed) {
        this.tradeLogs.push({
          t: now,
          a: aId,
          b: bId,
          aCoins: body.aCoins || 0,
          bCoins: body.bCoins || 0,
          aItems: body.aItems || [],
          bItems: body.bItems || [],
        });
      }
      await this.persist();
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: "Unknown SocialHub route." }, 404);
  }
}
