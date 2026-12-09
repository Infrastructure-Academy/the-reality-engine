# EH2 wayfinding source notes

## Verified sources

- MuseumNext, “Museum Wayfinding: Six Ways to Help Visitors Navigate”: https://www.museumnext.com/article/developing-wayfinding-systems-in-museums/
  - Wayfinding is the complete set of activities and implements that make a place navigable, not signs alone.
  - Effective systems use consistent placement and visual language, accessible information, landmarks, maps, signs and staff support.
  - A complete journey should be tested from entrance to destination, facilities and exit.
  - Wayfinding should be present at decision points and still allow exploration.

- U.S. Access Board, “Chapter 7: Signs”: https://www.access-board.gov/ada/guides/chapter-7-signs/
  - Permanent room and space identification is associated with doorways and should be visually and tactually accessible where applicable.
  - Directional signs provide direction to interior spaces and facilities.
  - Exit stairways, passageways and discharge routes require clear identification under the cited standards; Hong Kong statutory coordination is still required for EH2.

## Direct IKEA evidence

- IKEA, “Woodbridge store map”: https://www.ikea.com/us/en/files/pdf/65/a3/65a35814/woodbridge_store_map.pdf
  - IKEA’s own map explicitly labels Entrance, Showroom, Marketplace, departments, restaurant and café, exit, shortcuts and floor changes.
  - The showroom map uses a dotted, directional journey with numbered or named destinations and visible shortcut opportunities.
  - The map is both a behavioural route device and a practical recovery device: it helps a visitor understand the intended sequence and where to leave or shorten it.

- Google, “IKEA helps customers find their way with indoor Google Maps”: https://maps.google.com/help/maps/indoormaps/assets/casestudies/ikea-cs-20120622.pdf
  - IKEA described the large, enveloping floor plan as potentially overwhelming and said the goal was for visitors to feel comfortable and in control.
  - The case study records floor plans with department labels, indoor walking directions, floor switching and live location support.
  - This is important for EH2: a designed sequence must be paired with orientation and user control. A route that merely keeps a visitor moving is not sufficient UIX.

- BBC, “How Ikea’s shop layout influences what you buy”: https://www.bbc.com/worklife/article/20180201-how-ikea-has-changed-the-way-weshop
  - The article describes IKEA’s circular design, one-way system, mystery at corners and potential escape points.
  - These are retail behaviour mechanisms. EH2 adopts the legible sequence, reveal and shortcut/recovery logic, but not the commercial pressure to make visitors continue or buy.

## EH2 application

The v0.6 plan shows a numbered red route from outside entry through La Menara, DAVID orientation, the Planetary Engine host court, all twelve relay rooms in a serpentine order, the forward route, shared media/archive and exit/Fractal Connector approach. It also marks the human-centred garden test: welcome, clearing, choice, pause/recovery and a visible completion horizon. The route is keyed to the relay IDs and the digital-twin sequence.

The IKEA photographs supplied for review are therefore not being read as a request to copy a retail store. They are evidence of a complete wayfinding system: an overview board, department landmarks, explicit shortcuts, readable destinations, a primary sequence and a visitor’s ability to recover. EH2 must make those functions experiential in the first-person app, not merely mention them in a plan note.

Maplewood is used as a spatial-thinking precedent for entry anchoring, a public circulation spine, clustered destinations, shared/support spaces and a complete visitor journey. Maplewood dimensions are not copied into EH2. EH2 retains the provisional compact 20 m × 40 m / 800 m² basis and must still receive surveyed, accessibility, fire, egress, MEP and statutory coordination.


## Implemented BIM consequence — v0.7

The evidence is now represented as implementable spatial logic rather than annotation. `eh2-circulation-wayfinding-schedule-v01.json` defines named destinations, waypoint coordinates, threshold/door IDs, a primary sequence, shortcuts, recovery, decision points, pauses and completion direction. `eh2-bim-spatial-model-v01.ifc` carries the corresponding 20 room spaces, thresholds, waypoints and Web-station proxies with stable property-set IDs. The v0.7 plan is generated from this same controlled data.

The garden references are implemented as central host orientation, visible hierarchy, framed room reveals, primary and secondary routes, pause/recovery locations and choice without confusion. The IKEA evidence is implemented as a clear start, labelled destinations, deliberate sequence, route recovery, practical facilities/level information and a completion horizon. No commercial IKEA layout or retail pressure is being copied.

The implementation rule for the digital twin is: a visitor approaches `Pxx-DOOR`, reads the relay card above it, crosses `TH-Pxx`, enters `Rxx-HALL`, explores its five Web stations and five integration levels, and returns to a shared route waypoint. This relationship is represented in the `relay_pillar_room_web_level_mappings` collection and in IFC property sets.
