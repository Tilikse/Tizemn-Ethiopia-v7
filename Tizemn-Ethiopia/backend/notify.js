// Email via Brevo, SMS via AfroMessage
async function post(url, headers, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || (out.acknowledge && out.acknowledge !== "success")) throw new Error(`${url} failed: ${res.status} ${JSON.stringify(out)}`);
}
async function email(to, subject, text) {
  if (!process.env.BREVO_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("BREVO_API_KEY is missing");
    return console.log(`[dev email] ${to}: ${subject} - ${text}`);
  }
  await post("https://api.brevo.com/v3/smtp/email", { "api-key": process.env.BREVO_API_KEY },
    { sender: { name: "Tizemn", email: process.env.MAIL_FROM }, to: [{ email: to }], subject, textContent: text });
}
async function sms(to, message) {
  if (!process.env.AFROMESSAGE_TOKEN || !to) return;
  await post("https://api.afromessage.com/api/send", { Authorization: `Bearer ${process.env.AFROMESSAGE_TOKEN}` },
    { to, message, ...(process.env.AFROMESSAGE_FROM && { from: process.env.AFROMESSAGE_FROM }), ...(process.env.AFROMESSAGE_SENDER && { sender: process.env.AFROMESSAGE_SENDER }) });
}
module.exports = { email, sms };
