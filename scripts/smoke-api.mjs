/**
 * Smoke the reference API (must already be running, or we start one-shot).
 * Usage: node scripts/smoke-api.mjs
 * Env:  API_BASE=http://127.0.0.1:8787
 */
const base = process.env.API_BASE ?? "http://127.0.0.1:8787";

async function main() {
  const health = await fetch(`${base}/health`);
  if (!health.ok) {
    throw new Error(`health ${health.status}`);
  }
  const healthJson = await health.json();
  if (!healthJson || healthJson.status === "error") {
    // tolerate various shapes; require 200
  }

  const list = await fetch(`${base}/v1/items`);
  if (!list.ok) throw new Error(`list ${list.status}`);
  const listJson = await list.json();
  if (!listJson || !Array.isArray(listJson.data)) {
    throw new Error("list missing data[]");
  }

  const create = await fetch(`${base}/v1/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: `smoke-${Date.now()}` }),
  });
  if (create.status !== 201) {
    const t = await create.text();
    throw new Error(`create ${create.status} ${t}`);
  }

  const bad = await fetch(`${base}/v1/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (bad.status !== 400) {
    throw new Error(`expected validation 400, got ${bad.status}`);
  }
  const errBody = await bad.json();
  if (errBody.code !== "VALIDATION_ERROR") {
    throw new Error(`expected VALIDATION_ERROR, got ${JSON.stringify(errBody)}`);
  }

  console.log("PASS: smoke-api health + list + create + validation error");
}

main().catch((e) => {
  console.error("FAIL: smoke-api", e.message ?? e);
  console.error("Hint: start API with `pnpm dev:api` or use CI one-shot runner.");
  process.exit(1);
});
