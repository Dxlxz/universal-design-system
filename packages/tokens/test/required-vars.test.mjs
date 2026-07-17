/**
 * Golden test: every locked CSS custom property must be defined in tokens.css.
 * Run: node packages/tokens/test/required-vars.test.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const cssPath = join(root, "src", "tokens.css");
const fixturePath = join(__dirname, "fixtures", "required-vars.json");

const css = readFileSync(cssPath, "utf8");
const fixture = JSON.parse(readFileSync(fixturePath, "utf8"));
const required = fixture.required;

if (!Array.isArray(required) || required.length === 0) {
  console.error("FAIL: required-vars.json has no required array");
  process.exit(1);
}

/** Match `--name:` property definitions (not var(--name) references). */
function isDefined(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${escaped}\\s*:`);
  return re.test(css);
}

const missing = required.filter((name) => !isDefined(name));

// Contract extras: brand-h default, fonts, data-brand comment (not data-theme)
const extras = [];
if (!/--brand-h\s*:\s*264\s*;/.test(css)) {
  extras.push("expected `--brand-h: 264;` default");
}
if (!/--font-sans\s*:/.test(css)) {
  extras.push("expected --font-sans definition");
}
if (!/--font-mono\s*:/.test(css)) {
  extras.push("expected --font-mono definition");
}
if (/data-theme/.test(css) && !/data-brand/.test(css)) {
  extras.push("tokens.css still references data-theme without data-brand");
}
if (/--brand-navy\s*:/.test(css)) {
  extras.push("core tokens must not define --brand-navy (domain extension)");
}
if (/--map-status-/.test(css)) {
  extras.push("core tokens must not define --map-status-* (domain extension)");
}

if (missing.length || extras.length) {
  if (missing.length) {
    console.error(`FAIL: ${missing.length} required variable(s) missing:`);
    for (const m of missing) console.error(`  - ${m}`);
  }
  if (extras.length) {
    console.error("FAIL: contract extras:");
    for (const e of extras) console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log(`PASS: ${required.length} required CSS variables present in tokens.css`);
