import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile("index.html", "utf8");
const css = await readFile("styles.css", "utf8");
const js = await readFile("app.js", "utf8");

const requiredSections = ["overview", "schedule", "equipment", "trace", "alerts"];
for (const section of requiredSections) {
  assert.match(html, new RegExp(`id="${section}"`), `missing ${section} section`);
  assert.match(html, new RegExp(`data-section="${section}"`), `missing ${section} nav item`);
}

const requiredFeatures = [
  "设备物联",
  "高级生产排程",
  "流程引擎",
  "异常预警",
  "样品全息追踪"
];
for (const feature of requiredFeatures) {
  assert.ok(html.includes(feature), `missing feature label: ${feature}`);
}

assert.ok(html.includes("assets/lab-robot.png"), "missing lab robot asset");
assert.ok(html.includes("assets/core-functions.png"), "missing core functions asset");
assert.match(js, /window\.setInterval\(advanceTasks, 3000\)/, "simulation interval is not configured");
assert.match(js, /state\.alerts = \[\]/, "clear alerts behavior is missing");
assert.match(css, /@media \(max-width: 780px\)/, "mobile layout is missing");

console.log("Static checks passed: UI sections, product assets, simulation, alerts, and responsive layout are present.");
