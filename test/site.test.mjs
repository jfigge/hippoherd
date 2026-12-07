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
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { classify, RELEASES_FROM } from "../scripts/build-versions.mjs";
import { parseMarkdown, parseJson, selectReleases, changelogSource } from "../scripts/build-changelogs.mjs";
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
  test("Mind, Maze, Scan, Keep and Lock Hippo are experimental, and come last in HERD", () => {
    const flagged = HERD.filter((x) => x.experimental).map((x) => x.slug);
    assert.deepEqual(flagged, ["mindhippo", "mazehippo", "scanhippo", "keephippo", "lockhippo"]);
    const first = HERD.findIndex((x) => x.experimental);
    assert.ok(HERD.slice(first).every((x) => x.experimental), "an unflagged hippo follows a flagged one");
  });

  test("the index lists them under the divider", () => {
    const index = readFileSync(new URL("../website/index.html", import.meta.url), "utf8");
    const divider = index.indexOf('class="herd-divider"');
    assert.ok(divider > 0, "no divider on the index");
    for (const slug of ["mindhippo", "mazehippo", "lockhippo"]) {
      assert.ok(index.indexOf(`/${slug}/`, divider) > divider, `${slug}: not below the divider`);
    }
  });
});

// Every hippo's page — generated here or brought by the hippo (externalSite) —
// ends with its changelog and the previous/next strip.
const pageOf = (x) => readFileSync(new URL(`../website${x.page || `/${x.slug}/`}index.html`, import.meta.url), "utf8");

describe("every hippo's page", () => {
  test("has previous/next, and the ring runs through all of them", () => {
    HERD.forEach((x, i) => {
      const page = pageOf(x);
      assert.match(page, /class="herd-nav"/, `${x.slug}: no previous/next`);
      const next = HERD[(i + 1) % HERD.length];
      const nav = page.slice(page.indexOf('class="herd-nav"'));
      assert.ok(nav.includes(`<small>Next</small>${next.name}<`), `${x.slug}: next is not ${next.name}`);
    });
  });

  test("has a What's changed section", () => {
    for (const x of HERD) assert.match(pageOf(x), /<section class="section changelog" id="changes">/, x.slug);
  });

  test("the pages a hippo brings carry each block once, inside its markers", () => {
    for (const x of HERD.filter((y) => y.externalSite)) {
      const page = pageOf(x);
      for (const slot of ["changelog", "nav"]) {
        assert.equal(page.split(`<!-- herd:${slot} -->`).length, 2, `${x.slug}: ${slot} slot`);
        assert.equal(page.split(`<!-- /herd:${slot} -->`).length, 2, `${x.slug}: ${slot} slot end`);
      }
    }
  });
});

describe("changelogs", () => {
  const MD = `# Changelog

Prose up here is anything at all,
even when it wraps.

## Unreleased

- Not shipped yet

## 1.1.0 — 2026-12-02

- \`make debug\` reloads
- e13a847 Read-only files

## 1.0.0

- First
`;

  test("CHANGELOG.md: versions, dates, Unreleased skipped, a leading hash dropped", () => {
    assert.deepEqual(parseMarkdown(MD), [
      { version: "1.1.0", date: "2026-12-02", lines: ["`make debug` reloads", "Read-only files"] },
      { version: "1.0.0", date: null, lines: ["First"] },
    ]);
  });

  test("CHANGELOG.md: an entry that wraps onto a second line is an error", () => {
    assert.throws(() => parseMarkdown(MD.replace("- First\n", "- First\n  and more\n")), /not a heading or a one-line/);
  });

  test("release-notes.json: one line per commit, and a release's note", () => {
    const json = JSON.stringify({
      repo: "jfigge/resthippo",
      releases: [
        { version: "1.1.3", date: "2026-07-14", note: "A rebuild.", commits: [] },
        { version: "1.1.2", date: "2026-07-13", commits: [{ hash: "abc1234", summary: "Fixed it" }] },
      ],
    });
    assert.deepEqual(parseJson(json), [
      { version: "1.1.3", date: "2026-07-14", note: "A rebuild.", lines: [] },
      { version: "1.1.2", date: "2026-07-13", lines: ["Fixed it"] },
    ]);
  });

  test("every release from 1.0.0 on, newest first; short of 1.0.0, only the newest", () => {
    const r = (version) => ({ version, date: null, lines: [] });
    const v = (list) => selectReleases(list).map((x) => x.version);
    assert.deepEqual(v([r("0.9.0"), r("1.0.0"), r("1.10.0"), r("1.2.0")]), ["1.10.0", "1.2.0", "1.0.0"]);
    assert.deepEqual(v([r("0.2.0"), r("0.10.0"), r("0.9.0")]), ["0.10.0"]);
    assert.deepEqual(v([]), []);
  });

  test("the hippos with a domain link their own releases.html; the rest, the file on GitHub", () => {
    const by = Object.fromEntries(HERD.map((x) => [x.slug, changelogSource(x)]));
    assert.equal(by.resthippo.url, "https://resthippo.com/releases.html");
    assert.equal(by.viewhippo.url, "https://github.com/jfigge/hippoherd/blob/HEAD/electron/CHANGELOG.md");
    assert.equal(by.putthippo.url, "https://github.com/jfigge/putthippo/blob/HEAD/CHANGELOG.md");
  });

  test("View Hippo's changelog is in the format", () => {
    execFileSync("sh", ["scripts/changelog.sh", "check", "electron/CHANGELOG.md"], { cwd: new URL("..", import.meta.url) });
  });
});

describe("scripts/changelog.sh", () => {
  const script = new URL("../scripts/changelog.sh", import.meta.url).pathname;
  const run = (...args) => spawnSync("sh", [script, ...args], { encoding: "utf8", env: { ...process.env, CHANGELOG_DATE: "2026-12-04" } });
  const scratch = (text) => {
    const file = join(mkdtempSync(join(tmpdir(), "changelog-")), "CHANGELOG.md");
    writeFileSync(file, text);
    return file;
  };

  test("release turns Unreleased into the version's section, and leaves Unreleased empty", () => {
    const file = scratch("# Changelog\n\n## Unreleased\n\n- A change\n\n## 1.0.0 — 2026-11-30\n\n- First\n");
    const res = run("release", "1.1.0", file);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(
      readFileSync(file, "utf8"),
      "# Changelog\n\n## Unreleased\n\n## 1.1.0 — 2026-12-04\n\n- A change\n\n## 1.0.0 — 2026-11-30\n\n- First\n",
    );
    assert.deepEqual(parseMarkdown(readFileSync(file, "utf8")).map((r) => r.version), ["1.1.0", "1.0.0"]);
  });

  test("release refuses an empty Unreleased, a version already there, and a wrapped entry", () => {
    assert.notEqual(run("release", "1.1.0", scratch("## Unreleased\n\n## 1.0.0\n\n- First\n")).status, 0);
    assert.notEqual(run("release", "1.0.0", scratch("## Unreleased\n\n- New\n\n## 1.0.0\n\n- First\n")).status, 0);
    assert.notEqual(run("release", "1.1.0", scratch("## Unreleased\n\n- New\n  wrapped\n")).status, 0);
    assert.notEqual(run("release", "1.1", scratch("## Unreleased\n\n- New\n")).status, 0);
  });

  test("check wants an Unreleased heading", () => {
    assert.notEqual(run("check", scratch("## 1.0.0\n\n- First\n")).status, 0);
    assert.equal(run("check", scratch("## Unreleased\n")).status, 0);
  });
});
