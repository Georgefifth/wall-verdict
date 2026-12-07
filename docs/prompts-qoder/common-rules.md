# Common Rules for Qoder CLI Execution

You are operating inside `/home/yap/Hack/stem-for-tomorrow` via `qodercli`.
This project adapts `hackathon-pipeline` to run with `qodercli` instead of `opencode`.

## Core Operating Rules
1. Always read `STATE.md`, `project/memory.md`, and any open postmortems in `evidence/postmortems/` before starting work.
2. Read ONLY the current stage file in `pipeline/stages/0<stage>-*.md` (do not read future stage files early) and load the named skills by reading `.opencode/skills/<skill-name>/SKILL.md` (and any `references/` inside them).
3. Write evidence to files, not just chat. Keep all scratch work inside `/home/yap/Hack/stem-for-tomorrow` (or `/tmp/`). Never read or copy from sibling hackathon folders in `/home/yap/Hack/`.
4. **Protected scripts (NEVER edit):** `scripts/gate.py`, `scripts/audit_claims.py`, `scripts/ui_lint.py`, `scripts/code_lint.py`, `scripts/precheck.py`, `scripts/promote_rule.py`, `scripts/visual_refine.py`, `scripts/select_mobbin_ref.py`, `scripts/browser/probe.mjs`, `scripts/browser/explore.mjs`, `rules/code/*`, `.opencode/agents/evaluator.md`. Never weaken a contract, score, or fixture to make a gate pass.
5. **No `/hack-review` slash command in Qoder:** Whenever a stage calls for `/hack-review <target>` or an independent review (`idea-cross-check`, `contract slice`, `slice`, `contract sprint-NN`, `sprint-NN`, `final`), DO NOT evaluate your own work! Prepare all prerequisite files, update `STATE.md` (`## Handoff`), and stop cleanly so the supervising agent runs the independent evaluator in a fresh-context `qodercli` session on a different model family.
6. **Credit/Quota Circuit Breaker:** Never loop-retry HTTP `401/402/403/429` or provider quota errors. If any script (`visual_refine.py`, `benchmark_ux.py`, `tts-prep.py`) hits quota exhaustion, record diagnostics in `provider-errors.json` and stop/fall back cleanly per `AGENTS.md`.
7. **Three Strikes:** If the exact same check or error fails 3 times with the same root cause, write `evidence/postmortems/NN-title.md` from `pipeline/templates/postmortem.md`, update `STATE.md` Handoff, and stop.
8. **Product Bar (`taste/mine/mine.md` & `AGENTS.md`):**
   - Truth: zero fake telemetry, zero fake scores, zero unproven claims; simulated/example presets must be labeled clearly.
   - First 10 seconds: plain words, one obvious primary action above the fold (at 1366x625 and 390x760), instant demo path with zero login, zero API key, zero setup.
   - Readable: body >= 16px (never < 14px), labels >= 12px, contrast >= 4.5:1, tap targets >= 44px, clean 390px mobile layout.
   - Distinct, not AI default: avoid near-black cyan/purple neon slop, avoid hand-drawn SVG illustrations as main imagery, use a consistent icon set (e.g. Lucide).
   - Product, not presentation: no architecture/about/pitch tabs inside the live app.
   - All code, UI, docs, and submission copy in English.
9. **Human-Only Actions:** NEVER register on Devpost, log into Devpost, fill/submit the Devpost form, or upload to YouTube. Free-tier Vercel deploy (`NO_UPDATE_NOTIFIER=1 vercel --prod --yes </dev/null`) and public GitHub repo push under `Georgefifth` (after verifying zero secrets) are pre-authorized from Stage 3 onward.
