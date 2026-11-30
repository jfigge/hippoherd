/*
 * Copyright 2026 Jason Figge
 *
 * This file is part of Hippo Herd.
 *
 * Hippo Herd is free software: you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version.
 *
 * Hippo Herd is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with Hippo Herd. If not, see <https://www.gnu.org/licenses/>.
 */

// store-screenshots.mjs — ViewHippo's Mac App Store screenshots, 2880×1800.
//
// The window is drawn from the app's own pages, in headless Chrome at 2× (the
// displays here are 1×, and Apple wants Retina sizes): a macOS title bar, the
// real tab strip (electron/chrome/tabs.html, fed the state main.js would
// send), and the real viewer below it (website/<id>/, with the same
// ?host=viewhippo&chrome=tabs ViewHippo loads it with), driven through
// window.hippoViewer as main.js drives it. What is on screen is therefore the
// app's own HTML and CSS, not a mock of it.
//
//   node scripts/store-screenshots.mjs [--light]
//     → store/viewhippo/screenshots/NN-*.png  (dark, unless --light)
//
// Needs Chrome (or CHROME=/path). Writes only under store/ and build/.

import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, serve } from "./browser.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "store", "viewhippo", "screenshots");
const STAGE = path.join(ROOT, "build", "store-screenshots");
const DARK = !process.argv.includes("--light");

// 1440×900 points, captured at 2×: 2880×1800, the largest size App Store
// Connect takes for a Mac app (16:10).
const W = 1440;
const H = 900;
const TITLE_BAR = 28;
const STRIP = 36; // electron/main.js STRIP_HEIGHT

// Each viewer's name and colour, as the tab strip gets them (electron/router.js).
const VIEWERS = Object.fromEntries(createRequire(import.meta.url)("../electron/router.js").VIEWERS.map((v) => [v.id, v]));

// ── The documents on screen ─────────────────────────────────────────────────

const ORDERS = JSON.stringify(
  {
    order: "A-10482",
    placed: "2026-11-28T14:05:00Z",
    status: "shipped",
    customer: { id: 7731, name: "Ada Lovelace", email: "ada@example.com", tier: "gold" },
    items: [
      { sku: "HIP-001", title: "Hippo mug", qty: 2, price: 12.5 },
      { sku: "HIP-014", title: "Notebook, dotted", qty: 1, price: 9.99 },
      { sku: "HIP-032", title: "Sticker pack", qty: 3, price: 4.25 },
    ],
    shipping: { method: "express", carrier: "UPS", tracking: "1Z999AA10123456784", address: { city: "Lexington", state: "KY", zip: "40507" } },
    totals: { subtotal: 47.74, tax: 2.86, shipping: 8, total: 58.6, currency: "USD" },
    gift: false,
    notes: null,
  },
  null,
  2,
);

// One line indented 3 spaces among siblings at 4: the error YamlHippo is for.
const DEPLOYMENT = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: hippo-api
  labels:
    app: hippo-api
    tier: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: hippo-api
  template:
    metadata:
      labels:
        app: hippo-api
    spec:
      containers:
        - name: api
          image: ghcr.io/hippoherd/api:1.4.2
          ports:
            - containerPort: 8080
          env:
            - name: LOG_LEVEL
              value: info
            - name: FEATURE_FLAGS
             value: "tree,diff,schema"
          resources:
            limits:
              cpu: 500m
              memory: 256Mi
`;

const README = `# Release checklist

Everything that has to be true before **1.0.0** ships. Tick each box as it's done — the preview updates as you type.

## Before the build

- [x] Version bumped in \`package.json\`
- [x] Changelog: one line per commit
- [ ] Screenshots for the store listing

## Platforms

| Platform | Package | Signed |
|---|---|:-:|
| macOS | DMG + App Store | ✓ |
| Windows | NSIS installer | — |
| Linux | AppImage | — |

## The command

\`\`\`sh
make test && make dist-mas
make mas-upload
\`\`\`

> Review usually takes one to three days. Plan the announcement for after.

## Notes

The viewers work **offline**: nothing you open leaves your Mac. Math renders too — the area of a circle is $A = \\pi r^2$.
`;

const SCENES = [
  {
    file: "01-json-tree.png",
    tabs: [
      { viewer: "jsonhippo", name: "order-10482.json", active: true },
      { viewer: "yamlhippo", name: "deployment.yaml" },
      { viewer: "markhippo", name: "CHECKLIST.md" },
    ],
    viewer: "jsonhippo",
    text: ORDERS,
    name: "order-10482.json",
    then: `(w.document.getElementById("jh-tab-tree").click(), w.document.querySelector('[data-tree="expand-all"]').click())`,
  },
  {
    file: "02-yaml-error.png",
    tabs: [
      { viewer: "jsonhippo", name: "order-10482.json" },
      { viewer: "yamlhippo", name: "deployment.yaml", active: true, dirty: true },
      { viewer: "markhippo", name: "CHECKLIST.md" },
    ],
    viewer: "yamlhippo",
    text: DEPLOYMENT,
    name: "deployment.yaml",
    then: `w.document.getElementById("yh-tab-text").click()`,
  },
  {
    file: "03-markdown-edit.png",
    tabs: [
      { viewer: "jsonhippo", name: "order-10482.json" },
      { viewer: "yamlhippo", name: "deployment.yaml" },
      { viewer: "markhippo", name: "CHECKLIST.md", active: true },
    ],
    viewer: "markhippo",
    text: README,
    name: "CHECKLIST.md",
    then: `w.hippoViewer.setViewMode("edit")`,
  },
  {
    file: "04-markdown-read-only.png",
    tabs: [
      { viewer: "jsonhippo", name: "order-10482.json" },
      { viewer: "markhippo", name: "CHECKLIST.md" },
      { viewer: "markhippo", name: "LICENSE-NOTES.md", active: true, readOnly: true },
    ],
    viewer: "markhippo",
    text: README.replace("# Release checklist", "# Release checklist (archived)"),
    name: "LICENSE-NOTES.md",
    readOnly: true,
  },
];

