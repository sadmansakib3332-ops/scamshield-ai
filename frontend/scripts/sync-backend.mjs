import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export function syncBackend(frontendDir) {
  const outputPublicDir = resolve(frontendDir, ".output", "public");
  const backendPublicDir = resolve(frontendDir, "..", "backend", "public");

  if (!existsSync(resolve(frontendDir, "..", "backend"))) {
    return false;
  }

  const builtIndex = resolve(outputPublicDir, "index.html");
  if (!existsSync(builtIndex)) {
    console.error(`Expected SPA entry at ${builtIndex}, but it was not generated.`);
    process.exit(1);
  }

  mkdirSync(backendPublicDir, { recursive: true });

  const targetAssetsDir = resolve(backendPublicDir, "assets");
  rmSync(targetAssetsDir, { recursive: true, force: true });
  cpSync(resolve(outputPublicDir, "assets"), targetAssetsDir, { recursive: true });

  cpSync(builtIndex, resolve(backendPublicDir, "spa.html"));

  for (const staticFile of ["favicon.svg", "og-image.svg"]) {
    const builtStatic = resolve(outputPublicDir, staticFile);
    if (existsSync(builtStatic)) {
      cpSync(builtStatic, resolve(backendPublicDir, staticFile));
    }
  }

  console.log(`Synced frontend SPA build to ${backendPublicDir}`);
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const scriptsDir = dirname(fileURLToPath(import.meta.url));
  syncBackend(resolve(scriptsDir, ".."));
}
