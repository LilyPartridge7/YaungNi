# Hackathon Project Rules (GEMINI.md)

Drop this file into the root of your hackathon repository. Antigravity automatically loads it to keep every coding turn fast, focused, and demo-safe.

## Core Directives
1. **Optimize for the live demo.** Every change should move the "Golden Path" demo forward. Flag scope creep immediately.
2. **Ship vertical slices.** Build thin end-to-end flows first (UI -> API -> AI/DB -> rendered UI) before polishing secondary pages.
3. **Keep it simple and flat.** Avoid premature abstractions, unnecessary dependencies, microservices, or custom auth unless explicitly requested.
4. **Always protect the demo:**
   - Every async call must have visible `loading`, `error`, and `empty` states.
   - Include 1-click sample presets for any form or AI input so nothing has to be typed live on stage.
   - Maintain a `?demo=1` / fallback mode for external APIs in case venue Wi-Fi drops.
5. **Verify before moving on.** After meaningful code edits, run the typecheck/build or test the endpoint directly—never leave a broken build behind.
6. **Respect `BRIEF.md` and `PLAN.md`.** If they exist in the repo root, treat them as the source of truth for scope, API contracts, and the "Do Not Build" list.
