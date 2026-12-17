# Hackathon Brief (`BRIEF.md`) — YAUNG NI (ရောင်နီ)

**Event:** APT × UIT Hackathon  
**Theme:** Innovative Digital Solutions for Women Empowerment  
**Tagline:** *Small Moments. Real Skills. New Opportunities.* (`Learn. Prove. Earn.`)

---

## 1. One-Liner Pitch
- **Project Name:** **YAUNG NI (ရောင်နီ)**
- **Problem:** Women with caregiving responsibilities, career gaps, or no formal work history have fragmented time (15–30 min blocks), struggle to prove practical skills without a recent CV, and face suspicious upfront-fee online job scams.
- **Solution:** A **demand-driven micro-learning and evidence-to-employment platform** where employer-defined `skillId`s power 14-day beginner micro-sprints, independent assessments generate an inspectable **Evidence-Based Skill Passport**, and deterministic skill-gap matching + rule/AI risk screening connect women to flexible remote SME micro-jobs (as both applicants and employers).
- **SDG Alignment:** Primary **SDG 5.b** (enabling tech for women), supporting **SDG 5.1, 5.4, 5.5**, and **SDG 8** (decent, transparent work).

---

## 2. The 90-Second "Golden Path" Demo
1. **0–10s — Meet Ma Aye:** Select clearly labelled fictional demo profile (*Ma Aye — 4-year career gap, 60 mins/day in 15-min blocks, smartphone; 2 of 4 skills pre-seeded as completed*).
2. **10–20s — Demand-Driven Roadmap:** View her **SME Online Shop / Social Media Assistant** beginner track showing her remaining 2 skill gaps tied directly to a sample remote job.
3. **20–45s — Practice Lab -> Skill Passport (The "Wow" Moment):** Complete an **Independent Assessment** task (*write a bakery product caption*). Show transparent rubric feedback (e.g., 92/100) and her inspectable **Skill Passport Card** containing her actual submitted work sample.
4. **45–65s — Women Employer Mode + Risk Screening:** Switch to **Employer Mode**. Submit a scammy *"20,000 MMK deposit required"* listing -> **deterministic rule rejects it immediately**. Publish a legitimate women-owned bakery listing -> labeled **"Screening Passed — No Flagged Issue Detected."**
5. **65–85s — Skill-Gap Match & Apply:** Return to Ma Aye -> requirement coverage updates deterministically (50% -> 75%). Preview her Skill Passport with consent and submit a **simulated portfolio-based application**.
6. **85–90s — Close:** Show submitted application status + Phase 2 roadmap (*"YAUNG NI — Every woman deserves a new dawn."*).

---

## 3. Tech Stack
- **Frontend:** Next.js (App Router) + React + Tailwind CSS (mobile-first, bilingual EN/MM)
- **Backend / API:** Next.js Route Handlers (`/api/roadmap`, `/api/evaluate`, `/api/jobs`, `/api/jobs/safety-check`, optional P1 `/api/mentor-voice`)
- **AI / Models:** Gemini API (`gemini-2.5-flash` with structured JSON output; validated ranges & deterministic fallbacks)
- **Storage:** Seeded curated JSON catalog (`skills`, `tasks`, `jobs`) + browser `localStorage` (non-sensitive demo state only; never store real NRC/ID)
- **Deploy Target:** Vercel + tested local fallback mode (`?demo=1`)

---

## 4. Shared Schema & API Contracts (Demand-Driven Core)

### Shared Skill Catalog (`skillId`s — Single Source of Truth)
- `skill-customer-reply`: Product Info & Customer Replies
- `skill-product-caption`: Product Description & Social Media Caption
- `skill-order-recording`: Customer Order Recording
- `skill-sheet-basics`: Basic Order Spreadsheet Management

### User Profile (`ProfileInput`)
```json
{
  "name": "Ma Aye (Demo)",
  "isDemoProfile": true,
  "dailyTotalMinutes": 60,
  "uninterruptedBlockMinutes": 15,
  "device": "smartphone",
  "workModePreference": "remote_flexible",
  "completedSkillIds": ["skill-customer-reply", "skill-order-recording"],
  "language": "en"
}
```

