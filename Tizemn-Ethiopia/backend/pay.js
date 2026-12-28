// 6 free posts per 30 minutes; after that each extra post uses a paid credit (Chapa)
const crypto = require("crypto");
const L = require("./lib");
const FREE = 6;
const price = () => Number(process.env.PAY_PRICE || 50);
const posts = () => Number(process.env.PAY_POSTS || 6);
const busy = new Set();

async function chapa(path, body) {
  if (!process.env.CHAPA_SECRET_KEY) throw L.fail(503, "Payment is not set up yet");
  const res = await fetch("https://api.chapa.co/v1/transaction/" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body), signal: AbortSignal.timeout(10000)
  });
  return res.json();
}
// trust only Chapa's own answer, and credit each payment once
async function confirm(pool, userId) {
  const { rows } = await pool.query("SELECT tx_ref, amount FROM payments WHERE user_id=$1 AND status='pending' ORDER BY created_at DESC LIMIT 3", [userId]);
  for (const p of rows) {
    const out = await chapa("verify/" + p.tx_ref);
    const d = out.data;
    if (out.status === "success" && d?.status === "success" && d.currency === "ETB" && Number(d.amount) === Number(p.amount) && d.tx_ref === p.tx_ref) {
      await pool.query("WITH p AS (UPDATE payments SET status='paid' WHERE tx_ref=$1 AND status='pending' RETURNING user_id, posts) UPDATE users SET credits = credits + p.posts FROM p WHERE users.id = p.user_id", [p.tx_ref]);
    }
  }
}
async function checkout(pool, user) {
  L.limit("pay" + user.id, 5, 600000);
  const tx_ref = "tz-" + crypto.randomUUID().replace(/-/g, "");
  await pool.query("INSERT INTO payments (tx_ref, user_id, amount, posts) VALUES ($1,$2,$3,$4)", [tx_ref, user.id, price(), posts()]);
  const out = await chapa("initialize", { amount: String(price()), currency: "ETB", email: user.email, first_name: user.name, tx_ref, return_url: process.env.APP_URL || "http://localhost:3000" });
  if (!out.data?.checkout_url) { console.error(out); throw L.fail(502, "Could not start payment"); }
  return out.data.checkout_url;
}
const useCredit = async (pool, id) => (await pool.query("UPDATE users SET credits = credits - 1 WHERE id=$1 AND credits > 0 RETURNING credits", [id])).rows.length > 0;

// runs one post for a user, charging a credit when the free quota is used up
async function withQuota(pool, user, work) {
  if (busy.has(user.id)) throw L.fail(429, "Please wait for your previous post to finish");
  busy.add(user.id);
  let paid = false;
  try {
    const { rows } = await pool.query("SELECT count(*)::int AS n FROM items WHERE owner=$1 AND created_at > now() - interval '30 minutes'", [user.id]);
    if (rows[0].n >= FREE) {
      paid = await useCredit(pool, user.id);
      if (!paid) {
        await confirm(pool, user.id);
        paid = await useCredit(pool, user.id);
      }
      if (!paid) throw L.fail(402, `Free limit reached (${FREE} per 30 minutes). Pay ${price()} ETB for ${posts()} more.`);
    }
    return await work();
  } catch (error) {
    if (paid) await pool.query("UPDATE users SET credits = credits + 1 WHERE id=$1", [user.id]);
    throw error;
  } finally { busy.delete(user.id); }
}
module.exports = { checkout, withQuota };
