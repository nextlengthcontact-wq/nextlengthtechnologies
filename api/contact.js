const nodemailer = require("nodemailer");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = (s, n) => String(s || "").replace(/[\r\n]+/g, " ").trim().slice(0, n);
const hits = new Map(); // best-effort rate limit (per server instance)

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) {
    return res.status(429).json({ success: false, message: "Too many requests. Please try again later." });
  }
  recent.push(now);
  hits.set(ip, recent);

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  if (body.botcheck) return res.status(200).json({ success: true }); // honeypot: pretend success

  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const need = clean(body.need, 60);
  const message = String(body.message || "").trim().slice(0, 4000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 2) {
    return res.status(400).json({ success: false, message: "Please fill in all fields correctly." });
  }

  const { GMAIL_USER, GMAIL_APP_PASSWORD, CONTACT_TO } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    console.error("Missing GMAIL_USER or GMAIL_APP_PASSWORD environment variable");
    return res.status(500).json({ success: false, message: "Email is not configured." });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    });
    await transporter.sendMail({
      from: `"NextLength Website" <${GMAIL_USER}>`,
      to: CONTACT_TO || GMAIL_USER,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
      subject: `New enquiry: ${need || "General"}`,
      text: `Name: ${name}\nEmail: ${email}\nNeed: ${need}\n\n${message}`,
      html: `<p><b>Name:</b> ${esc(name)}<br><b>Email:</b> ${esc(email)}<br><b>Need:</b> ${esc(need)}</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
    });
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("contact mail error:", err && err.message);
    return res.status(500).json({ success: false, message: "Could not send your message." });
  }
};
