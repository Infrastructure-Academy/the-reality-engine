# EH3 — Arrival to Tree walkthrough floor plan

**Project:** An Infrastructure Odyssey  
**Platform:** reality engine TRE Guided Learning Platform  
**Route:** EXT-01 Arrival Portal → CIR-01 Planetary Engine / Zero → R02 Tree threshold → Tree Hall → five Web branches  
**Status:** EH3 spatial implementation contract v0.1; concept design for the digital twin, not construction or statutory documentation.

## Coordinate system

Use metres in a right-handed local coordinate system:

- **X:** east positive, west negative.
- **Y:** north positive, south negative.
- **Z:** vertical positive.
- The visitor faces north at the start of the route.
- The full conceptual envelope is **86 m east–west × 54 m north–south**.
- Ground level is **Z = 0.00 m**.
- Camera eye height is **Z = 1.65 m**.
- Arrival is at **6 o’clock**, on the south edge.
- The Planetary Engine / Zero host is at **(0, 0, 2.40)**.
- Relay pillars sit on an **18 m radius clock-face ring** around the host.

## Plan geometry

| ID | Zone | Centre / anchor | Size or radius | Function |
|---|---|---:|---:|---|
| EXT-01 | Arrival approach | (0, -25, 0) | 10 m × 7 m | External approach and orientation pause |
| GATE-01 | La Menara twin-arch gate | (0, -20, 0) | 12 m wide × 5 m deep | First-person arrival threshold |
| TH-ARR-01 | Arrival trigger | (0, -17.5, 1.65) | 8 m wide × 2 m deep × 3 m high | Crossing this volume enters the court |
| CIR-01 | Planetary Engine / Zero court | (0, 0, 0) | 24 m diameter | Circular selection court |
| HOST-01 | Planetary host / Zero | (0, 0, 2.40) | 5 m diameter | Central Earth/planetary host and route orientation |
| RING-01 | Relay pillar ring | radius 18 m | 12 portals | Twelve labelled relay selections |
| TH-R02 | Tree threshold | (15.59, 9.00, 1.65) | 4 m wide × 2 m deep × 3 m high | Tree doorway and card inspection point |
| R02-HALL | Tree Hall | (9, 23.5, 0) | 14 m × 16 m | Tree central room and Web distribution hub |
| TREE-HUB | Tree Web hub | (9, 23.5, 1.65) | 4 m diameter | Five-way orientation point |

## Relay clock positions

Use the centre of the relay doorway at radius 18 m. Clock angle is measured clockwise from 12 o’clock. Fire is the first relay at 1 o’clock; Tree follows at 2 o’clock.

| Relay | Clock position | Angle | Door centre (X, Y) |
|---|---:|---:|---:|
| R01 Fire | 1 o’clock | 30° | (9.00, 15.59) |
| R02 Tree | 2 o’clock | 60° | (15.59, 9.00) |
| R03 River | 3 o’clock | 90° | (18.00, 0.00) |
| R04 Horse | 4 o’clock | 120° | (15.59, -9.00) |
| R05 Roads | 5 o’clock | 150° | (9.00, -15.59) |
| R06 Ships | 6 o’clock | 180° | (0.00, -18.00) |
| R07 Loom | 7 o’clock | 210° | (-9.00, -15.59) |
| R08 Rail | 8 o’clock | 240° | (-15.59, -9.00) |
| R09 Engine | 9 o’clock | 270° | (-18.00, 0.00) |
| R10 AAA Triad | 10 o’clock | 300° | (-15.59, 9.00) |
| R11 Orbit | 11 o’clock | 330° | (-9.00, 15.59) |
| R12 Human Nodes | 12 o’clock | 0° | (0.00, 18.00) |

For the first-person Tree demonstration, the camera approaches the **R02 Tree doorway** at the 2 o’clock position. The current route keeps EXT-01 at 6 o’clock and preserves the authored relay order in the labels and progress record.

## Tree Hall spatial allocation

The Tree doorway is at **(15.59, 9.00)** on the court ring. The Tree Hall extends outward from that doorway to the north-east. The hall centre is **(20.5, 13.5)** and the Web hub is **(20.5, 13.5, 1.65)**. The following coordinates are local anchors for the branch entrances and stations.

