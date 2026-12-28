// owners edit or delete their posts
const L = require("./lib");
const EDIT = {
  products: ["name", "price", "category", "location", "contact", "description"],
  jobs: ["title", "company", "location", "category", "salary", "type", "requiredSkills", "deadline", "description"],
  pros: ["name", "skill", "location", "years", "contact", "portfolio"],
  topics: ["title", "tag", "body"], replies: ["body"], reviews: ["rating", "comment"]
};
const mine = async (pool, user) => (await pool.query("SELECT id, kind, data FROM items WHERE owner=$1 AND kind = ANY($2) ORDER BY id DESC LIMIT 100", [user.id, Object.keys(EDIT)]))
  .rows.map(r => ({ id: r.id, kind: r.kind, data: r.data, fields: EDIT[r.kind] }));

async function change(pool, user, admin, action, body) {
  const { rows } = await pool.query("SELECT id, kind, data, owner FROM items WHERE id=$1", [Number(body.id) || 0]);
  const item = rows[0];
  if (!item || !EDIT[item.kind]) throw L.fail(404, "Not found");
  if (item.owner !== user.id && !(admin && action === "delete")) throw L.fail(403, "You can only change your own posts");
  if (action === "delete") {
    await pool.query("DELETE FROM items WHERE id=$1 OR (kind='reviews' AND data->>'productId'=$2) OR (kind='replies' AND data->>'topicId'=$2)", [item.id, String(item.id)]);
    return { ok: true };
  }
  const data = { ...item.data };
  for (const f of EDIT[item.kind]) if (typeof body.data?.[f] === "string") data[f] = body.data[f].trim().slice(0, 2000);
  const empty = EDIT[item.kind].filter(f => !["description", "portfolio", "requiredSkills", "deadline"].includes(f) && !String(data[f] ?? "").trim());
  if (empty.length) throw L.fail(400, "Missing: " + empty.join(", "));
  if (item.kind === "products" && !(Number(data.price) > 0)) throw L.fail(400, "price must be above 0");
  if (item.kind === "reviews" && !(Number(data.rating) >= 1 && Number(data.rating) <= 5)) throw L.fail(400, "rating must be 1-5");
  await pool.query("UPDATE items SET data=$2 WHERE id=$1", [item.id, data]);
  return { ok: true };
}

// rules applied before a new post is saved
async function prepare(pool, user, kind, data) {
  if (kind === "pros") { data.rating = "New"; data.reviews = "0 reviews"; }
  if (kind !== "reviews" && kind !== "replies") return;
  const key = kind === "reviews" ? "productId" : "topicId";
  const parent = kind === "reviews" ? "products" : "topics";
  const id = Number(data[key]);
  data[key] = id;
  data.author = user.name;
  const samples = kind === "reviews" ? 8 : 3;
  if (Number.isInteger(id) && id >= 1 && id <= samples) return;
  const { rows } = await pool.query("SELECT owner FROM items WHERE id=$1 AND kind=$2", [Number.isInteger(id) && id < 2e9 ? id : 0, parent]);
  if (!rows[0]) throw L.fail(404, "That post no longer exists");
  if (kind === "reviews" && rows[0].owner === user.id) throw L.fail(403, "You cannot review your own product");
}
module.exports = { mine, change, prepare };
