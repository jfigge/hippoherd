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

// documents.js — what ViewHippo decides about a document without Electron:
// whether its file can be written, the View menu's layouts for a viewer that
// has them, the Mac App Store build's memory of the files it was given, and
// the files a second launch hands over.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

// ── Read-only files ──────────────────────────────────────────────────────────

// The errors that mean "this file is there, but cannot be written": its
// permissions, a locked file, or a read-only volume. Anything else (it has
// gone, say) is not read-only; reading it reports that.
const NOT_WRITABLE = new Set(["EACCES", "EPERM", "EROFS"]);

/** Resolves true when `file` exists but cannot be written. */
async function isReadOnly(file) {
  try {
    await fs.promises.access(file, fs.constants.W_OK);
    return false;
  } catch (err) {
    return NOT_WRITABLE.has(err && err.code);
  }
}

// ── Layouts ──────────────────────────────────────────────────────────────────
// A viewer with layouts (MarkHippo: hippoViewer.setViewMode) gets them in the
// View menu, as radio items on ⌘1 to ⌘4. The ids are the viewer's own; a
// viewer that lists its layouts (getViewModes) is offered only those, and one
// that does not, the three there were before Diff.

const VIEW_MODES = Object.freeze([
  { id: "edit", label: "Editor and Preview", accelerator: "CmdOrCtrl+1" },
  { id: "text", label: "Text Only", accelerator: "CmdOrCtrl+2" },
  { id: "view", label: "Preview Only", accelerator: "CmdOrCtrl+3" },
  { id: "diff", label: "Diff", accelerator: "CmdOrCtrl+4" },
]);

const UNLISTED_MODES = Object.freeze(["edit", "text", "view"]);

/** The layouts a viewer has, from what its getViewModes() answered (undefined: it has none to call). */
function viewModesFrom(listed) {
  return Array.isArray(listed) ? VIEW_MODES.map((m) => m.id).filter((id) => listed.includes(id)) : [...UNLISTED_MODES];
}

const isViewMode = (id) => VIEW_MODES.some((m) => m.id === id);

/**
 * The View menu's layout items for the front document: none when its viewer
 * has no layouts, else one radio item for each it has (`supported`: their
 * ids), the current one checked, then a separator. `pick(id)` is called with the layout chosen.
 */
function layoutMenuItems({ supported, current }, pick) {
  if (!supported || !supported.length) return [];
  return [
    ...VIEW_MODES.filter((m) => supported.includes(m.id)).map((m) => ({
      label: m.label,
      type: "radio",
      accelerator: m.accelerator,
      checked: m.id === current,
      click: () => pick(m.id),
    })),
    { type: "separator" },
  ];
}

// ── The Edit menu ───────────────────────────────────────────────────────────

/** What Edit's Find items are, and their keys. */
const FIND_ITEMS = Object.freeze([
  { id: "find", label: "Find…", mac: "Cmd+F", other: "Ctrl+F" },
  { id: "next", label: "Find Next", mac: "Cmd+G", other: "F3" },
  { id: "previous", label: "Find Previous", mac: "Shift+Cmd+G", other: "Shift+F3" },
  { id: "replace", label: "Replace…", mac: "Alt+Cmd+F", other: "Ctrl+H" },
]);

/**
 * The Edit menu: the one Electron's editMenu role makes (roles, which is what
 * makes the clipboard shortcuts work on macOS), with Find. `find(id)` is called
 * with the item chosen; with `canFind` false they are greyed out.
 */
