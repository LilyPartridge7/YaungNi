# YAUNG NI (ရောင်နီ) — APT × UIT Hackathon Prototype

> **Small Moments. Real Skills. New Opportunities.**  
> *Every woman deserves a new dawn.*

**YAUNG NI** is a life-aware, demand-driven micro-learning and **Evidence-Based Skill Passport** web app built for the **APT × UIT Hackathon (Innovative Digital Solutions for Women Empowerment)**.

---

## Core Features (Working Prototype)
1. **Life-Constraint Onboarding:** Collects total daily minutes, uninterrupted time blocks (15–30 min), and device—no CV required—with a 1-click labelled **Ma Aye (Demo)** persona.
2. **Demand-Driven 14-Day Beginner Track (`My Garden`):** Maps curated micro-tasks directly to employer `skillId`s (`SME Online Shop & Social Media Assistant`), guided by mascot **NiNi**.
3. **Practice Lab & Evidence-Based Skill Passport (`Bloom Book`):**
   - **Guided Practice:** NiNi AI Text Mentor (`/api/mentor`) gives coaching hints without writing the final answer. *(Burmese AI Voice Mentor is reserved as an optional P1 enhancement.)*
   - **Independent Assessment:** Transparent 4-criterion rubric grading (`/api/evaluate`) generates an inspectable **Skill Passport Card** displaying the learner's actual work sample.
4. **Dual-Role Remote SME Job Marketplace & Risk Screening:**
   - **Deterministic Skill-Gap Matching:** Live requirement coverage (e.g., `2/4 = 50%` -> `3/4 = 75%`) with consent-based portfolio preview.
   - **Women Employer Mode + Rule/AI Risk Screener (`/api/jobs/safety-check`):** Deterministic rules block upfront/deposit fees immediately; Gemini adds contextual risk flags.
5. **Bilingual EN / မြန်မာ UI + Stage-Safe Fallback (`?demo=1`):** Works live with `GEMINI_API_KEY` or seamlessly in Demo Fallback mode without Wi-Fi/API keys.

---

## Setup Supabase Backend (Optional — Works in Local Seed Fallback Too)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of [`supabase/schema.sql`](supabase/schema.sql) to create `creations`, `jobs`, `skill_passport_entries`, and `applications` with locked-down RLS policies.
3. Copy your **Project URL**, **Anon Key**, and server-only **Service Role Key** from **Project Settings -> API** into `.env.local` (and into Vercel Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never prefix with `NEXT_PUBLIC_`)*

## Honest Prototype Scope & Disclaimers
- **Skill Passport:** Practice evidence assessed by AI against a published rubric (not an accredited certificate). Offline / fallback mode uses a rule-based estimate and labels it accordingly.
- **Employer Screening:** Automated rules + AI screening reduces exposure to suspicious listings; it does not guarantee job safety.
- **Demo Labels & Applications:** Women-owned / verified SME labels are demo labels, and job applications are simulated (no real employer is contacted).
- **Optional Community Sign-In:** Core learning, Skill Passport practice, and job browsing require no account. Optional email sign-in via Supabase is only used if a user chooses to publish Community posts. Real NRC/ID data is never collected.

## Run Locally
```bash
npm install
cp .env.example .env.local
# (Optional) Add GEMINI_API_KEY and Supabase keys in .env.local
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (or `http://localhost:3000/?demo=1` for guaranteed stage fallback).

---

## Upload to GitHub & Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "feat: YAUNG NI hackathon prototype with NiNi mascot and AI tools"
git branch -M main
git remote add origin https://github.com/<your-username>/yaung-ni.git
git push -u origin main
```

### 2. Deploy on Vercel (1-Click)
1. Go to [vercel.com/new](https://vercel.com/new) and import your `yaung-ni` GitHub repository.
2. Framework Preset is auto-detected as **Next.js**.
3. *(Optional)* Under **Environment Variables**, add `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey). (Even without it, the app runs smoothly in Demo Fallback mode.)
4. Click **Deploy** — your live HTTPS demo URL will be ready in ~60 seconds!
