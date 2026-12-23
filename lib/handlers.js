const { getVisitsCollection, loadLocalEnvOnce } = require("./mongo");

const ALLOWED_EVENTS = new Set([
  "page_open",
  "gift_open",
  "reaction",
  "reply",
  "decorate_open",
  "decorate_save"
]);

function sanitizeDecoration(raw) {
  if (!raw || typeof raw !== "object") return null;

  const rawOrns = Array.isArray(raw.ornaments) ? raw.ornaments.slice(0, 40) : [];
  const ornaments = rawOrns
    .filter((o) => o && typeof o === "object" && typeof o.type === "string")
    .map((o) => ({
      type: cleanText(o.type, 24),
      xPct: Math.min(100, Math.max(0, Number(o.xPct) || 50)),
      yPct: Math.min(100, Math.max(0, Number(o.yPct) || 50))
    }))
    .filter((o) => o.type);

  const rawStockings = Array.isArray(raw.stockings) ? raw.stockings.slice(0, 5) : [];
  const stockings = rawStockings
    .filter((s) => s && typeof s === "object" && typeof s.style === "string")
    .map((s) => ({
      hookIdx: Math.min(4, Math.max(0, Number.parseInt(s.hookIdx, 10) || 0)),
      style: cleanText(s.style, 24),
      label: cleanText(s.label || "", 20)
    }))
    .filter((s) => s.style);

  return {
    lightsOn: raw.lightsOn !== false,
    ornamentCount: ornaments.length,
    stockingCount: stockings.length,
    ornaments,
    stockings
  };
}

function cleanText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.replace(/\u0000/g, "").trim().slice(0, maxLen);
}