| Web | Branch name | Branch entry anchor | Station spread | Spatial experience |
|---|---|---:|---:|---|
| W1 | Physical | (20.5, 10.0, 1.65) | 3 stations along X | Trunk, roots, tools, material and settlement evidence |
| W2 | Biological | (24.0, 12.0, 1.65) | 3 stations along Y | Growth, ecology, food systems and living networks |
| W3 | Digital | (24.0, 16.0, 1.65) | 3 stations in an arc | Data, modelling, sensing and programmable systems |
| W4 | Social | (20.5, 17.0, 1.65) | 3 stations along X | Cooperation, institutions, settlement and exchange |
| W5 | Consciousness | (17.0, 14.0, 1.65) | 3 stations along Y | Meaning, memory, ethics and long-term responsibility |

Each Web branch contains five learning stops in order: **L1 Notice, L2 Explain, L3 Compare, L4 Integrate, L5 Decide**. Each stop is a 1.8 m × 1.8 m interaction zone with a 1.2 m clear approach radius.

## Camera path

The route is continuous. Each point is a camera position, not a teleport destination. The client interpolates between points while collision volumes keep the visitor inside the route.

| Point | State | Camera position (X, Y, Z) | Look-at target | Action / trigger |
|---|---|---:|---:|---|
| P00 | Arrival start | (0, -28, 1.65) | (0, -18, 2.4) | Show gate and route cue |
| P01 | Gate approach | (0, -23, 1.65) | (0, -18, 2.4) | Twin arch fills view |
| P02 | Gate threshold | (0, -17.5, 1.65) | (0, -8, 2.4) | Cross TH-ARR-01 |
| P03 | Court reveal | (0, -11, 1.65) | (0, 0, 2.4) | Reveal host and twelve pillars |
| P04 | Host orientation | (0, -5, 1.65) | (0, 0, 2.4) | Show Zero and relay ring |
| P05 | Tree route entry | (5.5, 2.5, 1.65) | (15.59, 9, 2.2) | Gold route line targets Tree |
| P06 | Tree pillar approach | (11.5, 6.5, 1.65) | (15.59, 9, 2.5) | Tree pillar and card become active |
| P07 | Tree card inspection | (14.0, 7.8, 1.65) | (15.59, 9, 3.8) | Tap/keypress opens readable card |
| P08 | Tree threshold | (15.59, 10.8, 1.65) | (20.5, 13.5, 2.2) | Cross TH-R02 into Tree Hall |
| P09 | Tree hall arrival | (18.0, 12.0, 1.65) | (20.5, 13.5, 2.2) | Show hall feature and five Web doors |
| P10 | Tree Web hub | (20.5, 13.5, 1.65) | (20.5, 13.5, 2.2) | Five Web branches become selectable |
| P11 | W1 Physical | (20.5, 10.8, 1.65) | (20.5, 10.0, 1.65) | Enter Physical branch |
| P12 | W2 Biological | (23.0, 12.0, 1.65) | (24.0, 12.0, 1.65) | Enter Biological branch |
| P13 | W3 Digital | (23.0, 15.2, 1.65) | (24.0, 16.0, 1.65) | Enter Digital branch |
| P14 | W4 Social | (20.5, 16.0, 1.65) | (20.5, 17.0, 1.65) | Enter Social branch |
| P15 | W5 Consciousness | (18.0, 14.0, 1.65) | (17.0, 14.0, 1.65) | Enter Consciousness branch |

## Interaction and persistence contract

The route controller must save these fields after every threshold crossing, camera movement checkpoint, Web selection and learning-level selection:

```ts
{
  sceneState: "ARRIVAL_EXT01" | "ZERO_COURT" | "TREE_THRESHOLD" | "TREE_HALL" | "TREE_WEB",
  cameraPosition: { x: number, y: number, z: number },
  cameraRotation: { yaw: number, pitch: number },
  selectedRelay: "02" | null,
  selectedWeb: "Physical" | "Biological" | "Digital" | "Social" | "Consciousness" | null,
  learningLevel: 1 | 2 | 3 | 4 | 5,
  completedRelays: string[],
  lastVisitedAt: string
}
```

A returning visitor must reload into the saved state and camera position. If the saved state is `TREE_WEB`, show the selected Tree branch and return control to the Tree Web hub without sending the visitor back to arrival.

## Acceptance walk

The CEO review route is accepted only when a reviewer can perform this sequence without page scrolling:

**Arrive at EXT-01 → walk through the twin arch → see the Zero host and twelve pillars → approach the Tree pillar at 2 o’clock → read the Tree card above the doorway → walk through the Tree threshold → stand in the Tree Hall → see five Web branch entrances → enter each branch → select L1–L5 → leave and return to the same saved position.**
