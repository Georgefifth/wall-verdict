# Post-mortem 01: npm peer resolver crashes before installing the slice

- stage: 3
- check that kept failing: app dependency installation (`npm install`)
- attempts: 3
- status: resolved
- resolved_by: pinned React 18.3.1 + Vite 5.4.11 + Vitest 2.1.8 + lucide-react 0.469.0 + @fontsource 5.1.0; plain npm install succeeded cleanly.

## What was tried
1. Created the Vite/React/TypeScript/Vitest manifest and ran `npm install`. Failed with `Cannot read properties of null (reading 'edgesOut')`; no lockfile or root node_modules was created.
2. Called the Node 22.22.2 npm CLI explicitly to rule out the environment banner's Node 26 runtime. Same failure. The active shell was already Node 22.22.2 / npm 10.9.7, so this was not a genuinely different runtime.
3. Inspected the stack and peer requirements, replaced the older lucide-react range with the verified current React-19-compatible `^1.88.0`, then ran `npm install`. Same Arborist `#loadPeerSet` crash. Stopped immediately under the project's three-strikes rule. No fourth install attempt, force flag, peer-validation bypass, or cache deletion.

## Best guess at the root cause
npm 10.9.7's Arborist fails while building the peer graph, not while compiling our code. The stack points to `build-ideal-tree.js:1289:38` in `#loadPeerSet`. Resolving caret ranges selected React 19.3.1, Vite 7.3.8, Vitest 4.1.12 and plugin-react 5.2.0. The exact triggering peer is not yet isolated; blaming Lucide was not confirmed by the third attempt. No evidence yet distinguishes an npm bug, stale metadata, or a problematic current optional-peer graph.

## What to try next (a different approach, not the same one again)
In a resumed session, inspect the dependency-resolution tail and isolate the peer graph in a small project-local scratch manifest. Check exact package metadata and use a current npm version through a one-shot command, without changing global configuration or suppressing peer checks. Pin a verified compatible dependency set and produce a lockfile; then ensure ordinary `npm install` works for judges. Do not repeat the same npm 10.9.7 command against the unchanged ranges.

Gate 2 passed before implementation. The frozen slice digest was not edited. MIT LICENSE and a partial scaffold exist; `src/lib/glaser.ts` is an untested draft, not an accuracy claim. `index.html` points to a not-yet-created main.tsx. No UI, material picker, unit tests, local probe, visual critique, competitor benchmark, security scan, or deployment has been completed. `live_url` remains empty. Do not launch independent slice evaluation yet.

The published numeric fixture is now recorded in `evidence/research/material-properties.md` §3: the Physibel PDF page 2 contains a readable spreadsheet image. BRE IP 2/05 Table 2 supplies the two drafted climate tables. The material-source agent and slow AIVC download were stopped when the circuit breaker triggered; any partial source cache is unverified research, not a finished material table.
