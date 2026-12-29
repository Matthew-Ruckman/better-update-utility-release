# BUU DONE — completed items by version

Newest first. Started 2026-07-04; versions before 2.2.9 are summarized in
`DESIGN-INDEX.md` and `docs/design/`.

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
