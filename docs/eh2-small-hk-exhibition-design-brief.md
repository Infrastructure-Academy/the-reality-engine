# An Infrastructure Odyssey EH2 — small Hong Kong physical-exhibition design brief

**Status:** provisional design basis v0.1  
**Purpose:** size the complete twelve-relay exhibition for a physical-build feasibility and rent comparison while the investor-facing Guided Learning Platform is built as a digital twin.

## Decision recorded

The previous 40 m × 32 m relay-hall assumption is withdrawn. It was invented and is not a suitable small-Hong-Kong basis.

Maplewood Mall is a precedent for spatial thinking, room scheduling, and digital-twin communication. It is not a source of dimensions for EH2.

The physical concept must contain all twelve relays. Fire is Relay 1 and is the first content-complete worked example. The physical schedule must therefore size the complete venue, not enlarge Fire and treat it as the exhibition.

## Compact design basis

The current feasibility basis is **800 m² gross internal area**, approximately **8,611 ft²**. This is a compact modular exhibition rather than twelve large standalone halls.

Each relay is allocated a **30 m² clear relay zone**, nominally 5 m × 6 m. The zone must support five Web stations, progressive integration-depth content, a small number of standing visitors, display/media equipment, and a clear route. The five Webs are spatial stations within the relay zone; they are not five additional 30 m² rooms.

The balance is allocated to shared spaces: arrival and look-back, La Menara threshold, Planetary Engine host court, orientation and guide handoff, shared media/manuscript/archive stations, accessible circulation, toilets and back-of-house/service allowance. The allocation is a feasibility basis and must be tested against the final RDS sketches, accessibility, fire egress, building services, and landlord constraints.

| Space group | Quantity | Basis | Net area |
|---|---:|---:|---:|
| Relay zones | 12 | 30 m² each | 360 m² |
| Arrival / deep look-back / La Menara threshold | 1 group | 60 m² | 60 m² |
| Planetary Engine host and handoff court | 1 | 80 m² | 80 m² |
| Shared orientation, media, manuscript, archive and accessible learning | 1 group | 100 m² | 100 m² |
| Public circulation, walls and clearances | allowance | 20% of programmed net | 120 m² |
| Toilets, storage, plant, staff and service allowance | allowance | 80 m² | 80 m² |
| **Feasibility total** |  |  | **800 m² gross** |

The 800 m² figure is a design-basis target, not a measured property or a construction quotation. The RDS schedule and dimensioned plan must be revised together so the final net-to-gross calculation closes without double counting.

## Hong Kong rent scenarios

For the initial rent sensitivity, the user's planning assumptions are retained as editable scenarios: **HK$100/ft²/month for Central** and **HK$50/ft²/month for Kowloon**. These are not presented as a confirmed lease quote.

At 800 m², the area is approximately 8,611 ft². The resulting base rent is:

- Central scenario: **HK$861,100 per month** and **HK$10.33 million per year**.
- Kowloon scenario: **HK$430,550 per month** and **HK$5.17 million per year**.

These figures exclude management fees, rates, utilities, insurance, fit-out, deposits, staffing, maintenance, exhibition production, taxes, and landlord-specific conditions.

The market evidence supports keeping the scenarios editable. Cushman & Wakefield reported Q2 2026 effective high-street rents of HK$437/ft²/month for Central, HK$860 for Tsimshatsui, and HK$362 for Mongkok. Those are high-street retail benchmarks and are not directly interchangeable with a secondary-floor exhibition lease. Savills reported that Q2 2026 major shopping-centre rents fell 2.0% in Kowloon and that retail performance remained polarised. JLL reported Central Grade A office benchmarks above HK$130/ft²/month for One IFC and Two IFC, which is an office comparison rather than an exhibition lease.

Venue listings show the scale difference between short-term hire and a permanent build: examples include 2,300 ft² in Tai Kok Tsui at HK$9,600/day, 2,000 ft² in Tsimshatsui at HK$12,870/day, and 12,000 ft² near Central at HK$36,000/day. These are event-space listings, not evidence of a long-term rent.

## RDS and estimating rule

The physical feasibility workbook must contain one RDS row for every room, open space, circulation segment, service area, and relay zone. Each row will carry a permanent ID, use, length, width, clear height, net area, grossing category, Web allocation, integration-level allocation, occupancy assumption, equipment/media, finishes, power/data, environmental needs, acoustic needs, access and egress notes, adjacencies, and pricing fields.

