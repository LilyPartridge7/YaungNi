---
name: hackathon-sprint-planner
description: >-
  Breaks a hackathon BRIEF.md or MVP spec into a time-boxed, checkpoint-driven
  sprint plan with vertical slices, parallelizable tracks for teammates or
  subagents, and a hard feature-freeze cutoff. Use when planning hackathon
  milestones, splitting work, or re-scoping mid-hackathon when behind schedule.
---

# Hackathon Sprint Planner

Convert `BRIEF.md` into an execution plan that guarantees a working, deployable demo well before submission.

## Core Principles
- **Vertical slices over horizontal layers.** Build one thin end-to-end flow first (UI -> API -> AI/DB -> rendered result), then expand. Never spend 6 hours on a backend with no UI or vice versa.
- **Deploy early (Hour 4–6).** Catch env var, CORS, and build issues while you still have energy.
- **Hard Feature Freeze.** Stop adding new features 3–4 hours before deadline; reserve the final window for polish, demo data, backup video, and pitch.

## Workflow

### Step 1: Read Project Context
Read `BRIEF.md` (or ask for the remaining hours, team size, and current progress).

### Step 2: Generate `PLAN.md`
Produce a concise `PLAN.md` with:
1. **Milestone Checkpoints** (adjusted to remaining hours):
   - **Checkpoint 1 (Scaffold & Skeleton):** Repo, styling, routing, mock data, first deploy.
   - **Checkpoint 2 (Golden Path End-to-End):** Core input -> processing/AI -> output working live.
   - **Checkpoint 3 (Wow Factor & Polish):** Secondary feature, animations, empty/loading states, Demo Mode toggle.
   - **Checkpoint 4 (Feature Freeze & Pitch):** Bug triage, seed data, Devpost README, pitch deck, 60s backup screen recording.
2. **Task Checklist (Vertical Slices):**
   - Each task must be 30–90 minutes, independently testable, and have a clear "Done when..." check.
   - Tag tasks that can run **in parallel** (for teammates or Antigravity subagents / `/teamwork`).
3. **Cut List (Emergency Triage):**
   - Pre-decide what gets cut first if you fall 2 hours behind schedule.

### Step 3: Mid-Hackathon Re-Plan Mode
If invoked mid-hackathon when behind schedule:
1. Audit what already works right now.
2. Ruthlessly drop all unfinished P1 features.
3. Produce a 3-step recovery plan to lock in a rock-solid demo.
