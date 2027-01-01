const { io } = require("socket.io-client");
const t = (process.env.TOKEN || "").trim();
const s = io("http://localhost:3100/support", {
  reconnection: false,
  timeout: 5000,
  extraHeaders: t ? { Cookie: `access_token=${t}` } : {},
});
const done = (...a) => { console.log(...a); s.close(); process.exit(); };
s.on("connect_error", (e) => done("connect_error:", e.message, e.description?.message ?? ""));
s.on("connect", () => {
  console.log("connected:", s.id);
  s.timeout(5000).emit("support:join", {}, (err, r) =>
    done("join:", err ? err.message : { ok: r.ok, error: r.error, id: r.conversation_id }));
});
