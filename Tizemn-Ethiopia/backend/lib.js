const crypto = require("crypto");
const fail = (status, message) => Object.assign(new Error(message), { status });
const hmac = s => crypto.createHmac("sha256", process.env.JWT_SECRET).update(s).digest("base64url");
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  return salt + ":" + crypto.scryptSync(password, salt, 64).toString("hex");
}
const checkPassword = (password, stored) => same(hashPassword(password, stored.split(":")[0]), stored);
const version = user => hmac(user.password).slice(0, 12);
function makeToken(user) {
  const body = Buffer.from(JSON.stringify({ id: user.id, v: version(user), exp: Date.now() + 7 * 864e5 })).toString("base64url");
  return body + "." + hmac(body);
}
function readToken(req) {
  const [body, sig] = (req.headers.authorization || "").replace("Bearer ", "").split(".");
  if (!body || !sig || !same(sig, hmac(body))) return null;
  const data = JSON.parse(Buffer.from(body, "base64url"));
  return data.exp > Date.now() ? data : null;
}
const hits = new Map();
function limit(key, max, ms) {
  const now = Date.now();
  if (hits.size > 10000) hits.clear();
  let h = hits.get(key);
  if (!h || h.until < now) hits.set(key, h = { n: 0, until: now + ms });
  if (++h.n > max) throw fail(429, "Too many requests. Try again later.");
}

// Cloudinary signed requests (no SDK needed)
function signed(params) {
  const text = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join("&");
  return { ...params, api_key: process.env.CLOUDINARY_API_KEY, signature: crypto.createHash("sha1").update(text + process.env.CLOUDINARY_API_SECRET).digest("hex") };
}
const api = () => `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}`;
const now = () => Math.floor(Date.now() / 1000);
async function upload(dataUrl, resource, params) {
  const form = new FormData();
  for (const [k, v] of Object.entries(signed({ ...params, timestamp: now() }))) form.append(k, v);
  form.append("file", dataUrl);
  const res = await fetch(`${api()}/${resource}/upload`, { method: "POST", body: form });
  const out = await res.json();
  if (!res.ok) { console.error(out); throw fail(502, "File upload failed"); }
  return out;
}
async function uploadImage(dataUrl) {
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl) || dataUrl.length > 420000) throw fail(400, "Images: JPG, PNG or WebP, max 300 KB");
  return (await upload(dataUrl, "image", { folder: "tizemn/products" })).secure_url;
}
async function uploadCv(cv) {
  const ext = String(cv?.name).split(".").pop().toLowerCase();
  const base64 = String(cv?.data).split(",")[1] || "";
  const magic = { pdf: "25504446", doc: "d0cf11e0", docx: "504b0304" }[ext];
  const bytes = Buffer.from(base64, "base64");
  if (!magic || bytes.length > 2e6 || bytes.subarray(0, 4).toString("hex") !== magic) throw fail(400, "CV must be a PDF or Word file, max 2 MB");
  const public_id = `tizemn/cv/${crypto.randomUUID()}.${ext}`;
  return (await upload("data:application/octet-stream;base64," + base64, "raw", { public_id, type: "authenticated" })).public_id;
}
// private link that expires after 5 minutes
function cvLink(public_id) {
  const params = signed({ public_id, type: "authenticated", timestamp: now(), expires_at: now() + 300 });
  return `${api()}/raw/download?${new URLSearchParams(params)}`;
}
module.exports = { version, fail, hashPassword, checkPassword, makeToken, readToken, limit, uploadImage, uploadCv, cvLink };
