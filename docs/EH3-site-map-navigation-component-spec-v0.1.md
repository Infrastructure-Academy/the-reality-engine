# EH3 site-map and navigation component specification

**Project:** An Infrastructure Odyssey  
**Platform:** reality engine TRE Guided Learning Platform  
**Component:** Site-map locator and continuous walk navigation  
**Version:** 0.1  
**Source implementation:** `client/src/pages/EH3Standalone.tsx`  
**Route:** `/eh3`

## Purpose

The component keeps the visitor oriented inside the first-person exhibition without replacing the exhibition view with a flat navigation screen. It provides a small persistent site-map thumbnail, a current-location label, a current-position marker, a route-state label, a guided-route action, a mobile walking control, and an accessible court-map fallback.

The component is modelled on the useful role of a Defender-style top navigation monitor: it shows the visitor’s position in the larger spatial system while leaving the main viewport available for the live exhibition.

## Current live route

The implemented route contains four continuous scene states:

| State | Visitor location | Transition condition | Locator label |
|---|---|---|---|
| `ARRIVAL_EXT01` | La Menara arrival gate and twin-arch approach | Camera moves through the arrival threshold, currently `camera.position.z < -2` | Arrival gate |
| `ZERO_COURT` | Circular Planetary Engine / Zero court | Visitor approaches the Tree relay position, currently within 3 m of `[7.5, 0, -21.7]` | Zero court |
| `TREE_THRESHOLD` | Tree relay doorway and threshold | Visitor crosses the Tree doorway line, currently `camera.position.z < -23` | Tree threshold |
| `TREE_HALL` | Tree Hall and five Web stations | Entered automatically after the Tree threshold trigger | Tree Hall |

The route is continuous within one Three.js scene. State changes do not reload the page and do not replace the canvas with a separate screen.

## Site-map visual specification

The locator is a compact, dark translucent panel positioned at the upper-right of the viewport.

| Element | Current implementation |
|---|---|
| Panel title | `SITE MAP` |
| Current-location text | `Arrival gate`, `Zero court`, `Tree threshold`, or `Tree Hall` |
| Map graphic | Inline SVG inside the React component |
| Court geometry | Central circular Zero court with a central host marker |
| Relay geometry | Twelve dots arranged around the court on a clock-face ring |
| Arrival marker | Gold route line entering from the bottom of the map |
| Tree marker | Green highlighted relay dot and `TREE` label |
| Current position | Gold circular marker with pale border and glow |
| Route line | Dashed gold line from arrival toward the Zero court |
| Tree route | Pale green line from the court toward the Tree branch |
| Fallback action | Tapping the locator calls the existing `onFallback` handler and opens the accessible court-map path |
| Mobile width | Approximately 116 px wide |
| Larger-screen width | Approximately 144 px wide |
| Interaction | The panel is a button so it is keyboard and touch reachable |
| Accessibility name | `Open site map. Current location: {locatorLabel}` |

The locator remains visually secondary. It must not cover the central host, the relay cards, the Tree doorway, or the bottom walking controls at normal mobile dimensions.

## Spatial diagram encoded by the locator

The runtime locator is a schematic view rather than a survey drawing. Its current SVG coordinate system is `180 × 100`.

```text
                         TREE
                          ●
                         /
            ●  ●  ●  ● ○  ●  ●  ●
          ●                         ●
         ●          ZERO             ●
          ●                         ●
            ●  ●  ●  ●  ●  ●  ●
                         │
                         │ route
                       ARRIVAL
```

The twelve relay points are generated from the same canonical runtime order used by the Three.js court:

1. Fire
2. Tree
3. River
4. Horse
5. Roads
6. Ships
7. Loom
8. Rail
9. Engine
10. AAA Triad
11. Orbit
12. Human Nodes

The runtime scene places these points on a circle using:

```ts
const angle = i * Math.PI * 2 / 12;
const x = Math.sin(angle) * 9.2;
const z = -13 - Math.cos(angle) * 9.2;
```

