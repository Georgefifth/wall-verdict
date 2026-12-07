Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/rubric.md`, and `pipeline/stages/01-ideation.md`.
Load skills by reading:
- `.opencode/skills/customer-demand/SKILL.md`
- `.opencode/skills/product-taste/SKILL.md`
- `.opencode/skills/idea-cross-check/SKILL.md`

Execute **Stage 1 (Part A: Evidence-First Discovery — Unranked Dossier)**:
1. Use web search / curl to find real, first-hand STEM community pain points (e.g., Reddit/StackExchange/GitHub issues/educator & engineering forums in Engineering & Infrastructure, Mathematics & Physics, Environmental Science & Sustainability, or Biology & Healthcare) where users struggle with an existing workflow and a fast, browser-native deterministic scientific/engineering tool can provide <10s instant payoff + real user-input analysis without login, paid APIs, or hardware walls.
2. Remember: we want an original, high-craft STEM web application that strongly scores on Innovation (25%), Technical Implementation / scientific accuracy (25%), Real-World Impact (20%), Functionality (20%), and Presentation (10%). Avoid generic LLM chat wrappers, thin dashboard fluff, or hardware-only ideas that cannot run live in a browser.
3. Write `project/ideas.md` from `pipeline/templates/ideas.md` with:
   - `## Search and rejections` citing public URLs for searches and rejected angles.
   - 2 to 3 strong candidate sections `## Idea A: <Name>`, `## Idea B: <Name>`, etc., each with ALL required evidence-first fields (`user`, `problem`, `first-hand evidence` with public URL, `today they`, `best alternative`, `reason to switch`, `try-it moment`, `core flow`, `feasibility`, `rubric fit`, `kill criterion`).
   - Write an unranked dossier first (set `## Recommendation` temporarily to `Decision: pending cross-check` or leave final recommendation until after cross-check; do NOT write `evaluation/idea-cross-check.md` yourself!).
4. Update `STATE.md` Handoff stating that `project/ideas.md` is ready for the independent `idea-cross-check` evaluator on a different model family. Stop here.