// ── The window ──────────────────────────────────────────────────────────────

function composePage() {
  const bar = DARK ? "#2c2c2e" : "#e8e6e8";
  const ink = DARK ? "#d8d8d8" : "#3c3c3c";
  return `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${DARK ? "#1c1c1c" : "#fff"}; }
  .title { height: ${TITLE_BAR}px; background: ${bar}; display: flex; align-items: center; position: relative;
           font: 13px/1 -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif; color: ${ink}; font-weight: 600; }
  .lights { position: absolute; left: 13px; display: flex; gap: 8px; }
  .lights i { width: 12px; height: 12px; border-radius: 50%; display: block; }
  .title span { flex: 1; text-align: center; }
  iframe { display: block; border: 0; width: ${W}px; }
  #strip { height: ${STRIP}px; }
  #doc { height: ${H - TITLE_BAR - STRIP}px; }
</style></head><body>
  <div class="title"><div class="lights"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div><span id="title"></span></div>
  <iframe id="strip" src="/electron/chrome/tabs.html"></iframe>
  <iframe id="doc"></iframe>
</body></html>`;
}

// The tab strip's preload is Electron's; here it is a stand-in that keeps the
// render function, so the page can be handed main.js's tabs:state.
const STRIP_STUB = `if (location.pathname.endsWith("/electron/chrome/tabs.html")) {
  window.viewHippoTabs = { onState: (render) => { window.__renderTabs = render; }, ready() {}, activate() {}, close() {}, open() {}, create() {}, cycleTheme() {} };
}`;

function tabsState(scene) {
  return {
    showTabs: true,
    theme: "system",
    empty: null,
    active: scene.tabs.findIndex((t) => t.active) + 1,
    tabs: scene.tabs.map((t, i) => ({
      id: i + 1,
      name: t.name,
      tooltip: t.name,
      dirty: Boolean(t.dirty),
      readOnly: Boolean(t.readOnly),
      viewer: VIEWERS[t.viewer].name,
      color: VIEWERS[t.viewer].color,
      icon: `marks/${t.viewer}.svg`,
    })),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(OUT, { recursive: true });
mkdirSync(STAGE, { recursive: true });
writeFileSync(path.join(STAGE, "compose.html"), composePage());

const server = await serve(ROOT);
const b = await launch({ width: W, height: H, scale: 2 });
await b.send("Page.addScriptToEvaluateOnNewDocument", { source: STRIP_STUB });
await b.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
await b.setTheme(DARK);

for (const scene of SCENES) {
  await b.goto(`${server.url}build/store-screenshots/compose.html`);
  const title = scene.readOnly ? `${scene.name} (Read-only)` : scene.name;
  await b.evaluate(`document.getElementById("title").textContent = ${JSON.stringify(title)}`);

  const strip = `document.getElementById("strip").contentWindow`;
  await b.until(`!!${strip}.__renderTabs`);
  await b.evaluate(`${strip}.__renderTabs(${JSON.stringify(tabsState(scene))})`);

  const doc = `document.getElementById("doc").contentWindow`;
  await b.evaluate(`document.getElementById("doc").src = "/website/${scene.viewer}/index.html?desktop=1.0.0&host=viewhippo&chrome=tabs"`);
  await sleep(300);
  await b.until(`!!(${doc} && ${doc}.hippoViewer)`, 10000);
  await b.evaluate(`${doc}.hippoViewer.load(${JSON.stringify(scene.text)}, { name: ${JSON.stringify(scene.name)}, readOnly: ${Boolean(scene.readOnly)} })`);
  // `then` is an expression over `w`, the viewer's window.
  if (scene.then) await b.evaluate(`void ((w) => (${scene.then}))(${doc})`);
  // Parsing, rendering, math and the tree's layout settle.
  await sleep(1500);
  // No caret blinking in a still.
  await b.evaluate(`${doc}.document.activeElement?.blur?.()`);

  const png = await b.screenshot();
  const file = path.join(OUT, scene.file);
  writeFileSync(file, png);
  console.log(`  ${path.relative(ROOT, file)}`);
}

const errors = b.console.filter((m) => /error|exception/i.test(m));
await b.close();
server.close();
if (errors.length) console.warn("Console errors while drawing:\n  " + errors.join("\n  "));

// App Store Connect refuses screenshots with an alpha channel: flatten them.
for (const scene of SCENES) {
  const file = path.join(OUT, scene.file);
  const info = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", "-g", "hasAlpha", file], { encoding: "utf8" });
  if (/hasAlpha: yes/.test(info)) {
    const jpg = file.replace(/\.png$/, ".tmp.jpg");
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "100", file, "--out", jpg], { stdio: "ignore" });
    execFileSync("sips", ["-s", "format", "png", jpg, "--out", file], { stdio: "ignore" });
    execFileSync("rm", [jpg]);
  }
  const final = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", "-g", "hasAlpha", file], { encoding: "utf8" });
  const [w, h] = [/pixelWidth: (\d+)/, /pixelHeight: (\d+)/].map((re) => Number(final.match(re)[1]));
  if (w !== W * 2 || h !== H * 2) throw new Error(`${scene.file} is ${w}×${h}, not ${W * 2}×${H * 2}`);
}
console.log(`${SCENES.length} screenshots, ${W * 2}×${H * 2}, in ${path.relative(ROOT, OUT)}/`);
