# YAUNG NI (ရောင်နီ) — Responsive UI/UX Design Draft

**Sources Unified:** `Yaung-Ni-Studio.html` (Seed -> Water -> Bloom UX), `Yaung-Ni-Preview-Warm.png`, `brand.css`, **NiNi Mascot (6 poses)**, and **Supabase + Gemini AI** backend.

---

## 1. Visual Identity & Low-Text Design Rules
- **Color Palette (`brand.css`):**
  - Canvas Surface: `#FFF8EE` (warm cream ivory)
  - Primary Heading: `#123955` (deep navy — Georgia Serif)
  - Body Copy: `#735744` (warm cocoa — clean system sans)
  - Accent / Link: `#AF400E` (burnt sunrise orange)
  - Primary CTA: `linear-gradient(115deg, #E65A0B, #BB330B)` (pill buttons)
  - Highlight Card: `linear-gradient(120deg, #FFF2CD, #FFDAC0)`
- **Strict Low-Text Rule (Scannable in 2 Seconds):**
  - Screen titles: **2–5 words max** (*"My Garden"*, *"Job offers"*, *"Bloom Book"*).
  - Card subtitles: **1 short line max** (no multi-sentence paragraphs on cards).
  - Status & trust cues: **Compact visual pills** (`Screening Passed`, `3/4 skills`, `15 min`, `Demo`) instead of prose disclaimers.

---

## 2. Core User Journey (From `Yaung-Ni-Studio.html` + Demand-Driven Bridge)

```mermaid
flowchart LR
    A[1. Welcome & Interests<br/>NiNi Wave] --> B[2. Plant a Seed<br/>Pick Time & Device]
    B --> C[3. My Garden<br/>Water 4 Micro-Tasks<br/>NiNi Sprout]
    C --> D[4. Practice & Final Project<br/>NiNi Read -> Celebrate]
    D --> E[5. Bloom Book<br/>Inspectable Skill Passport]
    E --> F[6. Job Offers + Employer Mode<br/>Skill Match & Risk Screening<br/>NiNi Heart]
```

| Screen | NiNi Pose | Key Elements (Minimal Text) | Backend / AI Hook |
| :--- | :---: | :--- | :--- |
| **1. Welcome & Onboarding** | `wave.png` | Sunrise banner, 1-line prompt, time/device chips, 1-click **Ma Aye (Demo)** CTA | `/api/roadmap` |
| **2. Home** | `sprout.png` | Active Seed hero card (*Continue growing →*), 5 circular category icons, 2-col **Latest Creations** | Local + Supabase |
| **3. My Garden (`Grow`)** | `sprout.png` / `celebrate.png` | Visual plant stage (**Seed → Sprout → Bloom**), 4 watering activity cards, **Bloom Book** shortcut | `/api/roadmap` |
| **4. Lesson & Practice Modal** | `read.png` -> `celebrate.png` | 2 tabs: **Guided Practice** (NiNi AI Text Mentor) & **Final Check** (Independent Rubric -> Bloom Book) | `/api/mentor`, `/api/evaluate` -> Supabase `skill_passport_entries` |
| **5. Job Offers (`Jobs`)** | `heart.png` | Search, `All / Remote / Part-time` pills, **+ Post Job (Employer)**, skill coverage chips (`50% → 75%`), 1-tap **Apply** | `/api/jobs`, `/api/jobs/safety-check`, `/api/applications` (Supabase) |
| **6. Profile & Bloom Book** | `heart.png` | Compact profile + **Pause** button, inspectable **Bloom Book** cards, simulated applications | Supabase `applications` |

---

## 3. Responsive Breakpoints (Laptop, Tablet, Mobile)

| Breakpoint | Navigation Pattern | Content Layout |
| :--- | :--- | :--- |
| **Mobile (`< 768px`)** | Sticky top bar (`ရောင်နီ` logo + EN/မြန်မာ) + **floating bottom nav** with center glowing orange `+` (`Grow`) button | Single-column cards, thumb-friendly bottom sheets for Practice Lab & Employer Mode |
| **Tablet (`768px – 1023px`)** | Top navigation bar + compact bottom nav | **2-column grids** for micro-tasks, Latest Creations, Job Offers, and Bloom Book cards |
| **Laptop / Desktop (`≥ 1024px`)** | **Persistent Left Sidebar (`260px`)** with `ရောင်နီ` logo, NiNi buddy card, 5 nav tabs, EN/မြန်မာ & Demo toggle | Full-width breathable workspace (`max-w-5xl`) with **2-to-3 column grids**, side-by-side Garden progress + task list, and centered modals |

---

## 4. Supabase Backend Mapping (`supabase/schema.sql`)
- `public.jobs` — Stores seeded & Women Employer Mode remote micro-jobs with `required_skill_ids` and `screening_status`.
- `public.skill_passport_entries` — Persists Bloom Book work samples, rubric scores, and timestamps.
- `public.applications` — Persists portfolio-based applications with deterministic `coverage_percent`.
- **Safe Fallback:** If `NEXT_PUBLIC_SUPABASE_URL` is not configured yet, the app runs seamlessly on local seeded data with zero errors.
