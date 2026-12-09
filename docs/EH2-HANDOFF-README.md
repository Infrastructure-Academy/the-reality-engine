# EH2 hand-forward README

## Project identity

Project: **An Infrastructure Odyssey — Earthbound Foundations**.

EH2 is the exhibition episode for the Reality Engine Guided Learning Platform. It is an investor-facing real-time first-person 3D digital twin of a physically buildable exhibition. The physical feasibility record and digital twin share one controlled spatial register.

DAVID remains the host responsible for QUEST and deciding how the game is played. EH2 is not EH1 and must not be replaced by a generic webpage, card grid or unrelated learning material.

## Protected scope

Work only on branch `EH2-manus` in `/home/ubuntu/the-reality-engine`. Do not alter TRE main, the previous EH2 branch or the Infrastructure Academy public repository unless explicitly authorised. Supplied relay cards, films, plates and other source media must be preserved. Missing collateral remains marked `pending source harvest`; do not invent replacement source records.

## Canonical source files

- `shared/exhibitionPortal.ts` — relay names, titles, route rules and Fractal Connector definition.
- `shared/gameData.ts` — shared game and QUEST data.
- `shared/relayStories.ts` — relay story content.
- `shared/relayDilemmas.ts` — relay dilemma content.
- `shared/tectonFireDeck.ts` — Fire worked-example content.
- `shared/eh2SpatialModel.ts` — generated runtime spatial contract consumed by the Three.js twin.
- `client/src/walk/mountHallWalk.ts` — live first-person Three.js exhibition spatial implementation.
- `client/src/pages/ManusExhibition.tsx` — EH2 page shell and route.
- `docs/eh2-complete-rds-register-v02.json` and `.xlsx` — validated physical/content register.
- `docs/eh2-bim-spatial-model-v01.ifc` — IFC4 exchange model.
- `docs/eh2-circulation-wayfinding-schedule-v01.json`, `.csv`, `.xlsx` — controlled route and mapping schedule.
- `docs/eh2-master-wayfinding-plan-v07.svg`, `.png`, `.pdf` — measured v0.7 plan and spatial proof.
- `docs/eh2-master-wayfinding-plan-v08.svg`, `.png`, `.pdf` — authored diagrammatic operating layer generated from the v0.7 spatial model.
- `scripts/render_eh2_v08.py` — reproducible v0.8 plan renderer.
- `docs/eh2-small-hk-exhibition-design-brief.md` — compact Hong Kong design basis.
- `docs/eh2-wayfinding-source-notes-v01.md` — verified IKEA, Google, BBC and museum-wayfinding evidence.

## Spatial basis and route

Coordinate system: `EH2-LG-01`, local origin at the south-west corner, units in metres, L00 exhibition floor. The compact feasibility basis is a provisional 20 m × 40 m gross envelope, approximately 800 m². Each relay zone is nominally 5 m × 6 m / 30 m². Five Webs are stations inside a relay zone, not five additional rooms. Five integration levels are L1 Notice, L2 Explain, L3 Compare, L4 Integrate and L5 Decide. The Dearden Field is addressable as 5 Webs × 12 Relays × 5 Levels = 300 nodes.

The Planetary Engine/Earth is the central host/zero. Twelve relay pillar-doors surround it in the arrival court. Each pillar carries its relay card above the doorway. The visitor approaches a labelled pillar, reads the card, crosses the threshold, enters the corresponding relay room, explores its five Web branches and returns to the route.

The controlled primary sequence is: outside arrival → La Menara → DAVID orientation → Planetary Engine host court → R01 Fire → R02 Tree → R03 River → R04 Horse → R05 Roads → R06 Ships → R07 Loom → R08 Rail → R09 Engine → R10 AAA Triad → R11 Orbit → R12 Human Nodes → shared media/archive → Fractal Connector / exit horizon.

## BIM and wayfinding implementation

The v0.6 drawing was an incomplete architect-facing annotation overlay: it preserved measured rooms and added garden cues but did not implement the route, visitor-control or BIM relationships implied by the garden and IKEA evidence. v0.7 is the controlling package. It contains stable room IDs, `Pxx-DOOR` pillar-door IDs, thresholds, waypoints, route segments, decision points, pauses, shortcuts, recovery paths, exit direction and the explicit `pillar-door → relay-room → five Web stations → five integration levels` mapping.

