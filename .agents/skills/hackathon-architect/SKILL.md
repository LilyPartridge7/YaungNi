---
name: hackathon-architect
description: >-
  Rapidly scopes a hackathon idea into a winnable 24-48h MVP architecture.
  Use at Hour 0-2 when brainstorming, choosing a tech stack, defining the
  "Golden Path" demo flow, writing BRIEF.md, or cutting scope to fit hackathon
  judging criteria.
---

# Hackathon Architect

Turn a rough idea + hackathon rubric into a lean, demo-first technical spec in under 15 minutes.

## Rules of Engagement
1. **Demo drives architecture.** Start from the 90-second live demo the judges will see, then design only the components required to power it.
2. **Boring, fast stack wins.** Default to whatever ships fastest (e.g., Next.js / Vite + React + Tailwind + lightweight API route or FastAPI + SQLite/JSON/Supabase). Never introduce Docker, microservices, or custom auth unless the rubric explicitly requires them.
3. **Hard "Do Not Build" list.** Explicitly cut settings pages, full RBAC, password resets, admin panels, and complex billing.

## Workflow

### Step 1: Extract Judge Criteria & Core Hook
Ask for (or infer from the user's prompt):
- Hackathon theme / track / sponsor prizes
- Judging weights (Innovation, Technical Depth, UX/Polish, Impact)
- Team size & hours remaining

### Step 2: Define the "Golden Path" (90-Second Demo)
Write the exact 4–6 user actions that happen on stage from cold open to "wow" moment. Every feature must directly serve one of these actions.

### Step 3: Output `BRIEF.md`
Create `BRIEF.md` in the project root containing:
1. **One-liner pitch** (Problem -> Solution -> Why Now)
2. **Golden Path Demo Script** (numbered steps)
3. **Tech Stack** (frontend, backend, AI/APIs, storage, deployment target)
4. **Minimal Data Model & API Contracts** (exact JSON shapes so frontend and backend never block each other)
5. **Must-Have P0 Features** (max 3–4) vs. **Stretch P1** vs. **Do Not Build**
6. **Risk & Fallback Plan** (e.g., "If live API fails on stage, toggle `?demo=true` for cached realistic output")

### Step 4: Quick Sanity Check
Challenge the user on the single biggest technical risk before writing code, and confirm they are ready to hand off to `hackathon-sprint-planner`.
