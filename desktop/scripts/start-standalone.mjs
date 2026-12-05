import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const standaloneDir = path.join(repoRoot, ".next", "standalone");
const staticDir = path.join(repoRoot, ".next", "static");
const publicDir = path.join(repoRoot, "public");

if (!fs.existsSync(path.join(standaloneDir, "server.js"))) {
  console.error("Missing .next/standalone/server.js. Run `npm run build` first.");
  process.exit(1);
}

if (fs.existsSync(staticDir)) {
  const destStatic = path.join(standaloneDir, ".next", "static");
  fs.mkdirSync(path.dirname(destStatic), { recursive: true });
  fs.cpSync(staticDir, destStatic, { recursive: true });
}

if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, path.join(standaloneDir, "public"), { recursive: true });
}

const port = process.env.PORT || "3000";
const host = process.env.HOSTNAME || "0.0.0.0";

const lanIps = [];
for (const ifaces of Object.values(os.networkInterfaces())) {
  for (const iface of ifaces ?? []) {
    if (iface.family === "IPv4" && !iface.internal) {
      lanIps.push(iface.address);
    }
  }
}

console.log(`Heartflix Standalone Server starting on http://127.0.0.1:${port}/watch`);
if (lanIps.length > 0) {
  console.log(`Android / Google TV LAN URL: http://${lanIps[0]}:${port}/watch`);
}

const child = spawn(process.execPath, [path.join(standaloneDir, "server.js")], {
  cwd: standaloneDir,
  env: {
    ...process.env,
    NODE_ENV: "production",
    PORT: port,
    HOSTNAME: host,
  },
  stdio: "inherit",
});

child.on("exit", (code) => process.exit(code ?? 0));
