---
name: hackathon-ai-integrator
description: >-
  Fast, reliable AI feature integration for hackathons—structured JSON outputs,
  multimodal inputs, streaming responses, tool calling, latency masking, and
  stage-safe fallback caching. Use when wiring Gemini or other LLM/AI APIs
  into a hackathon app.
---

# Hackathon AI Integrator

Make AI features look fast, deterministic, and impressive during a live judge demo.

## Design Rules for Stage-Proof AI
1. **Structured outputs by default.** Whenever the UI renders cards, scores, timelines, or tables, enforce a JSON schema on the model response—never regex-parse raw markdown prose.
2. **Mask latency visually.** Judges notice dead air. Stream text tokens when possible, or show multi-step progress indicators ("Analyzing input..." -> "Extracting insights..." -> "Generating plan...") while awaiting responses.
3. **One-click sample presets.** Always add 2–3 pre-filled example buttons in the UI so you never have to type long prompts live on stage.
4. **Fallback cache.** Save one verified golden JSON response per endpoint so `?demo=1` (or an automatic timeout fallback) guarantees the demo never stalls if venue Wi-Fi drops.
5. **Keep prompts in dedicated files.** Put system prompts and schemas in `prompts/` (or `lib/prompts.ts`) so you can tune output quality in seconds without touching UI code.

## Workflow

### Step 1: Specify the AI Contract
Define:
- **Input:** text, image, audio, PDF, or structured state
- **Output schema:** exact JSON fields the UI needs
- **Latency budget:** streaming vs. fast flash model vs. background job

### Step 2: Implement & Isolate
- Create a clean server-side wrapper (never expose API keys in client bundles).
- Add timeout handling (e.g., 15–20s), JSON parsing guardrails, and clear error messages.
- Use fast, current models (e.g., Gemini Flash models for interactive UI latency; Pro models only when deep reasoning is required).

### Step 3: Test with 3 Inputs
Verify the endpoint with:
1. The exact **Golden Path** stage input
2. A **minimal / short** input
3. A **messy / edge-case** input

Confirm the UI renders cleanly for all three.
