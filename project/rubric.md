# Rubric: STEM for Tomorrow 2026

Source pages are in `project/devpost/`. Quoted text below is verbatim from those pages. Nothing here is paraphrased into something easier than the rule says.

## Hackathon

- **Name:** STEM for Tomorrow 2026 — tagline "Build Today. Engineer Tomorrow."
- **URL:** https://stem-for-tomorrow.devpost.com/
- **Organiser / host:** Run on Devpost; the hackathon's own tag on the page is `GlobalInnovationLeague`. No individual sponsor is named in "Hackathon Sponsors"; the only named sponsor is `.XYZ` (domain giveaway).
- **Theme, one sentence:** Students build an original project that "addresses a real-world problem, demonstrates a scientific or engineering concept, or introduces an innovative technological solution" in any STEM discipline.
- **Format:** Online, Public, tagged "Beginner Friendly", "Social Good", "AR/VR". 202 participants listed on the page. Free to enter.
- **Prize pool:** "$ 100 + in prizes" — $50 / $30 / $20 cash for the top three, plus four $0-cash special awards ("+ other prizes") and the .XYZ domain giveaway.
- **Judges listed:** Ivan Ly, Srivalli Kannappan, Anshul Sharma, Aarav Bedi. No roles or affiliations are published on the page.

## Deadline and time budget

- **Devpost deadline field (page header, twice):** "Deadline: Dec 19, 2026 @ 12:00am PST".
- **Rules prose (three places):** "Submission Deadline: December 18, 2026, at 11:59 PM PST." and "All projects must be submitted through Devpost before December 18, 2026, at 11:59 PM PST." and "All submissions must be completed by December 18, 2026, at 11:59 PM PST."
- These are the same instant: Dec 19 00:00 PST = Dec 18 24:00 PST. The page schedule confirms it ("December 19 at 3:00am EST to deadline" = Dec 19 00:00 PST). **We treat 2026-12-18T23:59:00-08:00 as the hard deadline** and write it into `project/config.json` as `deadline_iso`.
- **Today:** 2026-12-07 → **11 days left**.
- **Feature freeze (deadline − 3 days): 2026-12-15.** No new capability after this date; fixes only.
- **Video recording day (deadline − 2 days): 2026-12-16.** Recording, narration and upload happen here.
- **Human submission on Devpost: 2026-12-17**, one full day of slack before the deadline. Slack exists because the rules say "Late or incomplete submissions may be disqualified" — we do not plan to test that.
- Budget check: 11 calendar days for stages 1–7 (idea → evidence → build → polish → video → submission pack). That is above the 4-day floor, so no forced scope cut, but it is tight enough that the Stage 1 idea must be a single narrow slice with real computation, not a platform.

## Eligibility

Verbatim from the pages:

- "The hackathon is open to students worldwide, subject to applicable laws and Devpost's eligibility requirements."
- Who may enter, from the sidebar: "Above legal age of majority in country of residence", "Students only", "Companies/professional organizations excluded from participation".
- Countries: "All countries/territories, excluding standard exceptions" — Devpost's standard exception list is the sanctioned-territory list (Cuba, Iran, North Korea, Syria, Crimea region, and equivalents). This is a Devpost-wide rule, not a hackathon-specific one.
- "Participation is free."
- "Participants may compete individually or in teams of up to four members." — **team size cap: 4.**
- "Participants must obtain parental or guardian permission when required."
- "Each participant may compete on only one team and submit one project." — one project per person, total.
- New-project rule and its cutoff: "Meaningful original development must occur during the official hackathon period." and "Previously completed projects may not be submitted as entirely new work." The official period is not given an explicit start date on either page; the operative cutoff is the submission deadline, so **everything we claim as our hackathon work must be committed with dates inside this window, and any pre-existing code must be declared in Acknowledgments.**
- "Open-source libraries, frameworks, APIs, and AI-assisted development tools are permitted when properly disclosed and licensed."
- "Participants must have permission to use all submitted materials."

**The human has confirmed eligibility** (`human_confirmed_eligible: yes` in `STATE.md`, pre-confirmed by the owner). The four points that confirmation covers: student status, above the age of majority in the country of residence, not entering as a company/professional organisation, and residence outside Devpost's excluded territories.

