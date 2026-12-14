
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  const api_id = "47387";
  const api_key = process.env.SMM_API_KEY;

  if (!api_key) {
    return res.status(500).json({ error: "API Key belum dipasang." });
  }

  try {
    if (req.method === "GET" && req.url === "/api") {
      return res.status(200).json({ message: "RULZ API aktif" });
    }

    const path = req.url.split("?")[0];

    if (path === "/api/services" && req.method === "GET") {
      const r = await fetch("https://smmnusantara.id/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_id, api_key })
      });
      return res.status(r.status).json(await r.json());
    }

    if (path === "/api/order" && req.method === "POST") {
      const { service, target, quantity } = req.body || {};
      if (!Number.isInteger(Number(service)) || !target ||
          !Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
        return res.status(400).json({ error: "Data pesanan tidak valid." });
      }

      const r = await fetch("https://smmnusantara.id/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_id, api_key, service: Number(service),
          target: String(target), quantity: Number(quantity)
        })
      });
      return res.status(r.status).json(await r.json());
    }

    if (path === "/api/status" && req.method === "POST") {
      const { id } = req.body || {};
      if (!id || !/^[0-9,]+$/.test(String(id))) {
        return res.status(400).json({ error: "ID pesanan tidak valid." });
      }

      const r = await fetch("https://smmnusantara.id/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_id, api_key, id: String(id) })
      });
      return res.status(r.status).json(await r.json());
    }

    return res.status(404).json({ error: "Endpoint tidak ditemukan." });
  } catch {
    return res.status(500).json({ error: "Kesalahan server." });
  }
}
