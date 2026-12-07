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

// The herd, as content. scripts/build-site.mjs turns this into website/.
//
// EVERY user-visible word about a hippo lives here and nowhere else. The
// alternative — prose in seven hand-written HTML files — is how the card on
// the index ends up describing a version of the app that the dedicated page
// contradicts.
//
// `blurb` and `lead` are two different jobs and are deliberately not the same
// sentence: `lead` is the card on the index, read in a grid beside five
// others, and `blurb` is the hero of the hippo's own page, read alone.
//
// Values are inserted as HTML, so anything here may carry inline markup
// (<strong>, <code>, <em>) — and must therefore be trusted, which it is: this
// file is the source, not user input.
//
// OPTIONAL FLAGS a hippo may carry:
//
//   repoPrivate: true   Its GitHub repository is not public yet, so the
//                       generator omits every link to it rather than putting a
//                       404 in front of a visitor who clicks. Mind Hippo was
//                       built this way and went public on 5 August 2026; the
//                       flag stays supported because a hippo tends to start
//                       closed and open up later. Delete the line when it does
//                       — the links come back on their own.
//
//   externalSite: true  Its page under website/ is written by the project
//                       itself, not by scripts/build-site.mjs, and is copied
//                       in from that repository. The generator skips only the
//                       WRITE — the card on the index, the nav dropdown, the
//                       footer, the 404 list, the sitemap and the neighbours'
//                       previous/next links still come from this entry, and
//                       the generator fills the page's changelog and
//                       previous/next slots (<!-- herd:changelog -->,
//                       <!-- herd:nav -->; see the README). Roll
//                       Hippo is the one: it has no site of its own, so
//                       hippoherd.com/rollhippo IS its site, guide and all.
//                       Do not set this and expect `node scripts/build-site.mjs`
//                       to produce the page — nothing here will.
//
//   webApp: true        The hippo IS a web page and nothing else:
//                       website/<slug>/ holds the app itself, not a page about
//                       it. Its card says "Runs in your browser" instead of a
//                       version (there is nothing to download, so no release
//                       to count), and its buttons open the app and its source
//                       instead of "Learn more" and a release. Always paired
//                       with externalSite: the app is copied in from its own
//                       repository. No hippo is one today — Json Hippo was, until
//                       it shipped desktop builds, and is now `app` + `page`.
//
//   app: "/<path>/"     The hippo ALSO runs on this site, at that path — its
//                       files copied in from its own repository, as a webApp's
//                       are — while being an ordinary hippo otherwise, with a
//                       generated page, releases and downloads. Its page leads
//                       with a Launch button that opens the app (in the same
//                       tab, as a webApp's card does), and lists it under
//                       "Where to go next".
//
//   page: "/<path>/"    Where the generated page goes, when /<slug>/ is taken.
//                       Every link to the hippo — card, nav, footer, 404,
//                       sitemap, previous/next — follows it. It exists for
//                       `app`: Json Hippo's app has been at /jsonhippo/ since it
//                       launched, so its page is /jsonhippo/about/, inside the
//                       app's directory. jfigge/jsonhippo's `make site` copies
//                       the app around about/ rather than deleting it. The
//                       generator refuses a page that lands on the app.
//
//   launch: "Play"      The word on the Launch button of a hippo with an `app`.
//                       A game is played, not launched; Duel Hippo's says Play.
//
//   desktopApp: {…}     The hippo's desktop build is a SHARED app, not its
//                       own: View Hippo, which hosts Json Hippo, Yaml Hippo and Mark Hippo
//                       (features/viewhippo-app-build-brief.md). Its downloads
//                       are that app's — read from the app's repository's
//                       Releases (`repo`), not the hippo's — and its page says
//                       so. A hippo with one has downloads even while its own
//                       status is "development". scripts/build-versions.mjs
//                       has the same mapping in RELEASES_FROM, and a test
//                       keeps the two in step.
//
//   experimental: true  The index grid lists it below an "Experimental"
//                       divider, apart from the hippos that are ready to use.
//                       Mind, Maze, Scan, Keep and Lock Hippo carry it. Flagged hippos must
//                       come last in HERD, and the generator refuses one that
//                       does not: the grid, the nav dropdown, the footer and
//                       previous/next all follow HERD's order, and a divider
//                       halfway down would put the grid out of step with them.
//
//   repo: "…"           Its GitHub repository, when that is not named after
//                       the slug. View Hippo is built and released from
//                       jfigge/hippoherd, so its source, README and release
//                       links go there rather than to a jfigge/viewhippo that
//                       does not exist.
//
//   changelog: "…"      Where its release history lives, as a path in its
//                       repository. Without it, CHANGELOG.md. A path ending in
//                       .json is the release-notes.json the hippos with their own
//                       domain keep (Rest Hippo's build-release-notes.mjs); any
//                       other path is a CHANGELOG.md in the herd's format
//                       (scripts/changelog.sh). scripts/build-changelogs.mjs
//                       reads it into content/changelogs.json, and the page's
//                       "What's changed" section is drawn from that.
//
//   dlNote: "…"         A paragraph under the download grid, for what a visitor
//                       should know before installing — View Hippo's says which
//                       builds are signed. Inline markup allowed.
//
// HERD's order IS the order on the site. The index grid is three across on a
// desktop, so every three entries make a row: Rest, Chip and Jump on the first,
// View Hippo, Json Hippo and Yaml Hippo on the second — the app, then the viewers
// it hosts — Mark Hippo, Roll and Duel on the third, Putt alone on a fourth,
// then the divider, then Mind, Maze, Scan, Keep and Down.

export const OWNER = "jfigge";
export const HERD_COLOR = "#2BC4B0";

// Where a store listing exists, it outranks a raw GitHub asset for the
// platform it covers, so it gets a badge above the download grid.
//
// `?mt=12` is Apple's "this is Mac software" flag and belongs on every one of
// these — without it the link can land on the iOS storefront's idea of the app.
//
// TODO(jason): Chip Hippo's Mac App Store URL. It is published there, but the
// repository does not record the listing URL and it cannot be derived from the
// bundle id — an Apple listing is apps.apple.com/<cc>/app/<slug>/id<numeric>,
// and only App Store Connect knows the numeric. Passing `null` renders NO badge
// at all, and the page prints a sentence saying the app is on the store
// instead: a "Download on the Mac App Store" button that lands somewhere wrong
// is worse than no button.
const MAS = (url) => ({
  store: "mac",
  name: "Mac App Store",
  sub: "Download on the",
  url: url,
});

// View Hippo: the herd's desktop app, built and released from this repository
// (electron/, .github/workflows/release.yml). One download that opens JSON and
// YAML files in Json Hippo and Yaml Hippo, and Markdown in Mark Hippo.
const VIEWHIPPO = {
  name: "View Hippo",
  repo: "hippoherd",
  formats: "JSON, YAML and Markdown",
};

// The iOS storefront. No `?mt=12` here — that flag is what sends a link to the
// Mac side, and this one has to land on the phone listing. For a phone app the
// listing IS the release: there is no GitHub build to hand anyone, so the card
// on the index links here instead of to a releases page.
const APP_STORE = (url) => ({
  store: "ios",
  name: "App Store",
  sub: "Download on the",
  url: url,
});

