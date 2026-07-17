/**
 * Day-one stack: reference API + Vite playground together.
 * Usage (repo root): pnpm day1
 */
import { spawn } from "node:child_process";
import process from "node:process";

const children = [];

function run(label, args) {
  const child = spawn("pnpm", args, {
    stdio: "inherit",
    shell: true,
    env: process.env,
  });
  child.on("exit", (code, signal) => {
    if (signal) {
      console.error(`[day1] ${label} killed (${signal})`);
    } else if (code && code !== 0) {
      console.error(`[day1] ${label} exited ${code}`);
    }
  });
  children.push(child);
  return child;
}

console.log(`
╔══════════════════════════════════════════════════════════╗
║  UDS day-one stack                                       ║
║  API  http://127.0.0.1:8787                              ║
║  UI   http://127.0.0.1:5173  (proxy /api → API)          ║
║  Open the "Full-stack slice" section on the playground   ║
╚══════════════════════════════════════════════════════════╝
`);

run("api", ["dev:api"]);
run("vite", ["dev:vite"]);

function shutdown() {
  for (const c of children) {
    try {
      c.kill("SIGTERM");
    } catch {
      /* ignore */
    }
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
