import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { syncBackend } from "./sync-backend.mjs";

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(scriptsDir, "..");
const viteBin = resolve(frontendDir, "node_modules", "vite", "bin", "vite.js");

const buildResult = spawnSync(process.execPath, [viteBin, "build"], {
  cwd: frontendDir,
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_API_BASE_URL: process.env.VITE_API_BASE_URL || "/api/v1",
    VITE_USE_MOCK_API: process.env.VITE_USE_MOCK_API || "false",
  },
});

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

syncBackend(frontendDir);
