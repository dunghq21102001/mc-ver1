const { handleStats } = require("../../lib/handlers");

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

exports.handler = async function (event) {
  if (event.httpMethod !== "GET" && event.httpMethod !== "DELETE") {
    return {
      statusCode: 405,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, error: "Method Not Allowed" })
    };
  }

  try {
    const result = await handleStats(event.queryStringParameters || {}, event.httpMethod);
    return {
      statusCode: result.status,
      headers: JSON_HEADERS,
      body: JSON.stringify(result.body)
    };
  } catch (err) {
    console.error("[netlify/stats] Error:", err);
    return {
      statusCode: 500,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, error: "Không thể tải dữ liệu thống kê." })
    };
  }
};

