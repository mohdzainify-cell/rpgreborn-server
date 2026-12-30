import {
  DAILY_COIN_TRADE_LIMIT,
  ITEM_DEFS,
  MAX_BAG_ITEMS,
  MAX_STALL_ITEMS,
  TRADE_REQUEST_COOLDOWN_MS,
  addItemToInventory,
  ceilCoins,
  cleanupHotbar,
  computePlayerMaxHp,
  isItemTradable,
  isPointInSafeZone,
} from "./worldConfig.js";

export class TradeManager {
  constructor(room) {
    this.room = room;
    this.pendingRequests = new Map(); // targetClientId -> { id, fromId, fromName, createdAt }
    this.activeTrades = new Map();    // tradeId -> trade object
    this.tradeByClient = new Map();   // clientId -> tradeId
    this.stalls = new Map();          // sellerClientId -> { sellerId, sellerAccountId, sellerName, title, x, y, items: [{ uid, itemId, qty, price, source, rarity }] }
    this.dailyCoinSent = new Map();   // accountId -> { day, amount }
  }

  getDailyCoinSent(accountId) {
    const day = new Date().toISOString().slice(0, 10);
    const rec = this.dailyCoinSent.get(accountId);
    if (!rec || rec.day !== day) return 0;
    return rec.amount;
  }

  addDailyCoinSent(accountId, amt) {
    const day = new Date().toISOString().slice(0, 10);
    const cur = this.getDailyCoinSent(accountId);
    this.dailyCoinSent.set(accountId, { day, amount: cur + Math.max(0, Math.floor(amt || 0)) });
  }

  // =========================================================================
  // 1. ATOMIC 6-STEP TWO-PLAYER DIRECT TRADING
  // =========================================================================

  requestTrade(sock, meta, targetClientId, now) {
    if (meta.isDead || this.room.isInDuelAnyStage(meta.clientId) || this.tradeByClient.has(meta.clientId)) {
      this.sendTradeErr(sock, "Finish your current duel or trade first.");
      return;
    }
    if (now < (meta.lastTradeReqAt || 0) + TRADE_REQUEST_COOLDOWN_MS) {
      this.sendTradeErr(sock, "Wait a moment before sending another trade request.");
      return;
    }
    const target = this.room.findByClientId(targetClientId);
    if (!target || target.meta.clientId === meta.clientId || target.meta.isDead) {
      this.sendTradeErr(sock, "Target player is unavailable.");
      return;
    }
    if (this.tradeByClient.has(target.meta.clientId) || this.room.isInDuelAnyStage(target.meta.clientId)) {
      this.sendTradeErr(sock, `${target.meta.username} is busy right now.`);
      return;
    }
    if (Math.hypot(meta.x - target.meta.x, meta.y - target.meta.y) > 360) {
      this.sendTradeErr(sock, `Move closer to ${target.meta.username} to trade.`);
      return;
    }

    meta.lastTradeReqAt = now;
    const reqId = `treq_${this.room.nextId()}`;
    this.pendingRequests.set(target.meta.clientId, {
      id: reqId,
      fromId: meta.clientId,
      fromName: meta.username,
      createdAt: now,
    });
    try {
      target.sock.send(JSON.stringify({
        type: "trade_request",
        reqId,
        fromId: meta.clientId,
        fromName: meta.username,
      }));
      sock.send(JSON.stringify({ type: "trade_notice", message: `Trade request sent to ${target.meta.username}.` }));
    } catch {}
  }

