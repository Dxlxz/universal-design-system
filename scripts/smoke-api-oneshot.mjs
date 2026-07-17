/**
 * CI helper: start @uds/api briefly, run smoke-api, tear down.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = process.env.PORT ?? "8787";
const base = `http://127.0.0.1:${port}`;
const require = createRequire(import.meta.url);

function resolveTsx() {
  try {
    return require.resolve("tsx/cli", {
      paths: [path.join(root, "apps", "api")],
    });
  } catch {
    return require.resolve("tsx/cli");
  }
}

const tsxCli = resolveTsx();
const entry = path.join(root, "apps", "api", "src", "index.ts");

const child = spawn(process.execPath, [tsxCli, entry], {
  cwd: path.join(root, "apps", "api"),
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, PORT: String(port) },
  shell: false,
});

let stderr = "";
child.stderr?.on("data", (d) => {
  stderr += d.toString();
});
child.stdout?.on("data", (d) => {
  process.stdout.write(d);
});

async function waitReady(ms = 20000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (child.exitCode !== null) {
      throw new Error(`API exited early ${child.exitCode}\n${stderr}`);
    }
    try {
      const res = await fetch(`${base}/health`);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await sleep(200);
  }
  throw new Error(`API not ready on ${base}\n${stderr}`);
}

try {
  await waitReady();
  const smoke = spawn(process.execPath, [path.join(root, "scripts", "smoke-api.mjs")], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, API_BASE: base },
    shell: false,
  });
  const code = await new Promise((resolve) => {
    smoke.on("exit", (c) => resolve(c ?? 1));
  });
  process.exitCode = code;
} catch (e) {
  console.error("FAIL: smoke-api-oneshot", e.message ?? e);
  process.exitCode = 1;
} finally {
  child.kill("SIGTERM");
  await sleep(300);
  try {
    child.kill("SIGKILL");
  } catch {
    /* ignore */
  }
}