### `POST /api/evaluate` -> Response (Independent Assessment -> Skill Passport Entry)
```json
{
  "skillId": "skill-product-caption",
  "mode": "independent_assessment",
  "score": 92,
  "passed": true,
  "rubric": [
    { "criterion": "Product information accuracy", "score": 28, "max": 30 },
    { "criterion": "Clarity and communication", "score": 23, "max": 25 },
    { "criterion": "Call to action", "score": 18, "max": 20 },
    { "criterion": "Task requirement completion", "score": 23, "max": 25 }
  ],
  "strengths": ["Clear pricing and delivery window", "Warm, natural tone"],
  "improvementTip": "Mention quantity available to encourage faster pre-orders.",
  "evidenceLabel": "AI-assessed practice evidence (not an accredited certificate)",
  "submittedSample": "Freshly baked chocolate cookies, made with care. Six cookies for 5,000 MMK. Pre-order today for tomorrow's delivery.",
  "assessedAt": "2026-12-17"
}
```

### `POST /api/jobs/safety-check` -> Response (Deterministic Rule + AI Contextual Flags)
```json
{
  "decision": "rejected | review_required | screening_passed",
  "deterministicViolations": ["Prohibited upfront/registration fee request detected"],
  "aiContextualFlags": ["Unusual off-platform payment instruction"],
  "statusLabel": "Rejected — Prohibited Upfront Fee",
  "disclaimer": "Automated screening reduces exposure to suspicious listings; it does not guarantee job safety."
}
```

### `GET /api/jobs` -> Response (Remote SME Micro-Jobs with Shared `skillId`s)
```json
[
  {
    "id": "job-01",
    "title": "Part-Time Online Shop & Facebook Page Assistant",
    "employer": "Shwe Padauk Handmade Bakery (Sample)",
    "employerType": "women_owned_sme",
    "verificationLabel": "Sample Verified Women-Owned SME (Demo)",
    "screeningStatus": "screening_passed",
    "screeningLabel": "Screening Passed — No Flagged Issue Detected",
    "schedule": "Remote • 2 hrs/day (flexible blocks)",
    "deviceRequired": "smartphone",
    "statedPay": "150,000 MMK / month (illustrative, ~2 hrs/day)",
    "requiredSkillIds": [
      "skill-product-caption",
      "skill-customer-reply",
      "skill-order-recording",
      "skill-sheet-basics"
    ]
  }
]
```

*(Note: Requirement coverage e.g. `3 / 4 skills = 75%` is computed **deterministically** in code from `completedSkillIds` ∩ `requiredSkillIds`—never invented by an LLM.)*

---

## 5. Scope Lock

### Must-Have (P0 — Demo Breaks Without These)
- [ ] Brief constraint-based onboarding (distinguishing total vs. uninterrupted time) + labelled fictional **Ma Aye** profile
- [ ] One complete curated 14-day beginner track (**SME Online Shop / Social Media Assistant**) mapped to shared `skillId`s
- [ ] Interactive Practice Lab separating **Guided Practice** (mentor hints allowed) vs. **Independent Assessment** (no mentor answer generation)
- [ ] Transparent rubric grading + inspectable **Evidence-Based Skill Passport** (actual work sample + consent preview)
- [ ] Deterministic skill-gap & constraint matching + simulated portfolio-based application
- [ ] **Women Employer Mode:** post a sample remote micro-job + deterministic upfront-fee rejection & AI risk flags
- [ ] Tested local fallback mode (`?demo=1`) + clean bilingual EN/MM mobile-first UI

### Nice-to-Have (P1 — Only After P0 Works End-to-End)
- [ ] Optional **AI Voice Mentor** & voice navigation (Web Speech API with full text & preset fallback)
- [ ] Additional beginner tracks & extra demo personas
- [ ] Expanded progress analytics & translation polish

### Explicitly DO NOT BUILD (P2 / Future Roadmap)
- Real NRC/ID eKYC, authentication, password reset, or sensitive data storage
- In-person caregiving jobs (babysitting/eldercare) before professional safeguarding review
- Payment escrow, real-time chat, admin dashboards, or emergency dispatch services

---

## 6. Stage Fallback & Verification Plan
- **Fallback Mode:** `?demo=1` (and auto-fallback on API timeout > 5s) serves deterministic local responses from the curated catalog; clearly labelled when in demo mode.
- **Pre-Stage Rehearsal Checks:** Test clean browser state, disconnected internet, API failure, dynamic requirement coverage change (50% -> 75%), and upfront-fee rejection within 90 seconds.
