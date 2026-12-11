# EH3 audio verification audit

**Platform:** reality engine TRE Guided Learning Platform — *An Infrastructure Odyssey*  
**Environment:** public EH3 deployment at `realityeng-epdhlkrn.manus.space`  
**Branch:** `EH3-manus`  
**Checkpoint inspected:** `cbcf647`  
**Audit date:** 11 December 2026  
**Scope:** Prologue, Fire, and exploration Relays 2–12

## Audit conclusion

The remaining recorded narration paths for Relays 2–12 are present, reachable, and served as MPEG audio on the public EH3 deployment. Local transcription identified English narration in all eleven hall-story recordings. No SSML/XML metadata, locale tags, implementation notes, or code-like contamination was found in those recordings.

The chapter-level story player was exercised live in the public app for Tree, River, and Human Nodes. Each player advanced during playback and exposed working Play, Pause, Stop, and position controls. Fire had already been live-tested separately during the earlier audio repair and remains on its recorded briefing plus ambience path.

Discovery-card narration is a separate path. Relay-card MP3 files are not selected for Relays 2–12. The cards use authored prose through the central English browser-speech boundary. A live Human Nodes card test produced clean `en-GB` speech and no internal metadata.

The Prologue is also separate. Its six contaminated MP3 recordings are no longer used. Prologue narration uses clean authored lines through the gesture-started DAVID browser-speech path.

## Audio architecture verified

| Audio function | Runtime path | Result |
|---|---|---|
| Prologue scenes 1–6 | `davidSpeak()` with authored lines in `shared/prologueScenes.ts` | Clean English browser speech; legacy Prologue MP3 path removed from playback |
| Fire chapter briefing | `/audio/fire-cards/volume-1-briefing.mp3` | Recorded English briefing; 71.57 seconds |
| Fire ambience | `/audio/fire-ambience.mp3` | Separate looping ambience; 13.58 seconds |
| Relays 2–12 chapter stories | `/audio/hall-stories/*.mp3` | Eleven English recordings; all files present and HTTP-accessible |
| Relay-card narration, Relays 2–12 | Authored card name, description, and date through `speakPlate()` | Clean browser speech; contaminated legacy card MP3s are not selected |
| Fire discovery-card narration | Fire card playback path | Separate recorded-card path retained and covered by existing tests |

The recorded chapter stories do not use browser speech fallback. If a recorded English hall-story file is missing, the story path remains silent rather than substituting an unverified voice.

## Chapter-by-chapter inventory

### Prologue

| Route | Narration | Verification | Finding |
|---|---|---|---|
| `/explore/prologue` | Six authored DAVID lines | Public live tap on `HEAR DAVID`; toggle-off and restart; Skip tested | Clean English line; no `<audio>` element; no contaminated MP3 playback |

The public scene-one line tested was:

> “The clock reads one minute to midnight. Not a clock on a wall. The Civilisation Clock — the one that measures whether humanity remembers what it built.”

The Prologue control changed from `HEAR DAVID` to `DAVID VOICE ON` during speech and returned to `HEAR DAVID` when switched off.

### Relay chapters

