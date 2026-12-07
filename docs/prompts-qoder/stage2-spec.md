Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/rubric.md`, `project/ideas.md`, and `pipeline/stages/02-spec.md`.
Load skills by reading:
- `.opencode/skills/design-direction/SKILL.md`
- `.opencode/skills/customer-clarity/SKILL.md`

Execute **Stage 2 (Spec, Design Direction, UX Contract, Slice Contract)**:
1. Write `project/spec.md` from `pipeline/templates/spec.md`:
   - Boring, zero-login, client-side deterministic stack (e.g., Vite + React + TypeScript + Vitest + Lucide icons, deployed on Vercel) so judges open a public HTTPS URL with zero API keys and zero setup, and `npm install && npm run dev` works offline/cleanly.
   - Set `processes_user_input` properly in `project/config.json` (`true` if the user inputs/uploads/edits real data or parameters).
   - Fill `## Product value` completely (`Current workflow`, `Representative case`, `Required capabilities`, `Observable payoff`, `Next use or one-off payoff`).
2. Design Direction:
   - Read `taste/mine/mine.md` (and view `taste/mine/*.png` if needed; it already has 3 human references).
   - Run `python3 scripts/benchmark_ux.py history` and apply relevant UX lessons.
   - Run `python3 scripts/pick_direction.py --domain "<product domain words>" --seed stem-for-tomorrow` and choose/adapt one strong direction (never default dark-neon AI slop; prefer crisp light/editorial scientific clarity unless dark is rigorously justified in `## Why dark`).
   - Collect 2–3 real product design references in `design/references/` (screenshots or detailed structured reference notes + URLs).
   - Write `design/direction.md` from `pipeline/templates/direction.md` (>= 5 distinct hex colors, all required sections, explicit desktop 1366x625 and mobile 390x760 first/result visual priority notes).
   - Write `design/tokens.css` matching `direction.md` with all required CSS custom properties (`--bg-canvas`, `--bg-surface`, `--border-subtle`, `--text-primary`, `--text-muted`, `--accent-primary`, `--font-display`, `--font-body`, `--radius-md`, etc.).
   - Run `python3 scripts/ui_lint.py --design-only` until it exits `0`, and record the chosen direction via `python3 scripts/pick_direction.py --record <id>`.
3. Write `design/ux-contract.md` from `pipeline/templates/ux-contract.md` (`Screens`, `First 30 seconds`, `Plain-language glossary`, `States`, `Stranger test`).
4. Write `contracts/slice.md` from `pipeline/templates/contract.md`:
   - Must cover the instant demo, the representative product-use case from `spec.md`, and an error/bad-input path.
   - At least 6 testable Given/When/Then checkboxes (`- [ ] Given ... When ... Then ...`).
5. Update `project/config.json` with `install`, `build`, `test`, `start`, `local_url` (`http://localhost:5173`), `app_dir` (`"."`), `quality_commands` (e.g. `["npx tsc --noEmit"]`), and `processes_user_input`.
6. Write `project/pitch.md` (truthful, provisional claims until tested).
7. Update `STATE.md` Handoff stating that Stage 2 artifacts are ready for the independent `contract slice` review. Do NOT write `evaluation/contract-review-slice.md` yourself — stop cleanly so the supervisor invokes the independent evaluator.
