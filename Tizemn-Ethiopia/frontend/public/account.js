const authHeaders = () => ({ "Content-Type": "application/json", ...(localStorage.getItem("tizemn-token") && { Authorization: `Bearer ${localStorage.getItem("tizemn-token")}` }) });
async function call(path, body) {
  const res = await fetch(`${API_URL}/api/${path}`, { method: body ? "POST" : "GET", headers: authHeaders(), body: body && JSON.stringify(body) });
  const out = await res.json();
  if (res.status === 401) { localStorage.removeItem("tizemn-token"); updateAccount(); }
  if (!res.ok) throw new Error(out.error);
  return out;
}
const updateAccount = () => { document.querySelector("#account").textContent = tr(localStorage.getItem("tizemn-token") ? "Account" : "Log in"); };
const forms = {
  login: ["Log in", ["email", "password"], [["register", "Create an account"], ["forgot", "Forgot password?"]]],
  register: ["Create account", ["name", "email", "phone", "password"], [["login", "I have an account"]]],
  verify: ["Enter the code sent to your email", ["code"], [["login", "Back"]]],
  forgot: ["Reset password", ["email"], [["login", "Back"]]],
  reset: ["Choose a new password", ["code", "password"], [["forgot", "Send a new code"]]]
};
const labels = { name: "Name", email: "Email", phone: "Phone for SMS alerts (optional)", password: "Password (8+ characters)", code: "6-digit code" };
function authForm(kind, email) {
  const [title, names, links] = forms[kind];
  openModal(tr(title), tr("You need a verified account to post, apply or send requests."),
    names.map(n => field(n, tr(labels[n]), n === "email" || n === "password" ? n : "text", n !== "phone")).join("") + `<div class="form-field full">${links.map(([to, text]) => `<button type="button" class="button button-outline" data-to="${to}">${tr(text)}</button>`).join(" ")}</div>`,
    tr("Continue"), async data => {
      const body = { email, ...data };
      try {
        const out = await call(kind, body);
        if (out.verify) return authForm("verify", body.email);
        if (kind === "forgot") return authForm("reset", body.email);
        localStorage.setItem("tizemn-token", out.token); closeModal(); updateAccount(); showToast("Logged in.");
      } catch (error) { showToast(error.message); }
    });
  document.querySelectorAll("[data-to]").forEach(b => b.onclick = () => authForm(b.dataset.to, email));
}
async function accountView() {
  let inbox = [], reported = [];
  try { inbox = await call("inbox"); } catch (error) { showToast(error.message); return; }
  try { reported = await call("moderation"); } catch {}
  const messages = inbox.map(m => `<div class="form-field full"><b>${escapeHtml(m.kind === "applications" ? `${m.name} applied for ${m.title}` : m.service)}</b><p>${escapeHtml([m.sender, m.phone || m.contact, m.location, m.message || m.details].filter(Boolean).join(" · "))}</p>${m.cv ? `<a href="${escapeHtml(m.cv)}" target="_blank" rel="noopener">${tr("Download CV")}</a>` : ""}</div>`).join("") || `<p>${tr("No messages yet.")}</p>`;
  const flags = reported.map(r => `<div class="form-field full"><b>${escapeHtml(r.data.name || r.data.title || r.data.comment || r.kind)}</b> (${r.reports} reports) <button type="button" data-mod="delete" data-id="${r.id}">Delete</button> <button type="button" data-mod="keep" data-id="${r.id}">Keep</button></div>`).join("");
  openModal(tr("Your inbox"), "", `<div class="form-field full"><button type="button" id="mine">${tr("My posts")}</button></div>` + messages + flags, tr("Log out"), () => { localStorage.removeItem("tizemn-token"); closeModal(); updateAccount(); });
  document.querySelector("#mine").onclick = myPosts;
  document.querySelectorAll("[data-mod]").forEach(b => b.onclick = async () => {
    try { await call("moderation", { id: b.dataset.id, action: b.dataset.mod }); await loadData(); accountView(); }
    catch (error) { showToast(error.message); }
  });
}
document.querySelector("#account").onclick = () => localStorage.getItem("tizemn-token") ? accountView() : authForm("login");
document.querySelector("#language-select").addEventListener("change", () => setTimeout(updateAccount));
// a separate bar, so the filled-in form stays open while the person pays in a new tab
function offerPayment(message) {
  document.querySelector("#paybar")?.remove();
  const bar = document.createElement("div");
  bar.id = "paybar";
  bar.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:9999;background:#fff3c4;color:#222;padding:12px;text-align:center";
  bar.innerHTML = `<p>${tr("Free limit reached. Please pay to continue.")}</p><p>${escapeHtml(message)}</p><button type="button" id="pay">${tr("Pay with Chapa")}</button> <button type="button" id="paylater">${tr("Close")}</button>`;
  document.body.append(bar);
  bar.querySelector("#paylater").onclick = () => bar.remove();
  bar.querySelector("#pay").onclick = async () => {
    const tab = window.open("", "_blank");
    try {
      const { url } = await call("pay", {});
      if (tab) tab.location = url; else location.href = url;
      bar.innerHTML = `<p>${tr("After paying, come back and press submit again.")}</p>`;
      setTimeout(() => bar.remove(), 10000);
    } catch (error) { tab?.close(); showToast(error.message); }
  };
}
async function myPosts() {
  let list;
  try { list = await call("mine"); } catch (error) { showToast(error.message); return; }
  openModal(tr("My posts"), "", list.map(p => `<div class="form-field full"><b>${escapeHtml(p.data.name || p.data.title || p.data.comment || p.data.body)}</b> <button type="button" data-edit="${p.id}">${tr("Edit")}</button> <button type="button" data-remove="${p.id}">${tr("Delete")}</button></div>`).join(""), tr("Close"), closeModal);
  const run = async (path, body) => {
    try { await call(path, body); await loadData(); myPosts(); } catch (error) { showToast(error.message); }
  };
  // second click confirms
  document.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => {
    if (b.dataset.sure) return run("delete", { id: b.dataset.remove });
    b.dataset.sure = "1"; b.textContent = tr("Delete this post?");
  });
  document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => {
    const post = list.find(p => String(p.id) === b.dataset.edit);
    openModal(tr("Edit"), "", post.fields.map(n => `<div class="form-field full"><label>${n}</label><textarea name="${n}">${escapeHtml(post.data[n] ?? "")}</textarea></div>`).join(""), tr("Save"), data => run("edit", { id: post.id, data }));
  });
}
