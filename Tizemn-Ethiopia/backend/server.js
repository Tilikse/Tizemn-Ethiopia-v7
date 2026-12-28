const http = require("http");
const { Pool } = require("pg");
const L = require("./lib");
const A = require("./auth");
const P = require("./pay");
const M = require("./manage");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// required fields per resource; private ones can be sent but never listed
const RULES = {
  products: ["name", "price", "category", "location", "contact"],
  jobs: ["title", "company", "location", "category", "salary", "type"],
  pros: ["name", "skill", "location", "years", "contact"],
  topics: ["title", "tag", "body"],
  reviews: ["productId", "rating", "comment"],
  replies: ["topicId", "body"],
  applications: ["name", "email", "phone", "location", "title", "company"],
  requests: ["location", "service", "contact"]
};
const PRIVATE = ["applications", "requests"];
// only the frontend (APP_URL) may call this API from a browser
const ORIGIN = new URL(process.env.APP_URL || "http://localhost:3000").origin;

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
async function readJson(req) {
  const chunks = []; let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 4e6) throw Object.assign(new Error("Body too large"), { status: 413 });
    chunks.push(c);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString());
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  throw Object.assign(new Error("Invalid JSON"), { status: 400 });
}
const row = r => ({ ...r.data, id: r.id });
const isAdmin = u => !!process.env.ADMIN_EMAIL && u.email === process.env.ADMIN_EMAIL.toLowerCase();
async function currentUser(req) {
  const token = L.readToken(req);
  if (!token) throw L.fail(401, "Please log in first");
  const { rows } = await pool.query("SELECT id, name, email, password FROM users WHERE id=$1", [token.id]);
  if (!rows[0] || token.v !== L.version(rows[0])) throw L.fail(401, "Please log in first");
  return rows[0];
}

