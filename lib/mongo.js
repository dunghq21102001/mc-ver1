const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

// Nạp file .env khi chạy local (trên Vercel/Netlify sẽ dùng trực tiếp process.env)
function loadLocalEnvOnce() {
  if (globalThis._xmasEnvLoaded) return;
  globalThis._xmasEnvLoaded = true;
  if (process.env.MONGO_URI) return;

  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;

  try {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // Bỏ qua nếu môi trường serverless không cho đọc file .env
  }
}

async function getVisitsCollection() {
  loadLocalEnvOnce();

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Thiếu biến môi trường MONGO_URI.");
  }

  if (!globalThis._xmasMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 6,
      serverSelectionTimeoutMS: 6500,
      connectTimeoutMS: 6500
    });
    globalThis._xmasMongoClientPromise = client.connect().catch((err) => {
      globalThis._xmasMongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalThis._xmasMongoClientPromise;
  // Tự lấy tên DB ngay từ MONGO_URI (ví dụ: pokemonAuto), hoặc ghi đè bằng MONGO_DB_NAME nếu có
  const db = process.env.MONGO_DB_NAME
    ? client.db(process.env.MONGO_DB_NAME)
    : client.db();

  const collectionName = process.env.MONGO_COLLECTION || "christmas_visits";
  const col = db.collection(collectionName);

  // Đảm bảo index gọn nhẹ cho truy vấn theo sessionId / toNormalized / openedAt (chỉ tạo 1 lần)
  if (!globalThis._xmasIndexEnsured) {
    globalThis._xmasIndexEnsured = true;
    col.createIndex({ sessionId: 1 }, { unique: true }).catch(() => {});
    col.createIndex({ toNormalized: 1, openedAt: -1 }).catch(() => {});
    col.createIndex({ openedAt: -1 }).catch(() => {});
  }

  return col;
}

module.exports = {
  loadLocalEnvOnce,
  getVisitsCollection
};

