#!/usr/bin/env node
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

// Build content/changelogs.json: every hippo's release history, read from its
// own repository, for the "What's changed" section of its page.
//
// Each project records its releases itself, when it releases — this only
// reads what they wrote. Two formats are in use (`changelog` in
// content/hippos.mjs says which a hippo keeps):
//
//   CHANGELOG.md                 "## X.Y.Z — date" sections of one-line "- "
//                                entries, stamped from "## Unreleased" by
//                                scripts/changelog.sh in that repository.
//   website/release-notes.json   The hippos with a domain of their own: one
//                                line per commit, added by `make release`
//                                through build-release-notes.mjs --add, which
//                                also renders the domain's releases.html.
//
// Unreleased entries are never shown. A hippo shows every release from 1.0.0
// on; one that has never reached 1.0.0 shows only its newest release.
//
// Run in CI with GITHUB_TOKEN set (deploy-site.yml), or locally:
//   GITHUB_TOKEN=$(gh auth token) node scripts/build-changelogs.mjs
//   node scripts/build-changelogs.mjs --local .. --local ~/src/go/projects
//
// --local DIR (repeatable) reads <DIR>/<repo>/<path> from a checkout instead
// of from GitHub, wherever one exists — to preview a changelog before it is
// pushed. View Hippo's is in this repository and is always read from disk.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import { HERD, OWNER } from "../content/hippos.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = resolve(ROOT, "content/changelogs.json");
const THIS_REPO = "hippoherd";

// ── Where each hippo's changelog is ──────────────────────────────────────────

const repoOf = (x) => x.repo || x.slug;

// The file, its format, and where a visitor reads the whole of it: a domain's
// own releases.html when it has one, otherwise the file on GitHub.
export function changelogSource(x) {
  const path = x.changelog || "CHANGELOG.md";
  const format = path.endsWith(".json") ? "json" : "markdown";
  const repo = repoOf(x);
  const url =
    format === "json" && x.domain
      ? `https://${x.domain}/releases.html`
      : `https://github.com/${OWNER}/${repo}/blob/HEAD/${path}`;
  return { repo, path, format, url };
}

// ── Parsing ──────────────────────────────────────────────────────────────────

const VERSION_HEADING = /^## +v?(\d+\.\d+\.\d+)(?:\s+[—–-]\s+(\d{4}-\d{2}-\d{2}))?\s*$/;

// A leading short commit hash, as the oldest entries in several changelogs
// carry ("e13a847 Read-only files, …"). It means nothing to a visitor. The
// lookahead wants a digit in it, so an entry that starts with a hex-looking
// WORD ("defaced …") keeps it.
const LEADING_HASH = /^(?=[0-9a-f]*\d)[0-9a-f]{7,40}\s+/;

/**
 * Parse a CHANGELOG.md in the herd's format into [{version, date, lines}], in
 * file order. "## Unreleased" (or any heading that is not a version) is read
 * past. A line under a version that is neither blank, a heading nor a "- "
 * entry is an entry that wrapped, and throws: the site shows one line per
 * entry, and the rest would be lost without anyone noticing.
 */
export function parseMarkdown(text, name = "CHANGELOG.md") {
  const releases = [];
  let current = null;
  let headed = false;
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.startsWith("## ")) {
      headed = true;
      const m = VERSION_HEADING.exec(line);
      current = m ? { version: m[1], date: m[2] || null, lines: [] } : null;
      if (current) releases.push(current);
      return;
    }
    if (!headed || !line.trim()) return;
    const entry = /^- (\S.*)$/.exec(line);
    if (!entry) {
      throw new Error(`${name}:${i + 1}: not a heading or a one-line "- " entry: ${line}`);
    }
    if (current) current.lines.push(entry[1].replace(LEADING_HASH, "").trim());
  });
  return releases;
}

/** Parse a release-notes.json ({releases:[{version,date,note?,commits}]}). */
export function parseJson(text, name = "release-notes.json") {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error(`${name}: ${e.message}`);
  }
  if (!Array.isArray(data?.releases)) throw new Error(`${name}: no "releases" array`);
  return data.releases.map((r) => ({
    version: String(r.version).replace(/^v/, ""),
    date: r.date || null,
    ...(r.note ? { note: String(r.note) } : {}),
    lines: (r.commits || []).map((c) => String(c.summary).replace(/\s+/g, " ").trim()),
  }));
}

// parseInt, so a pre-release suffix ("1.2.3-rc.1", which Keep Hippo's release
// script allows) still compares by its numbers.
const parts = (v) => v.split(".").map((n) => parseInt(n, 10));
export function compareVersions(a, b) {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

/**
 * What a page shows: every release from 1.0.0 on, newest first — or, for a
 * hippo that has never reached 1.0.0, only its newest release.
 */
export function selectReleases(releases) {
  const sorted = [...releases].sort((a, b) => compareVersions(b.version, a.version));
  const stable = sorted.filter((r) => parts(r.version)[0] >= 1);
  return stable.length ? stable : sorted.slice(0, 1);
}

// ── Reading ──────────────────────────────────────────────────────────────────

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

async function fetchRaw(repo, path) {
  const headers = {
    Accept: "application/vnd.github.raw",
    "User-Agent": "hippoherd-build-changelogs",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const url = `https://api.github.com/repos/${OWNER}/${repo}/contents/${path}`;
  const res = await fetch(url, { headers });
  // No file (or no repository yet) is a hippo that keeps no changelog yet —
  // its page says "No release yet" — not a failed build.
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub API ${url} -> ${res.status} ${res.statusText}`);
  return res.text();
}

async function readSource(src, localDirs) {
  if (src.repo === THIS_REPO) {
    const file = resolve(ROOT, src.path);
    return { text: existsSync(file) ? await readFile(file, "utf8") : null, from: src.path };
  }
  for (const dir of localDirs) {
    const file = resolve(dir, src.repo, src.path);
    if (existsSync(file)) return { text: await readFile(file, "utf8"), from: file };
  }
  return { text: await fetchRaw(src.repo, src.path), from: `${OWNER}/${src.repo}/${src.path}` };
}

// ── Build ────────────────────────────────────────────────────────────────────
// Only read and write when invoked directly: the tests import the parsers.
const IS_MAIN = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (IS_MAIN) {
  const localDirs = [];
  process.argv.forEach((a, i) => {
    if (a === "--local" && process.argv[i + 1]) {
      localDirs.push(resolve(process.argv[i + 1].replace(/^~(?=\/|$)/, homedir())));
    }
  });

  const entries = await Promise.all(
    HERD.map(async (x) => {
      const src = changelogSource(x);
      const { text, from } = await readSource(src, localDirs);
      const all = text == null ? [] : src.format === "json" ? parseJson(text, from) : parseMarkdown(text, from);
      return [x.slug, { url: src.url, from, releases: selectReleases(all) }];
    }),
  );

  // No timestamp: the file changes only when a changelog does, so a rebuild
  // with nothing new leaves `git status` clean.
  const out = Object.fromEntries(entries.map(([slug, e]) => [slug, { url: e.url, releases: e.releases }]));
  await writeFile(OUT, JSON.stringify(out, null, 2) + "\n");

  for (const [slug, e] of entries) {
    const r = e.releases;
    const span = r.length ? `${r.length} release(s), ${r[r.length - 1].version}–${r[0].version}` : "(no release)";
    console.log(`  ${slug.padEnd(11)} ${span.padEnd(32)} ${e.from}`);
  }
  console.log(`Wrote ${OUT.replace(ROOT + "/", "")}`);
}
