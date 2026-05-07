#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const CTA_URL =
  "https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_switch_checklist&utm_content=readme_hero_cta";

main();

function main() {
  try {
    const options = parseArgs(process.argv.slice(2));
    const currentPath = options.current || "fixtures/current-provider.json";
    const targetPath = options.target || "fixtures/target-provider.json";
    const current = readFixture(currentPath);
    const target = readFixture(targetPath);
    const report = buildReport({ current, target, currentPath, targetPath });

    if (options.json) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }

    printReport(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Provider switch checklist failed: ${message}`);
    process.exitCode = 1;
  }
}

function parseArgs(args) {
  const options = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (!arg.startsWith("--")) {
      throw new Error(`Unexpected argument: ${arg}`);
    }

    const key = arg.slice(2);
    if (key === "json") {
      options.json = true;
      continue;
    }

    if (!["current", "target"].includes(key)) {
      throw new Error(`Unknown option: --${key}`);
    }

    const value = args[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }

    options[key] = value;
    index += 1;
  }

  return options;
}

function readFixture(path) {
  const fullPath = resolve(process.cwd(), path);
  const parsed = JSON.parse(readFileSync(fullPath, "utf8"));
  validateFixture(parsed, path);
  return parsed;
}

function validateFixture(fixture, label) {
  const required = [
    "providerName",
    "baseUrl",
    "sdkEnv",
    "routes",
    "support",
    "modelAliases",
  ];

  for (const key of required) {
    const shouldBeObject = !["providerName", "baseUrl"].includes(key);
    if (!fixture[key] || (shouldBeObject && typeof fixture[key] !== "object")) {
      throw new Error(`${label} is missing required field: ${key}`);
    }
  }

  if (!fixture.baseUrl.endsWith("/v1")) {
    throw new Error(`${label} baseUrl should include the API version path, usually /v1`);
  }
}

function buildReport({ current, target, currentPath, targetPath }) {
  const routeChecks = compareBooleanMap(current.routes, target.routes);
  const supportChecks = compareBooleanMap(current.support, target.support);
  const modelMappings = compareAliases(current.modelAliases, target.modelAliases);
  const envChanges = compareEnv(current.sdkEnv, target.sdkEnv);

  return {
    title: "OpenAI-compatible provider switch checklist",
    fixtures: { current: currentPath, target: targetPath },
    providers: {
      current: current.providerName,
      target: target.providerName,
      currentBaseUrl: current.baseUrl,
      targetBaseUrl: target.baseUrl,
    },
    checklist: buildChecklist({ routeChecks, supportChecks, modelMappings, envChanges }),
    envChanges,
    modelMappings,
    routeChecks,
    supportChecks,
    rollbackPlan: [
      "Keep the old provider base URL and API key available until the first post-cutover review is complete.",
      "Ship provider selection behind a config flag or deploy variable.",
      "Log route, model alias, status code, and request id without logging prompts, secrets, or full responses.",
      "If error rate, latency, or output contract regressions exceed your threshold, restore the previous env values and redeploy.",
      "Re-run this checklist after rollback so model aliases and route assumptions stay documented."
    ],
    cta: CTA_URL
  };
}

function compareBooleanMap(currentMap, targetMap) {
  const keys = [...new Set([...Object.keys(currentMap), ...Object.keys(targetMap)])].sort();
  return keys.map((key) => {
    const current = Boolean(currentMap[key]);
    const target = Boolean(targetMap[key]);
    return {
      name: key,
      current,
      target,
      status: current === target ? "same" : target ? "added-on-target" : "missing-on-target"
    };
  });
}

function compareAliases(currentAliases, targetAliases) {
  const aliases = [...new Set([...Object.keys(currentAliases), ...Object.keys(targetAliases)])].sort();
  return aliases.map((alias) => ({
    alias,
    currentModel: currentAliases[alias] || null,
    targetModel: targetAliases[alias] || null,
    action: targetAliases[alias]
      ? currentAliases[alias] === targetAliases[alias]
        ? "keep"
        : "remap"
      : "choose-target-model"
  }));
}

function compareEnv(currentEnv, targetEnv) {
  const keys = [...new Set([...Object.keys(currentEnv), ...Object.keys(targetEnv)])].sort();
  return keys.map((key) => ({
    setting: key,
    currentEnvVar: currentEnv[key] || null,
    targetEnvVar: targetEnv[key] || null,
    action: currentEnv[key] === targetEnv[key] ? "reuse-env-var-name" : "rename-env-var"
  }));
}

function buildChecklist({ routeChecks, supportChecks, modelMappings, envChanges }) {
  const missingRoutes = routeChecks.filter((item) => item.status === "missing-on-target");
  const missingSupport = supportChecks.filter((item) => item.status === "missing-on-target");
  const unmappedModels = modelMappings.filter((item) => item.action === "choose-target-model");
  const renamedEnv = envChanges.filter((item) => item.action === "rename-env-var");

  return [
    "Confirm target base_url in a non-production environment.",
    renamedEnv.length
      ? `Rename SDK env vars: ${renamedEnv.map((item) => item.setting).join(", ")}.`
      : "Keep SDK env var names and replace values only.",
    missingRoutes.length
      ? `Plan app changes for missing target routes: ${missingRoutes.map((item) => item.name).join(", ")}.`
      : "Route comparison has no target-side removals.",
    missingSupport.length
      ? `Add guards for missing target support: ${missingSupport.map((item) => item.name).join(", ")}.`
      : "JSON/tool/embedding support checks have no target-side removals.",
    unmappedModels.length
      ? `Choose target models for aliases: ${unmappedModels.map((item) => item.alias).join(", ")}.`
      : "Model aliases have target mappings.",
    "Review model pricing and account limits before production cutover.",
    "Prepare rollback env values and a deploy note before switching traffic.",
    `Optional CTA for readers comparing providers: ${CTA_URL}`
  ];
}

function printReport(report) {
  console.log(`# ${report.title}`);
  console.log("");
  console.log(`Current: ${report.providers.current} (${report.providers.currentBaseUrl})`);
  console.log(`Target:  ${report.providers.target} (${report.providers.targetBaseUrl})`);
  console.log("");

  printList("Migration Checklist", report.checklist);
  printTable("SDK Env Var Changes", ["setting", "currentEnvVar", "targetEnvVar", "action"], report.envChanges);
  printTable("Model Alias Mapping", ["alias", "currentModel", "targetModel", "action"], report.modelMappings);
  printTable("Route Comparison", ["name", "current", "target", "status"], report.routeChecks);
  printTable("JSON / Tool / Embedding Support", ["name", "current", "target", "status"], report.supportChecks);
  printList("Rollback Plan", report.rollbackPlan);
  console.log("CTA");
  console.log(report.cta);
}

function printList(title, items) {
  console.log(title);
  for (const item of items) {
    console.log(`- ${item}`);
  }
  console.log("");
}

function printTable(title, headers, rows) {
  console.log(title);
  console.log(headers.join(" | "));
  console.log(headers.map(() => "---").join(" | "));
  for (const row of rows) {
    console.log(headers.map((header) => formatCell(row[header])).join(" | "));
  }
  console.log("");
}

function formatCell(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}
