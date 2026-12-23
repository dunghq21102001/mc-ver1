const { handleTrack, extractClientIp } = require("../lib/handlers");

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return {};
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const payload = parseBody(req);
    const result = await handleTrack(payload, {
      userAgent: req.headers["user-agent"] || "",
      ip: extractClientIp(req.headers, req.socket && req.socket.remoteAddress)
    });
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error("[/api/track] Error:", err);
    return res.status(500).json({ ok: false, error: "Không thể lưu dữ liệu lúc này." });
  }
};

