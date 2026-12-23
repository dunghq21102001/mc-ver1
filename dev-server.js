const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { loadLocalEnvOnce } = require("./lib/mongo");
const { handleTrack, handleStats, extractClientIp } = require("./lib/handlers");

loadLocalEnvOnce();

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".mp3": "audio/mpeg",
  ".ico": "image/x-icon"
};

const BLOCKED_PREFIXES = ["/.env", "/.git", "/node_modules", "/lib", "/api", "/netlify", "/dev-server.js", "/package"];

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 65536) req.destroy();
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // API endpoints (giống hệt Vercel & Netlify)
  if (pathname === "/api/track") {
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }
    if (req.method !== "POST") {
      return sendJson(res, 405, { ok: false, error: "Method Not Allowed" });
    }
    try {
      const body = await readJsonBody(req);
      const result = await handleTrack(body, {
        userAgent: req.headers["user-agent"] || "",
        ip: extractClientIp(req.headers, req.socket && req.socket.remoteAddress)
      });
      return sendJson(res, result.status, result.body);
    } catch (err) {
      console.error("[dev /api/track] Error:", err);
      return sendJson(res, 500, { ok: false, error: "Lỗi máy chủ khi lưu dữ liệu." });
    }
  }

  if (pathname === "/api/stats") {
    if (req.method !== "GET" && req.method !== "DELETE") {
      return sendJson(res, 405, { ok: false, error: "Method Not Allowed" });
    }
    try {
      const query = Object.fromEntries(parsedUrl.searchParams.entries());
      const result = await handleStats(query, req.method);
      return sendJson(res, result.status, result.body);
    } catch (err) {
      console.error("[dev /api/stats] Error:", err);
      return sendJson(res, 500, { ok: false, error: "Lỗi máy chủ khi đọc thống kê." });
    }
  }

  // Chặn đọc file nhạy cảm / mã server
  const lowerPath = pathname.toLowerCase();
  if (BLOCKED_PREFIXES.some((p) => lowerPath === p || lowerPath.startsWith(p + "/") || lowerPath.startsWith(p + "."))) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }

  const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const fullPath = path.resolve(ROOT, relPath);
  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(fullPath).pipe(res);
  });
});

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const net of list || []) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "localhost";
}

server.listen(PORT, "0.0.0.0", () => {
  const lan = getLanIp();
  console.log(`\n🎄 Merry Christmas server đang chạy:`);
  console.log(`   Local : http://localhost:${PORT}/?to=BanCuaBan`);
  console.log(`   LAN   : http://${lan}:${PORT}/?to=BanCuaBan`);
  console.log(`   Stats : http://localhost:${PORT}/stats.html?key=${process.env.ADMIN_KEY || "noel2026"}\n`);
});

