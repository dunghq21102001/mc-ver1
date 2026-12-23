const { handleTrack, extractClientIp } = require("../../lib/handlers");

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: JSON_HEADERS, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, error: "Method Not Allowed" })
    };
  }

  try {
    let payload = {};
    if (event.body) {
      payload = JSON.parse(event.body);
    }
    const headers = event.headers || {};
    const result = await handleTrack(payload, {
      userAgent: headers["user-agent"] || headers["User-Agent"] || "",
      ip: extractClientIp(headers)
    });
    return {
      statusCode: result.status,
      headers: JSON_HEADERS,
      body: JSON.stringify(result.body)
    };
  } catch (err) {
    console.error("[netlify/track] Error:", err);
    return {
      statusCode: 500,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, error: "Không thể lưu dữ liệu lúc này." })
    };
  }
};

