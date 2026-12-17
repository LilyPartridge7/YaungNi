---
name: hackathon-rapid-coder
description: >-
  High-velocity full-stack coding workflow tailored for hackathons. Use when
  scaffolding apps, implementing MVP features fast, wiring frontend to backend
  APIs, or building clean vertical slices without over-engineering.
---

# Hackathon Rapid Coder

Ship clean, working features fast while keeping the codebase demo-safe and easy to debug at 3 AM.

## Coding Standards for Hackathon Speed
1. **Mock-first, swap-in-real.** Define shared TypeScript interfaces / JSON contracts first. Render the UI immediately with realistic seeded mock data, then wire the live endpoint.
2. **Keep files flat and obvious.** Avoid premature abstractions, factory patterns, or deep folder trees. Co-locate page, components, and helpers when small.
3. **Zero silent failures.** Every API call must surface a clear UI state (`loading`, `error` with retry, `empty`, `success`) and log structured errors to the console.
4. **Never hardcode secrets.** Use `.env.local` / `.env` and keep a `.env.example` updated so teammates and deployment platforms don't break.
5. **Demo Mode built in.** Support a lightweight `DEMO_MODE` toggle (e.g., `?demo=1` or a subtle footer button) that loads pre-baked realistic data if Wi-Fi or an external API hiccups.

## Workflow

### Step 1: Confirm the Slice
Identify the exact vertical slice from `PLAN.md` or the user's request, and check existing files before creating duplicates.

### Step 2: Implement Cleanly
- Write the API route / handler with input validation and sensible defaults.
- Build the UI component with crisp visual hierarchy (clear headings, high contrast, responsive layout, realistic sample inputs—never "Lorem ipsum").
- Wire state, loading feedback, and error handling.

### Step 3: Verify Immediately
- Run the build / typecheck / linter (or start the dev server and test the endpoint) right after editing.
- Fix any compile, runtime, or CORS errors before moving to the next slice.
- Remind the user to `git commit` after every working milestone so you can always roll back to a demoable state.