  respondTrade(sock, meta, reqId, accept, now) {
    const req = this.pendingRequests.get(meta.clientId);
    if (!req || (reqId && req.id !== reqId)) return;
    this.pendingRequests.delete(meta.clientId);

    const sender = this.room.findByClientId(req.fromId);
    if (!accept || !sender || sender.meta.isDead || this.tradeByClient.has(req.fromId) || this.tradeByClient.has(meta.clientId)) {
      if (sender) try { sender.sock.send(JSON.stringify({ type: "trade_notice", message: `${meta.username} declined the trade.` })); } catch {}
      return;
    }

    this.closeStall(sender.meta.clientId, false);
    this.closeStall(meta.clientId, false);

    const tradeId = `trd_${this.room.nextId()}`;
    const trade = {
      id: tradeId,
      stage: "offer", // "offer" -> "confirm" (final confirmation screen)
      aId: sender.meta.clientId,
      bId: meta.clientId,
      aOffer: { items: [], coins: 0 },
      bOffer: { items: [], coins: 0 },
      aReady: false,
      bReady: false,
      aConfirmed: false,
      bConfirmed: false,
      createdAt: now,
    };
    this.activeTrades.set(tradeId, trade);
    this.tradeByClient.set(trade.aId, tradeId);
    this.tradeByClient.set(trade.bId, tradeId);
    this.sendTradeState(trade);
  }

  // Changing ANY item or coin offer immediately resets BOTH ready & confirm flags (anti-swap protection)
  updateOffer(sock, meta, msg) {
    const tradeId = this.tradeByClient.get(meta.clientId);
    const trade = tradeId ? this.activeTrades.get(tradeId) : null;
    if (!trade) return;

    const isA = trade.aId === meta.clientId;
    const offer = isA ? trade.aOffer : trade.bOffer;

    if (msg.action === "set_coins") {
      const amt = Math.max(0, Math.min(ceilCoins(meta.coins), Math.floor(Number(msg.coins) || 0)));
      const dailyLeft = Math.max(0, DAILY_COIN_TRADE_LIMIT - this.getDailyCoinSent(meta.accountId));
      if (amt > dailyLeft) {
        this.sendTradeErr(sock, `Daily coin trade limit remaining: ${dailyLeft}c.`);
        return;
      }
      offer.coins = amt;
    } else if (msg.action === "toggle_item") {
      const uid = String(msg.uid || "");
      const idx = offer.items.indexOf(uid);
      if (idx !== -1) {
        offer.items.splice(idx, 1);
      } else {
        if (offer.items.length >= 6) {
          this.sendTradeErr(sock, "Max 6 item slots per trade.");
          return;
        }
        const entry = meta.inventory.find((i) => i.uid === uid);
        if (!entry || !isItemTradable(entry)) {
          this.sendTradeErr(sock, "This item is character-bound or untradable.");
          return;
        }
        offer.items.push(uid);
      }
    }

    // CRITICAL SCAM PROTECTION: reset both sides back to offer stage
    trade.stage = "offer";
    trade.aReady = false;
    trade.bReady = false;
    trade.aConfirmed = false;
    trade.bConfirmed = false;
    this.sendTradeState(trade);
  }

  setReady(sock, meta, ready) {
    const tradeId = this.tradeByClient.get(meta.clientId);
    const trade = tradeId ? this.activeTrades.get(tradeId) : null;
    if (!trade) return;

    if (trade.aId === meta.clientId) trade.aReady = Boolean(ready);
    else trade.bReady = Boolean(ready);

    if (trade.aReady && trade.bReady) {
      trade.stage = "confirm";
      trade.aConfirmed = false;
      trade.bConfirmed = false;
    } else {
      trade.stage = "offer";
      trade.aConfirmed = false;
      trade.bConfirmed = false;
    }
    this.sendTradeState(trade);
  }

  confirmTrade(sock, meta) {
    const tradeId = this.tradeByClient.get(meta.clientId);
    const trade = tradeId ? this.activeTrades.get(tradeId) : null;
    if (!trade || trade.stage !== "confirm") return;

    if (trade.aId === meta.clientId) trade.aConfirmed = true;
    else trade.bConfirmed = true;

    if (trade.aConfirmed && trade.bConfirmed) {
      this.commitAtomicTrade(trade);
    } else {
      this.sendTradeState(trade);
    }
  }

