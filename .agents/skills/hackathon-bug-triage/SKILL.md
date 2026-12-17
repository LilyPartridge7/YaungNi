---
name: hackathon-bug-triage
description: >-
  Fast 5-minute debugging, root-cause isolation, and pre-demo smoke-testing
  for hackathons. Use when something breaks under time pressure, before
  deployment, or during the final pre-stage hardening pass.
---

# Hackathon Bug Triage & Demo Hardening

Fix bugs fast without breaking working features, and bulletproof the app before stepping on stage.

## Triage Rules (Under Time Pressure)
1. **Reproduce first, guess never.** Capture the exact error message, stack trace, HTTP status, or console log before touching code.
2. **Smallest possible fix.** Never refactor working modules during bug triage. Fix the root cause cleanly and move on.
3. **15-Minute Timebox.** If a third-party library or external integration is fighting you for >15 minutes, switch to a simpler workaround or mocked adapter—protect the demo above all else.

## Workflow

### Mode A: Emergency Bug Fix
1. Inspect console logs, network tab / API response, and recent `git diff`.
2. Isolate the exact failing line or contract mismatch (common hackathon culprits: missing `.env`, CORS, mismatched JSON keys, SSR/hydration mismatch, unhandled `null`/`undefined`).
3. Apply the minimal patch and verify the exact reproduction step passes.

### Mode B: Pre-Stage Smoke Test (Run 1–2 Hours Before Judging)
Walk through this checklist and fix every blocker:
- [ ] **Cold start:** App loads cleanly with zero console errors.
- [ ] **Golden Path:** Full 90-second demo flow succeeds end-to-end twice in a row.
- [ ] **Edge cases:** Empty input, slow network, and double-clicking submit don't crash the UI.
- [ ] **Visual polish:** No overflowing text, broken images, or clipped buttons at laptop projector resolution (`1280x720` / `1440x900`).
- [ ] **Demo Mode:** Fallback/cached mode works if Wi-Fi fails.
- [ ] **Clean state:** Reset/seed script restores fresh demo data in one click.