export const HERD = [
  {
    slug: "resthippo",
    name: "Rest Hippo",
    color: "#6C5CE7",
    tagline: "REST API client",
    domain: "resthippo.com",
    changelog: "website/release-notes.json",
    docs: "https://resthippo.com/docs/",
    stack: "Electron · Vanilla JS",
    license: "Apache-2.0",
    platforms: ["macOS", "Windows", "Linux"],
    status: "released",
    stores: [MAS("https://apps.apple.com/us/app/rest-hippo/id6784875828?mt=12")],

    lead: "A free, offline alternative to Postman and Insomnia. Collections are plain files on your disk, HTTP runs outside the browser so nothing is subject to CORS, and there is no account to make.",

    blurb:
      "Rest Hippo is a desktop API client that never phones home. Send a request the moment it installs — no sign-in, no workspace to create, no cloud sync waiting to be configured. Requests run natively in the main process rather than in a renderer, so <strong>CORS never applies</strong> and the response you see is the response the server sent. Collections, environments and history are files in a directory you choose, which means they diff, they back up, and they go in git if you want them to.",

    features: [
      {
        icon: "send",
        title: "Every method, every body",
        body: "GET through PATCH, JSON, form and raw bodies, file uploads, and full control of headers and query parameters — with a response viewer that pretty-prints, searches, and renders images inline.",
      },
      {
        icon: "folder",
        title: "Collections in plain files",
        body: "A tree of requests you can favourite, reorder, and search. Everything is stored as readable files on disk, so a collection is something you can commit, diff, and hand to someone else.",
      },
      {
        icon: "layers",
        title: "Variables & environments",
        body: "Collection and environment variables with typeahead, so <code>{{baseUrl}}</code> resolves per environment and switching from staging to production is one dropdown, not a find-and-replace.",
      },
      {
        icon: "code",
        title: "GraphQL & WebSocket",
        body: "A validated GraphQL editor with schema introspection, and a WebSocket client that holds a connection open and logs the traffic in both directions.",
      },
      {
        icon: "shield",
        title: "Auth that works",
        body: "Bearer tokens, basic auth, API keys, and a real OAuth 2 flow that completes the round trip and stores the result with the request rather than in your clipboard.",
      },
      {
        icon: "activity",
        title: "Scripts & tests",
        body: "Pre-request and post-response scripting, plus assertions that turn a request into a check you can re-run — with a timeline showing exactly where the time went.",
      },
    ],
  },

  {
    slug: "chiphippo",
    name: "Chip Hippo",
    color: "#2F855A",
    tagline: "TTL breadboard simulator",
    domain: "chiphippo.com",
    changelog: "website/release-notes.json",
    docs: "https://chiphippo.com/docs/",
    stack: "Electron · Vanilla JS",
    license: "Apache-2.0",
    platforms: ["macOS", "Windows", "Linux"],
    status: "released",
    stores: [MAS(null)],

    lead: "A desktop playground for 74xx TTL logic. Drop chips on an infinite breadboard, wire them up, hit Run — and watch electricity ripple through every net until the circuit settles.",

    blurb:
      "Chip Hippo is a real bench without the wire mess. Place 74-series chips on an endlessly pannable breadboard desk, wire them with a click, and press Run: the simulator traces power from the supplies, resolves every electrical net, computes each chip's outputs, and ripples the change through until the whole circuit settles. LEDs light, counters count, and feeding a 74LS00 twelve volts still releases the magic smoke — which is, after all, how the real ones behave.",

    features: [
      {
        icon: "grid",
        title: "Infinite breadboard desk",
        body: "A pannable, zoomable workspace. Full 830, Half 400 and Tiny 170 boards drop in and snap together at the power rails, exactly like the real things do.",
      },
      {
        icon: "chip",
        title: "50+ 74xx chips",
        body: "Gates, flip-flops, counters, decoders, multiplexers, shift registers, comparators and bus drivers — a data-driven catalog with datasheet-exact pinouts. Adding a chip is adding data.",
      },
      {
        icon: "zap",
        title: "Live simulation",
        body: "Not a truth-table lookup: power is traced from the supplies through every net, and outputs ripple until the circuit reaches a stable state. Switches act live while it runs.",
      },
      {
        icon: "clock",
        title: "Sequential logic & clocking",
        body: "Edge-triggered flip-flops, counters and shift registers step correctly on every edge, driven by a clock source with Run, Pause, single-step and speed control.",
      },
      {
        icon: "database",
        title: "Memory chips",
        body: "Address-indexed ROM, SRAM and EEPROM on wide DIP packages. Drive the address bus and the stored byte appears on the data pins; write it back on a <code>/WE</code> pulse.",
      },
      {
        icon: "search",
        title: "Net probe & logic analyzer",
        body: "Hover any hole to light up its entire electrical net across every board and wire, with a live readout of what is connected and what level it is carrying.",
      },
    ],
  },

  {
    slug: "jumphippo",
    name: "Jump Hippo",
    color: "#4785F0",
    tagline: "On-demand SSH tunnels",
    domain: "jumphippo.com",
    changelog: "website/release-notes.json",
    docs: "https://jumphippo.com/docs/",
    stack: "Electron · Vanilla JS",
    license: "Apache-2.0",
    platforms: ["macOS", "Windows", "Linux"],
    status: "released",
    stores: [],

    lead: "Bind a local port and the SSH tunnel opens the moment something touches it — through a chain of jump hosts if you need one — then tears itself down once the port goes idle.",

    blurb:
      "Jump Hippo turns an SSH tunnel into something you stop thinking about. Bind a local port; the tunnel is <strong>not</strong> opened until something actually connects to it, and it closes again once traffic stops. The local listener stays bound the whole time, so the next connection simply re-opens it. It lives in the system tray, reaches destinations several hops away through jump-host chains, holds credentials encrypted at rest, and never phones home.",

    features: [
      {
        icon: "zap",
        title: "Tunnels that open themselves",
        body: "Connect lazily on first access and idle out on a timer you set. The listener never goes away, so nothing in your workflow has to know a tunnel was ever closed.",
      },
      {
        icon: "network",
        title: "Jump-host chains",
        body: "Reach a destination several SSH hops away by describing the chain once. Each hop is authenticated on its own terms.",
      },
      {
        icon: "key",
        title: "Flexible authentication",
        body: "SSH agent, private keys with passphrases, or passwords — stored encrypted at rest, never in a plaintext config file beside the app.",
      },
      {
        icon: "shield",
        title: "Host-key verification",
        body: "Trust on first use with an explicit prompt, and a changed host key is refused rather than shrugged at. The check that protects the tunnel is not optional.",
      },
      {
        icon: "activity",
        title: "Live monitoring",
        body: "Per-tunnel state, byte rates and connection counts, in a card view or a sortable list — so a tunnel that is quietly failing looks different from one that is quietly idle.",
      },
      {
        icon: "offline",
        title: "Nothing leaves the machine",
        body: "No telemetry, no account, no update beacon. The only network traffic Jump Hippo makes is the SSH you asked it for.",
      },
    ],
  },

  {
    slug: "viewhippo",
    name: "View Hippo",
    // The same value as VIEW in scripts/make-marks.mjs, which paints the mark
    // (the herd's hippo in glasses) this page sits under.
    color: "#4A55A2",
    tagline: "The herd's viewers in one desktop app",

    // The desktop app itself, built from electron/ in this repository and
    // released by .github/workflows/release.yml. `repo` points every source
    // and release link here, and `desktopApp` reads its downloads from this
    // repository's Releases, as Json Hippo's and Yaml Hippo's pages do.
    repo: "hippoherd",
    desktopApp: VIEWHIPPO,
    changelog: "electron/CHANGELOG.md",
    domain: null,
    docs: null,
    stack: "Electron · Vanilla JS",
    license: "GPL-3.0",
    platforms: ["macOS", "Windows", "Linux"],
    status: "released",
    stores: [],

    lead: "Json Hippo, Yaml Hippo and Mark Hippo in one desktop app. Double-click a JSON, YAML or Markdown file and it opens in the viewer made for it, in a tab, saved back in place. Nothing leaves your machine — the app cancels every network request.",

    blurb:
      "The herd's viewers run in your browser at hippoherd.com; View Hippo puts them on your desktop, together. Open a <code>.json</code>, a <code>.yaml</code> or a <code>.md</code> and it goes to the viewer made for it — Json Hippo, Yaml Hippo or Mark Hippo — in a tab of one window, with Open, Save and Save As working on the file itself. JSON converts to YAML and back without leaving the app, with a note on anything YAML can say that JSON cannot. The viewers are the very same pages the site serves, so a fix to one reaches both; the app around them is a thin shell that owns windows, files and menus, and makes no network request at all.",

    dlNote:
      "The macOS app is signed with a Developer ID and notarized by Apple, so it opens like any other app. The Windows installer is not code-signed yet: if SmartScreen stops it, choose <strong>More info → Run anyway</strong>. On Linux, mark the AppImage executable (<code>chmod +x</code>) and run it.",

    features: [
      {
        icon: "layers",
        title: "Three viewers, one app",
        body: "JSON goes to Json Hippo, YAML to Yaml Hippo and Markdown to Mark Hippo — <code>.json</code>, <code>.geojson</code>, <code>.yaml</code>, <code>.yml</code>, <code>.md</code> and their kin, matched without regard to case. Each keeps its own settings and themes.",
      },
      {
        icon: "folder",
        title: "Your files, in place",
        body: "Open from the dialog, from Finder or Explorer's Open With, or by double-clicking a file. Save writes it back where it came from; the app asks before closing anything with unsaved changes.",
      },
      {
        icon: "grid",
        title: "One window, tabs",
        body: "Documents open as tabs in one window — or one at a time, if you prefer. A tab shows the file's name and its full path on hover; the title bar can show either.",
      },
      {
        icon: "shuffle",
        title: "JSON ⇄ YAML",
        body: "Convert a JSON document to YAML or back with one command. What does not carry over — comments, anchors, a second document in the stream — is listed rather than silently dropped.",
      },
      {
        icon: "code",
        title: "The same viewers as the web",
        body: "The app holds no viewer code of its own: it packages the exact pages hippoherd.com serves. Fix a bug in Json Hippo and the browser and the desktop both get the fix.",
      },
      {
        icon: "offline",
        title: "Nothing leaves your machine",
        body: "Every network request is cancelled before it starts. No account, no telemetry, no update beacon — files are read from your disk and written back to it.",
      },
    ],
  },

  {
    slug: "jsonhippo",
    name: "Json Hippo",
    // Hue 276, found the way Maze's and Scan's were: the midpoint of the
    // widest arc still free once Scan took 94 — the 64 degrees between Rest at
    // 246 and Maze at 310. Readable as accent text on #1c1c1c (4.69:1) with the
    // white hippo still clear on top of it (3.63:1). It must stay in step with
    // the same value in scripts/make-marks.mjs: that one paints the mark, this
    // one paints the page the mark sits on.
    color: "#B65CF0",
    tagline: "JSON viewer with pinpoint errors",

    // Json Hippo runs here, at hippoherd.com/jsonhippo/, and ships as a desktop
    // app too — so it is modelled like Rest Hippo and Chip Hippo, with a
    // generated page, a version and downloads, rather than as a webApp whose
    // card opens the app. Two things are its own:
    //
    //   app   the web app, at /jsonhippo/. Built in jfigge/jsonhippo and
    //         copied in by `make site` there (an rsync --delete of its dist/
    //         that leaves about/ alone); never written by this generator.
    //   page  /jsonhippo/about/, because /jsonhippo/ is the app. The card,
    //         nav, footer and the rest all lead here; the page's Launch
    //         button leads on to the app.
    //
    // The desktop build is View Hippo's (`desktopApp`): its downloads come
    // from this repository's GitHub Releases through versions.json, published
    // when electron/package.json's version moves. Json Hippo's own standalone
    // app is retired.
    app: "/jsonhippo/",
    desktopApp: VIEWHIPPO,
    page: "/jsonhippo/about/",

    // `domain` stays null: the app's home IS this site. If jsonhippo.com is
    // bought later, set it here and add the host to ALLOWED in
    // website/preview.js.
    domain: null,
    docs: "https://github.com/jfigge/jsonhippo/blob/main/docs/USAGE.md",
    stack: "Electron · Vanilla JS · jQuery",
    license: "GPL-3.0",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    status: "released",
    stores: [],

    lead: "Pinpoint errors for JSON that will not parse — line, column, what was expected and the path to it — plus smart paste of escaped JSON, a tree you can filter, and a diff that ignores order. In your browser or on your desktop; nothing is uploaded.",

    blurb:
      "“Invalid JSON” is useless when the input is five megabytes long. Json Hippo's tokenizer and parser are written by hand, character by character, so when a document fails it says <em>where</em>: <code>Line 123982, col 9: expected ',' or '}' but found string \"zip\" (in $.people[4321].address)</code> — and one click puts the caret on the bad character. It also recognises the JSON that APIs and logs hand back as an escaped string and unescapes it on paste, filters its tree by key, value, regex or path, and compares two documents by content rather than by line. Launch it right here in the browser, or install it: the desktop app is the same page in its own window, and it makes no network request at all. Inspired by jsonviewer.stack.hu, which its author has used for years.",

    features: [
      {
        icon: "alert",
        title: "Says where it broke",
        body: "A hand-written parser gives the line, column, expected and found, and the JSON path — for every one of seventeen error codes. A file missing its last <code>}</code> points at the brace that never closed, not at the end of the file.",
      },
      {
        icon: "code",
        title: "Smart paste",
        body: "Escaped JSON — <code>\"{\\\"id\\\":7}\"</code> — is unescaped on paste, as many times as it was escaped, with an Undo. Ordinary JSON with escaped quotes inside its strings is never touched.",
      },
      {
        icon: "search",
        title: "A tree you can filter",
        body: "Narrow the tree to the keys or values that match — plain text, regex, or a path like <code>$.items[*].name</code> — with each match's ancestors kept so you can see where it sits.",
      },
      {
        icon: "shuffle",
        title: "A diff that ignores order",
        body: "Members match by key and array elements by content, so key order and array order are never differences — a record that moved and changed one field shows as one changed field. Both panes are editable, and Reorder lays one side out in the other's order.",
      },
      {
        icon: "book",
        title: "A schema from a sample",
        body: "The Schema tab infers a JSON Schema from a representative document: properties in the order they appear, <code>required</code> where a key is always present, ready to copy and validate against elsewhere.",
      },
      {
        icon: "shield",
        title: "Warnings for valid JSON",
        body: "Duplicate keys, empty keys, and numbers that change when read as a 64-bit float — <code>12345678901234567890</code> becomes <code>12345678901234567000</code> — are legal JSON and almost always mistakes, so each is flagged with where it is.",
      },
      {
        icon: "layers",
        title: "Built for big files",
        body: "A 5 MB document parses in under a tenth of a second; the tree draws only what is open; the filter searches every node, drawn or not.",
      },
      {
        icon: "terminal",
        title: "Every digit kept",
        body: "Format and minify are written from the parse tree, so <code>12345678901234567890</code> keeps its digits and keys keep their order, duplicates included and flagged.",
      },
      {
        icon: "lock",
        title: "Nothing leaves your machine",
        body: "No server, no account, no tracking — in the browser or the desktop app, which runs offline and opens links in your own browser. Files are read locally and never uploaded.",
      },
    ],
  },

  {
    slug: "yamlhippo",
    name: "Yaml Hippo",
    // Lemon yellow, hue 50 — the Y. It sits 13 degrees past Keep's amber at
    // 37 and is told apart from it by being lighter and greener. As accent
    // text on #1c1c1c it reads at 12.0:1; the white hippo on top of it is
    // pale (1.55:1), the price of a yellow brand — the mark's eyes and its
    // snout motif are dark (#1C1C1C), as Chip's and Jump's eyes are, to carry
    // it. It must stay in step with the same value in scripts/make-marks.mjs,
    // and with --brand in jfigge/yamlhippo's src/css/app.css.
    color: "#F5CC00",
    tagline: "YAML viewer with pinpoint errors",

    // Modelled on Json Hippo, its sibling: the web app runs here, at
    // /yamlhippo/, copied in by `make site` in jfigge/yamlhippo (an rsync
    // --delete of its dist/ that leaves about/ alone), and this generator
    // writes the page about it at /yamlhippo/about/. Its user guide ships
    // inside the app, at /yamlhippo/docs/.
    //
    // It has no desktop build of its own: View Hippo, the herd's desktop app,
    // hosts it with Json Hippo (`desktopApp`), and its page offers that app's
    // downloads.
    app: "/yamlhippo/",
    desktopApp: VIEWHIPPO,
    page: "/yamlhippo/about/",
    domain: null,
    docs: "https://hippoherd.com/yamlhippo/docs/",
    stack: "Vanilla JS · jQuery",
    license: "GPL-3.0",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    status: "released",
    stores: [],

    lead: "Pinpoint errors for YAML that will not parse — down to the indentation: “indented 3 spaces but siblings use 2”. Plus smart paste that fixes tabs and curly quotes, a tree you can filter by key, path or tag, and warnings for the values other parsers read differently. In your browser or on your desktop; nothing is uploaded.",

    blurb:
      "Most YAML errors are whitespace, and most YAML tools report them as something else. Yaml Hippo's parser is written by hand, character by character, and keeps the stack of indentation levels that are open — so when a line does not fit, it says so in those words: <code>Line 7, col 1: indented 3 spaces but siblings use 2 (in $.spec.ports)</code>, with a link to the siblings it disagrees with. It fixes what a clipboard does to YAML on paste, shows anchors and aliases as what they are, gives every custom tag — <code>!Ref</code>, <code>!Person</code> — its own colour and a reference built from all its uses, and flags the values a YAML 1.1 parser would read differently: <code>no</code> as false, <code>3.10</code> as 3.1, <code>0755</code> as octal. Json Hippo's sibling, with the same tree, schema and order-blind diff.",

    features: [
      {
        icon: "alert",
        title: "Says where it broke",
        body: "A hand-written parser with an indentation stack gives the line, column and path of every error — and for indentation, how deep the line is and how deep its siblings are. It passes the official YAML test suite.",
      },
      {
        icon: "code",
        title: "Smart paste",
        body: "Tabs in the indentation, siblings at 3 spaces and 2, curly quotes from a word processor and no-break spaces from a web page are fixed on paste, with an Undo. Block scalars are left exactly as written.",
      },
      {
        icon: "shield",
        title: "The values parsers disagree on",
        body: "<code>country: NO</code> is false to a YAML 1.1 parser, <code>python: 3.10</code> is 3.1, <code>0755</code> is 493 and <code>1:30</code> is 90. Yaml Hippo reads YAML 1.2 and flags each one rather than silently picking a side.",
      },
      {
        icon: "search",
        title: "A tree you can filter",
        body: "By key or value, regex, a path like <code>$..image</code>, or a tag like <code>!Ref</code>. Aliases point at their anchors instead of copying them, and a stream of <code>---</code> documents gets a document switcher.",
      },
      {
        icon: "grid",
        title: "Custom tags, followed",
        body: "Every custom tag gets its own colour, a chip, a tinted subtree and a legend. The Types tab unions every use of each tag into a reference: which fields always appear, which are optional, and where their types disagree.",
      },
      {
        icon: "shuffle",
        title: "Format, diff, schema",
        body: "Format keeps the comments; Copy as JSON says what did not survive the trip; Diff ignores key and list order; Schema infers a JSON Schema from a sample, as JSON or YAML.",
      },
      {
        icon: "lock",
        title: "Nothing leaves your machine",
        body: "No server, no account, no tracking. Files are read locally and never uploaded.",
      },
    ],
  },

  {
    slug: "markhippo",
    name: "Mark Hippo",
    // Orange, hue 25.7: the colour of Mark Hippo's own logo and app
    // (src/img/markhippo.svg, and --brand in its src/css/app.css), chosen
    // there rather than found in a gap on the wheel the way Maze's, Scan's
    // and Json's were — it sits 11 degrees short of Keep's amber at 37, and
    // is told apart from it by being deeper and redder. Accent text on
    // #1c1c1c at 4.74:1, the white hippo on top of it at 3.59:1. It must
    // stay in step with the same value in scripts/make-marks.mjs, and with
    // --brand in jfigge/markhippo's src/css/app.css.
    color: "#E06000",
    tagline: "Markdown editor on its own parser",

    // Modelled on Json Hippo: the web app runs here, at /markhippo/, copied in
    // by `make site` in jfigge/markhippo (an rsync --delete of its dist/ that
    // leaves about/ alone), and this generator writes the page about it at
    // /markhippo/about/. Its user guide ships inside the app, at
    // /markhippo/docs/ — on this site, so the sitemap lists it.
    //
    // The desktop build is View Hippo's (`desktopApp`), as Json Hippo's and
    // Yaml Hippo's are: View Hippo serves a Mark Hippo plugin every kind of file
    // Mark Hippo's own shell does, finds plugins the same way, and gives the
    // page the same plugins / folder / reload bridge — test/desktop.test.mjs
    // holds it to that. Mark Hippo's standalone app (jfigge/markhippo's
    // electron/) has no release, and the site does not offer it.
    app: "/markhippo/",
    desktopApp: VIEWHIPPO,
    page: "/markhippo/about/",
    domain: null,
    docs: "https://hippoherd.com/markhippo/docs/",
    stack: "Electron · Vanilla JS",
    license: "GPL-3.0",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    status: "released",
    stores: [],

    lead: "Write markdown on the left, read it rendered on the right. Mark Hippo reads it with its own CommonMark parser — every one of the spec's 652 examples, byte for byte — built to drive highlighting, autocomplete and navigation from the same tree. In your browser or on your desktop; nothing is uploaded.",

    blurb:
      "Open a <code>.md</code> file on a Mac and you get plain text. Mark Hippo renders it: a split pane with the markdown on the left and the document on the right, updated a moment after you stop typing. Underneath is a parser written for it rather than borrowed — the whole of CommonMark 0.31.2, with every block and inline element knowing exactly which characters of the source it came from, and only the blocks around an edit reparsed as you type. That one tree renders the preview, colours the editor and drives autocomplete that teaches the syntax as you type — <code>/</code> for headings, lists and code blocks, the languages on a code fence — and lays out the outline, the minimap and synced scrolling. The core knows no markdown at all — it hosts plugins, and CommonMark is the first of them. Paste a screenshot and it goes into the document; print it, save it as a PDF, or export it as an HTML page, RTF for Pages and Word, or plain text.",


    features: [
      {
        icon: "eye",
        title: "Live preview, coloured source",
        body: "Markdown on the left, coloured by the same parser as you type; the rendered document on the right, re-rendered when you pause. Leave a code fence open and everything below it turns to code on both sides, so the mistake shows itself. Fenced code is coloured in twenty languages.",
      },
      {
        icon: "search",
        title: "Suggests the syntax as you type",
        body: "Type <code>/</code> at the start of a line for headings, lists, quotes and code blocks, or mid-line for links and emphasis; open a code fence for its languages; Ctrl+Space anywhere. Each suggestion shows the markdown it stands for, so the list teaches as it helps.",
      },
      {
        icon: "code",
        title: "Its own CommonMark parser",
        body: "No markdown-it, no marked. A hand-written two-phase parser passes all 652 examples of the CommonMark 0.31.2 spec, matching the reference HTML byte for byte.",
      },
      {
        icon: "layers",
        title: "One tree, exact positions",
        body: "Every heading, list item, link and emphasis knows its line, column and offset in the source — the structure that highlighting, autocomplete, the outline, the minimap and synced scroll are built on.",
      },
      {
        icon: "zap",
        title: "Incremental reparse",
        body: "Typing in a long document reparses only the blocks around the edit and splices them in — with a fuzz test holding the result identical to a full parse.",
      },
      {
        icon: "network",
        title: "Everything is a plugin",
        body: "The core only hosts plugins. CommonMark is one, written against the same API a third party would use: new blocks, inline syntax, renderers for fenced languages like <code>mermaid</code>, and autocomplete suggestions. The desktop app loads your own, from a folder.",
      },
      {
        icon: "grid",
        title: "Themes, light and dark",
        body: "Hippo, Catppuccin, Grey and High contrast, each with a light and a dark version that follows your system or your choice — or make your own in the theme editor, with contrast checked as you pick, and share it as a file (Rest Hippo's theme files import too).",
      },
      {
        icon: "move",
        title: "Outline, minimap, synced scroll",
        body: "An outline of the headings to jump between, a minimap of the whole document in the editor's colours, and an editor and preview that scroll together, heading for heading — all read from the same parse tree.",
      },
      {
        icon: "activity",
        title: "Tables, math and diagrams",
        body: "GitHub's tables, task lists, strikethrough, bare links and footnotes, LaTeX math drawn as MathML, and Mermaid diagrams — each a plugin you can switch off, all working offline.",
      },
      {
        icon: "send",
        title: "Pictures in, documents out",
        body: "Paste a screenshot or drop a picture and it goes into the document, which stays one self-contained file. Print it or save a PDF, export a single HTML page, RTF for Pages and Word, or plain text, or copy it as rich text into an email.",
      },
      {
        icon: "lock",
        title: "Nothing leaves your machine",
        body: "No server, no account, no tracking. Files are opened locally and never uploaded; scripts in a document's raw HTML never run.",
      },
    ],
  },

  {
    slug: "rollhippo",
    name: "Roll Hippo",
    color: "#D7263D",
    tagline: "Shake-to-roll dice tray",

    // Roll Hippo has no site of its own and is not getting one: this page IS
    // its site, which is why it is the only hippo whose page this generator
    // does not write. The file lives in jfigge/rollhippo under website/ and
    // arrives here by `make site` in that repository. Everything else about
    // this entry still does its job — the card on the index, the nav
    // dropdown, the footer, the 404 list and the previous/next links are all
    // generated from it as usual.
    //
    // `domain` stays null even though the hippo now has a website, because
    // what `domain` drives is the "it has a home of its own" section and the
    // live iframe preview — and pointing those at hippoherd.com/rollhippo
    // would embed this site inside itself.
    externalSite: true,

    domain: null,
    docs: "https://hippoherd.com/rollhippo/docs/",
    stack: "Flutter · Dart",
    license: "Apache-2.0",
    platforms: ["iOS", "Android"],
    status: "released",
    // On the App Store since August 2026. Google Play has no listing yet; add
    // its entry here when it does, not before — a badge that lands on a store
    // search is worse than no badge.
    stores: [APP_STORE("https://apps.apple.com/us/app/roll-hippo/id6798933169")],

    lead: "The herd's first mobile app. Set your dice up once, and after that the phone is the tray — hold it upright, shake it, set it down, read the result.",

    blurb:
      "Roll Hippo is a dice tray for tabletop play, and the interaction is deliberately physical: you build your set of dice once on the picker, and from then on the phone <em>is</em> the tray. Hold it upright, shake, set it down. The dice tumble on a 60fps accelerometer-driven rigid-body simulation and settle where they settle. No account, no network call, no analytics, no ads — it works with the SIM removed, and the tray shows nothing but dice.",

    callout: {
      title: "The number is landed on, not chosen",
      body: 'Roll Hippo does not pick a result and animate towards it. Each die is thrown with a uniformly random orientation and speed, it tumbles as a rigid body, and the value you read is read <strong>off that die\'s own orientation</strong> once it has stopped — the face that finished pointing up, or, on the D4, the face it came to rest on. Every solid is isohedral and each one\'s inertia tensor is computed from its own geometry rather than copied from a table, because a die whose inertia is wrong is a loaded die.',
    },

    features: [
      {
        icon: "move",
        title: "Shake to roll",
        body: "The accelerometer and gyroscope drive a real rigid-body simulation at 60fps, in the phone's own frame of reference — so tilting pours the dice down the screen and a wrist flick turns into a tumble rather than a slide. No shake threshold, no gesture to learn.",
      },
      {
        icon: "dice",
        title: "Six solids, ten dice, your colours",
        body: "D4 through D20, each a real polyhedron whose faces, numbering, volume and inertia are found from its vertices. Ten in the tray at once in any mixture, each picked out in a colour of its own.",
      },
      {
        icon: "layers",
        title: "Three sets, kept apart",
        body: "Up to three separate groups, swiped between. A group you are not looking at is not simulated at all, so the numbers it rolled stay the numbers it rolled — a swipe cannot shake them.",
      },
      {
        icon: "shuffle",
        title: "The same dice, dealt as cards",
        body: "A shoe holding every <em>ordered</em> outcome of your dice, because 1-2 and 2-1 are two ways for a pair to land and a deck holding each pair once would quietly halve the odds of every double. Cut it where you like.",
      },
      {
        icon: "grid",
        title: "Saved set-ups, shared as a square",
        body: "Keep the games you actually play under names you choose. A profile turns into a QR code carrying the whole thing — every die, its kind and colour, the mode and the shoe — so the next player points a camera at your screen and has it too.",
      },
      {
        icon: "offline",
        title: "Completely offline",
        body: "No account, no network call, no telemetry. The camera is used for one thing, reading a QR code you point it at, and nothing is stored or sent. Prefer the dice without the shaking? Motion control switches off and the buttons are the whole interface.",
      },
    ],
  },

  {
    slug: "duelhippo",
    name: "Duel Hippo",
    // Hue 122, found the way Scan's and Json Hippo's were: the midpoint of the
    // widest arc still free, the 56 degrees between Scan at 94 and Chip at
    // 150. A grass green, which is also the colour of the airfield the game
    // starts on. Readable as accent text on #1c1c1c (4.72:1) with the white
    // hippo still clear on top of it (3.61:1). jfigge/duelhippo's
    // src/icons/duelhippo.svg is the drawing of record; this and the same
    // value in scripts/make-marks.mjs copy it.
    color: "#279B2B",
    tagline: "Biplane dogfighter, in 3D",

    // Modelled on Json Hippo: the game runs here, at hippoherd.com/duelhippo/
    // (`app`, the web build copied in by `make site` in jfigge/duelhippo,
    // which leaves about/ alone), and this generated page sits inside it at
    // /duelhippo/about/ (`page`). Desktop installers come from its own GitHub
    // Releases through versions.json, as Rest Hippo's do.
    //
    // The repository also builds an iPhone app, which is not being released
    // for now: no iOS in `platforms`, no store, and no mention of it here
    // until it is.
    app: "/duelhippo/",
    page: "/duelhippo/about/",
    launch: "Play",

    domain: null,
    docs: null,
    stack: "three.js · Electron",
    license: "GPL-3.0",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    status: "prerelease",
    stores: [],

    lead: "A biplane dogfighter in the spirit of the 1984 side-scrollers, rebuilt in 3D. Shoot down the magenta flyers, bomb their town and land before the tank runs dry — over ten maps, in four planes, alone or with up to eight friends online. Leave the hippos alone.",

    blurb:
      "Duel Hippo is a biplane game with one flight model and four ways to fly it. <strong>Classic</strong> is the side-on lane of the 1984 originals: loop, flip onto your back, dive on the town, with a perspective camera that gives the trees, hangars and clouds real depth. <strong>Solo-player</strong> is the same aeroplane in full 3D, with banking turns, radar and a gunsight to aim down. The <strong>obstacle course</strong> is thirty rings against the clock, and <strong>multi-player</strong> puts up to nine friends in one sky, in teams or each for themselves. The plane has weight — it stalls, dives pick up speed, climbs bleed it away — and fuel, ammunition and bombs run out, so every sortie ends with the hardest part: landing it back on your own runway. Play it right here in the browser, or install it on a Mac, a PC or Linux.",

    callout: {
      title: "Landing is the hard part",
      body: "Touch down on a runway sinking gently — under 6.5 m/s in the Kite, less in the other planes — wings level, nose not pointing down and, in 3D, lined up with the strip. Anything else is a crash. Roll to a stop on your own runway with the throttle closed and the ground crew refuel, rearm and patch you up while you wait. At sea and on the airships, the runway is a flight deck little more than half as long, with arrester wires.",
    },

    features: [
      {
        icon: "layers",
        title: "Side-on or full 3D",
        body: "Classic locks you to a side-on lane, where pull-up turns the other way once you have flipped onto your back, as it did in the original. In 3D the same plane rolls, yaws on the rudder and turns from the bank, with a chase camera, a cockpit view and radar.",
      },
      {
        icon: "activity",
        title: "Flies like it has weight",
        body: "Thrust against drag tops the Kite out at about 320 km/h in level flight, and gravity acts along the nose: dives speed you up, climbs slow you down. Below its stall speed the wing quits and the nose drops until you have the speed back. Banking costs lift.",
      },
      {
        icon: "shuffle",
        title: "Four planes, four temperaments",
        body: "The <strong>Kite</strong> lands anywhere and never spins. The <strong>Hornet</strong> out-turns anything, but its rotary engine pulls it left and a hard pull when slow flicks it into a spin. The <strong>Lancer</strong> is the fastest, at nearly 390 km/h, and lands on a knife edge. The <strong>Brute</strong> shrugs off rounds and carries twelve bombs. Swap on your own runway while stopped.",
      },
      {
        icon: "eye",
        title: "Aim down the sights",
        body: "In 3D, hold Shift and the camera moves onto the gun line and zooms in, and the controls slow down for a fine aim. Hold another plane in the sights for three seconds and the Hornet, Lancer and Brute lock on and fire a homing missile — with a warning tone for whoever it is chasing.",
      },
      {
        icon: "zap",
        title: "Guns, bombs and a town",
        body: "Hundreds of rounds from alternating muzzles and bombs that whistle all the way down. Depots, factories, hangars and an HQ stand between the runways; flatten the lot for a thousand-point bonus, and it rebuilds with a harder wave of flyers.",
      },
      {
        icon: "grid",
        title: "Ten maps to earn",
        body: "Start in the Countryside; every thousand points of your best score opens another. Floating sky islands over a sea of cloud. An Arctic fjord with ice runways and a convoy to bomb. A canyon with arches and flak on the rim. Carrier airships, a fleet at sea, a night raid under searchlights, a volcano whose ash chokes the engine, a thunderstorm, and a city of towers under a cloud ceiling.",
      },
      {
        icon: "move",
        title: "An obstacle course",
        body: "Thirty rings over the Countryside, flown in order against the clock, with twice a perfect run's time to finish. Three levels — Easy, Tight and Twisting — pack the rings closer and the turns tighter, and finishing one opens the next. No enemies, a full tank, and a scoreboard of its own.",
      },
      {
        icon: "network",
        title: "Up to nine, online",
        body: "Make a room and give your friends the four-letter code. <strong>Dogfight</strong>: three planes each, last team flying wins. <strong>Bomb the flag</strong>: fly on while your flag stands, and bomb theirs. <strong>Endless enemies</strong>: most points against the magenta flyers wins. Two to eight teams, friendly fire on or off, on any map the organiser has earned — and the same friends keep a scoreboard of their own.",
      },
      {
        icon: "heart",
        title: "Leave the hippos alone",
        body: "Hippos graze between your airfield and the town. Shoot or bomb one and it costs you fifty points and wanders off. Fly into one and you crash. The hippo is fine.",
      },
      {
        icon: "clock",
        title: "Slow it down to learn",
        body: "Run a one-player game at 75, 50 or 25 percent while you learn to land. Only game time slows — the flight, the enemies, the bullets — and the setting is remembered. On a phone or tablet there is a stick, a throttle and buttons, and the plane levels itself when you let go.",
      },
      {
        icon: "code",
        title: "8-bit sound, synthesised",
        body: "Every sound is made live by Web Audio, with no audio files at all: two square waves an octave apart for the engine's putt-putt, a falling whistle timed to each bomb's drop, the ticks of a missile lock, and explosions of quantised noise through a closing filter.",
      },
      {
        icon: "offline",
        title: "No account, no ads",
        body: "No sign-in, no advertising and no tracking. Give three initials and your best one-player score goes on a board shared by everyone, kept against a random id made on your device and never shown. In a multi-player game the planes talk to each other directly where the network allows. The desktop app looks for updates only once you turn that on.",
      },
    ],
  },

  {
    slug: "putthippo",
    name: "Putt Hippo",
    // Hue 72, found the way Duel's was: the midpoint of the widest arc still
    // free, the 44 degrees between Yaml at 50 and Scan at 94. An olive, the
    // colour of a well-kept fairway in the shade. Readable as accent text on
    // #1c1c1c (4.73:1) with the white hippo still clear on top of it
    // (3.61:1), Duel Hippo's numbers to within a hundredth. jfigge/putthippo's
    // src/icons/putthippo.svg is the drawing of record; this and the same
    // value in scripts/make-marks.mjs copy it.
    color: "#769108",
    tagline: "A new mini-golf course every day",

    // Duel Hippo's arrangement: the game runs here, at
    // hippoherd.com/putthippo/ (`app`, the web build copied in by `make site`
    // in jfigge/putthippo, which leaves about/ alone), and this generated
    // page sits inside it at /putthippo/about/ (`page`). Desktop installers
    // come from its own GitHub Releases through versions.json.
    //
    // The repository also builds an iPhone app, not released for now: no
    // iOS in `platforms`, no store, and no mention of it here until it is.
    app: "/putthippo/",
    page: "/putthippo/about/",
    launch: "Play",

    domain: null,
    docs: null,
    stack: "three.js · Electron",
    license: "GPL-3.0",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    status: "development",
    stores: [],

    lead: "Nine holes of 3D mini golf, new every day and the same for everyone. Putt round, share your card, and the link in it lets your friends play the course against your ball. Or get up to eight of them in a room and putt at once.",

    blurb:
      "Putt Hippo is mini golf with one gesture: press on the ball, pull back, let go. <strong>Today's course</strong> is nine holes laid out from the date — windmills and pirate ships, rope bridges and a blimp, getting longer and turnier towards the ninth — and your first round of the day is the one that counts. At the end you get a <strong>card</strong>, a square for every hole, with a link that carries your whole round: whoever opens it plays the same course with your ball rolling beside theirs. <strong>Multi-player</strong> puts up to eight friends on one course, all putting at once, and <strong>Free play</strong> deals a course nobody has seen. Play it right here in the browser, or install it on a Mac, a PC or Linux.",

    callout: {
      title: "Your ball, in their game",
      body: "The link on your card holds every putt you made — its angle, its power, the moment you struck it and where it stopped — after the <code>#</code>, the part of an address browsers never send to a server. Your friend's game rolls each putt out again on the same course, on the same clock, so your ghost bounces off the same spinner blade you did. Nobody signs in and nothing is uploaded: the challenge is the link.",
    },

    features: [
      {
        icon: "clock",
        title: "A new course every day",
        body: "Nine holes laid out from the date, in your own calendar, so it changes at your midnight and everyone in town plays the same one. The first round counts for your streak and the daily board; play it again as often as you like.",
      },
      {
        icon: "move",
        title: "One gesture to putt",
        body: "Put a finger on the ball, pull back like a catapult, let go: the further you pull, the harder the putt. Pull back to the ball to change your mind. Drag anywhere else to look around, or see the whole hole from above.",
      },
      {
        icon: "shuffle",
        title: "Things in the way",
        body: "Windmills, houses and red barns whose doors lead on — or send you back down a drain pipe. A pirate ship that fires you out of a cannon. Rope bridges with nothing to stop you rolling off, a blimp that ferries you across the pond if you catch it at the dock, and ramps, spinners, gates, sand and water besides.",
      },
      {
        icon: "network",
        title: "Up to eight, at once",
        body: "Make a room and give your friends the four-letter code. Everyone putts at the same time on their own ball, with the others rolling round the same hole and their names above them, and the standings between holes.",
      },
      {
        icon: "grid",
        title: "A card to share",
        body: "One square a hole — a star for a hole in one, green under par, white for par — and your total, ready to paste into any chat. The link under it is the challenge.",
      },
      {
        icon: "offline",
        title: "No account, no ads",
        body: "No sign-in, no advertising and no tracking. Give three initials and your first round of the day goes on a board shared by everyone, kept against a random id made on your device and never shown.",
      },
    ],
  },

  {
    slug: "mindhippo",
    name: "Mind Hippo",
    // Go's own brand cyan. Mind Hippo is pure Go against the standard library
    // with no framework under it, so the language IS the identity here in a
    // way it is not for Keep Hippo (also Go, but amber — what that one is
    // about is Vault compatibility, not the language it happens to be in).
    color: "#00ADD8",
    tagline: "ML runtime, from scratch",
    domain: null,
    docs: null,
    stack: "Go · no dependencies",
    license: "Apache-2.0",
    platforms: ["macOS", "Linux", "Windows"],
    status: "development",
    experimental: true,
    stores: [],

    lead: "Tensors, autodiff, neural networks and an inference server — written in pure Go against the standard library. No framework, no GPU, no cgo, and no hosted model behind any of it.",

    blurb:
      "Mind Hippo is a machine-learning runtime with nothing underneath it. Every tensor operation, every derivative, every layer, every optimiser is first-party code written against the Go standard library — no PyTorch, no TensorFlow, no BLAS binding, no cgo, and <strong>no model provider anywhere in it</strong>. It trains its own small models on a laptop CPU and serves them over HTTP with an embedded console: draw a digit with the mouse and watch the network decide what it is. When it answers <em>“that's a 7”</em>, you can follow the arithmetic that produced the answer all the way down — through the softmax, through the matrix multiplications, to the 784 pixel values you drew.",

    callout: {
      title: "In development",
      body: "Mind Hippo is being built in stages and has no tagged release yet. The point is not to beat anyone's benchmark — it will be slower than PyTorch by a wide margin, on purpose. Clarity is the design goal.",
    },

    features: [
      {
        icon: "layers",
        title: "Tensors & autodiff",
        body: "An n-dimensional array type with broadcasting, and reverse-mode automatic differentiation built on it — the graph, the backward pass, and the chain rule, written out.",
      },
      {
        icon: "network",
        title: "Networks & optimisers",
        body: "Dense layers, activations, losses and the optimisers that train them, composed the way the maths composes rather than the way a framework's API does.",
      },
      {
        icon: "cpu",
        title: "CPU only, on purpose",
        body: "No GPU and no accelerator. Models small enough to train on a laptop are models small enough to understand, which is the entire argument.",
      },
      {
        icon: "eye",
        title: "Inference server & console",
        body: "Trained models are served over HTTP with an embedded web console. Draw a digit; watch the probabilities move as you draw it.",
      },
      {
        icon: "search",
        title: "Nothing hidden",
        body: "No hosted model is called at any point. Whatever it answers, it computed — and the computation is in the repository.",
      },
      {
        icon: "book",
        title: "Honest about the limits",
        body: "The small transformer produces text that is grammatically shaped and semantically thin, and the docs show real, unretouched samples of exactly that.",
      },
    ],
  },

  {
    slug: "mazehippo",
    name: "Maze Hippo",
    // Hue 310, which was the only gap left in the herd's one-colour-per-app
    // system between Rest at 246 and Roll at 351. Written down in three places
    // in jfigge/mazehippo as well — the icon tool, the SVG of record and
    // Android's adaptive-icon background resource — and in make-marks.mjs
    // beside this. That repository is the authority; this copies it.
    color: "#CA2BAF",
    tagline: "Tap-to-clear arrow puzzle",

    // Maze Hippo has no site of its own and is not getting one: the page at
    // hippoherd.com/mazehippo IS its site, which is why this generator does
    // not write it. The files live in jfigge/mazehippo under website/ and
    // arrive here by `make site` in that repository. Everything else about
    // this entry still does its job — the card on the index, the nav
    // dropdown, the footer, the 404 list and the previous/next links are all
    // generated from it as usual.
    //
    // `domain` stays null even though the hippo has a website, because what
    // `domain` drives is the "it has a home of its own" section and the live
    // iframe preview — and pointing those at hippoherd.com/mazehippo would
    // embed this site inside itself. Same reasoning as Roll Hippo's entry.
    externalSite: true,

    domain: null,
    docs: null,
    stack: "Flutter · Dart",
    license: "Apache-2.0",
    platforms: ["iOS", "Android"],
    // "development" rather than "planned": the game is written — a hundred
    // levels, both platforms, tests green — and what is outstanding is the
    // App Store listing rather than the app. "Planned" reads as not started.
    // Not "prerelease" either, which in STATUS_LABEL sits beside `shipped()`
    // and means there is something to download; there are no releases on the
    // repo, so that would point at a grid with nothing in it.
    status: "development",
    experimental: true,
    stores: [],

    lead: "A small tap-to-clear puzzle, built mostly for the fun of building it. Tap an arrow and it threads itself off the board — unless something is in the way. A hundred levels, three lives, and no advertising anywhere in it.",

    blurb:
      "Maze Hippo is a grid of dots with arrows wound through it, and one rule: tap an arrow and it threads itself off the board the way it points, or it runs into another arrow's body, stops, turns red and costs one of three lives. It exists because the version of this on the app stores is usually buried in advertising — so this one has <strong>no ads, no accounts, no analytics and no network connection at all</strong>. The interesting part is underneath: there is no level data in it and no solver, because every level is computed from its number and generated along its own solution.",

    callout: {
      title: "You can never be stuck, and that is a theorem",
      body: 'Removing an arrow can only ever free others, so an arrow that is free stays free. Whatever order the player taps in, the latest-placed arrow still standing was free when it was placed onto a board holding <em>more</em> than the one in front of them — so it is free now. <strong>There is always a legal move</strong>, a life is only ever lost to a wrong tap, and the game needs no undo button to be fair.',
    },

    features: [
      {
        icon: "zap",
        title: "One rule, and it is visible",
        body: "An arrow moves like a snake: the head steps and the body threads up behind it along the line the head already took. So whether it can leave depends on one straight line of dots and nothing else — its own bends cost it nothing — and the thing to check before tapping is a thing you can actually see.",
      },
      {
        icon: "grid",
        title: "No level data, and no solver",
        body: "All hundred levels are computed from their number in a few milliseconds on the phone. Arrows are placed one at a time with a clear run to the edge, which makes <em>the reverse of the placement order a solution</em> — the level is generated along its own answer, so an unfinishable one is not something the generator can produce.",
      },
      {
        icon: "layers",
        title: "Difficulty is one number",
        body: "Not size, but how many arrows can leave at once: at four there is nearly always an obvious move, at one there is never a choice. Ten levels at four, fifteen at three, twenty at two, and the last fifty-five at one.",
      },
      {
        icon: "heart",
        title: "Three lives, and a clock that waits",
        body: "A wrong tap costs a life and leaves the board exactly as it was. The clock starts when you first touch an arrow rather than when the level appears — a board is read before it is played, and on a hard one for a good while.",
      },
      {
        icon: "activity",
        title: "A bed that does not repeat",
        body: "Two synthesised loops, one of 97 seconds and one of 71. They share no factors, so the pair line up again only every hour and fifty-five minutes — two files under half a megabyte doing the work of a generative engine.",
      },
      {
        icon: "offline",
        title: "Nothing leaves the phone",
        body: "No account, no network call, no telemetry, no advertising identifier, and no permission prompt of any kind. The Android package ships without the <code>INTERNET</code> permission, so the OS itself would refuse a connection the game tried to open.",
      },
    ],
  },

  {
    slug: "scanhippo",
    name: "Scan Hippo",
    // Hue 94, chosen the way Maze's was: the midpoint of the widest arc no
    // hippo occupies. Keep sits at 37 and Chip at 150, and that 113-degree gap
    // is the largest on the wheel by a factor of two — so this green-yellow is
    // as far from every sibling as a new colour can get, and it clears Chip's
    // blue-green by 56 degrees. It must stay in step with the same value in
    // scripts/make-marks.mjs: that one paints the mark, this one paints the
    // page the mark sits on.
    color: "#61B422",
    tagline: "OBD-II tester on a salvaged connector",

    // Scan Hippo has no site of its own and is not getting one: the page at
    // website/scanhippo IS its site, which is why this generator does not
    // write it. The file lives in jfigge/scanhippo under website/ and arrives
    // here by `make site` in that repository. Everything else about this entry
    // still does its job — the card on the index, the nav dropdown, the
    // footer, the 404 list and the previous/next links are all generated from
    // it as usual.
    //
    // `domain` stays null for the reason Roll Hippo's does: what `domain`
    // drives is the "it has a home of its own" section and the live iframe
    // preview, and pointing those at hippoherd.com/scanhippo would embed this
    // site inside itself.
    externalSite: true,

    domain: null,
    docs: null,
    stack: "Arduino · C++ · MCP2515",
    license: "Apache-2.0",
    platforms: ["Arduino Nano ESP32"],
    status: "development",
    experimental: true,

    // No stores, and this empty array is not waiting on a review queue the way
    // Roll Hippo's once was. The phone app is not going to be published: the
    // hardware half only exists on one car, so there is nothing an installed
    // app could usefully talk to. See the "Not a product" section on its page.
    stores: [],

    lead: "An OBD-II tester built on the connector a dead Subaru StarLink module left behind. An Arduino Nano ESP32 on the car's CAN bus, speaking ISO 15765-4 — and the story of the repair that produced it.",

    blurb:
      "A 2016 Outback's StarLink module outlived the 3G network it needed, and scanned for it until the battery went flat. Removing the head unit that had been silencing it broke the stereo as well, because the module sits <em>inline</em> in the front speaker and microphone paths. Fixing that meant desoldering the module's connector — and the half left over carried two CAN buses, three power rails, two buttons and two LEDs, already wired into the dash. Scan Hippo is what got built on it.",

    callout: {
      title: "Every command is a transaction, not a frame fired into the dark",
      body: 'Each request carries a reply and a deadline, so an unplugged node reads as <strong>no response</strong> rather than looking identical to success. Eight independent reassembly channels — one per possible ECU — keep two segmented replies to the same broadcast from splicing into nonsense, and the MCP2515\'s acceptance filters are set up correctly rather than left in the state where asking for a mask of <code>0x7FF</code> quietly writes a mask of zero.',
    },

    features: [
      {
        icon: "activity",
        title: "Standard ISO 15765-4",
        body: "500 kbit/s, 11-bit identifiers, every frame padded to DLC 8 — so nothing changes between the bench and the driveway. <code>0x7DF</code> reaches every ECU, <code>0x7E0</code>+n addresses one, <code>0x7E8</code>+n is how it answers.",
      },
      {
        icon: "layers",
        title: "ISO-TP done properly",
        body: "Segmented transfers with flow control, block size and STmin pacing, and the timeout paths that matter when a node stops answering half-way through a reply.",
      },
      {
        icon: "network",
        title: "Eight reassembly channels",
        body: "One per possible ECU. A single broadcast can put two segmented replies on the wire at once, and one shared buffer would interleave them into something that parses but is not true.",
      },
      {
        icon: "shield",
        title: "Filters that actually filter",
        body: "Three separate traps in the MCP2515 driver make acceptance filters fail <em>silently</em>, including one where the obvious call accepts every frame on the bus. All three are handled in one place, and written down.",
      },
      {
        icon: "terminal",
        title: "126 checks, no hardware",
        body: "Frame bytes, pacing, timeouts, DTC and PID codecs and the filter register encoding — plus an integration suite that compiles the three real sketches unmodified and runs them against each other on a simulated bus.",
      },
      {
        icon: "phone",
        title: "A seam where the app goes",
        body: "Everything the tester prints goes through a single <code>Print *</code>, so moving the console to a Bluetooth LE characteristic is a one-line change. The app is not built yet, and is not going to a store when it is.",
      },
    ],
  },

  {
    slug: "keephippo",
    name: "Keep Hippo",
    color: "#F5A623",
    tagline: "Vault-compatible secrets manager",
    domain: "keephippo.com",
    changelog: "website/release-notes.json",
    docs: "https://keephippo.com/docs/",
    stack: "Go · single binary",
    license: "MPL-2.0",
    platforms: ["macOS", "Linux", "Windows"],
    status: "prerelease",
    experimental: true,
    stores: [],

    lead: "A from-scratch secrets manager that speaks HashiCorp Vault's HTTP API, so the Vault clients you already have keep working. Server, CLI and web console in one Go binary.",

    blurb:
      "Keep Hippo replicates Vault's <strong>wire protocol</strong>, not just its ideas: the <code>/v1/</code> path model, the <code>X-Vault-Token</code> header, port 8200, and the <code>VAULT_ADDR</code> and <code>VAULT_TOKEN</code> environment variables. Point the real <code>vault</code> CLI at it and the commands work. Underneath is a first-party implementation of the parts that matter — a sealed storage barrier, Shamir unseal, secrets engines, auth methods, ACL policies, tokens and leases — shipped as a single Go binary with its own console and its own branding.",

    callout: {
      title: "Not audited",
      body: 'Keep Hippo is an educational implementation of a secrets manager and has <strong>not</strong> undergone a security audit. Do not use it to protect real secrets until a release says otherwise — see <a href="https://github.com/jfigge/keephippo/blob/main/SECURITY.md" rel="noopener noreferrer">SECURITY.md</a>.',
    },

    features: [
      {
        icon: "terminal",
        title: "Vault CLI parity",
        body: "Every verb, <code>--format=json</code> included. Scripts written against <code>vault</code> run against <code>keephippo</code> without a diff.",
      },
      {
        icon: "lock",
        title: "Barrier & Shamir seal",
        body: "Storage sits behind an encrypted barrier that starts sealed. Unsealing takes a threshold of key shares, exactly as it should.",
      },
      {
        icon: "database",
        title: "KV v1 and v2",
        body: "Both engines, with versioning, soft delete and check-and-set on v2 — mounted at whatever path you choose.",
      },
      {
        icon: "key",
        title: "Auth methods",
        body: "Token, userpass and approle, with the full token lifecycle: creation, renewal, revocation and orphaning.",
      },
      {
        icon: "shield",
        title: "ACL policies",
        body: "Path-based policies with capability lists, attached to tokens at login and enforced on every request.",
      },
      {
        icon: "clock",
        title: "Leases & transit",
        body: "A real expiration manager that revokes on schedule, plus a transit engine for encryption-as-a-service against named keys.",
      },
    ],
  },

  {
    slug: "lockhippo",
    name: "Lock Hippo",
    // Hue 331, found the way Maze's and Scan's were: the midpoint of the widest
    // arc still free on the wheel, the 42 degrees between Maze at 310 and Roll
    // at 352. The same value, and the same note, are in make-marks.mjs.
    color: "#D6297C",
    tagline: "Lock your phone on a schedule",

    // Lock Hippo has a site of its own at downhippo.com (jfigge/lockhippo,
    // src/web), so `domain` drives the hero button, the "Where to go next"
    // card and the live preview. This page is the herd's introduction to it.
    domain: "downhippo.com",
    docs: null,
    stack: "Swift · SwiftUI",
    // No licence chosen yet; the app will be free, and open once the repo is.
    license: "Free",
    platforms: ["iOS"],
    status: "development",
    experimental: true,
    // jfigge/lockhippo is private while the app is built. Delete this line
    // when it opens, and the links to the source come back on their own.
    repoPrivate: true,
    stores: [],

    lead: "Turn your phone into a brick on a schedule. Pick the apps, pick the hours, and hand the spare key to a friend instead of keeping it under your own pillow.",

    blurb:
      "Lock Hippo blocks the apps you choose on a schedule, using Apple's own Screen Time shields, and keeps them blocked with the app closed. Getting out early takes something you can't do alone at 2am: a <strong>keyholder</strong> friend approving it from a text, a tag you left in the kitchen, or simply the schedule running out. <strong>Calls and texts always work</strong>, every lock has an end, and every way out is loud — someone gets told.",

    callout: {
      title: "Never trapped, never sneaky",
      body: "Unlocking never depends on Hippo's servers: a lock ends on schedule even with no signal. And nothing is hidden — iOS shows Screen Time access openly, and so does Lock Hippo. It is a lock you chose, with the keys in plain sight.",
    },

    features: [
      {
        icon: "clock",
        title: "Locks on a schedule",
        body: "Recurring locks such as 10pm to 7am on weeknights, or an on-the-spot \"lock until morning\". They start and end with the app closed, and every lock ends within 24 hours.",
      },
      {
        icon: "lock",
        title: "Sealed while locked",
        body: "Once a lock starts, its apps, hours and unlock rules can't be edited until it ends, and the app can't be deleted. Changing your mind is for tomorrow.",
      },
      {
        icon: "key",
        title: "Keyholders, not passcodes",
        body: "Friends confirm by tapping a link, and don't need the app. Ask to get out early with a reason; they approve with one tap, or read you a one-time code when your phone is offline.",
      },
      {
        icon: "phone",
        title: "Calls and texts always work",
        body: "Phone, Messages and FaceTime are never shielded, whatever you pick. You are locking out the scroll, not the people.",
      },
      {
        icon: "shield",
        title: "Clock tricks don't work",
        body: "Winding the phone's clock forward doesn't end a lock early: the app checks against signed time. A <em>strict</em> lock goes further and ignores tags and Key taps until it ends.",
      },
      {
        icon: "heart",
        title: "A hippo with opinions",
        body: "Open a blocked app and a sleepy (or sassy) hippo tells you when it reopens. \"The hippo's asleep. You should be too.\"",
      },
    ],
  },
];

export const BY_SLUG = Object.fromEntries(HERD.map((h) => [h.slug, h]));
