const net = require("net");
const fs  = require("fs");

function loadEnv(path) {
  if (!fs.existsSync(path)) return;
  for (const line of fs.readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].trim().replace(/^["\x27]|["\x27]$/g, "");
    }
  }
}
loadEnv(".env.local");
loadEnv(".env");

function checkPort(host, port, ms = 2000) {
  return new Promise((resolve) => {
    const s = new net.Socket();
    const done = (ok) => { s.destroy(); resolve(ok); };
    s.setTimeout(ms);
    s.once("connect", () => done(true));
    s.once("timeout", () => done(false));
    s.once("error",   () => done(false));
    s.connect(port, host);
  });
}

(async () => {
  const url = process.env.DATABASE_URL;
  if (!url) { console.error("DATABASE_URL not set in .env.local or .env"); process.exit(1); }
  let host = "localhost", port = 5432;
  try { const u = new URL(url); host = u.hostname; port = Number(u.port) || 5432; }
  catch { console.error("DATABASE_URL is malformed"); process.exit(1); }
  const ok = await checkPort(host, port);
  if (!ok) {
    console.error("Cannot reach Postgres at " + host + ":" + port);
    console.error("  Fix:  npm run db:up");
    process.exit(1);
  }
  console.log("Postgres reachable at " + host + ":" + port);
})();
