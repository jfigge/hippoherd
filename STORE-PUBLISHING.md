# Publishing ViewHippo to the Mac App Store

ViewHippo ships two ways on macOS:

- **Direct download.** A notarized DMG from GitHub Releases, built by `release.yml` on a version tag.
- **The Mac App Store.** A sandboxed, universal `.pkg`, built by `make dist-mas` and uploaded by hand (or by the `store-mas` job, once it's switched on).

This file is the store route, step by step. Chip Hippo's `STORE-PUBLISHING.md` is the long version, with the history behind each rule.

Bundle ID **`com.hippoherd.viewhippo`** · team **2C564TQ2FY** · category **Developer Tools**

---

## Step 1 — Apple Developer portal, once (developer.apple.com → Certificates, Identifiers & Profiles)

1. **Identifiers → +** → App IDs → App.
   - Description `ViewHippo`, explicit bundle ID `com.hippoherd.viewhippo`.
   - No capabilities need ticking: the sandbox is declared by the entitlements file, not here.
2. **Certificates.** These are the herd's, and they're already in your login keychain (Chip Hippo uses them). Check with:
   ```sh
   security find-identity -v -p codesigning     # "Apple Distribution: Jason Figge (2C564TQ2FY)"
   security find-identity -v                    # also "3rd Party Mac Developer Installer: …" (Mac Installer Distribution)
   ```
   If the installer certificate is missing, create a **Mac Installer Distribution** certificate and double-click it into the keychain.
   For `make mas-dev` you also need an **Apple Development** certificate, and this Mac registered under Devices.
3. **Profiles → +**, twice, both for `com.hippoherd.viewhippo`:
   - **Mac App Store Connect** (distribution), certificate *Apple Distribution*. Save it as `electron/packaging/embedded.provisionprofile`.
   - **macOS App Development**, certificate *Apple Development*, this Mac ticked. Save it as `electron/packaging/development.provisionprofile`.

   Both names are git-ignored. **Never commit them.** If you re-issue a certificate, make the profiles again: a profile names the certificate it was made for.

## Step 2 — App Store Connect record, once (appstoreconnect.apple.com → Apps → + → New App)

- Platform **macOS**, name **ViewHippo** (or "ViewHippo – JSON, YAML & Markdown" if the name is taken), primary language English (U.S.), bundle ID `com.hippoherd.viewhippo`, SKU `viewhippo`.
- **App Information:**
  - Category **Developer Tools**; secondary **Productivity**.
  - Content rights: it contains no third-party content.
- **Pricing and Availability:** Free, all territories.
- **App Privacy:**
  - Privacy policy URL `https://hippoherd.com/privacy.html`.
  - Data collection: **Data Not Collected**. The app makes no network requests; `lockDownSession` cancels every one.
- **Age rating:** answer "None" throughout, which gives **4+**.

## Step 3 — Build and test the sandbox on this Mac (run this FIRST)

```sh
make test
make mas-dev        # → build/electron/dist/mas-dev*/ViewHippo.app
```

Open the built app, then work through every item below. The relaunch steps matter most: they're where the sandbox says no.

- [ ] **File → Open…** a `.json`, a `.yaml` and a `.md`. Each opens in the right viewer, in its own tab.
- [ ] Edit the `.md` and press **⌘S**. It saves in place, and the tab's dot goes away.
- [ ] **Save As…** to `~/Documents/test.md`, then **quit**, relaunch, and **File → Open Recent → test.md**. Then edit and **⌘S**. *This is the security-scoped bookmark. If it fails with "Couldn't save", stop here.*
- [ ] Finder → right-click a `.md` → **Open With → ViewHippo**. It opens, and ⌘S saves.
- [ ] **Read-only:** in Terminal, `chmod a-w ~/Documents/locked.md`, then open it.
  - The tab shows a padlock, the title says "(Read-only)", and MarkHippo shows the preview only.
  - ⌘S asks where to save a copy.
- [ ] **View → Editor and Preview / Text Only / Preview Only** (⌘1/⌘2/⌘3) switch MarkHippo's layout. The buttons in its status bar move the menu's tick too.
- [ ] **File → Convert to YAML** on a JSON document. It opens an untitled YAML tab.
- [ ] MarkHippo **Export → PDF…** and **Print…** both work.
- [ ] MarkHippo **Plugins → Open plugins folder** opens a folder inside the app's container.
- [ ] **Help → ViewHippo Support…** opens a mail to hippoherd@gmail.com. *App Review guideline 1.5 wants a contact route in the app.*
- [ ] The window appears every time, including a cold launch with no file. *Chip Hippo was rejected under 2.1(a) for a window that never showed.*

## Step 4 — Build the store package

```sh
make dist-mas       # → build/electron/dist/mas-universal/ViewHippo-1.0.0-universal.pkg
```

Check it before uploading:

```sh
APP=$(ls -d build/electron/dist/mas-universal/ViewHippo.app)
codesign -dvvv "$APP" 2>&1 | grep -E "Authority=Apple Distribution|TeamIdentifier"
codesign -d --entitlements - --xml "$APP" | plutil -p -    # app-sandbox, user-selected.read-write, bookmarks.app-scope, allow-jit
lipo -archs "$APP/Contents/MacOS/ViewHippo"                # x86_64 arm64
pkgutil --check-signature build/electron/dist/mas-universal/*.pkg
```

## Step 5 — Upload

```sh
make mas-upload     # altool, with the herd's App Store Connect API key (~/.appstoreconnect/private_keys)
```

Or drag the `.pkg` into **Transporter** (free on the Mac App Store).

The build appears under the app's **TestFlight** tab after 10–30 minutes of processing, and Apple emails you if it's rejected.

**A second upload of the same version needs a new build number.** The build number is `CFBundleVersion`, and it can have **at most three parts**:

```sh
make dist-mas MAS_BUILD_VERSION=1.0.1      # still version 1.0.0; build number 1.0.1
```

Don't bump `electron/package.json`'s version to get past this. That changes the version string the App Store Connect record was made for.

## Step 6 — The version page, then submit

In App Store Connect → ViewHippo → **macOS App → 1.0 Prepare for Submission**:

1. **Screenshots:** at least one, at 2880×1800, 2560×1600, 1440×900 or 1280×800. Suggested:
   - a JSON document in the tree view;
   - a YAML document with an error pinpointed;
   - a Markdown document in Editor and Preview;
   - the same document in Preview Only.

   Take them in a 1440×900 window with ⌘⇧4, then Space, then click the window.
2. **Promotional text** (optional) and **Description.** Start from ViewHippo's entry in `content/hippos.mjs` (`blurb`, and `features`).
3. **Keywords:** `json,yaml,markdown,viewer,editor,validator,schema,diff,preview,offline`
4. **Support URL** `https://hippoherd.com/viewhippo/` · **Marketing URL** `https://hippoherd.com/`
5. **Build:** + → choose the processed build.
6. **App Review Information:**
   - Sign-in required: **No**.
   - Contact: you.
   - Notes: *"Open any .json, .yaml or .md file with File → Open. No account and no network access are needed."*
7. **Version release:** Manually release (recommended for a first release).
8. **Add for Review → Submit.** Review usually takes 1–3 days.

## Step 7 — Once it is live

- Copy the listing URL. It looks like `https://apps.apple.com/us/app/viewhippo/id<number>?mt=12`.
- Add the store badge in `content/hippos.mjs`. On ViewHippo's entry (and on JsonHippo, YamlHippo and MarkHippo, which offer ViewHippo's downloads), set `stores: [MAS("<url>")]`.
- Then run `node scripts/build-site.mjs` and `make test`, and open a PR.

## Later — let CI do Steps 4–5

Once one manual submission has gone through, turn on the `store-mas` job in `.github/workflows/release.yml`:

1. Add the secrets: `MAS_CSC_LINK`, `MAS_CSC_KEY_PASSWORD`, `MAS_INSTALLER_CSC_LINK`, `MAS_INSTALLER_CSC_KEY_PASSWORD`, `MAS_PROVISIONING_PROFILE_BASE64`. See `release.env.example`.
2. Set the variable `MAS_ENABLED=true`.
3. Once a tagged release has built cleanly, set `STORE_SUBMIT_ENABLED=true` too, so the tag also uploads.