The physical estimator will price the RDS schedule and quantities. The digital twin will use the same IDs, dimensions, levels and coordinates, but it will not claim to be a construction model or a final cadastral survey.

## Fixed spatial information model and BIM handoff

EH2 will use one controlled spatial register as the source of truth for the physical feasibility record and the investor-facing digital twin. The register will contain permanent room, zone, circulation, service, object and collateral IDs. It will also contain the local project coordinate, level, dimensions, area, height, access route, adjacency, Web allocation, integration level, asset links and estimator classification for each record.

The measured 2D block plan will be generated from that register. The Excel estimator will read the same room and quantity records. The Three.js application will read the approved spatial and asset records to place the walkable exhibition. A change to an approved room or zone must therefore update the register first, then flow to the plan, estimator and digital twin.

The method is BIM-informed and BIM-ready rather than a claim that a full BIM authoring model already exists. The next exchange target is an openBIM/IFC-compatible spatial and asset model, with stable IDs preserved between the RDS register, plan, estimator and 3D application. Revit or another BIM authoring tool may be used later for coordinated architectural, structural and building-services development when a real site, survey and engineering brief exist. The current Three.js model is the investor-facing real-time digital twin and is not a substitute for statutory or construction documentation.

## Human-centred garden and UIX test

The architects’ garden test is now part of the design basis. Every visitor should feel invited before being instructed. The arrival sequence therefore moves from a deep look-back grove, through the La Menara welcome threshold, into a DAVID welcome clearing and then into the Planetary Engine garden court. The court gives the visitor a visible choice of twelve relay doors without turning the exhibition into a confusing maze.

The plan marks five human conditions alongside the measured rooms: welcome, clearing, choice, pause/recovery and horizon. Green garden cues identify pause and orientation moments. Gold marks focus and relay thresholds. Red marks the recoverable guided sequence. These marks are experience criteria, not extra programmed area and do not change the 800 m² envelope.

The same test must work in the first-person 3D Guided Learning Platform. A visitor must be able to see where they are, understand the next invitation, explore a Web, return to the route, pause without blocking another visitor, and recognise the forward horizon. Children, adults, wheelchair users and visitors who want a quiet route must be able to understand the same spatial language. The plan is accepted only when an unfamiliar visitor can enter, choose, recover, pass all twelve relays and reach the Fractal Connector without needing a written explanation from staff.

## Wayfinding standard adopted for EH2

EH2 adopts IKEA’s behavioural wayfinding logic as a reference for the visitor route, while adapting it to a learning exhibition rather than a retail store. The reference pattern is a legible start point, a deliberate forward sequence, room-scale reveals, visible prompts at decision points, controlled opportunities to pause or branch, and a clear route to completion. The route must make it easy to pass every relay in order, while allowing a visitor to stop, explore the five Webs and return to the main sequence without becoming lost.

The physical plan therefore uses a continuous numbered route from outside arrival through La Menara, DAVID handoff, the Planetary Engine host court and relay rooms R01–R12, followed by the forward route and Fractal Connector approach. In the digital twin, the same route is represented by the same room, threshold, pillar-door and waypoint IDs. A visitor may enter a relay and explore its Web stations, but the next relay remains visually and logically recoverable.

IKEA’s logic is not copied as a commercial maze. EH2 must preserve clear orientation, accessible alternatives, visible facilities and emergency egress. The route is a guided learning sequence with optional discovery, not a restriction on safe movement. The wayfinding system will be tested as a complete journey by an unfamiliar visitor: find the entrance, understand the first decision, pass all twelve relays, locate facilities and reach the exit/Fractal Connector. The same test will be applied to the 3D digital twin.

The reference evidence includes the BBC account of IKEA’s circular design and one-way system, IKEA’s own Woodbridge store map showing departments, shortcuts, entrance, exit and floor changes, and Google’s IKEA indoor-maps case study showing labelled floor plans, indoor directions, floor switching and live location. Together these sources show that a route needs both a deliberate sequence and practical visitor control. EH2 adopts the sequence, reveal, landmark, shortcut and recovery logic. It does not copy retail pressure or make visitors feel trapped. MuseumNext guidance covers decision points, consistency, accessibility and complete-journey testing. Architectural museum-planning guidance covers linear, loop and hub-and-satellite circulation. Accessibility and statutory requirements for Hong Kong remain an architect and engineer coordination task.