async function handle(req, res) {
  const url = new URL(req.url, "http://localhost");
  res.setHeader("Access-Control-Allow-Origin", ORIGIN);
  res.setHeader("Vary", "Origin");
  if (req.method === "OPTIONS") {
    res.writeHead(204, { "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "600" });
    return res.end();
  }
  if (url.pathname === "/api/health") {
    await pool.query("SELECT 1");
    return send(res, 200, { ok: true });
  }
  if (url.pathname.startsWith("/api/")) {
    const ip = req.socket.remoteAddress;
    L.limit(ip, 200, 60000);
    const kind = url.pathname.slice(5);
    if (req.method === "POST" && ["register", "verify", "login", "forgot", "reset"].includes(kind)) {
      L.limit("auth" + ip, 10, 900000);
      return send(res, 200, await A.auth(pool, kind, await readJson(req)));
    }
    if (kind === "inbox" && req.method === "GET") {
      const user = await currentUser(req);
      const { rows } = await pool.query("SELECT id, kind, data FROM items WHERE kind IN ('applications','requests') AND (data->>'to'=$1 OR ($2 AND data->>'to' IS NULL)) ORDER BY id DESC LIMIT 100", [String(user.id), isAdmin(user)]);
      return send(res, 200, rows.map(r => ({ ...row(r), kind: r.kind, cv: r.data.cv ? L.cvLink(r.data.cv) : null })));
    }
    if (kind === "pay" && req.method === "POST") {
      return send(res, 200, { url: await P.checkout(pool, await currentUser(req)) });
    }
    if (kind === "mine" && req.method === "GET") return send(res, 200, await M.mine(pool, await currentUser(req)));
    if ((kind === "edit" || kind === "delete") && req.method === "POST") {
      const user = await currentUser(req);
      return send(res, 200, await M.change(pool, user, isAdmin(user), kind, await readJson(req)));
    }
    if (kind === "report" && req.method === "POST") {
      const user = await currentUser(req);
      const id = Number((await readJson(req)).id);
      if (!Number.isInteger(id) || id < 1000 || id > 2e9) throw L.fail(400, "Sample listings cannot be reported");
      await pool.query("INSERT INTO reports (item_id, user_id) SELECT id, $2 FROM items WHERE id=$1 ON CONFLICT DO NOTHING", [id, user.id]);
      await pool.query("UPDATE items SET hidden=true WHERE id=$1 AND (SELECT count(*) FROM reports WHERE item_id=$1) >= 3", [id]);
      return send(res, 201, { ok: true });
    }
    if (kind === "moderation") {
      const user = await currentUser(req);
      if (!isAdmin(user)) throw L.fail(403, "Admin only");
      if (req.method === "GET") {
        const { rows } = await pool.query("SELECT i.id, i.kind, i.data, i.hidden, count(r.user_id)::int AS reports FROM items i JOIN reports r ON r.item_id=i.id GROUP BY i.id ORDER BY reports DESC");
        return send(res, 200, rows);
      }
      const { id, action } = await readJson(req);
      if (action === "delete") await pool.query("DELETE FROM items WHERE id=$1", [Number(id)]);
      else {
        await pool.query("DELETE FROM reports WHERE item_id=$1", [Number(id)]);
        await pool.query("UPDATE items SET hidden=false WHERE id=$1", [Number(id)]);
      }
      return send(res, 200, { ok: true });
    }
    if (!Object.hasOwn(RULES, kind)) return send(res, 404, { error: "Not found" });
    if (req.method === "GET" && !PRIVATE.includes(kind)) {
      const { rows } = await pool.query("SELECT id, data FROM items WHERE kind=$1 AND NOT hidden ORDER BY id DESC LIMIT 500", [kind]);
      return send(res, 200, rows.map(row));
    }
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    const user = await currentUser(req);
    const data = await readJson(req);
    delete data.id; delete data.to;
    await M.prepare(pool, user, kind, data);
    return P.withQuota(pool, user, async () => {
    const cv = data.cv, photos = data.photos;
    delete data.cv; delete data.photos; delete data.image;
    const missing = RULES[kind].filter(f => !String(data[f] ?? "").trim());
    if (missing.length) return send(res, 400, { error: "Missing: " + missing.join(", ") });
    if (kind === "products" && !(Number(data.price) > 0)) return send(res, 400, { error: "price must be above 0" });
    if (kind === "reviews" && !(Number(data.rating) >= 1 && Number(data.rating) <= 5)) return send(res, 400, { error: "rating must be 1-5" });
    if (kind === "products") {
      const list = Array.isArray(photos) ? photos.slice(0, 3) : [];
      data.photos = [];
      for (const p of list) data.photos.push(await L.uploadImage(String(p)));
      data.image = data.photos[0] || "photo-1523275335684-37898b6baf30";
    }
    if (PRIVATE.includes(kind)) {
      // deliver to whoever posted the job or profile; sample entries go to the admin
      const target = Number(kind === "applications" ? data.jobId : data.proId);
      if (Number.isInteger(target) && target >= 1000 && target <= 2e9) {
        const found = await pool.query("SELECT owner FROM items WHERE id=$1 AND kind=$2", [target, kind === "applications" ? "jobs" : "pros"]);
        if (found.rows[0]?.owner) data.to = found.rows[0].owner;
      }
      data.sender = user.email;
      if (kind === "applications" && cv) data.cv = await L.uploadCv(cv);
    }
    const { rows } = await pool.query("INSERT INTO items (kind, data, owner) VALUES ($1, $2, $3) RETURNING id, data", [kind, data, user.id]);
    if (PRIVATE.includes(kind)) await A.alertOwner(pool, data.to);
    return send(res, 201, row(rows[0]));
    });
  }
  return send(res, 404, { error: "Not found" });
}

async function start() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing (.env file)");
  await pool.query(`CREATE TABLE IF NOT EXISTS items (
    id INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1000) PRIMARY KEY,
    kind TEXT NOT NULL, data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query("ALTER TABLE items ADD COLUMN IF NOT EXISTS owner INTEGER, ADD COLUMN IF NOT EXISTS hidden BOOLEAN NOT NULL DEFAULT false");
  await pool.query("CREATE TABLE IF NOT EXISTS users (id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL)");
  await pool.query("CREATE TABLE IF NOT EXISTS reports (item_id INTEGER REFERENCES items(id) ON DELETE CASCADE, user_id INTEGER, PRIMARY KEY (item_id, user_id))");
  if (String(process.env.JWT_SECRET || "").length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT, ADD COLUMN IF NOT EXISTS verified BOOLEAN NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS code_hash TEXT, ADD COLUMN IF NOT EXISTS code_expires TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS code_tries INTEGER NOT NULL DEFAULT 0");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS credits INTEGER NOT NULL DEFAULT 0");
  await pool.query("CREATE TABLE IF NOT EXISTS payments (tx_ref TEXT PRIMARY KEY, user_id INTEGER NOT NULL, amount NUMERIC NOT NULL, posts INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now())");
  await pool.query("DELETE FROM items a USING items b WHERE a.kind='reviews' AND b.kind='reviews' AND a.owner=b.owner AND a.data->>'productId'=b.data->>'productId' AND a.id < b.id");
  await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS one_review ON items (owner, (data->>'productId')) WHERE kind='reviews'");
  const port = process.env.PORT || 8000;
  http.createServer((req, res) => handle(req, res).catch(err => {
    console.error(err);
    if (err.code === "23505") err = L.fail(409, "You already reviewed this product");
    send(res, err.status || 500, { error: err.status ? err.message : "Server error" });
  })).listen(port, () => console.log(`Tizemn API: http://localhost:${port}`));
}
pool.on("error", err => console.error(err));
start().catch(err => { console.error(err.message); process.exit(1); });
