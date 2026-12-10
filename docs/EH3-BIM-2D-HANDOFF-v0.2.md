# EH3 BIM 2D handoff — v0.2

## Issued basis

Use `EH3-programme-plan-v0.2` as the current 2D BIM coordination basis for **An Infrastructure Odyssey**. The plan is a new EH3 adaptation of Nigel T. Dearden's March 2026 Maple Wood Mall programme logic. It is not a copy of the Maple Wood site plan and it does not reuse EH2 geometry.

The planning envelope is 40 m × 50 m, giving 2,000 m² gross. The plan is dimensioned in metres and carries the primary route from external arrival through the central host and relay selection court, into a relay hall, through five Web branches, to shared matrix interpretation and return/completion.

## Spatial objects

The plan must be modelled as named spaces and thresholds:

- `EXT-01` external arrival;
- `ARR-01` arrival threshold;
- `CIR-01` central 18 m × 18 m selection court / Planetary Engine Zero;
- `P01–P12` relay portals;
- `TH-P01–TH-P12` relay thresholds;
- `R01-HALL–R12-HALL` relay rooms;
- `W1–W5` five Web branches in every relay room;
- `FIELD-01` shared 12 × 5 matrix interpretation field;
- `CONV-01` return, reflection, completion and saved-progress zone.

The matching RDS is `EH3-rds-v0.2.json`. The matching area schedule is `EH3-area-schedule-v0.2.csv`. The plan, RDS and area schedule are one coordinated concept package and must be revised together.

## BIM data requirements

Each space should retain its stable ID, label, x/y planning position, width, depth, area, adjacency, threshold and route class. Portal and threshold objects should be separate from room objects. Web branches should be represented as nested or associated learning stations rather than as untracked text. `FIELD-01` and `CONV-01` are programme spaces, not decorative annotations.

The primary route is:

`EXT-01 → ARR-01 → CIR-01 / ZERO → TH-Pxx → Rxx-HALL → W1–W5 → FIELD-01 → CONV-01 → return / completion`

## Professional limits

This is an IFC4-aligned concept-coordination input, not an IFC construction model. Fire strategy, means of escape, accessibility, occupancy, structure, MEP, acoustics, site constraints, equipment, environmental conditions, cost and statutory compliance remain open for professional review. No Arup approval is claimed.