  commitAtomicTrade(trade) {
    const pA = this.room.findByClientId(trade.aId);
    const pB = this.room.findByClientId(trade.bId);
    if (!pA || !pB || pA.meta.isDead || pB.meta.isDead) {
      this.cancelTrade(trade.aId, "Trade cancelled: player disconnected.");
      return;
    }

    const mA = pA.meta;
    const mB = pB.meta;

    // 1. Validate coin balances & daily transfer limits
    if (ceilCoins(mA.coins) < trade.aOffer.coins || ceilCoins(mB.coins) < trade.bOffer.coins) {
      this.cancelTrade(trade.aId, "Trade cancelled: insufficient coins.");
      return;
    }
    if (
      trade.aOffer.coins + this.getDailyCoinSent(mA.accountId) > DAILY_COIN_TRADE_LIMIT ||
      trade.bOffer.coins + this.getDailyCoinSent(mB.accountId) > DAILY_COIN_TRADE_LIMIT
    ) {
      this.cancelTrade(trade.aId, "Trade cancelled: daily coin transfer limit exceeded.");
      return;
    }

    // 2. Validate ownership & tradability of every offered item
    const aItems = [];
    for (const uid of trade.aOffer.items) {
      const it = mA.inventory.find((x) => x.uid === uid);
      if (!it || !isItemTradable(it)) {
        this.cancelTrade(trade.aId, "Trade cancelled: offered item no longer valid.");
        return;
      }
      aItems.push(it);
    }
    const bItems = [];
    for (const uid of trade.bOffer.items) {
      const it = mB.inventory.find((x) => x.uid === uid);
      if (!it || !isItemTradable(it)) {
        this.cancelTrade(trade.aId, "Trade cancelled: offered item no longer valid.");
        return;
      }
      bItems.push(it);
    }

    // 3. Validate bag space for BOTH inventories before mutating anything
    const aFinalCount = mA.inventory.length - aItems.length + bItems.length;
    const bFinalCount = mB.inventory.length - bItems.length + aItems.length;
    if (aFinalCount > MAX_BAG_ITEMS || bFinalCount > MAX_BAG_ITEMS) {
      this.cancelTrade(trade.aId, "Trade cancelled: not enough inventory space.");
      return;
    }

    // 4. Execute atomic exchange
    const aUidSet = new Set(trade.aOffer.items);
    const bUidSet = new Set(trade.bOffer.items);
    mA.inventory = mA.inventory.filter((x) => !aUidSet.has(x.uid));
    mB.inventory = mB.inventory.filter((x) => !bUidSet.has(x.uid));

    if (aUidSet.has(mA.equipped.weapon)) mA.equipped.weapon = null;
    if (aUidSet.has(mA.equipped.armor)) mA.equipped.armor = null;
    if (bUidSet.has(mB.equipped.weapon)) mB.equipped.weapon = null;
    if (bUidSet.has(mB.equipped.armor)) mB.equipped.armor = null;

    for (const it of bItems) {
      addItemToInventory(mA, it.itemId, it.qty || 1, () => this.room.nextId(), false, `Traded from ${mB.username}`);
    }
    for (const it of aItems) {
      addItemToInventory(mB, it.itemId, it.qty || 1, () => this.room.nextId(), false, `Traded from ${mA.username}`);
    }

    mA.coins = ceilCoins(mA.coins - trade.aOffer.coins + trade.bOffer.coins);
    mB.coins = ceilCoins(mB.coins - trade.bOffer.coins + trade.aOffer.coins);
    if (trade.aOffer.coins > 0) this.addDailyCoinSent(mA.accountId, trade.aOffer.coins);
    if (trade.bOffer.coins > 0) this.addDailyCoinSent(mB.accountId, trade.bOffer.coins);

    cleanupHotbar(mA);
    cleanupHotbar(mB);
    mA.maxHp = computePlayerMaxHp(mA);
    mB.maxHp = computePlayerMaxHp(mB);

    this.activeTrades.delete(trade.id);
    this.tradeByClient.delete(trade.aId);
    this.tradeByClient.delete(trade.bId);

    this.room.sendInvSync(pA.sock, mA);
    this.room.sendInvSync(pB.sock, mB);
    const donePayload = { type: "trade_closed", completed: true, reason: "Trade completed successfully!" };
    try { pA.sock.send(JSON.stringify(donePayload)); } catch {}
    try { pB.sock.send(JSON.stringify(donePayload)); } catch {}

    this.room.recordTradeStats({
      aAccountId: mA.accountId,
      bAccountId: mB.accountId,
      completed: true,
      aCoins: trade.aOffer.coins,
      bCoins: trade.bOffer.coins,
      aItems: aItems.map((i) => i.itemId),
      bItems: bItems.map((i) => i.itemId),
    });
  }

