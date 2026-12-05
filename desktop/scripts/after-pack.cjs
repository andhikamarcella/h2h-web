const fs = require("node:fs");
const path = require("node:path");

/**
 * electron-builder strips node_modules inside extraResources by default.
 * Copying traced standalone node_modules after packing guarantees Next.js server.js has all deps.
 */
exports.default = async function afterPack(context) {
  const desktopDir = path.resolve(__dirname, "..");
  const srcModules = path.join(desktopDir, "app-bundle", "node_modules");
  if (!fs.existsSync(srcModules)) {
    throw new Error(`Missing standalone node_modules at ${srcModules}`);
  }

  const resourcesDir =
    context.electronPlatformName === "darwin"
      ? path.join(
          context.appOutDir,
          `${context.packager.appInfo.productFilename}.app`,
          "Contents",
          "Resources",
        )
      : path.join(context.appOutDir, "resources");

  const destModules = path.join(resourcesDir, "app-bundle", "node_modules");
  fs.mkdirSync(path.dirname(destModules), { recursive: true });
  fs.cpSync(srcModules, destModules, { recursive: true });
  console.log(`[afterPack] Copied standalone node_modules -> ${destModules}`);
};
