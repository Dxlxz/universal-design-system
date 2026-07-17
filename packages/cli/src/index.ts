#!/usr/bin/env node
import { Command } from "commander";
import {
  mkdirSync,
  writeFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { join } from "node:path";

const program = new Command();

program
  .name("uds")
  .description("Universal Design System CLI")
  .version("0.1.0");

program
  .command("init")
  .description("Scaffold UDS into a project (package mode)")
  .option("-t, --template <name>", "next | vite-react | html", "vite-react")
  .option("-d, --dir <path>", "target directory", ".")
  .action((opts: { template: string; dir: string }) => {
    const dir = opts.dir;
    mkdirSync(dir, { recursive: true });

    const config = {
      mode: "package",
      template: opts.template,
      packages: ["@uds/css", "@uds/tailwind", "@uds/react"].filter(() =>
        opts.template !== "html",
      ),
      css:
        opts.template === "html"
          ? ["@uds/css"]
          : ["@uds/css", "@uds/tailwind"],
    };

    if (opts.template === "html") {
      config.packages = ["@uds/css"];
    }

    writeFileSync(
      join(dir, "uds.config.json"),
      JSON.stringify(config, null, 2) + "\n",
    );

    const cssSnippet =
      opts.template === "html"
        ? `/* Add to your stylesheet */\n@import "@uds/css";\n`
        : `/* globals.css */\n@import "tailwindcss";\n@import "@uds/css";\n@import "@uds/tailwind/theme-inline.css";\n@source "../node_modules/@uds/react/dist/**/*.js";\n`;

    writeFileSync(join(dir, "uds.snippet.css"), cssSnippet);

    console.log(`UDS init (${opts.template}) → ${dir}`);
    console.log("- wrote uds.config.json");
    console.log("- wrote uds.snippet.css (merge into your CSS entry)");
    console.log(
      opts.template === "html"
        ? "- install: pnpm add @uds/css"
        : "- install: pnpm add @uds/css @uds/tailwind @uds/react",
    );
    if (opts.template === "next") {
      console.log("- next.config: transpilePackages: ['@uds/react']");
    }
  });

program
  .command("check")
  .description("Basic UDS compliance checks in current directory")
  .action(() => {
    const failures: string[] = [];
    const cwd = process.cwd();

    const pkgPath = join(cwd, "package.json");
    if (!existsSync(pkgPath)) {
      failures.push("No package.json found");
    } else {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const all = { ...pkg.dependencies, ...pkg.devDependencies };
      const banned = ["@heroui/react", "@mui/material", "antd", "@chakra-ui/react"];
      for (const b of banned) {
        if (all[b]) failures.push(`Banned dependency: ${b}`);
      }
      if (all["tailwindcss"] && all["tailwindcss"].startsWith("3")) {
        failures.push("Tailwind v3 detected — @uds/react requires Tailwind v4");
      }
    }

    const walk = (p: string, acc: string[] = []): string[] => {
      if (!existsSync(p)) return acc;
      for (const name of readdirSync(p)) {
        const full = join(p, name);
        if (statSync(full).isDirectory()) {
          if (name === "node_modules" || name === "dist") continue;
          walk(full, acc);
        } else if (/\.(tsx?|jsx?)$/.test(name)) acc.push(full);
      }
      return acc;
    };
    const scanFiles = ["src", "app"].flatMap((d) =>
      walk(join(cwd, d)).slice(0, 200),
    );

    for (const file of scanFiles) {
      const text = readFileSync(file, "utf8");
      if (/from ['"]@radix-ui\//.test(text) && !file.includes("node_modules")) {
        // Allow inside design system package itself
        if (!cwd.includes(`${join("packages", "react")}`)) {
          failures.push(`${file}: raw @radix-ui import (use @uds/react facade)`);
        }
      }
      if (/from ['"]@heroui\//.test(text)) {
        failures.push(`${file}: @heroui import banned`);
      }
    }

    if (failures.length) {
      console.error("uds check FAILED:\n- " + failures.join("\n- "));
      process.exit(1);
    }
    console.log("uds check PASSED");
  });

program.parse();