  cancelTrade(clientId, reason = "Trade cancelled.") {
    const tradeId = this.tradeByClient.get(clientId);
    if (!tradeId) return;
    const trade = this.activeTrades.get(tradeId);
    this.activeTrades.delete(tradeId);
    if (!trade) return;
    this.tradeByClient.delete(trade.aId);
    this.tradeByClient.delete(trade.bId);

    const pA = this.room.findByClientId(trade.aId);
    const pB = this.room.findByClientId(trade.bId);
    for (const p of [pA, pB]) {
      if (p) try { p.sock.send(JSON.stringify({ type: "trade_closed", completed: false, reason })); } catch {}
    }
    if (pA && pB) {
      this.room.recordTradeStats({ aAccountId: pA.meta.accountId, bAccountId: pB.meta.accountId, completed: false });
    }
  }

  sendTradeState(trade) {
    const pA = this.room.findByClientId(trade.aId);
    const pB = this.room.findByClientId(trade.bId);
    if (!pA || !pB) { this.cancelTrade(trade.aId, "Opponent left."); return; }

    const mapOffer = (meta, offer) => ({
      coins: offer.coins,
      items: offer.items
        .map((uid) => meta.inventory.find((i) => i.uid === uid))
        .filter(Boolean)
        .map((i) => ({ uid: i.uid, itemId: i.itemId, qty: i.qty || 1, source: i.source || "", rarity: ITEM_DEFS[i.itemId]?.rarity || "common" })),
    });

    const payload = {
      type: "trade_state",
      tradeId: trade.id,
      stage: trade.stage,
      a: { id: pA.meta.clientId, username: pA.meta.username, ready: trade.aReady, confirmed: trade.aConfirmed, offer: mapOffer(pA.meta, trade.aOffer) },
      b: { id: pB.meta.clientId, username: pB.meta.username, ready: trade.bReady, confirmed: trade.bConfirmed, offer: mapOffer(pB.meta, trade.bOffer) },
    };
    try { pA.sock.send(JSON.stringify(payload)); } catch {}
    try { pB.sock.send(JSON.stringify(payload)); } catch {}
  }

  sendTradeErr(sock, message) {
    try { sock.send(JSON.stringify({ type: "trade_error", message })); } catch {}
  }

  // =========================================================================
  // 2. SAFE TOWN PLAYER STALLS (Up to 5 Items Displayed While Online)
  // =========================================================================

  openStall(sock, meta, title, rawItems) {
    if (meta.isDead || this.room.isInDuelAnyStage(meta.clientId) || this.tradeByClient.has(meta.clientId)) {
      this.sendTradeErr(sock, "Cannot open a stall right now.");
      return;
    }
    if (!isPointInSafeZone(meta.x + 16, meta.y + 20, 0)) {
      this.sendTradeErr(sock, "Stand inside Safe Town to set up a Player Stall.");
      return;
    }
    const items = [];
    const seen = new Set();
    for (const r of Array.isArray(rawItems) ? rawItems : []) {
      if (items.length >= MAX_STALL_ITEMS) break;
      const uid = String(r?.uid || "");
      const price = Math.max(1, Math.min(500000, Math.floor(Number(r?.price) || 0)));
      if (!uid || seen.has(uid)) continue;
      const entry = meta.inventory.find((i) => i.uid === uid);
      if (!entry || !isItemTradable(entry)) continue;
      seen.add(uid);
      items.push({
        uid: entry.uid,
        itemId: entry.itemId,
        qty: entry.qty || 1,
        price,
        source: entry.source || `Stall: ${meta.username}`,
        rarity: ITEM_DEFS[entry.itemId]?.rarity || "common",
      });
    }
    if (items.length === 0) {
      this.sendTradeErr(sock, "Add at least 1 tradable item to open your stall.");
      return;
    }

    this.stalls.set(meta.clientId, {
      sellerId: meta.clientId,
      sellerAccountId: meta.accountId,
      sellerName: meta.username,
      title: String(title || `${meta.username}'s Stall`).trim().slice(0, 26),
      x: Math.round(meta.x + 16),
      y: Math.round(meta.y + 20),
      items,
    });
    this.broadcastStalls();
    try { sock.send(JSON.stringify({ type: "trade_notice", message: "Player Stall opened in Safe Town!" })); } catch {}
  }