## Tracks

Six competition tracks are listed in "Competition Tracks". No prize is attached to a track itself; the four special awards below are the closest thing to per-track prizes, and any project may be considered for them.

| Track | One-line definition (from the page) | Prize attached |
|---|---|---|
| Engineering & Infrastructure | "Robotics, transportation, aerospace, civil engineering, and mechanical systems." | Engineering Innovation Award ($0 cash + other prizes) |
| Computer Science & Artificial Intelligence | "Software development, machine learning, automation, and emerging technologies." | Technology & AI Innovation Award ($0 cash + other prizes) |
| Biology & Healthcare | "Healthcare technology, biological simulations, accessibility, and public health." | Social Impact Award ($0 cash + other prizes) |
| Environmental Science & Sustainability | "Renewable energy, climate solutions, conservation, and sustainable development." | Social Impact Award ($0 cash + other prizes) |
| Mathematics & Physics | "Computational modeling, mathematical visualization, simulations, and optimization." | Excellence in Science & Mathematics ($0 cash + other prizes) |
| Open Innovation | "Any original STEM-related project that addresses a meaningful problem." | Grand Prize / 2nd / 3rd ($50 / $30 / $20 cash) |

## Judging criteria

Published weights and the question each criterion tells judges to ask, verbatim from the "Judging Criteria" section:

| # | Criterion | Weight | The question judges are told to ask |
|---|---|---|---|
| 1 | Innovation & Creativity | **25%** | "Does the solution introduce a new idea or meaningfully improve an existing approach?" |
| 2 | Technical Implementation | **25%** | "Evaluates the technical quality, scientific accuracy, engineering methodology, complexity, and effective application of STEM principles." |
| 3 | Real-World Impact | **20%** | "Evaluates the significance of the problem being addressed, the practical value of the proposed solution, and its potential to positively impact individuals, communities, industries, or the environment." |
| 4 | Functionality & Execution | **20%** | "Evaluates how effectively the project accomplishes its intended purpose through demonstrated functionality, testing, reliability, feasibility, and overall completeness." |
| 5 | Presentation & Documentation | **10%** | "Evaluates the clarity, organization, and professionalism of the project submission, including its description, demonstration video, technical documentation, and explanation of results." |

Reading of the weights, which drives the build:

- **50% of the score (Innovation + Technical Implementation) rewards a real STEM idea implemented with "scientific accuracy".** A wrapper around a model API with no computation behind it is weak on criterion 2 by its own wording.
- **40% (Impact + Functionality) rewards a working demo against a significant problem.** A clever idea that does not run is worth less than a plain idea that demonstrably works and is tested.
- **10% is documentation** — cheap to take, and it is the exact section that also holds the Acknowledgments disclosure requirement.
- The overview repeats the same five axes: "Projects will be evaluated based on innovation, technical implementation, potential impact, presentation, and relevance to STEM."

## Required artifacts

Everything the submission must contain, from "What to Submit" (all seven bullets are mandatory: "All participants must submit the following through Devpost"):

- **Project Title** — "A clear and original name for your project."
- **Project Description** — "Explain the problem, your proposed solution, and its intended impact."
- **Technical Implementation** — "Describe how your project works and the technologies used to build it."
- **Project Demonstration** — "Provide screenshots, a working prototype, or a live demonstration." (Either/or, so a live URL plus screenshots is the strongest read of it.)
- **Source Code or Project Files** — "Include a GitHub repository or another accessible link containing the relevant project materials." Public repo strongly implied by "accessible link"; the rules page does not name a licence, but "Open-source libraries, frameworks, APIs... are permitted when properly disclosed **and licensed**" and "Participants must have permission to use all submitted materials" mean every dependency needs a licence, and our pipeline requires a `LICENSE` file at the repo root (`project/config.json` → `required_paths: ["LICENSE"]`).
- **Demo Video** — "A 2–5 minute video demonstrating your project and explaining its functionality."
- **Acknowledgments** — "Disclose any external resources, pre-existing code, APIs, or artificial intelligence tools used."
- Plus the standing condition: "Projects must contain meaningful original work completed during the hackathon period."

