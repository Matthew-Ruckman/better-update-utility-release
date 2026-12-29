# BUU DONE — completed items by version

Newest first. Started 2026-07-04; versions before 2.2.9 are summarized in
`DESIGN-INDEX.md` and `docs/design/`.

## 3.2.13 — 2026-12-29

- **Browser identity centralized + made self-consistent.** The four separate browser-launch
  sites (worker.js, coordinator.js, main.js x2) each had their own copy of the UA + the 3.2.12
  webdriver tweak. Now there is ONE source, `src/engine/browser.js` (`buuBrowserIdentity`),
  consumed exactly like `engine/login.js`: require()'d by the two main-process sites, spliced
  via `${BROWSER_IDENTITY_SRC}` / `/*__BUU_INLINE BROWSER_IDENTITY_SRC__*/` into the pool-worker
  and logout-sweeper templates. All four call `buuBrowserIdentity(browser.version())`.
- **Fixes the self-contradiction WorkWave's Cognito check could see.** The UA no longer
  hard-codes "Chrome/126" while the client hints said Chromium 147. The identity now derives
  the major version from the REAL bundled Chromium at runtime (so it never drifts on a Chromium
  upgrade) and makes UA, Sec-CH-UA headers, navigator.userAgentData and navigator.webdriver all
  agree as one ordinary Chrome. Verified in BUU's Chromium: UA major == brand major, no
  "Headless" token, webdriver=false. Keeps the real-Chrome UA that fixed Fieldwork's 403.
- Validator `_validate-pool-worker.js` taught the new marker (it keeps its own marker map — on
  the backlog to de-duplicate). Still WorkWave-authorized (Joe, CSM; email on file). May still
  be insufficient if Cognito scores other signals — verify a real login.

## 3.2.12 — 2026-12-29

- **WorkWave-authorized automation-check bypass.** PestPac's WorkWave ID sign-in (Amazon
  Cognito adaptive auth) was rejecting BUU's logins as automated. WorkWave (Joe, CSM) OK'd
  bypassing the check for this account and is adding a note to the account. Every browser
  context now sets `navigator.webdriver = false` via addInitScript (confirmed: flips true->false
  in BUU's Chromium). Applied in all four browser-launch sites (worker.js, coordinator.js,
  main.js x2). NOTE: Cognito fingerprints more than this flag (sec-ch-ua still says Chromium
  147 vs the Chrome 126 UA), so this may not be sufficient on its own — verify a real login.

## 3.2.11 — 2026-12-29

- **Updater test release.** No functional change; first real run of the 3.2.10 updater
  (progress window, reopen guard, `/S --buu-quiet`).

## 3.2.10 — 2026-12-29

- **The update no longer looks dead while it installs.** 3.2.8 -> 3.2.9 installed correctly
  (helper started, installer exit 0, BUU relaunched 44s after it closed), but those 44s had
  nothing on screen, so BUU was reopened by hand: the old version came up and offered the same
  update again ("same deal"). Now:
  - The update helper shows a small always-on-top "Updating BUU..." window from before BUU
    closes until BUU's window is back. It runs on its own thread, because Start-Process blocks
    while Defender scans a never-seen exe (measured 11-21s) and would freeze it otherwise.
    Falls back to a non-silent install if the window can't be created.
  - BUU quits only once that window is up (marker file, 6s cap) and shows a full-window
    "Installing update..." message in the meantime.
  - Opening BUU by hand mid-install shows "BUU is installing an update" and exits (marker +
    live helper PID; fails open, 5 min cap) instead of starting the old version.
  - The installer ignores a bare `/S` (shows its progress window, starts BUU at the end) unless
    `--buu-quiet` is also passed. This is what makes the 3.2.8/3.2.9 -> 3.2.10 hop visible;
    the 3.2.10+ helper passes `/S --buu-quiet` under its own window.
  - Tested off-screen against stand-in exes: normal, no-window fallback, window-thread failure,
    installer failure; guard and notice logic unit-tested. Not yet run as a real update.

## 3.2.9 — 2026-12-29

- **Updater test release.** No functional change; exists to prove the 3.2.8 in-app update
  path end to end (prompt -> download -> silent per-user install -> relaunch, no admin).

## 3.2.8 — 2026-12-29

- **No admin needed to install or update.** Matthew's account is a standard user (not in
  Administrators), so the per-machine installer demanded admin credentials on every install
  and the in-app update could never complete. Installer is now per-user (`perMachine:false`)
  but still pinned to C:\BUU (customInit), which grants Authenticated Users Modify on the
  folder and every file (verified: all 890 files writable). The update helper runs the
  installer silently (`/S`) without `-Verb RunAs`. The old HKLM Add/Remove Programs entry
  (3.2.5, per-machine) stays behind as a cosmetic leftover; the per-user installer doesn't
  read it, so it never tries to run the old admin uninstaller.

## 3.2.7 — 2026-12-29

- **In-app update actually installs.** Since 3.2.1 the updater spawned its PowerShell helper
  with `detached:true`; on Windows that child exits before running a line (non-detached dies
  with BUU), so every in-app update downloaded, quit and installed nothing (update.log:
  "helper launched OK", never "helper: started"). Now a short launcher uses Start-Process to
  create the helper as an independent process and BUU waits for its confirmation. Verified on
  the main rig: helper runs and survives the parent exiting.
- **Update check survives the firewall.** It resets the first ~3-4 connections to a cold host;
  the check now does up to 6 rounds with growing waits and falls back to api.github.com each
  round. Sends a User-Agent. Version URL points at Matthew-Ruckman (account renamed).

## 3.2.6 — 2026-12-29

- **PestPac login moved to WorkWave ID.** After the company key, PestPac (v2026.345) now
  redirects to id.workwave.com (email + password + "Sign in"). Login handles the WorkWave
  form, the "already remembered" skip straight into the app, and keeps the old PestPac
  username form as a fallback. Success check unchanged (AutoLogin link, confirmed present).
  id.workwave.com counts as a login screen for re-login and logout proof. Profile username
  must now be the WorkWave email (clear error if not). Logout unchanged (confirmed: Mode=Logout
  returns to the company-key page and frees the license).
- **BUG-1 fixed:** the Run screen never sent Re-auth interval or Retry count, so every run
  used re-auth 0 (proactive re-login off) and retry 2. Both are now sent.

## 2.2.9 — 2026-07-04

- **If-click step** (first slice of IF logic, C6/item 40): conditional click — polls for an
  element up to a configurable presence window (default 1s); present → click, absent →
  continue, no error. Branch taken (`clicked` / `not present`) recorded per row in the step
  trail and fieldsWritten. Plain-selector targeting only.
- **Repo made self-buildable**: `build/installer.nsh` (recreated minimal: taskkill lingering
  BUU processes on install/uninstall — partial mitigation for KB1) and the pool-worker +
  html-js validators force-added past the blanket gitignore rules. Chromium recoverable from
  any installed copy. First release ever shipped from a machine other than bigma.

## 2.2.8 and earlier

See `DESIGN-INDEX.md` (2.x history) and `docs/KNOWN-BUGS.md` FIXED section.
