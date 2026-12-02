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

// The site's side of View Hippo: Json Hippo's and Yaml Hippo's pages offer
// View Hippo's installers, read from this repository's releases.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { classify, RELEASES_FROM } from "../scripts/build-versions.mjs";
import { HERD } from "../content/hippos.mjs";

describe("View Hippo downloads on the site", () => {
  test("build-versions reads the same repositories as content/hippos.mjs's desktopApp", () => {
    const fromContent = Object.fromEntries(HERD.filter((x) => x.desktopApp).map((x) => [x.slug, x.desktopApp.repo]));
    assert.deepEqual(RELEASES_FROM, fromContent);
  });

  test("every installer release.yml publishes is offered, for the right machine", () => {
    const workflow = readFileSync(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
    const names = [...workflow.matchAll(/"(ViewHippo-[^"]+)"/g)].map((m) => m[1].replace("${V}", "0.1.0"));
    assert.equal(names.length, 6);
    const offered = Object.fromEntries(names.map((n) => [n, classify(n)]));
    assert.deepEqual(offered, {
      "ViewHippo-0.1.0-arm64.dmg": { platform: "mac", arch: "arm64", kind: "dmg", label: "Disk Image" },
      "ViewHippo-0.1.0-x64.dmg": { platform: "mac", arch: "x64", kind: "dmg", label: "Disk Image" },
      "ViewHippo-Setup-0.1.0-x64.exe": { platform: "win", arch: "x64", kind: "exe", label: "Installer" },
      "ViewHippo-Setup-0.1.0-arm64.exe": { platform: "win", arch: "arm64", kind: "exe", label: "Installer" },
      "ViewHippo-0.1.0-x86_64.AppImage": { platform: "linux", arch: "x64", kind: "appimage", label: "AppImage" },
      "ViewHippo-0.1.0-arm64.AppImage": { platform: "linux", arch: "arm64", kind: "appimage", label: "AppImage" },
    });
  });

  test("the generated pages link to View Hippo's releases", () => {
    for (const x of HERD.filter((y) => y.desktopApp && y.desktopApp.name !== y.name)) {
      const page = readFileSync(new URL(`../website${x.page || `/${x.slug}/`}index.html`, import.meta.url), "utf8");
      assert.match(page, /id="downloads"/, `${x.slug}: no downloads section`);
      assert.match(page, /comes inside <strong>View Hippo<\/strong>/, `${x.slug}: View Hippo not named`);
      assert.ok(!page.includes(`github.com/jfigge/${x.slug}/releases`), `${x.slug}: still links to its own releases`);
    }
  });

  test("View Hippo has a page of its own, with downloads from this repository", () => {
    const page = readFileSync(new URL("../website/viewhippo/index.html", import.meta.url), "utf8");
    assert.match(page, /id="downloads"/);
    assert.match(page, /Get View Hippo/);
    assert.ok(page.includes("github.com/jfigge/hippoherd/releases"), "no link to this repository's releases");
    assert.ok(!page.includes("github.com/jfigge/viewhippo"), "links to a jfigge/viewhippo repository that does not exist");
    assert.ok(!page.includes("comes inside <strong>View Hippo</strong>"), "View Hippo's page says it comes inside itself");
  });
});

describe("the hippos' names", () => {
  test("every one is two words: “Json Hippo”, not “JsonHippo”", () => {
    for (const x of HERD) {
      assert.match(x.name, /^[A-Z][a-z]+ Hippo$/, x.slug);
      if (x.desktopApp) assert.match(x.desktopApp.name, /^[A-Z][a-z]+ Hippo$/, x.slug);
    }
  });
});

describe("the Experimental section", () => {
  test("Mind, Maze, Scan and Keep Hippo are experimental, and come last in HERD", () => {
    const flagged = HERD.filter((x) => x.experimental).map((x) => x.slug);
    assert.deepEqual(flagged, ["mindhippo", "mazehippo", "scanhippo", "keephippo"]);
    const first = HERD.findIndex((x) => x.experimental);
    assert.ok(HERD.slice(first).every((x) => x.experimental), "an unflagged hippo follows a flagged one");
  });

  test("the index lists them under the divider", () => {
    const index = readFileSync(new URL("../website/index.html", import.meta.url), "utf8");
    const divider = index.indexOf('class="herd-divider"');
    assert.ok(divider > 0, "no divider on the index");
    for (const slug of ["mindhippo", "mazehippo"]) {
      assert.ok(index.indexOf(`/${slug}/`, divider) > divider, `${slug}: not below the divider`);
    }
  });
});