function editMenu({ isMac, canFind = true }, find) {
  const role = (...roles) => roles.map((r) => ({ role: r }));
  const line = { type: "separator" };
  return {
    label: "Edit",
    submenu: [
      ...role("undo", "redo"),
      line,
      ...role("cut", "copy", "paste"),
      ...(isMac ? role("pasteAndMatchStyle", "delete", "selectAll") : [...role("delete"), line, ...role("selectAll")]),
      line,
      ...FIND_ITEMS.map(({ id, label, mac, other }) => ({ label, accelerator: isMac ? mac : other, enabled: canFind, click: () => find(id) })),
      ...(isMac
        ? [
            line,
            {
              label: "Substitutions",
              submenu: [...role("showSubstitutions"), line, ...role("toggleSmartQuotes", "toggleSmartDashes", "toggleTextReplacement")],
            },
            { label: "Speech", submenu: role("startSpeaking", "stopSpeaking") },
          ]
        : []),
    ],
  };
}

// ── Changed on disk ──────────────────────────────────────────────────────────

/** What a tab says about its file: "", "changed" or "gone" (disk-watch.js `pending`). */
const diskMark = (pending) => (pending ? pending.kind : "");

/** The words that follow a tab's path in its tooltip. */
const DISK_NOTES = Object.freeze({ "": "", changed: " — changed on disk", gone: " — deleted or moved" });

/** Save's question about a file that changed on disk: the dialog, and what each button means. */
function saveQuestion(name, { ok, conflicts = [] }) {
  const choices = ok ? ["merge", "overwrite", "cancel"] : ["overwrite", "cancel"];
  const labels = { merge: "Merge", overwrite: "Overwrite", cancel: "Cancel" };
  const why = conflicts.length ? `They can't be merged: ${conflicts.slice(0, 3).join("; ")}${conflicts.length > 3 ? `; and ${conflicts.length - 3} more` : ""}.` : "They can't be merged.";
  return {
    choices,
    options: {
      type: "warning",
      message: `“${name}” has changed on disk since you opened or saved it.`,
      detail: ok ? "Merge keeps those changes and yours. Overwrite replaces them with your text." : `${why} Overwrite replaces what is on disk with your text.`,
      buttons: choices.map((c) => labels[c]),
      // Never Overwrite by pressing Return.
      defaultId: ok ? 0 : 1,
      cancelId: choices.indexOf("cancel"),
    },
  };
}

// ── Security-scoped bookmarks (Mac App Store) ────────────────────────────────
// In the sandbox, a file the user chose in an Open or Save dialog may be read
// and written while the app runs; a bookmark made then lets it be opened
// again later (Open Recent, after a relaunch). They are kept by path, newest
// last, at most BOOKMARK_LIMIT of them: older ones fall out as Open Recent's
// entries do.

const BOOKMARK_LIMIT = 100;

/** `marks` with `file`'s bookmark added (or moved to newest), oldest dropped past the limit. */
function rememberBookmark(marks, file, bookmark, limit = BOOKMARK_LIMIT) {
  if (typeof file !== "string" || typeof bookmark !== "string" || !bookmark) return marks;
  const next = Object.fromEntries(Object.entries(marks).filter(([p]) => p !== file));
  next[file] = bookmark;
  const keys = Object.keys(next);
  for (const old of keys.slice(0, Math.max(0, keys.length - limit))) delete next[old];
  return next;
}

/** Bookmarks read back from disk: only string → non-empty string entries survive. */
function parseBookmarks(json) {
  try {
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([, b]) => typeof b === "string" && b));
  } catch {
    return {};
  }
}

// ── Files handed over by a second launch ─────────────────────────────────────
// A second copy of the app passes the files macOS gave it as the instance
// lock's additional data. It comes from another process, so only absolute
// paths in a `files` array are taken.

/** The absolute paths in a second launch's `{ files }`, or none. */
function handedFiles(data) {
  const files = data && typeof data === "object" ? data.files : null;
  if (!Array.isArray(files)) return [];
  return files.filter((f) => typeof f === "string" && path.isAbsolute(f));
}

module.exports = {
  isReadOnly,
  VIEW_MODES,
  isViewMode,
  viewModesFrom,
  layoutMenuItems,
  editMenu,
  diskMark,
  DISK_NOTES,
  saveQuestion,
  BOOKMARK_LIMIT,
  rememberBookmark,
  parseBookmarks,
  handedFiles,
};