The v0.7 plan is generated from the same model as the IFC4 file, JSON, CSV, XLSX and generated TypeScript contract. The live walk publishes the controlled room, waypoint and threshold IDs in the HUD and canvas data attributes. This is the required digital-twin synchronization rule; the app must not maintain a separate invented layout.

The v0.8 plan adds an authored operating-system layer without changing the measured geometry or stable BIM identifiers. Its right-hand panels make the operating logic explicit: `ALERT → ORIENT → COUPLE → ACT`; fast OODA and slow IUMC loops; ICUT as the human accountability and transfer sequence; `pillar-door → Dearden Field → forward substrate`; and `trusted capability → governed capability → enduring capability`. The left-hand plan remains the spatial record. The right-hand panels explain how that spatial record is used by a visitor, DAVID and the next relay.

EH2 adopts IKEA’s behavioural logic as evidence, not as a copied retail maze: a clear start, deliberate forward sequence, labelled destinations, landmarks, visible decision cues, shortcuts, recovery and a completion horizon. The garden references are implemented as central orientation, visible hierarchy, framed reveals, primary and secondary paths, human-scale pauses and choice without confusion. These are functional spatial objects, not decorative symbols.

## Validated and construction status

The validated RDS contains 20 room records, 60 Web-station records, 300 Dearden Field integration nodes, 413 collateral/register rows and 48 confirmed Fire cards, with zero duplicate stable IDs. Fire is the first content-complete worked example; the register must not be described as proof that all twelve relays are content-complete to the same depth.

The IFC and plan are a BIM-ready provisional spatial and wayfinding exchange basis. They are not a construction-ready survey, final Revit model, lease plan, cadastral survey, statutory submission, final fire/egress strategy, MEP design or final cost plan. ARR-01 and ARR-02 remain compact route bays requiring RDS reconciliation before physical pricing. Coordinate against a real site survey, landlord constraints and Hong Kong statutory, accessibility, fire, structural, acoustic, lighting, power/data and ventilation requirements before construction decisions.

## Verification record

The v0.7 package was checked for IFC/source consistency: 20 IfcSpace room objects, 16 IfcDoor threshold objects, 17 route waypoint annotations and 60 Web-station proxy objects. TypeScript checking, production build and `git diff --check` passed. Direct browser verification showed the arrival state with `BIM ARR-02 · WP-01 · TH-ARR-01` and the Fire state with `BIM R01-HALL · WP-R01 · TH-P01`, alongside the live first-person arrival and Fire chamber. The v0.8 SVG, PNG and PDF were rendered from the same schedule and visually checked for the operating sequence, loop, accountability and capability panels. v0.7 remains unchanged.

Future sessions must rerun these checks after any spatial or route change. Never claim completion from code inspection alone; open the rendered first-person route and verify the actual experience.

## Persistent v0.7 engineering package

The IFC4 BIM model, route schedules, v0.7 plan, design basis, wayfinding notes, README and generated runtime contract are preserved on persistent CDN storage:

- IFC4 BIM: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/phbOicLaFaqNBCyu.ifc
- Route JSON: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/NMADKFKtLfWWvgyS.json
- Route CSV: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/DxZgsMvsVoCUkQaX.csv
- Route XLSX: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/kwsUYeUJOuMONmOi.xlsx
- v0.7 SVG: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/ZfMKnaCFUcGjFtxW.svg
- v0.7 PNG: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/SEUOPUuYArlgzqfo.png
- v0.7 PDF: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/ovTskCwFFTciPjXO.pdf
- Design basis: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/WgCnIJPtZqEMRtNW.md
- Wayfinding notes: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/tYGEfXzNmLbumCxK.md
- Runtime TypeScript contract: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/qQgqJvgeArFEoXTt.ts

## Persistent v0.8 authored-plan package

The v0.8 editable source, rendered proofs and updated hand-forward record are preserved separately from v0.7. The local package checksum is stored in the detached file `docs/EH2-v08-authored-wayfinding-package.zip.sha256`.

- v0.8 package ZIP: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/MQaSoQxFlXFqiJOV.zip
- v0.8 package SHA-256: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/ZyEgRlPgSVRmkiUC.sha256
- v0.8 editable SVG: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/QOUDUPnAPPIiWYif.svg
- v0.8 PNG proof: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/sclbenPAmDgpsPZX.png
- v0.8 PDF proof: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/OXtIXxssvpBzXyUy.pdf
- v0.8 hand-forward README: https://files.manuscdn.com/user_upload_by_module/session_file/310419663030220481/COXBsFmvRUlpVKvX.md