Not required by the rules, but required by our own pipeline so the gates can prove it: running `probe.mjs` against a live URL, `project/claims.md` backing every public number, and the evidence files under `evidence/`.

## Sponsor requirements

**None that affect the build.** The rules place no obligation on any sponsor product:

- "Participants may use any programming language, framework, software, or appropriately licensed development tool."
- The "Hackathon Sponsors" section is empty apart from `.XYZ`, whose only mechanism is the free-domain giveaway below. There is no "show how you used X" write-up requested by any sponsor.
- Therefore `project/config.json` → `sponsor_tech: []`, and no sponsor logo, badge or SDK is needed in the product.
- The sidebar tags `AR/VR` without any accompanying AR/VR requirement or prize; treat it as a discovery tag, not a mandate.

## Video requirements

- **Length: "A 2–5 minute video"** → hard range **120s–300s**. `project/config.json` → `video_max_seconds: 300`, and the Stage 6 gate must also reject anything under 120s.
- **Content: "demonstrating your project and explaining its functionality."** It must show the product actually running and narrate what it does — not a slide deck, not an architecture tour. Per `AGENTS.md` rule 6, the product itself stays in the app; the diagram-heavy explanation belongs here in the video.
- **Where it is submitted:** the rules page does not name a required host. Devpost's standard project form takes a YouTube/Vimeo URL or an uploaded file; the human handles the upload (human-only action, see `AGENTS.md`).
- **Music / trademark rules:** none stated in either page. Devpost's general terms and the Code of Conduct ("plagiarism, cheating... prohibited") still apply, so no unlicensed music and no unlicensed brand assets. Safest: no music, or a clearly licensed/free track, and our own screen capture only.
- **Deadline for the video:** recorded by 2026-12-16 (deadline − 2 days), leaving a day for re-records.

## Disqualifiers

Every sentence on the two pages that says ineligible, disqualified, or would stop a project being judged:

- "Late or incomplete submissions may be disqualified." — both halves matter: submit on time **and** fill all seven required fields.
- "Organizers reserve the right to disqualify submissions that violate competition rules, contain plagiarized material, or misrepresent the work completed by participants." — **misrepresentation is the catch-all that the AI-disclosure rule feeds into.** Any claim in the Devpost text, README or video that is not true of the repo falls here.
- "Previously completed projects may not be submitted as entirely new work."
- "Open-source libraries, frameworks, APIs, and AI-assisted development tools are permitted when properly disclosed and licensed." — the converse is the disqualifier: **undisclosed AI tooling, undisclosed pre-existing code, or an unlicensed dependency is not permitted.** Our build uses AI coding agents, so the Acknowledgments field must name them and what they did.
- "Participants must have permission to use all submitted materials." — no scraped imagery, no proprietary dataset, no unlicensed font or icon set in the public repo.
- "Each participant may compete on only one team and submit one project."
- Code of Conduct: "Harassment, discrimination, plagiarism, cheating, and other forms of misconduct are prohibited."
- Eligibility is itself a gate: "Students only" and "Companies/professional organizations excluded from participation" — a non-student entrant or an entry made on behalf of an employer is outside the competition.
- Unwritten risk from `AGENTS.md` rule 7, aligned with the misrepresentation clause: anything we cannot demonstrate on camera is cut from the copy entirely rather than described optimistically.

## Bonus / side prizes

- **.XYZ Domain Registration Giveaway — "$7,500 in Retail Value", "350 winners".** "up to 350 participants will receive a free .xyz domain registration for one year... Domains must be redeemed by January 31, 2027, and are subject to availability." **Cheap to earn:** no extra deliverable, no blog post, no hashtag — it appears to be a giveaway to participants, so entering and submitting is the whole requirement. Redemption by the human before 2027-01-31.
- **Engineering Innovation Award, Excellence in Science & Mathematics, Technology & AI Innovation Award, Social Impact Award** — each "$ 0 in cash", 1 winner each, "+ other prizes" unspecified. **Cheap to earn:** no extra artifact; the same submission is judged for them. They cost nothing and add a second lottery ticket on top of Grand Prize / 2nd / 3rd.
- **No bonus requirement found** for a blog post, social post, hashtag, or student/startup proof anywhere on the overview, rules, resources or updates pages. `resources.txt` and `updates.txt` contain only Devpost navigation text — no announcements that change these rules as of 2026-12-07.
- **Not free:** nothing here rewards a wider feature set. Every bonus is judged from the same seven required artifacts, so the leverage is depth on one track, not breadth.

