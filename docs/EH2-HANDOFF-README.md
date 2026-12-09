# EH2 hand-forward README

## Project identity

Project: **An Infrastructure Odyssey — Earthbound Foundations**.

EH2 is the exhibition episode for the reality engine Guided Learning Platform. It is an investor-facing real-time first-person 3D digital twin of a physically buildable exhibition. The physical feasibility record and the digital twin share one controlled spatial register.

DAVID remains the host responsible for QUEST and for deciding how the game is played. EH2 is not EH1 and must not be replaced by a generic webpage, card grid or unrelated learning material.

## Protected scope

Work only on branch `EH2-manus` in `/home/ubuntu/the-reality-engine`.

Do not alter TRE main, the previous EH2 branch or the Infrastructure Academy public repository unless the owner explicitly authorises that action. Supplied relay cards, films, plates and other source media must be preserved. Missing collateral remains marked `pending source harvest`; do not invent replacement source records.

## Current public route

Public EH2 route: `https://realityeng-epdhlkrn.manus.space/portal/eh2`

The current public deployment is the Manus project route. No claim is made here that it is the Infrastructure Academy production domain.

## Canonical source files

- `shared/exhibitionPortal.ts` — relay names, titles, route rules and Fractal Connector definition.
- `shared/gameData.ts` — shared game and QUEST data.
- `shared/relayStories.ts` — relay story content.
- `shared/relayDilemmas.ts` — relay dilemma content.
- `shared/tectonFireDeck.ts` — Fire worked-example content.
- `client/src/walk/mountHallWalk.ts` — live first-person Three.js exhibition spatial implementation.
- `client/src/pages/ManusExhibition.tsx` — EH2 page shell and route.
- `docs/eh2-complete-rds-register-v02.xlsx` — validated physical/content register.
- `docs/eh2-complete-rds-register-v02.json` — machine-readable register.
- `docs/eh2-small-hk-exhibition-design-brief.md` — compact Hong Kong design basis, BIM handoff and wayfinding standard.
- `docs/eh2-master-wayfinding-plan-v06.svg` — current editable 2D plan source with human-centred garden/UIX criteria.
- `docs/eh2-master-wayfinding-plan-v06.pdf` — current architect-review plan.
- `docs/eh2-master-wayfinding-plan-v06.png` — current visual plan proof.
- `docs/eh2-pillar-to-web-branch-plan-v01.svg` — pillar-door to relay room to five Web branches proof.
- `docs/eh2-pillar-to-web-branch-plan-v01.png` — visual operational proof.
- `docs/eh2-maplewood-proposal-inspection-v01.md` — inspection record for the supplied Maplewood proposal.
- `docs/eh2-wayfinding-source-notes-v01.md` — wayfinding source notes.

## Spatial basis

Coordinate system: `EH2-LG-01`, local origin at the south-west corner, units in metres.

Current compact design basis: 20 m × 40 m gross envelope, approximately 800 m². Each relay zone is nominally 5 m × 6 m / 30 m². The five Webs are stations inside a relay zone, not five additional rooms. The five integration levels are L1 Notice, L2 Explain, L3 Compare, L4 Integrate and L5 Decide.

The Dearden Field is spatially addressable as 5 Webs × 12 Relays × 5 Integration Levels = 300 nodes.

The Planetary Engine/Earth is the central host/zero. Twelve relay pillar-doors surround it in the arrival court. Each pillar carries its relay card above the doorway. The visitor approaches a labelled pillar, reads the card, crosses the doorway and enters the corresponding relay room.

The current visitor route is:

`00 outside entry → La Menara → DAVID orientation → Planetary Engine court → R01 Fire → R02 Tree → R03 River → R04 Horse → R05 Roads → R06 Ships → R07 Loom → R08 Rail → R09 Engine → R10 AAA Triad → R11 Orbit → R12 Human Nodes → shared media/archive → forward route → Fractal Connector / exit direction`

## Wayfinding standard

EH2 adopts IKEA’s behavioural wayfinding logic as a reference, not as a copied retail maze. The reference pattern is a legible start point, deliberate forward sequence, room-scale reveals, visible prompts at decisions, opportunities to pause or branch, and a recoverable route to completion.

The architects’ garden test is part of the current plan. The arrival should feel inviting before it becomes instructional. The plan therefore makes welcome, clearing, choice, pause/recovery and a visible completion horizon explicit. Green cues mark pause/orientation moments, gold marks focus/relay thresholds and red marks the recoverable guided sequence. These are experience markers, not additional programmed area.

EH2 adds museum and accessibility requirements: consistent room naming, information at decision points, visible facilities, accessible alternatives, emergency-route coordination, a single understandable route through all relays and complete start-to-finish testing by an unfamiliar visitor. The plan and Three.js route must use the same waypoint, threshold, room and pillar-door IDs.

Sources:

- BBC: https://www.bbc.com/worklife/article/20180201-how-ikea-has-changed-the-way-weshop
- MuseumNext: https://www.museumnext.com/article/developing-wayfinding-systems-in-museums/
- Architizer museum planning: https://www.architizer.com/blog/practice/details/architects-guide-museum-planning/
- U.S. Access Board signs: https://www.access-board.gov/ada/guides/chapter-7-signs/

## Validated register status

The corrected RDS register contains 20 room records, 60 Web-station records, 300 Dearden Field integration nodes, 413 collateral/register rows and 48 confirmed Fire cards. It contains zero duplicate stable IDs.

Fire is the first content-complete worked example. The register must not be described as proof that all twelve relays are content-complete to the same depth.

## Design and construction status

The plan is a measured concept-level property-development/block-plan basis. The current visual revision is v0.6 and includes the human-centred garden/UIX test. It is not a construction-ready survey, statutory submission, final IFC/Revit model, lease plan, cadastral survey, fire strategy, MEP design or final cost plan.

Before architect pricing or physical construction decisions, coordinate the plan and RDS against an actual site survey, landlord constraints, Hong Kong statutory requirements, door widths, accessible clearances, tactile/visual signs, emergency egress, fire engineering, structural loading, acoustic treatment, lighting, power/data, ventilation and equipment loads.

The next engineering package should add a circulation/wayfinding schedule with waypoint IDs, route segments, door and threshold IDs, relay sequence, accessible route, exit route and corresponding Three.js coordinates. ARR-01 and ARR-02 remain compact route bays in the plan and require RDS area coordination before being treated as final rooms.

## Verification record

Recent verified checks on EH2-manus included TypeScript checking, production build, focused EH2 tests, git diff checks, direct browser route checks and mobile/desktop screenshots. The La Menara double-arch arrival, Planetary Engine host, twelve relay pillars, supplied relay-card mappings and Fire route were visually checked.

A future session must re-run the checks after any spatial or route change. Never claim a change is complete from code inspection alone; open the public or preview route and verify the actual rendered first-person experience.

## Owner-facing commitment

### ManusAI commitment to the Infrastructure Academy Project and website archive

ManusAI will preserve the owner’s authored source record, maintain explicit provenance for supplied and pending materials, keep the EH2 physical plan and Guided Learning Platform twin aligned through the controlled register, and leave a clear hand-forward record whenever the session or sandbox changes.

## Persistent CDN copies

The hand-forward README, current design basis and v0.6 architect plan are also stored outside the working tree:

- README: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/JyHjxLIZomCBpWNM.md
- Design basis: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/fQmOVXDvXiEfLHLb.md
- Plan PDF: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/ItkxWUSNtNNJrMQC.pdf
- Plan PNG: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/nBNptEIwYzgjifiA.png
- Plan SVG: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/fkIUIMhLxRfYVobt.svg