The locator uses the same twelve-item sequence but renders it as a compact 2D schematic. The Tree dot is deliberately highlighted because Tree is the active guided-learning destination in the current EH3 slice.

## Component contract

### Inputs

```ts
type EH3WalkSceneProps = {
  onFallback: () => void;
};
```

`onFallback` is the accessible fallback to the court-map experience. The site-map thumbnail and the visible `COURT MAP` control both call this handler.

### Runtime state

```ts
type WalkState =
  | "ARRIVAL_EXT01"
  | "ZERO_COURT"
  | "TREE_THRESHOLD"
  | "TREE_HALL";

const treeWebs = [
  "Physical",
  "Biological",
  "Digital",
  "Social",
  "Consciousness",
] as const;
```

The component also maintains:

- `walkState`: visible scene state and locator label.
- `selectedWeb`: selected Tree Web index.
- `moving`: visible mobile movement-control state.
- `guided`: whether the guided route is active.
- `hint`: contextual route instruction shown above the bottom controls.
- `moveRef`: imperative movement flag used by the animation loop.
- `guidedRef`: imperative guided-route flag used by the animation loop.
- `walkStateRef`: animation-loop copy of the current route state.

## Navigation controls

### First-person look

Pointer dragging on the Three.js canvas changes camera yaw and pitch.

- Horizontal drag changes yaw.
- Vertical drag changes pitch.
- Pitch is clamped between `-0.8` and `0.8` radians.
- The canvas uses `touch-action: none` so mobile dragging does not scroll the page.
- Pointer cancellation and pointer release end the drag state.

### Keyboard movement

The scene accepts `W` and `ArrowUp` for forward movement. `Escape` calls `onFallback`.

The forward vector is calculated from the current yaw:

```ts
const direction = new THREE.Vector3(
  Math.sin(yaw),
  0,
  -Math.cos(yaw),
);
```

Movement is clamped to the current exhibition envelope used by the runtime scene:

```ts
camera.position.x = clamp(camera.position.x, -14, 14);
camera.position.z = clamp(camera.position.z, -32, 12);
```

### Mobile walking control

The visible button has two states:

- `Tap to walk`: starts walking.
- `Walking · tap to stop`: stops walking.

The button supports pointer down, pointer up, pointer cancellation, pointer leave for non-touch pointers, and click toggling. It is styled with `touch-none` to avoid browser gesture interference.

Walking is now stopped automatically at each route milestone. This prevents the camera from continuing through the next gallery structure after entering a new state.

The state-sync effect also clears the movement flag whenever the route leaves `ARRIVAL_EXT01`, ensuring the button label does not remain in a walking state after the camera has stopped at a milestone.

### Guided route

The `FOLLOW THE ROUTE` button sets `guidedRef.current` to `true` and changes the label to `ROUTE IN PROGRESS`.

The guided route moves the camera toward a state-specific target:

```ts
ARRIVAL_EXT01  -> [0, 1.65, -5]
ZERO_COURT     -> [7.5, 1.65, -21.7]
TREE_THRESHOLD -> [7.5, 1.65, -23.5]
```

The camera interpolates toward each target. Route-state detection then stops movement and saves the newly reached state.

## Route-state transitions

```text
ARRIVAL_EXT01
    │ camera z < -2
    ▼
ZERO_COURT
    │ distance to Tree target < 3 m
    ▼
TREE_THRESHOLD
    │ camera z < -23
    ▼
TREE_HALL
```

Each transition performs four actions:

1. Updates `walkStateRef.current`.
2. Stops the active movement flag.
3. Updates the visible React state.
4. Saves the scene state and camera state to local storage.

The current contextual hints are:

- Arrival: `Walk through the La Menara gate · the court is beyond`
- Zero court: `Planetary Engine / Zero · twelve relay doorways surround the host`
- Tree threshold: `TREE · card identified · continue through the illuminated doorway`
- Tree Hall: `TREE HALL · choose a Web station to begin guided learning`

## Persistence contract

The walk component uses the local-storage key:

```text
eh3-standalone-walk-v02
```

