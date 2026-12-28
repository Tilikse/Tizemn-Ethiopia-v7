const crypto = require("crypto");
const L = require("./lib");
const N = require("./notify");
const hashCode = (email, code) => crypto.createHmac("sha256", process.env.JWT_SECRET).update(email + ":" + code).digest("hex");

async function sendCode(pool, address) {
  L.limit("code" + address, 3, 900000);
  const code = String(crypto.randomInt(100000, 1000000));
  await pool.query("UPDATE users SET code_hash=$2, code_expires=now() + interval '15 minutes', code_tries=0 WHERE email=$1", [address, hashCode(address, code)]);
  await N.email(address, "Tizemn code", `Your Tizemn code is ${code}. It expires in 15 minutes.`);
}
async function useCode(pool, address, code) {
  // counting the try first stops parallel guessing
  const { rows } = await pool.query("UPDATE users SET code_tries=code_tries+1 WHERE email=$1 AND code_expires > now() AND code_tries < 5 RETURNING code_hash", [address]);
  if (!rows[0] || rows[0].code_hash !== hashCode(address, String(code).trim())) throw L.fail(400, "Wrong or expired code");
}

// handles register, verify, login, forgot, reset
async function auth(pool, action, body) {
  const email = String(body.email || "").trim().toLowerCase(), password = String(body.password || "");
  if (!/^\S+@\S+\.\S+$/.test(email)) throw L.fail(400, "Valid email required");
  if (["register", "login", "reset"].includes(action) && password.length < 8) throw L.fail(400, "Password needs 8+ characters");
  const find = async () => (await pool.query("SELECT * FROM users WHERE email=$1", [email])).rows[0];
  const session = user => ({ token: L.makeToken(user), name: user.name });
  if (action === "register") {
    const name = String(body.name || "").trim(), phone = String(body.phone || "").replace(/[\s-]/g, "");
    if (!name) throw L.fail(400, "Name is required");
    if (phone && !/^(\+251|0)[79]\d{8}$/.test(phone)) throw L.fail(400, "Phone must look like 09... or +2519...");
    const { rows } = await pool.query("INSERT INTO users (name, email, password, phone) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO UPDATE SET name=$1, password=$3, phone=$4 WHERE NOT users.verified RETURNING id", [name, email, L.hashPassword(password), phone]);
    if (!rows[0]) throw L.fail(409, "Email already registered. Log in or reset your password.");
    await sendCode(pool, email);
    return { verify: true };
  }
  if (action === "login") {
    const user = await find();
    if (!user || !L.checkPassword(password, user.password)) throw L.fail(401, "Wrong email or password");
    if (!user.verified) { await sendCode(pool, email); return { verify: true }; }
    return session(user);
  }
  if (action === "forgot") {
    if (await find()) await sendCode(pool, email);
    return { ok: true };
  }
  await useCode(pool, email, body.code);
  if (action === "reset") await pool.query("UPDATE users SET password=$2 WHERE email=$1", [email, L.hashPassword(password)]);
  await pool.query("UPDATE users SET verified=true, code_hash=NULL, code_expires=NULL WHERE email=$1", [email]);
  return session(await find());
}

// email and SMS to the owner of an inbox message; a failure never loses the message
async function alertOwner(pool, ownerId) {
  try {
    const { rows } = await pool.query("SELECT email, phone FROM users WHERE id=$1 OR ($1::int IS NULL AND email=$2) LIMIT 1", [ownerId || null, String(process.env.ADMIN_EMAIL || "").toLowerCase()]);
    if (!rows[0]) return;
    L.limit("alert" + rows[0].email, 5, 3600000);
    const text = "You have a new message in your Tizemn inbox. Log in to read it.";
    const results = await Promise.allSettled([N.email(rows[0].email, "New Tizemn message", text), N.sms(rows[0].phone, text)]);
    results.forEach(r => r.status === "rejected" && console.error(r.reason.message));
  } catch (error) { console.error(error.message); }
}
module.exports = { auth, alertOwner };