  closeStall(clientId, broadcast = true) {
    if (!this.stalls.has(clientId)) return;
    this.stalls.delete(clientId);
    if (broadcast) this.broadcastStalls();
  }

  buyFromStall(sock, buyerMeta, sellerClientId, itemUid) {
    if (buyerMeta.isDead || sellerClientId === buyerMeta.clientId) return;
    const stall = this.stalls.get(sellerClientId);
    const seller = this.room.findByClientId(sellerClientId);
    if (!stall || !seller || seller.meta.isDead) {
      this.closeStall(sellerClientId, true);
      this.sendTradeErr(sock, "This stall is no longer open.");
      return;
    }
    const idx = stall.items.findIndex((x) => x.uid === itemUid);
    if (idx === -1) {
      this.sendTradeErr(sock, "Item already sold.");
      return;
    }
    const listing = stall.items[idx];
    const invIdx = seller.meta.inventory.findIndex((i) => i.uid === listing.uid);
    if (invIdx === -1 || !isItemTradable(seller.meta.inventory[invIdx])) {
      stall.items.splice(idx, 1);
      if (stall.items.length === 0) this.stalls.delete(sellerClientId);
      this.broadcastStalls();
      this.sendTradeErr(sock, "Item no longer available.");
      return;
    }
    if (ceilCoins(buyerMeta.coins) < listing.price) {
      this.sendTradeErr(sock, `Need ${listing.price} Coins.`);
      return;
    }
    if (buyerMeta.inventory.length >= MAX_BAG_ITEMS) {
      this.sendTradeErr(sock, "Your inventory is full.");
      return;
    }

    // Atomic Stall Purchase
    const [soldEntry] = seller.meta.inventory.splice(invIdx, 1);
    if (seller.meta.equipped.weapon === soldEntry.uid) seller.meta.equipped.weapon = null;
    if (seller.meta.equipped.armor === soldEntry.uid) seller.meta.equipped.armor = null;
    cleanupHotbar(seller.meta);
    seller.meta.maxHp = computePlayerMaxHp(seller.meta);

    buyerMeta.coins = ceilCoins(buyerMeta.coins - listing.price);
    seller.meta.coins = ceilCoins(seller.meta.coins + listing.price);
    addItemToInventory(buyerMeta, soldEntry.itemId, soldEntry.qty || 1, () => this.room.nextId(), false, `Bought from ${seller.meta.username}`);

    stall.items.splice(idx, 1);
    if (stall.items.length === 0) this.stalls.delete(sellerClientId);

    this.room.sendInvSync(sock, buyerMeta);
    this.room.sendInvSync(seller.sock, seller.meta);
    this.broadcastStalls();

    try {
      sock.send(JSON.stringify({ type: "trade_notice", message: `Bought item for ${listing.price} Coins!` }));
      seller.sock.send(JSON.stringify({ type: "trade_notice", message: `${buyerMeta.username} bought from your stall for +${listing.price} Coins!` }));
    } catch {}
  }

  getStallsPayload() {
    return [...this.stalls.values()];
  }

  broadcastStalls() {
    this.room.broadcast({ type: "stalls_sync", stalls: this.getStallsPayload() });
  }

  onPlayerMoved(meta) {
    const stall = this.stalls.get(meta.clientId);
    if (!stall) return;
    if (!isPointInSafeZone(meta.x + 16, meta.y + 20, 0) || Math.hypot(meta.x + 16 - stall.x, meta.y + 20 - stall.y) > 48) {
      this.closeStall(meta.clientId, true);
    }
  }

  onPlayerDisconnect(clientId) {
    this.pendingRequests.delete(clientId);
    this.cancelTrade(clientId, "Player disconnected.");
    this.closeStall(clientId, true);
  }
}