The saved record contains:

```ts
type SavedWalk = {
  sceneState: WalkState;
  cameraPosition: { x: number; y: number; z: number };
  cameraRotation: { yaw: number; pitch: number };
  selectedRelay: "02";
  selectedWeb: string;
  learningLevel: 1;
  lastVisitedAt: string;
};
```

On return, the component restores the saved camera position, camera rotation, scene state, and selected Tree Web. The timestamp is written as an ISO string.

The broader EH3 spatial contract also names `completedRelays` as a persistence field. The current continuous walk component records the active Tree route in `eh3-standalone-walk-v02`; the legacy progress record remains separate under `eh3-standalone-progress-v02`.

## Tree Hall controls

When `walkState === "TREE_HALL"`, the top-centre control group exposes five buttons:

| Button | Web |
|---|---|
| `W1` | Physical |
| `W2` | Biological |
| `W3` | Digital |
| `W4` | Social |
| `W5` | Consciousness |

Selecting a Web:

1. Updates `selectedWeb`.
2. Highlights the corresponding station in the Three.js scene after the scene effect refreshes.
3. Writes the selected Web and current Tree Hall state to `eh3-standalone-walk-v02`.
4. Preserves the saved scene camera values held by the current component snapshot.

The learning levels associated with every Web are:

1. Notice
2. Explain
3. Compare
4. Integrate
5. Decide

## Relationship to the authored 2D spatial contract

The authored route contract is stored in `docs/EH3-tree-walkthrough-floor-plan-v0.1.json`. It defines the intended exhibition envelope, arrival threshold, circular court, host, relay clock positions, Tree threshold, Tree Hall, five Web branches, camera path points, and persistence fields.

The runtime locator is a compact orientation component derived from that same conceptual structure. It is not a replacement for the authored 2D plan or an engineering drawing. Its job is to answer one visitor question immediately:

> Where am I now, and what is the next spatial destination?

The implementation uses a simplified runtime coordinate set for the live slice. The authored contract uses the larger documented envelope and survey-style coordinates. Future alignment work should move the locator and runtime scene onto a shared typed spatial model rather than maintaining separate hard-coded values.

## Responsive and accessibility rules

The locator must be:

- visible without scrolling on mobile;
- large enough to identify the current marker by sight;
- labelled with the current location in text;
- reachable by keyboard focus;
- reachable by touch without a precision gesture;
- usable as an alternative route to the court map;
- subordinate to the immersive canvas;
- safe against accidental page scrolling while interacting with the canvas or walk control.

The visual hint in the upper-right desktop-only panel remains a secondary instruction. The essential control labels are visible on mobile and are not hidden behind hover, swipe, or a menu.

## Acceptance checks

A build of this component is accepted when all checks pass:

1. The `/eh3` route opens directly into the Three.js arrival scene.
2. The site-map thumbnail is visible at arrival without scrolling.
3. The locator says `Arrival gate` and places the marker at the arrival entry.
4. Starting the guided route or mobile walking moves the camera into the Zero court.
5. The locator changes to `Zero court` and the marker moves to the court centre.
6. Movement stops at the milestone and the walking control does not falsely remain active.
7. The twelve relay positions remain visible in the locator schematic.
8. Tree remains visually highlighted as the active guided destination.
9. The Tree threshold changes the locator label to `Tree threshold`.
10. Tree Hall changes the locator label to `Tree Hall`.
11. All five Tree Web controls are visible and tappable in Tree Hall.
12. The site-map button and `COURT MAP` button both call the accessible fallback.
13. Refreshing the route restores the saved scene state and camera position.
14. `pnpm check`, `pnpm build`, and `git diff --check` pass.

## Known implementation boundaries

The current export describes the working EH3 slice. The site-map thumbnail is schematic and does not yet render every physical room, station, or room-data-sheet boundary. The runtime map also uses hard-coded visual positions rather than importing the authored JSON contract at runtime. The scene remains a stylised real-time exhibition prototype rather than a photorealistic production digital twin.
