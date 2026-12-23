const { handleStats } = require("../lib/handlers");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "DELETE") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const result = await handleStats(req.query || {}, req.method);
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error("[/api/stats] Error:", err);
    return res.status(500).json({ ok: false, error: "Không thể tải dữ liệu thống kê." });
  }
};

