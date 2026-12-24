// Bu dosya tüm /api/* isteklerini Netlify Functions v2 üzerinde karşılayarak
// mevcut Vercel api/*.js işleyicilerine uyumlu req/res nesnesi ile yönlendirir.

import anketHandler from "../../api/anket.js";
import exportHandler from "../../api/admin/export.js";
import degerlendirHandler from "../../api/degerlendir.js";
import gorevlerHandler from "../../api/gorevler.js";
import ilerlemeHandler from "../../api/ilerleme.js";
import testHandler from "../../api/test.js";

const ROTALAR = {
  "/api/anket": anketHandler,
  "/api/degerlendir": degerlendirHandler,
  "/api/gorevler": gorevlerHandler,
  "/api/ilerleme": ilerlemeHandler,
  "/api/test": testHandler,
  "/api/admin/export": exportHandler,
};

export default async function (request) {
  const url = new URL(request.url);
  const yol = url.pathname.replace(/\/+$/, "");
  const handler = ROTALAR[yol];

  if (!handler) {
    return new Response(JSON.stringify({ hata: "API adresi bulunamadı." }), {
      status: 404,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  let body = {};
  if (request.method !== "GET" && request.method !== "HEAD") {
    const raw = await request.text();
    if (raw) {
      try {
        body = JSON.parse(raw);
      } catch {
        return new Response(JSON.stringify({ hata: "Geçersiz JSON verisi." }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
    }
  }

  const req = {
    method: request.method,
    query: Object.fromEntries(url.searchParams.entries()),
    body,
    headers: Object.fromEntries(request.headers.entries()),
  };

  let statusCode = 200;
  let responseBody = "";
  const headers = new Headers();

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    setHeader(name, value) {
      headers.set(name, String(value));
      return res;
    },
    json(data) {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json; charset=utf-8");
      }
      responseBody = JSON.stringify(data);
      return res;
    },
    send(data) {
      responseBody = data === undefined || data === null ? "" : data;
      return res;
    },
  };

  try {
    await handler(req, res);
    return new Response(responseBody, { status: statusCode, headers });
  } catch (err) {
    console.error("[NETLIFY_API_HATA]", yol, err?.name, err?.message);
    return new Response(JSON.stringify({ hata: "Sunucu hatası. Biraz sonra tekrar dene." }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
}

export const config = {
  path: "/api/*",
};
