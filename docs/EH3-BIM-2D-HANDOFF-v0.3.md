# EH3 BIM 2D handoff — v0.3

## Issued basis

Use `EH3-HK-programme-plan-v0.3` as the current whole-exhibition 2D coordination basis for **An Infrastructure Odyssey**. It is a new Hong Kong-adapted EH3 arrangement based on the programme and learning logic of Ir. Nigel T. Dearden's March 2026 Maple Wood Mall record. It does not copy the Maple Wood site geometry and does not reuse EH2 geometry, route logic or presentation.

The programme basis is 50,000 sqft, approximately 4,645 m². The plan is a concept coordination drawing. It is not a measured lease plan, statutory plan or construction issue.

## Required spatial objects

The coordinated register contains:

- `EXT-01` — entrance portal and arrival condition;
- `CIR-01` — Planetary Engine / Zero selection court;
- `P01–P12` — twelve relay portals and card positions;
- `TH-P01–TH-P12` — twelve relay thresholds;
- `R01-HALL–R12-HALL` — twelve relay rooms;
- `W1–W5` — five Web branches in every relay room;
- `L1–L5` — five integration levels in every Web branch;
- `FIELD-01` — shared Big Data Wall / 12 × 5 matrix;
- `UPLOAD-01` — upload and convergence room;
- `CAFE-01` — Gift Shop & Café completion zone;
- `CONV-01` — app return, reflection and completion state.

Each record must carry its stable ID, label, programme area, adjacency, route class, threshold relationship and source/version note. Later BIM exchange must add coordinates, dimensions, doors, fire and accessibility attributes only when reviewed by the appointed professional team.

## Route and wayfinding

The primary route is:

`EXT-01 → CIR-01 → Pxx → TH-Pxx → Rxx-HALL → W1–W5 → FIELD-01 / UPLOAD-01 → CAFE-01 / CONV-01`

The relay spine is the decision and return structure. The visitor arrives at the entrance, sees the central host and twelve labelled relay choices, selects a portal, crosses the associated threshold, enters the selected hall, explores the five Web branches, reaches the shared interpretation/convergence sequence and returns or completes. The app and plan must use the same sequence.

## Exchange requirements

The plan, `EH3-rds-v0.3.json`, `EH3-area-schedule-v0.3.csv`, app spatial contract and future IFC exchange must be revised as one set. A changed area, room label, threshold, route or adjacency requires a new version and a corresponding action-record entry.

The current package is suitable for concept coordination and design review. It is not an IFC construction model. Fire strategy, means of escape, accessibility, occupancy, structure, MEP, acoustics, site constraints, equipment, environmental conditions, cost and statutory compliance remain open professional decisions. No Arup approval is claimed.
