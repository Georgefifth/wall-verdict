# Pitch draft: Wall Verdict

Drafted at Stage 2, before the flow runs. **Every number below is provisional**: it becomes a real claim
only when a test or a measurement backs it in `project/claims.md`. Nothing here goes into README, Devpost or
video copy until then.

## One sentence

Wall Verdict tells you which month a wall build-up will get wet inside, and whether it dries out, without
any software to install.

## The situation (from the Stage 1 evidence, quoted sources in `project/ideas.md`)

Someone is insulating the inside of an old solid wall. They have chosen a stack of layers — brick,
insulation, plasterboard — and the plasterboard goes up this month. Whether that wall will quietly collect
water behind the lining and grow black mould is decided by physics they cannot see, at a surface they
cannot measure.

A homeowner who already did this found it the hard way: "when I opened the wall from outside to run some
conduits and to my surprise found mold on the plastic under the drywall"
(https://www.greenbuildingadvisor.com/question/mold-inside-cavity-wall, 2024-09-02).

The free tools do not answer their question. One builder, using a free online condensation calculator,
reported "the interior RH and Temp is set 30% and 70°F ( I didn't see a way to change)" and ended with
"one must follow code or perform an independent ASHRE Fundamentals or WUFI analysis to be sure"
(https://www.greenbuildingadvisor.com/question/condensation-calculator-by-ci-construction-instruction,
2022-03-29). The tools that do answer it properly need a licence, an install, an email address or a sales
call: WUFI is sold by the year, LBNL THERM is Windows desktop, and Better Building — which does the monthly
work in a browser — is reached through "Step 1. Fill in the form / Step 2. We meet for your demo /
Step 3. Your 30-day free trial begins". The two closest free things in a browser both stop short, and say
so. Mosart's Glaser screen
prints its own limitation: "A steady-state Glaser screen, not a WUFI result. It ignores moisture storage,
rain, summer drying and built-in moisture."

## The first product action, and the visible result

The page opens on a real build-up already drawn in section: 275 mm solid brick, 50 mm internal insulation,
12.5 mm plasterboard, room at 20 °C and 60 % RH. One dark pill: **"Check this wall, month by month."**
Nothing to sign up for, nothing to type, nothing installed.

One click later, the answer is a sentence about their wall, not a dashboard: which months push the wall
past condensing, at which layer boundary, how much water is trapped against how much the assembly can dry
over the year, and whether the inside surface is cold enough to grow mould — checked against the published
thresholds fRsi >= 0.75 and Tsi >= 15 °C quoted from a UK government research summary
(https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf).

Then it becomes theirs: change a thickness, swap the foam for wood-fibre, move the insulation to the
outside face, or load a second and third build-up beside it and watch the red month cells clear. Finally,
**"Copy the report"** gives plain text with every λ, μ and its source, the standard named, and the
limitation stated — the thing they paste into an email to their builder tonight.

## Why it is a real piece of STEM rather than a wrapper

Twelve steady-state solves — series heat conduction plus vapour diffusion with sd = μ·d — implemented from
scratch in the browser, against ISO-named method and published thresholds, and verified against a published
worked example in the test suite. There is no model call anywhere in the product. (Provisional: the
reproduction tolerance and the test names land in `project/claims.md` once the tests pass.)

## What we will not say

- Not "the first browser Glaser tool" and not "the first free tool to name ISO 13788". Both are false:
  Mosart ships a free no-account Glaser screen, Ensign ships a free in-browser one that prints "Method per
  BS EN ISO 13788:2012", and hobby repositories such as `bztes/vibes-imma` exist. Our difference is what
  those pages concede they do not do — Ensign's own copy: "Single winter design condition, not monthly
  cycling", "It does not model summer drying-out or annual moisture balance", and it "does not currently
  model … surface condensation (a separate ISO 13788 check based on internal surface temperature and
  humidity)".
- Not "the first tool to do the monthly method" either: Better Building does monthly hygrothermal work in
  the browser ("Set the monthly outdoor climate", "Find where interstitial condensation forms through the
  year"), but only after a form, a demo meeting and a 30-day trial on monthly or annual pricing. The honest
  claim is about access and friction, not about inventing the method.
- Not "WUFI in your browser", "ISO 13788 certified", "validated against WUFI", "building-control compliant"
  or anything implying a professional sign-off. It is a screening flag, and it prints that on the result
  screen.
- No thermal-bridge or junction psi numbers: a one-dimensional method cannot produce them honestly.
- No live weather, no carbon, no payback, no invented precision. Climate presets are labelled example data.
- No unattributed material number. Published design values genuinely disagree (brickwork outer leaf is
  λ 0.77 with μ 10 on one free tool and λ 1.000 with μ 25 on another), so every row shows its source and we
  never present a single number as the truth.

## Track and rubric framing

Mathematics & Physics headline ("computational modeling, mathematical visualization"), Environmental Science
& Sustainability secondary, Open Innovation for the only cash prize. The pitch leads on the computation and
the working demo, because 50 % of the score is innovation plus technical implementation and 40 % is impact
plus demonstrated functionality.

## Judge-runnability promise

A public HTTPS URL that works with zero keys and zero setup, plus `npm install && npm run dev` locally, with
no external service on the critical path — so nothing can expire during the judging window.
