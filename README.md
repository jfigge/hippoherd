# hippoherd.com

The umbrella site for the Hippo family — one page welcoming you to the herd,
and a dedicated page for each hippo.

**Live at [hippoherd.com](https://hippoherd.com).**

Some hippos have their own site because they are in an app store and need one.
The rest live here. This repository is what stops that from meaning "the rest
get nothing".

| Hippo | What it is | Its own site | Repo |
|---|---|---|---|
| Rest Hippo | REST API client | [resthippo.com](https://resthippo.com) | [jfigge/resthippo](https://github.com/jfigge/resthippo) |
| Chip Hippo | 74xx TTL breadboard simulator | [chiphippo.com](https://chiphippo.com) | [jfigge/chiphippo](https://github.com/jfigge/chiphippo) |
| Jump Hippo | On-demand SSH tunnels | [jumphippo.com](https://jumphippo.com) | [jfigge/jumphippo](https://github.com/jfigge/jumphippo) |
| Keep Hippo | Vault-compatible secrets manager | [keephippo.com](https://keephippo.com) | [jfigge/keephippo](https://github.com/jfigge/keephippo) |
| Maze Hippo | Tap-to-clear arrow puzzle (iOS / Android) | — | [jfigge/mazehippo](https://github.com/jfigge/mazehippo) |
| Duel Hippo | Biplane dogfighter in 3D, alone or up to nine players online — played here, and on the desktop | [hippoherd.com/duelhippo](https://hippoherd.com/duelhippo/) (the game) | [jfigge/duelhippo](https://github.com/jfigge/duelhippo) |
| Mind Hippo | ML runtime written from scratch in Go | — | [jfigge/mindhippo](https://github.com/jfigge/mindhippo) |
| Roll Hippo | Shake-to-roll dice tray ([App Store](https://apps.apple.com/us/app/roll-hippo/id6798933169); Android to come) | — | [jfigge/rollhippo](https://github.com/jfigge/rollhippo) |
| Lock Hippo | Locks your iPhone's apps on a schedule, with friends as keyholders (iOS; in development) | [downhippo.com](https://downhippo.com) | private for now |
| Json Hippo | JSON viewer with pinpoint errors — runs here, and on the desktop | [hippoherd.com/jsonhippo](https://hippoherd.com/jsonhippo/) (the app) | [jfigge/jsonhippo](https://github.com/jfigge/jsonhippo) |

## What the site does

- **Detects the visitor's OS and chip** and puts a matching installer behind one
  button, per hippo, on both the index and the hippo's own page. Architecture
  comes from `navigator.userAgentData` where the browser offers it, and from the
  WebGL renderer string on Safari and Firefox — which is the only way to tell an
  Apple Silicon Mac from an Intel one, because the user-agent never has.
  When it is a guess, the page says so.
- **Shows each hippo's real website live**, in a scaled-down inert iframe.
  It reads like a screenshot and cannot go stale, because it is the site.
- **Tracks every repo's releases** — filenames, sizes and architectures come
  from the GitHub Releases API at deploy time, so no download link is ever
  hand-maintained.

Every page works with JavaScript blocked. The downloads fall back to "latest
release on GitHub", the version numbers read as an em-dash, and the detected
strip stays hidden rather than lying.

## Layout

```
content/hippos.mjs         Every user-visible word about every hippo
scripts/build-site.mjs     → website/*.html   (8 pages)
scripts/build-versions.mjs → website/versions.json  (every repo's latest release)
scripts/build-changelogs.mjs → content/changelogs.json (every repo's changelog)
scripts/changelog.sh       The herd's CHANGELOG.md stamper, copied into each repo
scripts/make-marks.mjs     → website/marks/*.svg + favicon.svg
website/                   The site itself — committed, and served as-is
website/rollhippo/         NOT generated — Roll Hippo's own site, copied in
website/mazehippo/         NOT generated — Maze Hippo's own site, copied in
electron/                  View Hippo, the desktop app's shell (see below)
```

`website/` is generated **and** committed, so a checkout can be served with any
static server. CI regenerates it on every deploy anyway; that is what keeps the
version numbers honest between commits.

## Working on it

Everything is plain Node, no dependencies, no install step.

```sh
# Rebuild the pages after editing content/hippos.mjs
node scripts/build-site.mjs

# Refresh the release data (needs a token — any GitHub token will do)
GITHUB_TOKEN=$(gh auth token) node scripts/build-versions.mjs

# Redraw the hippo marks after editing their colours or motifs
node scripts/make-marks.mjs

# Serve it
cd website && python3 -m http.server 8791
```

**Do not hand-edit anything in `website/*.html`** — it is overwritten on the
next build. Prose lives in `content/hippos.mjs`; layout lives in
`scripts/build-site.mjs`; styling lives in `website/site.css`, which is written
by hand and is not generated.

### The exceptions: `website/rollhippo/` and `website/mazehippo/`

The two phone apps have no site of their own and are not getting one, so
`hippoherd.com/rollhippo/` and `hippoherd.com/mazehippo/` **are** their
websites — a product page and a privacy statement each, and in Roll Hippo's
case a full user guide, rather than the one-page introduction their siblings
get here. Those files are written in
[jfigge/rollhippo](https://github.com/jfigge/rollhippo) and
[jfigge/mazehippo](https://github.com/jfigge/mazehippo) under `website/`, and
land here by running `make site` in *that* repository.

`content/hippos.mjs` marks both `externalSite: true`, and the flag stops
`build-site.mjs` writing that one `index.html`. Everything else still comes
from the entry: the card on the index, the nav dropdown, the footer, the 404
list, the sitemap, and its neighbours' previous/next links. So edit its prose
here and the *card* changes; the page itself does not, because the page is not
ours.

Two blocks on it are ours, though: its changelog and its previous/next strip,
which every other hippo page ends with. The page marks where they go with
`<!-- herd:changelog --><!-- /herd:changelog -->` and
`<!-- herd:nav --><!-- /herd:nav -->`, and `build-site.mjs` fills them on every
build (a page without the markers gets both just above its `<footer>`). CI
builds before every deploy, so a fresh `make site` copy is filled before it
goes live.

Two rules follow. Do not hand-edit `website/rollhippo/` or
`website/mazehippo/` here either — the next `make site` in the owning repo
overwrites it with `rsync --delete`. And do not give either hippo a `domain`,
which is what drives the "it has a home of its own" section and the live
iframe preview: pointed at `hippoherd.com/rollhippo` it would embed this site
inside itself.

Maze Hippo's pictures are worth one more note, because they are unusual and
they are not screenshots. `tool/website.dart` in that repository runs the
game's real painter against its real level generator and rasterises the
result, so the hero and the six boards on that page are the current game by
construction. `make site` there re-renders them before it copies, which is why
nothing here ever needs to know they exist.

### `website/jsonhippo/`: the app, with its page inside it

Json Hippo is a static web app, and `hippoherd.com/jsonhippo/` is where it
runs. It also ships desktop installers, so it is otherwise an ordinary hippo,
modelled like Rest Hippo and Chip Hippo: a generated page, a version on its
card, and downloads from its GitHub Releases through `versions.json`. Two
fields in its entry make that fit:

- `app: "/jsonhippo/"` — the app runs there. Its page leads with a
  **Launch** button that opens it, and lists it under "Where to go next".
- `page: "/jsonhippo/about/"` — the generated page goes there, because
  `/jsonhippo/` is taken. The card, nav, footer, 404 list, sitemap and
  previous/next links all follow it. `build-site.mjs` refuses a `page` that
  lands on the `app`.

Everything in `website/jsonhippo/` **except `about/`** is the app's `dist/`,
copied in by `make site` in
[jfigge/jsonhippo](https://github.com/jfigge/jsonhippo) with `rsync --delete`
that excludes `about/`; do not edit those files here. `about/index.html` is
generated here like any hippo page. The installers are never copied in:
jsonhippo's Release workflow publishes them to its GitHub Releases, and the
daily deploy picks them up like every other hippo's.

`website/duelhippo/` follows the same pattern. Everything in it except
`about/` is the game's web build. That repo's Release workflow commits it here
on every tag, using a token scoped to this repo; `make site` there does the
same by hand. Its installers come from
[jfigge/duelhippo](https://github.com/jfigge/duelhippo)'s own GitHub Releases.

Two more things about its entry:

- `launch: "Play"` changes the Launch button to Play, both on its page and as
  the second button on its card.
- Its repository also builds an iPhone app, which is not being released for
  now, so the page doesn't mention it. A store entry with `soon: true` and no
  `url` is drawn as a greyed-out "Coming soon" badge (`build-site.mjs`), for
  whenever a listing is on its way.

(`webApp: true`, which Json Hippo carried until it had desktop builds, is still
supported for a hippo that is a web page and nothing else.)

### Adding a hippo

1. Add an entry to `HERD` in `content/hippos.mjs`.
2. Add its colour and snout motif to `HIPPOS` in `scripts/make-marks.mjs`.
3. Add its slug to `HERD` in `scripts/build-versions.mjs`.
4. Add it to `HIPPOS` in `website/herd.js` — `desktop: false` for a phone app,
   which is what stops the page offering a desktop installer for it.
5. Add its hostname to `ALLOWED` in `website/preview.js` if it has a site.
6. Give its repository a `CHANGELOG.md` and `scripts/changelog.sh` (below), or
   set `changelog` in its entry to where its history is kept instead.
7. Run the generators.

The nav dropdown, the footer, the sitemap, the 404 page, the previous/next
links and the index grid all come from that list, so none of them needs
touching.

## Changelogs

Every hippo page has a "What's changed" section: each release from 1.0.0 on,
newest first, one line per change (a hippo short of 1.0.0 shows its newest
release; one that has never released says so). The history is the hippo's own,
read from its repository by `scripts/build-changelogs.mjs` on every deploy, so
a release shows up here by the next daily run without a commit here.

Each project writes its history when it releases, in one of two forms:

- **`CHANGELOG.md`**, in most of the herd. A line goes under `## Unreleased` in
  the commit that makes the change, one line per entry. The project's
  `make release VERSION=x.y.z` runs `scripts/changelog.sh release`, which turns
  Unreleased into `## x.y.z — <date>` in the release commit. The script lives
  here and is copied byte for byte into each repository. It rejects an entry
  that wraps onto a second line, an empty Unreleased, or a version that is
  already there.
- **`website/release-notes.json`**, in the hippos with a domain of their own
  (Rest, Chip, Jump, Keep). Their `make release` adds the release from
  `git log` with `build-release-notes.mjs --add`, which also renders the
  domain's `releases.html`. Their "What's changed" links there.

```sh
# Preview changelogs that are not pushed yet, from checkouts on disk
node scripts/build-changelogs.mjs --local .. --local ~/src/go/projects --local ~/src/dart/projects
```

View Hippo's is `electron/CHANGELOG.md`, in this repository (below).

## The desktop app: View Hippo

This repo also builds **View Hippo**, a desktop app: a thin Electron shell
(`electron/`) hosting the herd's viewers, Json Hippo, Yaml Hippo and Mark Hippo, in
one window of tabs. It has no viewer logic of its own. The viewers it hosts
are exactly the ones published here, `website/<viewer>/`, minus their `about/`
pages. A viewer joins the app when its `make site` lands it here, and a viewer
that isn't here yet is simply switched off.
- The design is in `features/viewhippo-app-build-brief.md`.
- A viewer repository gets its side done with the prompt in
  `features/viewhippo-viewer-integration-prompt.md`.

The site is untouched by this: Electron lives in `electron/` with its own
`package.json`, and only the `make` targets below install it.

```sh
make test          # routing and navigation policy (node --test)
make desktop       # run the shell on website/ in place; ARGS=file.json opens one
make debug         # desktop + DevTools, inspector on :9229, hot reload of viewers and shell
make desktop-pack  # unsigned .app for this machine
make dist-mac      # signed, notarized .dmg (RELEASE_ENV=../resthippo/release.env)
make dist-mas      # Mac App Store .pkg (needs electron/packaging/embedded.provisionprofile)
make mas-dev       # sandboxed build to try locally (development.provisionprofile)
make release VERSION=x.y.z  # changelog, version, commit, push: release.yml publishes
```

Releases are `.github/workflows/release.yml`. `make release VERSION=x.y.z`
stamps `electron/CHANGELOG.md`, bumps `version` in `electron/package.json`,
commits "Release vx.y.z" and pushes, which publishes the DMG/Windows/Linux
installers to this repo's GitHub Releases. The Mac App Store package is built alongside once
`vars.MAS_ENABLED` is set. When the release is published, the workflow
redeploys the site. Json Hippo's and Yaml Hippo's pages then offer the new
installers, because `desktopApp` in `content/hippos.mjs` and `RELEASES_FROM`
in `scripts/build-versions.mjs` point both pages at this repo's releases.

## Known TODOs

- **Chip Hippo's Mac App Store link.** It is published there, but the
  repository does not record the listing URL and it cannot be derived from the
  bundle id — only App Store Connect knows the numeric app id. Until it is
  filled into `MAS(...)` in `content/hippos.mjs`, that page prints a sentence
  saying the app is on the store rather than a badge that goes somewhere wrong.
  Rest Hippo's is wired up and is the worked example to copy.
- **Mind Hippo's mark was settled here**, not inherited — it is the one hippo
  with no published mark of its own. Its colour is Go's brand cyan
  (`#00ADD8`), for a project that is pure Go against the standard library, and
  its snout carries a three-node network. It lives in two places that must
  agree: `content/hippos.mjs` (the page) and `scripts/make-marks.mjs` (the
  mark). If `jfigge/mindhippo` ever publishes its own mark, that becomes the
  source and this copies it.

## Deployment

Pushing to `main` builds and publishes to GitHub Pages
(`.github/workflows/deploy-site.yml`). The custom domain comes from
`website/CNAME`; Pages must be set to **Source: GitHub Actions**, which the
workflow's `configure-pages` step enables on its first run.

A scheduled run at 07:15 UTC re-reads every hippo's releases and redeploys, so a
new Rest Hippo version reaches this site without a commit here.

## Licence

GNU GPL v3.0 or later. Copyright &copy; 2026 Jason Figge.
