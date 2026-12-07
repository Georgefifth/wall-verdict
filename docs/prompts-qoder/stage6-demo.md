Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/rubric.md`, `project/claims.md`, `design/tokens.css`, and `pipeline/stages/06-demo.md`.
Load skills by reading:
- `.opencode/skills/demo-video/SKILL.md`
- `/home/yap/tools/demo-recorder/kit/SKILL.md` (if present; check `/home/yap/tools/demo-recorder/`).

Execute **Stage 6 (Demo Video — 2–5 min competition rule -> target 135–165s)**:
CRITICAL GOTCHAS:
- NEVER run `npm install` or `npm ci` inside `/home/yap/tools/demo-recorder/`!
- Symlink shared Remotion 4 dependencies:
  `mkdir -p demo/remotion && ln -sfn /home/yap/tools/demo-recorder/node_modules demo/remotion/node_modules`
- Always `source ~/.config/hackathon-env.sh` before running `tts-prep.py`. Never loop-retry HTTP 401/402/403/429.
- Competition rule requires a **2–5 minute** video (`120s–300s`). Target **135–165 seconds** (2m15s–2m45s) so it safely exceeds 120s without padding!

Steps:
1. Write `demo/storyboard.md` from `pipeline/templates/storyboard.md`:
   - >= 5 timed rows (`| start | end | live/slide/title | ...`), total 135–165s (`<= 300s`), >= 50% `live` footage, first `live` beat starting `<= 45s`, no long opening title card (`<= 6s` if title, or open with problem visual/photo).
   - 3-act flow: Act 1 concrete human STEM problem (fetch real licensed photo via `/home/yap/tools/demo-recorder/kit/fetch-photo.py` + `attribution.json`, or domain-native hook), Act 2 live product walkthrough (wide framing, no clipped controls, showing instant demo + real custom user input + verifiable STEM outputs + live URL), Act 3 truthful architecture & measured proof from `project/claims.md` + callback closing with live URL & repo URL.
   - Every spoken number/claim MUST exist in `project/claims.md`.
2. Write CommonJS `demo/scenes.cjs` (shared session, wide framing, waitFor, no clipped UI) and run:
   - `node /home/yap/tools/demo-recorder/record-demo.js demo/scenes.cjs --check`
   - `node /home/yap/tools/demo-recorder/record-demo.js demo/scenes.cjs --dry --out demo/capture`
   Verify `demo/capture/timestamps.json` has real `.webm` files with zero errors.
3. Prepare narration & retimed clips:
   - Write `demo/beats.json`, run `source ~/.config/hackathon-env.sh && python3 /home/yap/tools/demo-recorder/kit/tts-prep.py --beats demo/beats.json --out-dir public/audio --on-exhausted pause` (falls back `vultr -> alibaba -> edge-tts`; if exit 42, surface `public/audio/provider-errors.json` and stop).
   - Run `node /home/yap/tools/demo-recorder/kit/retime-clips.mjs ...`
4. Assemble in Remotion using `/home/yap/tools/demo-recorder/kit/remotion` primitives + `design/tokens.css` palette (`<ThemeRoot>`) and render `submission/assets/demo.mp4` (`1920x1080`, H.264, AAC, 120s–300s).
5. Run L1 verification (max 2 attempts):
   `node /home/yap/tools/demo-recorder/kit/verify-demo.mjs --video submission/assets/demo.mp4 --out-dir evidence/demo-verify --voice-only public/audio/voice-only.m4a --timeline timeline.json --srt captions.en.srt --attempt 1 --max-attempts 2`
6. Run `python3 scripts/gate.py 6` until exit `10` (human demo approval). Update `STATE.md` Handoff and stop cleanly for supervisor inspection.