## Chosen track

**Proposed target: Mathematics & Physics or Computer Science & AI, with the project also written up for Excellence in Science & Mathematics / Technology & AI Innovation and for the Grand Prize.** The final track is confirmed at Stage 1 once the idea is chosen and the human approves it (`human_approved_idea: no`), because the track follows the computation the project actually performs, not the other way round. Strategy in three sentences: pick a problem whose core is a genuine model, simulation or measurement so that criterion 2's "scientific accuracy, engineering methodology" is answered by real math rather than by an API call; make the working demo the first thing a visitor meets so criteria 3 and 4 (40%) are proven in under ten seconds; and use the 10% documentation criterion to carry the full AI/dependency disclosure, which removes the only realistic disqualification risk for an agent-built project.

**Judge hints from the page:** Ivan Ly, Srivalli Kannappan, Anshul Sharma, Aarav Bedi are listed with no published roles, so nothing can be inferred about a judging bias toward a particular discipline; the only reliable signal is the published weight table (50% on idea originality plus technical/scientific rigour) and the explicit "Beginner Friendly" framing, which argues for clarity over complexity in the presentation.

**What strong STEM winners have in common** — no earlier edition of this exact hackathon was found, and the organiser's related event "Horizon Hacks 2025" (presented by Stem for Tomorrow) refused automated fetching (HTTP 403), so its winners could not be read. These five lines therefore come from winner entries in *other* comparable public student STEM hackathon galleries (OceanGuard, an ocean-pollution prediction platform, tagged "Winner"; a YOLO-based environment-mapping robot; a chemistry/physics/biology simulator with an AI tutor for students without lab equipment; an assessment-driven adaptive learning engine), not from this hackathon:

1. **The science is the product, not the packaging.** Winners compute something a real equation, model or measured dataset produces — a prediction curve, a detection output, a simulation state — and can name where the numbers come from. This maps directly onto Technical Implementation (25%), whose wording is "scientific accuracy" before "complexity".
2. **One specific user with one expensive problem.** Winners open with a person ("students with no lab equipment", "communities downstream of pollution") rather than a category ("AI for good"), which is what Real-World Impact (20%) actually scores: "the significance of the problem being addressed" and "practical value".
3. **It runs, on camera, first try.** Every winner entry shows the mechanism working end to end in the demo, so Functionality & Execution (20%) — "demonstrated functionality, testing, reliability" — is evidenced rather than asserted. A live URL plus a screen recording beats a longer feature list.
4. **Honest scope beats an impressive claim.** Winner write-ups describe a narrow slice deeply (one sensor, one model, one workflow) and state limitations plainly; entries that over-claim are exactly what "misrepresent the work completed by participants" is written to catch, and they are also the ones that fall over when a judge clicks the link.
5. **They show the proof, not just the result.** Winners include the evaluation — a chart, an accuracy figure with its test set, a before/after of the real workflow — and disclose which libraries, APIs and AI tools were used. That single habit serves two criteria at once: the 25% technical score (methodology visible) and the 10% documentation score, while satisfying the mandatory Acknowledgments disclosure.

Sources for the winner patterns:
- [Learn It Global Hackathon project gallery (STEM for a Sustainable Future)](https://learn-it-global-hackathon.devpost.com/project-gallery)
- [DSH Hacks V1 project gallery (STEM education)](https://dsh-hacks-v1.devpost.com/project-gallery)
- [Global Innovation Challenge project gallery](https://global-innovation-challenge-v1.devpost.com/project-gallery)
- [Cognition hackathon project gallery](https://cognition.devpost.com/project-gallery)
- [Girls In STEM Global Hackathon](https://girlsinstemhackathon.devpost.com/)
- [Horizon Hacks 2025 (organiser's related event)](https://horizon-hacks-ai.devpost.com/project-gallery) — referenced only to record that it exists; the gallery returned 403 to automated fetching, so nothing above is based on its contents. A human can read it in a browser if a past-winner signal is wanted.
