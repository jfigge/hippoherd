# View Hippo — Mac App Store listing

What goes into App Store Connect (STORE-PUBLISHING.md, Steps 2 and 6). Each field's limit is in brackets.

## App name [30]

View Hippo

## Subtitle [30]

JSON, YAML & Markdown viewer

## Promotional text [170]

JSON, YAML and Markdown, each in a viewer made for it: errors pinpointed to the line, a tree you can filter, Markdown with a live preview. Nothing leaves your Mac.

## Description [4000]

View Hippo opens JSON, YAML and Markdown files in a viewer made for each kind, in tabs in one window. Double-click a file, and it opens in the right one; Save writes it back where it came from.

JSON — Json Hippo
• Errors pinpointed to the line and column, with what was expected and what was found
• A tree you can filter by key, value or $.path, and expand level by level
• A JSON Schema inferred from your document, written as JSON or YAML
• Diff two documents, ignoring key order
• Warnings for valid JSON that is probably a mistake: duplicate keys, numbers too big to keep exactly

YAML — Yaml Hippo
• Indentation errors said in plain words: "indented 3 spaces but siblings use 2", with a link to the siblings
• Warnings for the values other parsers read differently: no as false, 3.10 as 3.1, 0755 as octal
• Anchors, aliases and custom tags shown for what they are, with a reference for every tag
• A tree, a schema and a diff, as for JSON

Markdown — Mark Hippo
• Three layouts: Editor and Preview side by side, Text only for room to write, Preview only to read — ⌘1, ⌘2, ⌘3
• Syntax colours as you type, and suggestions for headings, lists, links and code
• Tables, task lists, footnotes, math and diagrams
• Export to PDF, HTML, rich text or plain text, or print

Between them
• Convert JSON to YAML and back; anything that doesn't carry over is listed, never silently dropped
• A file you can't change opens read-only, with a padlock on its tab: Save makes a copy instead of failing
• Light and dark appearance, following the system or chosen

Private by design
View Hippo makes no network connections at all — every request is cancelled before it starts. No account, no tracking, no analytics. Your files are read from your disk and written back to it, and nowhere else.

View Hippo is free and open source (GPL-3.0). The same viewers run in your browser at hippoherd.com.

## Keywords [100]

json,yaml,markdown,viewer,editor,validator,schema,diff,preview,lint

## URLs

- Support URL: https://hippoherd.com/viewhippo/
- Marketing URL: https://hippoherd.com/
- Privacy policy URL: https://hippoherd.com/privacy.html

## Category

Developer Tools (primary), Productivity (secondary)

## Copyright

2026 Jason Figge

## Screenshots (2880 × 1800, in order)

Made by `node scripts/store-screenshots.mjs`. Add `--light` for the light appearance.

1. `screenshots/01-json-tree.png`: JSON in the tree, every level open
2. `screenshots/02-yaml-error.png`: a YAML indentation error, pinpointed
3. `screenshots/03-markdown-edit.png`: Markdown, editor and preview
4. `screenshots/04-markdown-read-only.png`: a read-only file, in the preview-only layout

## App icon

Nothing to upload. A Mac app's App Store icon comes from the build: `electron/icons/mac.png` (1024 × 1024), which electron-builder makes into the bundle's `icon.icns`, including its 512@2x size.

## App Review notes

Open any .json, .yaml or .md file with File → Open… (or drag one onto the window). No account, sign-in or network access is needed. Help → View Hippo Support… reaches the developer.