| Relay | Route | Recorded file | Duration | Transcription result | Live evidence |
|---:|---|---|---:|---|---|
| 1 Fire | `/explore/1` | `fire-cards/volume-1-briefing.mp3` | 71.57 s | Existing Fire audit confirmed recorded English briefing | Fire briefing, ambience, and controls previously live-tested |
| 2 Tree | `/explore/2` | `hall-stories/02_the-living-machine.mp3` | 22.42 s | English narration about timber, shelter, tools, ships, and bridges | Public Play tap advanced to `0:01 / 0:22` |
| 3 River | `/explore/3` | `hall-stories/03_the-liquid-highway.mp3` | 20.54 s | English narration about rivers, irrigation, transport, trade, and governance | Public route rendered active Play, Pause, Stop, and position controls; file served as `audio/mpeg` |
| 4 Horse | `/explore/4` | `hall-stories/04_the-steering-revolution.mp3` | 20.33 s | English narration about horse domestication, warfare, trade, communication, and distance | File present, mapped to Relay 4, and served as `audio/mpeg` |
| 5 Roads | `/explore/5` | `hall-stories/05_the-path-that-connected-everything.mp3` | 19.01 s | English narration about roads, logistics, cultural exchange, and empire | File present, mapped to Relay 5, and served as `audio/mpeg` |
| 6 Ships | `/explore/6` | `hall-stories/06_the-vessel-that-made-the-world-one.mp3` | 21.05 s | English narration about maritime technology, exploration, colonisation, and global trade | File present, mapped to Relay 6, and served as `audio/mpeg` |
| 7 Loom | `/explore/7` | `hall-stories/07_the-machine-that-wove-civilisation.mp3` | 18.02 s | English narration about the loom, Jacquard, punch cards, and computing | “Break.” transcription markers were pauses, not spoken metadata |
| 8 Rail | `/explore/8` | `hall-stories/08_the-iron-horse-that-standardised-time.mp3` | 25.15 s | English narration about standardised time, markets, geography, engineering, finance, and governance | “Break.” transcription markers were pauses, not spoken metadata |
| 9 Engine | `/explore/9` | `hall-stories/09_the-machine-that-multiplied-muscle.mp3` | 23.50 s | English narration about internal combustion, mobility, cities, agriculture, warfare, and dependency | “Break.” transcription markers were pauses, not spoken metadata |
| 10 AAA Triad | `/explore/10` | `hall-stories/10_automobiles-aviation-airwaves.mp3` | 21.82 s | English narration about aviation, automobiles, airwaves, connected life, and personal freedom | File present, mapped to Relay 10, and served as `audio/mpeg` |
| 11 Orbit | `/explore/11` | `hall-stories/11_satellites-space-stations-planetary-infrastructure.mp3` | 22.87 s | English narration about satellites, the internet, programmable systems, and planetary networks | File present, mapped to Relay 11, and served as `audio/mpeg` |
| 12 Human Nodes | `/explore/12` | `hall-stories/12_robots-ai-biosynthetics-quantum.mp3` | 20.69 s | English narration about biological intelligence, artificial systems, and the torus of consciousness | Public Play tap advanced to `0:01 / 0:20` |

All eleven hall-story assets returned HTTP status `200` and content type `audio/mpeg` from the public domain during the audit.

## Live interaction evidence

The following actions were performed against the public deployment rather than inferred from source files:

- Prologue `HEAR DAVID` started speech.
- Prologue DAVID toggle stopped speech and restored the audible-state control.
- Prologue `Skip` navigated to `/explore/1`.
- Tree chapter Play started the 22.42-second recorded story.
- River chapter rendered its active chapter narration player and controls.
- Human Nodes chapter Play started the 20.69-second recorded story.
- Human Nodes discovery cards opened and updated progress.
- The Quantum Computer card generated an `en-GB` browser utterance containing only authored English prose:

  > “Quantum Computer. Computers exploiting quantum mechanical phenomena to solve problems impossible for classical machines. Quantum computing could crack encryption, simulate molecules, and optimise global logistics. Date: 2019 CE.”

The card test captured no SSML, XML, locale code, voice name, prosody instruction, or implementation note.

## Regression and source checks

The focused audio and speech test run completed successfully:

```text
4 test files passed
25 tests passed
```

The run covered:

- hall-story URL mapping for Relays 1–12;
- existence and hashes of the published hall-story files;
- relay-card URL mapping;
- the Fire briefing and ambience paths;
- the absence of browser-speech fallback in recorded hall-story playback;
- authored-prose speech safety;
- the absence of SSML/XML metadata in the central speech boundary;
- active Story Play Bar wiring and the absence of autoplay.

The working tree was clean after the audit. Temporary transcription outputs created during verification were removed from `client/public/audio`.

## Findings and remaining boundaries

The recorded chapter narration is clean and correctly routed across the public EH3 exploration chapters. The verified voice identity is the supplied English recording for the recorded story files and the browser’s available English voice for authored card speech. The audit does not claim an exact match to the original 1970s recording voice.

The browser test environment reported zero installed speech voices, so it exercised the browser’s native English fallback for browser-generated speech. An iPhone may select its own available English voice. The authored text and language boundary remain the same.

The audit live-clicked representative chapter players rather than every Play button from Relays 4–11 individually. Every chapter file was separately checked for existence, public HTTP delivery, duration, route mapping, and English transcription. The shared chapter player is the same component used across those routes.

## Files and implementation references

- `client/src/lib/storyAudio.ts` — recorded story and relay-card URL mapping.
- `client/src/hooks/useHallStory.ts` — hall story and card narration routing.
- `client/src/components/StoryPlayBar.tsx` — recorded story controls.
- `client/src/lib/speechSafety.ts` — authored-prose safety boundary.
- `client/src/hooks/useDavidVoice.ts` — central DAVID browser-speech boundary.
- `client/src/pages/Prologue.tsx` — gesture-started Prologue narration.
- `server/storyteller.test.ts` — story mapping and asset integrity coverage.
- `server/relayCardAudio.test.ts` — relay-card asset coverage.
- `server/hallWalk.test.ts` — hall playback path coverage.
- `server/speechSafety.test.ts` — speech contamination regression coverage.