The RDS harvest will be extensive. Each relay will have a parent relay-zone record, five Web-station records, five integration-depth records or linked content allocations, and linked collateral records for the supplied cards, films, plates, manuscripts, diagrams and other approved source material. Fire is the first content-complete worked example; the register still covers all twelve relays and must not imply that the remaining relay content has already been harvested or authored to the same depth.

## Sources

- BriefBuilder, “Room data sheets explained”: https://www.briefbuilder.com/room-data-sheets-explained/
- University of Michigan, “Room Data Sheet Format”: https://umaec.umich.edu/desguide/2.0-Procedures/2.1.2-Room-Data-Sheet-Format.pdf
- Autodesk Community, “Breaking Data Silos: Managing Spatial, Space and Asset Information for Smarter Digital Twins”: https://forums.autodesk.com/t5/community-blog-aec-english/breaking-data-silos-managing-spatial-space-and-asset-information-in/ba-p/13823145
- Cushman & Wakefield, “Hong Kong Retail MarketBeat Q2 2026”: https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q2/apac-and-gc/hong-kong-retail-marketbeat-q2-2026-final.pdf
- Savills, “Hong Kong Retail Leasing — Q2 2026”: https://www.savills.com.hk/research_articles/167189/238686-0
- JLL, “JLL raises 2026 Central Grade A office rent forecast to up to 15%”: https://www.jll.com/en-hk/newsroom/jll-raises-2026-central-grade-a-office-rent-forecast-to-up-to-15
- Storefront Hong Kong/Kowloon event-space listings: https://www.thestorefront.com/search/hong-kong/kowloon/event
- BBC, “How Ikea's shop layout influences what you buy”: https://www.bbc.com/worklife/article/20180201-how-ikea-has-changed-the-way-weshop
- IKEA, “Woodbridge store map”: https://www.ikea.com/us/en/files/pdf/65/a3/65a35814/woodbridge_store_map.pdf
- Google, “IKEA helps customers find their way with indoor Google Maps”: https://maps.google.com/help/maps/indoormaps/assets/casestudies/ikea-cs-20120622.pdf
- MuseumNext, “Museum Wayfinding: Six Ways to Help Visitors Navigate”: https://www.museumnext.com/article/developing-wayfinding-systems-in-museums/
- Architizer, “An Architect’s Guide To: Museum Planning”: https://www.architizer.com/blog/practice/details/architects-guide-museum-planning/
- U.S. Access Board, “Chapter 7: Signs”: https://www.access-board.gov/ada/guides/chapter-7-signs/


## BIM / wayfinding implementation revision v0.7

The v0.6 drawing was not sufficient for architect review: it annotated a measured room schedule but did not implement the route and visitor-control logic implied by the garden and IKEA evidence. The controlling package is now v0.7 plus `eh2-bim-spatial-model-v01.ifc` and `eh2-circulation-wayfinding-schedule-v01.*`.

The controlled model uses `EH2-LG-01` local coordinates in metres, with L00 as the exhibition level. It defines stable room IDs, pillar-door thresholds, waypoints, route segments, decisions, pauses, shortcuts, recovery paths and exit direction. Each relay mapping is explicit: `Pxx-DOOR` → `Rxx-HALL` → five Web stations (`Physical`, `Biological`, `Digital`, `Social`, `Consciousness`) → five integration levels (`L1 Notice` through `L5 Decide`). The Three.js twin must consume these identifiers rather than maintaining a separate invented layout.

The primary visitor sequence is arrival outside → La Menara → DAVID orientation → Planetary Engine host court → labelled relay pillar-door → relay room → five Web branches → return threshold → next relay → shared archive/media → Fractal Connector / exit horizon. Visitors retain control through named destinations, visible decision points, shortcut/recovery branches and an accessible/quiet bypass. These are functional spatial objects in the schedule and IFC property sets, not visual decoration.

The package remains provisional compact design-basis geometry. It does not claim a survey, final Revit model, statutory compliance, final fire/egress, MEP design, cadastral coordinates or final cost plan. ARR-01 and ARR-02 remain explicit reconciliation items before physical pricing.