function summarizeDevice(ua = "") {
  const s = String(ua || "");
  let os = "Thiết bị khác";
  if (/iPhone/i.test(s)) os = "iPhone";
  else if (/iPad/i.test(s)) os = "iPad";
  else if (/Android/i.test(s)) os = "Android";
  else if (/Windows/i.test(s)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(s)) os = "macOS";
  else if (/Linux/i.test(s)) os = "Linux";

  let browser = "";
  if (/Zalo/i.test(s)) browser = "Zalo";
  else if (/FBAN|FBAV|Messenger/i.test(s)) browser = "Messenger/FB";
  else if (/Instagram/i.test(s)) browser = "Instagram";
  else if (/Edg\//i.test(s)) browser = "Edge";
  else if (/Chrome\/|CriOS/i.test(s)) browser = "Chrome";
  else if (/Safari\//i.test(s) && !/Chrome/i.test(s)) browser = "Safari";
  else if (/Firefox\/|FxiOS/i.test(s)) browser = "Firefox";

  return browser ? `${os} · ${browser}` : os;
}

function extractClientIp(headers = {}, fallbackIp = "") {
  const raw =
    headers["x-nf-client-connection-ip"] ||
    headers["x-forwarded-for"] ||
    headers["x-real-ip"] ||
    fallbackIp ||
    "";
  return String(raw).split(",")[0].trim().slice(0, 64);
}

async function handleTrack(payload, meta = {}) {
  const data = payload && typeof payload === "object" ? payload : {};
  const event = cleanText(data.event, 24);
  if (!ALLOWED_EVENTS.has(event)) {
    return { status: 400, body: { ok: false, error: "Loại sự kiện không hợp lệ." } };
  }

  const sessionId = cleanText(data.sessionId, 64);
  if (!sessionId) {
    return { status: 400, body: { ok: false, error: "Thiếu sessionId." } };
  }

  const visitorId = cleanText(data.visitorId, 64) || sessionId;
  const to = cleanText(data.to, 64);
  const toNormalized = to ? to.toLowerCase() : "";
  const from = cleanText(data.from, 64);
  const screen = cleanText(data.screen, 32);
  const referrer = cleanText(data.referrer, 240);
  const url = cleanText(data.url, 320);
  const userAgent = cleanText(meta.userAgent || "", 320);
  const device = summarizeDevice(userAgent);
  const ip = cleanText(meta.ip || "", 64);
  const now = new Date();

  const col = await getVisitsCollection();

  const setFields = {
    lastSeenAt: now,
    visitorId,
    device,
    screen,
    userAgent,
    ip
  };
  if (to) {
    setFields.to = to;
    setFields.toNormalized = toNormalized;
  }
  if (from) setFields.from = from;
  if (referrer) setFields.referrer = referrer;
  if (url) setFields.url = url;

  const setOnInsert = {
    sessionId,
    openedAt: now,
    giftOpened: false,
    decorOpened: false,
    activeReactions: [],
    reactions: [],
    replies: []
  };
  if (!to) {
    setOnInsert.to = "";
    setOnInsert.toNormalized = "";
  }

  const updateDoc = {
    $setOnInsert: setOnInsert,
    $set: setFields
  };

  if (event === "page_open") {
    updateDoc.$inc = { pageOpenCount: 1 };
  } else if (event === "gift_open") {
    setFields.giftOpened = true;
    setFields.giftOpenedAt = now;
  } else if (event === "reaction") {
    const code = cleanText(data.reactionCode, 32);
    const label = cleanText(data.reactionLabel, 64);
    const active = data.active !== false;
    if (!code || !label) {
      return { status: 400, body: { ok: false, error: "Thiếu nội dung reaction." } };
    }
    setFields.latestReaction = label;
    setFields.latestReactionAt = now;
    updateDoc.$push = {
      reactions: {
        code,
        label,
        active,
        at: now
      }
    };
    if (active) {
      updateDoc.$addToSet = { activeReactions: label };
    } else {
      updateDoc.$pull = { activeReactions: label };
    }
  } else if (event === "reply") {
    const message = cleanText(data.message, 500);
    if (!message) {
      return { status: 400, body: { ok: false, error: "Vui lòng nhập lời nhắn trước khi gửi." } };
    }
    setFields.latestReply = message;
    setFields.latestReplyAt = now;
    updateDoc.$push = {
      replies: {
        message,
        at: now
      }
    };
  } else if (event === "decorate_open") {
    setFields.decorOpened = true;
    setFields.decorOpenedAt = now;
  } else if (event === "decorate_save") {
    const decoration = sanitizeDecoration(data.decoration);
    if (!decoration) {
      return { status: 400, body: { ok: false, error: "Thiếu dữ liệu trang trí." } };
    }
    decoration.savedAt = now;
    setFields.decorOpened = true;
    setFields.decoration = decoration;
  }

  // Đảm bảo không bao giờ trùng path giữa $setOnInsert và $set / $push / $addToSet / $pull
  for (const key of Object.keys(setFields)) {
    delete setOnInsert[key];
  }
  if (updateDoc.$push && updateDoc.$push.reactions) delete setOnInsert.reactions;
  if (updateDoc.$push && updateDoc.$push.replies) delete setOnInsert.replies;
  if (updateDoc.$addToSet && updateDoc.$addToSet.activeReactions) delete setOnInsert.activeReactions;
  if (updateDoc.$pull && updateDoc.$pull.activeReactions) delete setOnInsert.activeReactions;

  await col.updateOne({ sessionId }, updateDoc, { upsert: true });

  return {
    status: 200,
    body: {
      ok: true,
      event,
      sessionId,
      savedAt: now.toISOString()
    }
  };
}

async function handleStats(query = {}, method = "GET") {
  loadLocalEnvOnce();
  const requiredKey = process.env.ADMIN_KEY || "";
  const providedKey = cleanText(query.key || "", 64);

  if (requiredKey && providedKey !== requiredKey) {
    return {
      status: 401,
      body: { ok: false, error: "Sai hoặc thiếu mã truy cập (key)." }
    };
  }

  const col = await getVisitsCollection();

  if (method === "DELETE") {
    const sid = cleanText(query.sessionId || "", 64);
    if (!sid) {
      return { status: 400, body: { ok: false, error: "Thiếu sessionId để xóa." } };
    }
    const res = await col.deleteOne({ sessionId: sid });
    return { status: 200, body: { ok: true, deletedCount: res.deletedCount } };
  }

  const filter = {};
  const toFilter = cleanText(query.to || "", 64);
  if (toFilter) {
    filter.toNormalized = toFilter.toLowerCase();
  }

  const visits = await col
    .find(filter, { projection: { _id: 0, userAgent: 0 } })
    .sort({ lastSeenAt: -1 })
    .limit(200)
    .toArray();

  // Gom nhóm theo người nhận (?to=) để nhìn 1 phát biết ngay ai đã click / mở quà / phản hồi / trang trí
  const map = new Map();
  let giftOpenedCount = 0;
  let decoratedCount = 0;
  let totalReplies = 0;
  let totalReactions = 0;

  for (const v of visits) {
    if (v.giftOpened) giftOpenedCount++;
    if (v.decoration) decoratedCount++;
    const repList = Array.isArray(v.replies) ? v.replies : [];
    const activeReacts = Array.isArray(v.activeReactions) ? v.activeReactions : [];
    totalReplies += repList.length;
    totalReactions += activeReacts.length;

    const key = v.toNormalized || "__anonymous__";
    const displayName = v.to || "(Không có ?to=)";
    if (!map.has(key)) {
      map.set(key, {
        to: displayName,
        toNormalized: v.toNormalized || "",
        visitCount: 0,
        giftOpened: false,
        decorOpened: false,
        decoration: null,
        firstOpenedAt: v.openedAt,
        lastSeenAt: v.lastSeenAt,
        activeReactions: new Set(),
        replies: [],
        devices: new Set()
      });
    }
    const entry = map.get(key);
    entry.visitCount += 1;
    if (v.giftOpened) entry.giftOpened = true;
    if (v.decorOpened) entry.decorOpened = true;
    if (
      v.decoration &&
      (!entry.decoration ||
        new Date(v.decoration.savedAt || v.lastSeenAt || 0) >=
          new Date(entry.decoration.savedAt || 0))
    ) {
      entry.decoration = v.decoration;
    }
    if (v.openedAt && (!entry.firstOpenedAt || new Date(v.openedAt) < new Date(entry.firstOpenedAt))) {
      entry.firstOpenedAt = v.openedAt;
    }
    if (v.lastSeenAt && (!entry.lastSeenAt || new Date(v.lastSeenAt) > new Date(entry.lastSeenAt))) {
      entry.lastSeenAt = v.lastSeenAt;
    }
    for (const r of activeReacts) entry.activeReactions.add(r);
    for (const rp of repList) entry.replies.push(rp);
    if (v.device) entry.devices.add(v.device);
  }

  const byRecipient = Array.from(map.values()).map((e) => ({
    to: e.to,
    toNormalized: e.toNormalized,
    visitCount: e.visitCount,
    giftOpened: e.giftOpened,
    decorOpened: e.decorOpened,
    decoration: e.decoration,
    firstOpenedAt: e.firstOpenedAt,
    lastSeenAt: e.lastSeenAt,
    activeReactions: Array.from(e.activeReactions),
    replies: e.replies.sort((a, b) => new Date(b.at) - new Date(a.at)),
    devices: Array.from(e.devices)
  }));

  return {
    status: 200,
    body: {
      ok: true,
      summary: {
        totalVisits: visits.length,
        uniqueRecipients: byRecipient.filter((x) => x.toNormalized).length,
        giftOpenedCount,
        decoratedCount,
        totalReactions,
        totalReplies
      },
      byRecipient,
      visits
    }
  };
}

module.exports = {
  handleTrack,
  handleStats,
  extractClientIp
};
