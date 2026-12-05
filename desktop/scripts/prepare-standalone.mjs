import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(desktopDir, "..");

const standaloneDir = path.join(repoRoot, ".next", "standalone");
const staticDir = path.join(repoRoot, ".next", "static");
const publicDir = path.join(repoRoot, "public");
const targetDir = path.join(desktopDir, "app-bundle");

if (!fs.existsSync(path.join(standaloneDir, "server.js"))) {
  console.error(
    "ERROR: .next/standalone/server.js not found. Run `npm run build` in repo root first.",
  );
  process.exit(1);
}

console.log("Preparing self-contained Heartflix desktop app bundle...");
fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });

// Copy standalone server + minimal node_modules traced by Next.js
fs.cpSync(standaloneDir, targetDir, { recursive: true });

// Ensure .next/static & public exist inside app-bundle
if (fs.existsSync(staticDir)) {
  const destStatic = path.join(targetDir, ".next", "static");
  fs.mkdirSync(path.dirname(destStatic), { recursive: true });
  fs.cpSync(staticDir, destStatic, { recursive: true });
}

if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, path.join(targetDir, "public"), { recursive: true });
}

// Copy desktop icon cleanly
const srcIcon = path.join(publicDir, "icons", "heartflix-512.png");
if (fs.existsSync(srcIcon)) {
  fs.copyFileSync(srcIcon, path.join(desktopDir, "icon.png"));
}

// Copy optional .env.local if present so local API keys work inside desktop bundle
const envLocal = path.join(repoRoot, ".env.local");
if (fs.existsSync(envLocal)) {
  fs.copyFileSync(envLocal, path.join(targetDir, ".env.local"));
}

console.log(`Prepared Desktop bundle at ${targetDir}`);
