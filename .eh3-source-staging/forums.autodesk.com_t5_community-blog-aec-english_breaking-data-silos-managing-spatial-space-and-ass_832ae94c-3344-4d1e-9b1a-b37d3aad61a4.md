* [Subscribe to RSS Feed](https://forums.autodesk.com/autodesk/rss/message?board.id=architecture-engineering-construction-en-community-blog&message.id=1623)
* 
* Mark as New
* Mark as Read
* 
* Bookmark
* Subscribe
* 
* [Printer Friendly Page](https://forums.autodesk.com/t5/blogs/blogarticleprintpage/blog-id/architecture-engineering-construction-en-community-blog/article-id/1623)
* [Report](https://forums.autodesk.com/t5/notifications/notifymoderatorpage/message-uid/13823145)

# Breaking Data Silos: Managing Spatial , Space and Asset Information for Smarter Digital Twins

04-07-2026

25 min 51 sec read

Managing spatial data and asset information is essential for building high‑performance Digital Twins—but disconnected, siloed systems often slow progress and limit insights. In this post, we dive into how Autodesk’s ecosystem can streamline the entire process: from cleaning up complex models to unifying disparate data sources and turning them into meaningful, actionable intelligence.

Discover how the right tools can transform messy, inconsistent models into connected, intelligent environments—and unlock the true value of your assets.

Share:

* [](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fforums.autodesk.com%2Ft5%2Fcommunity-blog-aec-english%2Fbreaking-data-silos-managing-spatial-space-and-asset-information%2Fba-p%2F13823145)
* [](https://twitter.com/share?url=https%3A%2F%2Fforums.autodesk.com%2Ft5%2Fcommunity-blog-aec-english%2Fbreaking-data-silos-managing-spatial-space-and-asset-information%2Fba-p%2F13823145&text=Breaking%20Data%20Silos%3A%20Managing%20Spatial%20%2C%20Space%20and%20Asset%20Information%20for%20Smarter%20Digital%20Twins)
* [](https://www.linkedin.com/shareArticle?mini=true&url=https%3A%2F%2Fforums.autodesk.com%2Ft5%2Fcommunity-blog-aec-english%2Fbreaking-data-silos-managing-spatial-space-and-asset-information%2Fba-p%2F13823145&title=Breaking%20Data%20Silos%3A%20Managing%20Spatial%20%2C%20Space%20and%20Asset%20Information%20for%20Smarter%20Digital%20Twins)

Cover Page.jpg

**From Siloed Data to Smart Digital Twins** : Managing Space and Asset Information Effectively

In today’s data-driven design and construction world, **Digital Twins** are transforming how we manage assets. But one major challenge remains: **siloed data** .

The Problem with Silos

When spatial data, asset details, and model information are stored in separate systems, it becomes difficult to create a unified, intelligent view of a building or infrastructure. This fragmentation slows down decision-making and reduces the value of digital workflows.

Capability Gap.jpg

Organizing Space and Asset Information, Model clean up are necessary before prepare Digital Twin

To build a reliable Digital Twin, we need:

1. **Clean models** with accurate geometry
2. **Linked asset data** (location, type, status)
3. **Centralized platforms** that connect design, construction, and operations

Autodesk tools like **Forma** , **Tandem** , and **Construction Cloud** help bring this data together, enabling better planning, maintenance, and collaboration.

1. **Model Cleanup for Digital Twins**

A well-prepared model is key. That means:

1. **Removing unnecessary elements**
2. **Structuring Metadata**
3. **Ensuring Spatial Accuracy**
4. **Assigning the Element in correct Level it belongs to**
5. **Space/Room Assignment for each location**

Model Cleanup for Digital Twins — How

A raw BIM model delivered at project closeout is rarely Digital Twin-ready. It was built to answer design and construction questions, not operations questions. Cleanup bridges that gap. Here is how to approach each of the three areas:

A.  Removing Unnecessary Elements

**Why it matters:** Placeholder geometry, demolished elements, construction-phase scaffolding objects, and duplicate imports bloat the model and confuse downstream platforms. Tandem and similar tools import everything — you do not want ghost objects cluttering your asset register.

**Step-by-step:**

1. **Audit with a model checker** — Run the model through **Autodesk Model Coordination** or a third-party tool like BIM Collab or Solibri. Look for: elements with no classification, duplicated geometry in the same location, and objects on "demolish" or "temporary" phase filters.
2. **Purge unused families and groups** — In Revit, use _Manage → Purge Unused_ to remove unplaced families, materials, and line styles that inflate file size without contributing to the Digital Twin.
3. **Remove design-only annotation** — Details, keynotes, and filled regions exist for drawing production. They add no value to a twin. Strip or isolate them into a separate file before handover.
4. **Check phase filters** — Make sure only "New Construction" or "Existing" phase elements are in scope. Demolished and proposed-future elements should be clearly isolated or removed.

_Example:_ A structural model exported to a Digital Twin platform contained 400+ generic placeholder columns from an early design option that was never deleted. Filtering by IfcColumn returned a meaningless asset list. A 20-minute purge session resolved it.

Model Cleanup.jpg

**Diagram 2 — Model Cleanup Workflow** sits at the top of the Model Cleanup section, before the step-by-step text. The three-column layout mirrors your three cleanup areas, and the converging arrow at the bottom reinforces the payoff: everything feeds into a publish-ready Digital Twin.

1. **Linked Asset Data — What & How**

**Linked asset data** means every physical asset in your building or infrastructure is not just _visible_ in the model — it is _connected_ to a living record of information about that asset. Think of it as giving every door, air handler, pump, luminaire, or structural beam its own digital identity card.

**What should be linked?**

At a minimum, each asset record should carry:

* **Identity data** — Asset ID, name, category/type (e.g., "VAV Box," "Fire Damper," "Chiller"), and manufacturer/model number
* **Location data** — Which floor, room, zone, or coordinate it occupies; ideally tied to its geometry in the BIM model so it is spatially queryable
* **Status data** — Is it installed, commissioned, under warranty, due for maintenance, or decommissioned?
* **Operational data** — Rated capacity, installation date, expected service life, last inspection date
* **Document links** — O&M manuals, submittal sheets, inspection records, warranty certificates

**Diagram 1 — Linked Asset Data** sits right after the "What should be linked?" paragraph. It shows the five data categories (Identity, Location, Status, Operational, Documents) all feeding into a single Digital Twin node —

ChandanSutradhar_2-1773815642859.png

**How do you actually link it?**

The practical workflow depends on your toolchain, but a common path using Autodesk tools looks like this:

1. **Assign parameters in Revit** — Every asset family should carry shared parameters (e.g., Asset\_ID, Manufacturer, Model\_Number, Warranty\_Expiry). Use a consistent parameter naming convention across all disciplines so MEP, architectural, and structural assets speak the same language.
2. **Classify with a standard** — Apply a classification system such as **Uniformat** , **Omniclass** , or your client's proprietary taxonomy to every asset. This is what allows Tandem or a CMMS to later sort, filter, and report by asset class.
3. **Export and validate** — Use tools like **Autodesk Construction Cloud (ACC)** or a COBie export to produce a structured asset register. Review it for gaps: missing IDs, null location fields, duplicate entries.
4. **Import into a platform** — Push the validated asset register into **Autodesk Tandem** , where each asset becomes a node in the Digital Twin graph, spatially pinned to its location in the model. From here, IoT sensor feeds, work order systems, or energy meters can be connected to the same node.
5. **Maintain the link** — The biggest failure point is letting the model and the asset register drift apart after handover. Establish a change management protocol: if an asset is replaced in the field, the Tandem record and the as-built model are updated in the same workflow, not separately.

**A practical example:** A facilities team managing a hospital campus links every air handling unit in Tandem to its Revit geometry, its BACnet control point, and its preventive maintenance schedule in their CMMS. When a sensor detects abnormal vibration, the FM technician opens Tandem on a tablet, taps the flagged AHU, and immediately sees its maintenance history, manual, and warranty status — all without calling the design team or hunting through filing cabinets.

**B.Structuring Metadata**

**Why it matters:** Geometry alone is not a Digital Twin. Without consistent, complete metadata, the model is just a pretty 3D picture. Structured metadata is what makes assets searchable, reportable, and connectable to real-world data streams.

**Step-by-step:**

1. **Establish a parameter template** — Before cleanup begins, define the required parameter set for each asset category (mechanical, electrical, plumbing, architectural). Document it in an **Asset Information Requirements (AIR)** sheet. This becomes your acceptance checklist.
2. **Use Dynamo or a data manager to audit completeness** — A simple Dynamo script can query every element of a given category and flag those missing required parameters. Export the results to Excel, assign fixes to the responsible discipline, and re-run until the hit rate is acceptable (aim for >95% completeness on primary parameters).
3. **Normalize naming conventions** — "AHU-01," "AHU01," "Air Handler 1," and "AH-01" are four names for the same asset type. Pick one convention and apply it globally using a find-and-replace script in Dynamo or the Revit parameter manager.
4. **Validate against the COBie schema** — COBie (Construction Operations Building Information Exchange) is essentially a standardized Digital Twin handover checklist. Export a COBie spreadsheet from Revit and check which required fields are empty. The gaps tell you exactly what metadata still needs authoring.
5. **Embed document references** — Where possible, store hyperlinks or document IDs (pointing to ACC folders) directly in asset parameters so the Digital Twin can surface the right document when that asset is selected.

_Example:_ A mechanical contractor submitted a model where 60% of VAV boxes had no ServicedArea parameter populated. Using a Dynamo script, the project BIM manager identified all 240 instances in under five minutes and sent a targeted RFI. The corrected model came back compliant with the AIR within one revision cycle.

C.Ensuring Spatial Accuracy

**Why it matters:** A Digital Twin that does not reflect physical reality will erode user trust quickly. If a Tandem model shows a pump on Level 3 but it is physically on Level 2, maintenance crews stop trusting the twin entirely.

Spatial Accuracy.jpg

Step-by-step:

1. **Compare model to point cloud** — If a scan was captured during or after construction, bring the point cloud into **Autodesk ReCap** and overlay it with the design model in **Revit** or **Navisworks** . Look for systematic offsets (entire floors or wings shifted) and localized discrepancies (walls built in a different position, equipment relocated during commissioning).
2. **Validate room and space boundaries** — In Revit, run the _Room Separation_ check and confirm every room/space element is properly bounded and carries the correct room name and number. Spaces drive zone-based queries in the Digital Twin (e.g., "show me all assets in Zone 4B").
3. **Check coordinate systems** — Confirm the model's shared coordinates are set correctly and match the site survey. A misaligned model will not overlay properly with GIS layers or other federated models in Forma or Tandem.
4. **Walk the floors with the model** — For high-value assets, a physical verification walkthrough with a tablet and the model loaded in the **Autodesk Viewer** or **Tandem mobile app** is worth the time. Scan QR/NFC asset tags if they have been installed and confirm they resolve to the right model objects.
5. **Lock the as-built baseline** — Once spatial accuracy is confirmed, publish a versioned IFC or Tandem snapshot as the "as-built baseline." All future updates are deltas against this baseline, preserving a reliable historical record.

_Example:_ After a hospital fit-out, the mechanical model showed four inline pumps located in a plant room on Level B1. A site walk revealed two had been relocated to Level B2 during construction coordination. Correcting the model before Tandem import prevented incorrect preventive maintenance routing for those assets from day one.

D. Assigning Elements to the Correct Level

**Why it matters for a Digital Twin**

Room.jpg

In a BIM model, every element must sit on the correct floor level. If a mechanical unit physically lives on Level 3 but was modelled on Level 2 for convenience, Tandem will import it to the wrong floor — and FM teams will waste time hunting for assets that the system says are somewhere else. Level assignment is the foundation of spatial trust in a Digital Twin.

**Step-by-step:**

**Step 1 — Establish a level structure that mirrors the physical building**

Before modelling or cleanup begins, confirm that the level grid in Revit exactly matches the architectural survey. Every level must have a real physical reference: finished floor elevation, structural slab top, or nominated datum. Levels should be named consistently across all disciplines using a shared naming convention — for example, L00 Ground, L01 First, L02 Second, RF Roof. Discipline-specific level offsets (e.g. an MEP team working from bottom-of-structure) should be documented and reconciled against the architectural datum.

_Tool:_ In Revit, go to _Architecture → Levels_ and confirm each level elevation matches the structural engineer's confirmed floor heights.

**Step 2 — Audit elements for incorrect level hosting**

Run a systematic audit to find elements hosted to the wrong level. A common cause is copy-pasting elements between levels without re-hosting, or modelling equipment on a reference plane level rather than the actual floor level.

Use a Dynamo script or the native Revit _Schedule_ tool to extract every element's Level parameter and compare it to its Elevation value. Any element whose elevation is more than one storey away from its hosted level is a candidate for correction.

_Dynamo workflow:_ Collect all elements by category → extract Level and Offset from Level parameters → filter for offsets greater than a defined threshold (e.g. ±3500mm for a typical floor-to-floor height) → export flagged elements to Excel for discipline review.

**Step 3 — Reassign elements to their correct level**

For individual elements: select the element → open _Properties_ → change the Level dropdown to the correct floor. Revit will recalculate the offset automatically.

For bulk reassignment (e.g. an entire discipline model imported at the wrong level): use _Manage → Phases_ or re-link the model with a corrected shared coordinate offset. Confirm with the originating discipline before making global changes.

**Step 4 — Validate structural and architectural agreement**

For elements that span levels (columns, curtain walls, multi-storey shafts), confirm the Base Level, Base Offset, Top Level, and Top Constraint are all set deliberately and match the structural engineer's intent. These are frequent sources of level confusion because the element appears on both levels in schedules.

_Rule of thumb:_ A column should be hosted to its Base Level. An AHU should be hosted to the level of the slab it sits on — not the level above, even if that is where the supply duct connects.

**Step 5 — Re-export and verify in Tandem or ACC**

After corrections, re-export the IFC or publish to ACC. Open the model in Autodesk Tandem and use the floor filter to step through levels one by one. Confirm that assets visible on each level correspond to what a site visitor would physically encounter on that floor. If a floor filter reveals assets bleeding across levels, return to the model for further correction.

_Example:_ A hospital project had 47 fan coil units assigned to Level B1 because the MEP engineer had modelled an entire floor section on the wrong level early in the project and never corrected it. Running a Dynamo elevation audit identified all 47 in ten minutes. After reassignment, the Tandem floor-by-floor view matched the commissioning team's field notes for the first time.

ChandanSutradhar_5-1773815642981.png

**E. Space and Room Assignment for Each Location**

**Why it matters for a Digital Twin**

Rooms and spaces in a BIM model are not just annotations — they are the geographic containers that give every asset a queryable location in the Digital Twin. When a facilities manager asks "show me all assets in the Intensive Care Unit" or "list every fire damper on Level 2 East Wing," the answer depends entirely on whether each asset has been correctly placed inside a properly bounded room or space object. Without this, spatial queries return nothing, and zone-based maintenance planning is impossible.

Space-Location.jpg

**Step-by-step:**

**Step 1 — Create and bound all rooms in the architectural model**

Rooms must be placed in every enclosed area before any space assignment work begins. In Revit, rooms are placed using _Architecture → Room_ , and they require fully enclosed room-bounding elements (walls, room separation lines, floors, ceilings) to calculate area and volume correctly.

Common issues to resolve at this stage:

* Open-plan areas that need room separation lines to subdivide them into named zones
* Double-height or atrium spaces that need a ceiling or upper limit plane
* Corridors and circulation areas left unroomed
* External areas (terraces, plant decks) needing explicit room definition if assets are located there

_Tool:_ Use _Architecture → Room Separator_ lines to close off areas where walls alone do not create a complete boundary. Run _Manage → Review Warnings_ and look for "Room is not in a properly enclosed region" — resolve all instances before proceeding.

**Step 2 — Assign names and numbers consistently**

Every room must carry a Room Name and Room Number that match the official room schedule from the client or architect. These become the primary identifiers in the Digital Twin and in the asset register. Inconsistent naming — "Meeting Room 3A" in the model versus "Conference 3A" in the CAFM system — breaks the link between the twin and the operational database.

_Best practice:_ Import the client's room schedule into Revit as a linked data source or use a Dynamo script to push room numbers and names from an Excel master list directly into the Revit room properties. This eliminates manual transcription errors.

**Step 3 — Place MEP spaces linked to architectural rooms**

The architectural model defines rooms; the MEP model defines spaces. Spaces in Revit MEP are used for energy analysis and, critically, to assign mechanical assets to zones. Every room in the architectural model should have a corresponding space in the MEP model.

In a linked model workflow:

1. Open the MEP model.
2. Go to _Architecture → Space_ (not Room).
3. Use _Place Spaces Automatically_ — Revit will read the room boundaries from the linked architectural model and generate spaces for each enclosed area.
4. Manually place spaces in any areas that were not automatically captured.
5. Confirm that every space has a Space Name and Space Number that matches the linked room.

**Step 4 — Assign assets to rooms and spaces**

Assets are assigned to spaces through their host level and physical position. In Revit, an MEP element placed within the boundary of a space automatically inherits the space's Room: Name and Room: Number parameters — these populate as read-only fields on the element's properties.

To check assignment: select any asset → open _Properties_ → look for the Space field. If it reads "Not Enclosed" or is blank, the asset is physically outside all space boundaries and will have no room association in the Digital Twin.

_Bulk audit:_ Create a Multi-Category Schedule in Revit that includes Category, Mark, Level, and Space: Name. Filter for rows where Space: Name is blank — these are the unassigned assets that need correction.

**Step 5 — Handle assets on the boundary or in plant rooms**

Plant rooms and service corridors often contain the highest density of assets, yet are frequently the last spaces to be properly bounded and named. Every plant room must be a named space, even if it is not part of the occupied programme.

For assets that straddle a space boundary (e.g. a VAV box mounted in a ceiling void between two rooms): the convention is to assign the asset to the space it _serves_ , not the space its physical body occupies. Document this convention in the BIM Execution Plan so all disciplines follow it consistently.

**Step 6 — Validate and export for Tandem**

Export a COBie spreadsheet and check the Space tab: every space should have a name, level, and gross area. Check the Component tab: every asset should reference a valid space name in the Space column. Blank space entries in the Component tab are the Digital Twin handover failure point — they mean assets exist in the register but are locationless in the twin.

Import to Tandem and use the room filter or zone query to confirm assets resolve correctly to their spaces. A simple acceptance test: query "all luminaires in Room 204" — if the result matches the physical count from the commissioning sheet, the assignment is correct.

_**Example:**_ A university campus handover had 1,200 assets with blank space assignments because the MEP consultant had modelled the spaces in a separate file that was never linked. A two-day session of placing spaces automatically against the architectural link, followed by a Dynamo push of space-to-asset assignments, resolved the entire building's spatial data in time for the Tandem go-live date.

ChandanSutradhar_7-1773815643051.png

3: Centralized Platforms that Connect Design, Construction, and Operations

**Why it matters for a Digital Twin**

The biggest threat to a Digital Twin is not bad data — it is data that lives in the right place at the wrong time, or in the wrong place altogether. Design teams work in authoring tools. Construction teams work in field management apps. Operations teams work in CAFM and CMMS systems. Without a centralized platform that spans all three phases, information is manually re-entered at every handover, errors multiply, and the Digital Twin starts its operational life already out of date.

A centralized platform eliminates these re-entry cycles by maintaining a single, connected data environment from the first design file to the last maintenance record.

**The three phases and what each needs**

Before diving into tools, it helps to map what each phase is actually trying to do with data:

During design, teams need to author, coordinate, and clash-detect across disciplines. The data priority is geometric accuracy and design intent. During construction, teams need to manage submittals, RFIs, daily reports, quality inspections, and as-built markups. The data priority is traceability and change management. During operations, teams need to locate assets, raise work orders, track warranties, and plan preventive maintenance. The data priority is accessibility and currency — the right person finding the right information fast.

A centralized platform must serve all three without forcing any phase to compromise its core workflow.

**Step-by-step: building a connected data environment using Autodesk tools**

**Step 1 — Establish Autodesk Construction Cloud (ACC) as the common data environment (CDE)**

ACC is the connective tissue. Every other Autodesk tool in the stack — Revit, Forma, Tandem, Civil 3D — publishes to and reads from ACC. Setting it up correctly at project start prevents fragmentation later.

* Create a single ACC project hub for the entire project lifecycle. Resist the temptation to create separate hubs for design and construction — a shared hub means every design file revision is visible to the construction team without a manual transfer.
* Set up folder permissions by phase and discipline: Design team access to authoring folders, Construction team access to RFI and submittal folders, read-only access to issued-for-construction documents for the FM team from day one.
* Activate _Document Management_ with a defined transmittal and revision workflow. Every document revision must be issued through ACC — not emailed separately — so there is a single version history.

_Example:_ On a commercial office project, the structural engineer issued a slab revision directly by email to the contractor, bypassing ACC. The Revit model in ACC still showed the original slab level. Three weeks of coordination were built on the wrong datum. The fix was a project protocol requiring all document issuance through ACC's transmittal function, with email confirmations only as secondary notification.

**Step 2 — Use Autodesk Forma for early-stage design data**

Forma handles the generative and urban-scale design phase — site analysis, massing studies, environmental simulation — and feeds the outcomes directly into the design pipeline in ACC.

* Upload site boundaries and regulatory constraints into Forma. Run wind, daylight, and noise simulations at massing stage. The simulation outputs become design-influencing data, not informal sketch decisions.
* Connect Forma to the ACC project so that approved massing proposals are published as versioned reference geometry. The downstream Revit team links the Forma output as a reference model, ensuring the detailed design is always anchored to the approved massing.
* Forma's spatial program data (areas, unit counts, floor efficiencies) feeds into the Digital Twin's asset register as the first layer of spatial metadata — even before a single element is modelled in detail.

_Example:_ A residential developer used Forma to test 14 massing options against daylight and wind criteria before committing to a scheme. The winning scheme's approved massing was published to ACC, and the architect linked it directly into Revit. No manual re-drawing of the approved outline — the Revit model was generated from the Forma output, preserving spatial accuracy from concept through to construction.

**Step 3 — Manage construction-phase data through ACC Build**

ACC Build is where the construction team operates: RFIs, submittals, daily logs, punch lists, and quality inspections. The critical step is connecting construction-phase activity directly back to the model elements.

* Activate _RFI Management_ in ACC Build and link every RFI to the relevant model element or sheet. When an RFI resolves a clash or changes a specification, the linked element in the model can be updated in the same workflow — the change is traceable from query to resolution to model revision.
* Use _Submittals_ to track equipment approvals. When a mechanical contractor submits an alternative AHU model for approval, the submittal record in ACC Build holds the datasheet, the approval status, and the installation date. This becomes the source record for the asset register in Tandem at handover — not a separate spreadsheet.
* Activate _Quality Checklists_ for installation inspections. Each checklist is tied to a location and a model element. When a ceiling FCU passes its commissioning inspection, the checklist record in ACC creates an auditable installation history that transfers to the Digital Twin at handover.

_Example:_ A hospital contractor used ACC Build's quality checklist tool to record 3,400 commissioning inspection events across 12 MEP systems. At handover, the FM team received a Tandem Digital Twin where every asset had its installation inspection record linked — not as a separate PDF archive, but as a queryable field on the asset node.

**Step 4 — Transition to Autodesk Tandem for operational Digital Twin management**

Tandem is the operational Digital Twin platform. The transition from ACC to Tandem is the most important handover event in the project lifecycle, and it must be planned from the beginning — not treated as a day-one task after practical completion.

* Define the _Facilities Information Requirements (FIR)_ at project start. This document specifies exactly what data must be present in Tandem on day one: which asset categories, which parameters, which document links. The FIR drives the AIR (Asset Information Requirements) that the design and construction team populate throughout the project.
* Use ACC's _Model Coordination_ module to validate models against the FIR before importing to Tandem. Models that fail the validation — missing parameters, unassigned levels, blank space names — are returned for correction before handover proceeds.
* Import the validated IFC or ACC model to Tandem. Tandem reads the Revit geometry, the room and space structure, the level hierarchy, and the asset parameters as a single connected import. The result is a navigable 3D model where every asset is spatially located, categorised, and pre-loaded with its construction-phase data.
* Connect Tandem to the FM team's CMMS (Computerized Maintenance Management System) via API or the Tandem integration layer. Work orders raised in the CMMS appear against the asset in Tandem. Sensor feeds from the BMS (Building Management System) can be connected to asset nodes, so a live temperature reading from a BACnet point is visible on the same AHU record that holds its warranty and maintenance history.

_Example:_ A university estate team configured Tandem before the building opened. On day one, every room was named, every asset was located, and every maintenance schedule was pre-loaded from the contractor's commissioning data. The first reactive maintenance call came in six days after opening — the FM technician opened Tandem on a tablet, searched the room number, tapped the flagged luminaire, and had the manufacturer's contact, warranty expiry, and replacement lamp specification in fifteen seconds.

**Step 5 — Maintain the data loop: operations feeding back into design**

A truly connected platform does not stop at handover. The operational data accumulated in Tandem becomes the evidence base for future design decisions — refurbishments, extensions, energy retrofits.

* Set up a data export cadence from Tandem: monthly asset condition summaries, energy consumption by zone, and maintenance frequency by system type. These reports feed into the client's capital planning process.
* When a refurbishment project begins, the Tandem model becomes the starting point for the new Revit authoring file. The as-operated geometry, confirmed asset positions, and verified room data eliminate the survey phase that would otherwise be needed.
* Any changes made during the refurbishment — new assets installed, rooms reconfigured, levels renamed — are fed back into Tandem after construction, keeping the Digital Twin current.

This closes the loop: design informs construction, construction informs operations, and operations informs the next cycle of design. The platform is not a handover deliverable — it is a living system.

CDE Platform.jpg

The diagram maps the full lifecycle — Forma and Revit feeding into ACC at the design stage, ACC Build managing construction-phase records in the centre, and Tandem connecting to CMMS and IoT sensors in operations. The dashed return arc at the bottom represents the operational feedback loop back into the next design cycle, which is the point that most Digital Twin discussions miss entirely.

The complete set of sections now looks like this across your post or series:

|**Section** |**Core focus** |**Platform/tool** |
| --- | --- | --- |
|Linked asset data |What to link and how |Revit shared parameters → Tandem |
|Model cleanup — remove elements |Purge, phase-filter, audit |Model Coordination, Revit Manage |
|Model cleanup — structure metadata |Parameters, COBie, naming |Dynamo, COBie, ACC |
|Model cleanup — spatial accuracy |Point cloud, coordinates, spaces |ReCap, Navisworks, Tandem mobile |
|Level assignment |Elevation audit, re-host |Dynamo, Revit Properties |
|Space and room assignment |Room bounds, MEP spaces, schedule audit |Revit Room Separator, COBie |
|Centralized platforms |Design → construction → operations loop |Forma, ACC, ACC Build, Tandem, CMMS, BMS |

This cleanup process ensures that the Digital Twin reflects the real-world environment and supports smart decision-making.

Conclusion Page.jpg

Unlocking the Power of Connected Data

By breaking down silos and integrating spatial and asset data, we move toward **intelligent, responsive systems** . Digital Twins can then support predictive maintenance, energy efficiency, and long-term asset performance.

Conclusion: The Digital Twin Is Only as Strong as the Data Behind It

A Digital Twin is not a technology project. It is a data discipline — and discipline, by definition, has to be practiced consistently, from the earliest design decision to the last maintenance record filed years into a building's operational life.

Throughout this post, we have walked through the foundational work that makes a Digital Twin genuinely useful rather than merely impressive: linking asset data so every physical object has a traceable identity, cleaning models so the geometry reflects reality rather than construction-phase convenience, assigning every element to its correct level and room so spatial queries return trustworthy answers, and connecting the whole through a centralized platform that keeps design, construction, and operations speaking the same language.

None of these steps are glamorous. Auditing level assignments, resolving room boundary warnings, chasing blank COBie fields, normalizing parameter names — this is painstaking, methodical work. But it is precisely this work that separates a Digital Twin that sits unused after handover from one that the FM team reaches for every single day.

**The cost of skipping it is always higher than the cost of doing it.**

When spatial data is wrong, maintenance crews waste time on-site searching for assets the system has placed on the wrong floor. When asset records are incomplete, procurement teams re-purchase equipment whose warranty is still active. When the model and the real building drift apart, the Digital Twin stops being trusted — and the moment it stops being trusted, it stops being used. The investment in the platform is lost, and the operational intelligence that should have been accumulating simply never does.

**But when the foundation is right, the payoff compounds.**

A well-structured Digital Twin does not just answer today's maintenance question. It builds a body of operational evidence — energy consumption by zone, failure frequency by asset type, maintenance cost by system — that makes every future decision sharper. Refurbishment scopes become evidence-based. Capital replacement programmes are planned from real performance data rather than manufacturer estimates. Energy retrofit strategies are targeted at the zones where the data shows the greatest inefficiency, not the zones that seem most obvious.

This is the real promise of Digital Twins: not that they replace human judgement, but that they give human judgement something solid to stand on.

**Where to go from here**

If you are at the start of a project, write your Facilities Information Requirements document before the design team models a single element. Every parameter you define now is data you will not have to chase at handover.

If you are mid-project, run a COBie export today. The blank fields you find are a precise list of what will be missing from your Digital Twin at handover — and there is still time to close the gaps.

If you are approaching handover, validate your model in Autodesk Tandem before practical completion, not after. Every correction made while the contractor is still on site costs a fraction of what it costs once the project team has demobilised.

And if you are already in operations with a Digital Twin that has drifted from reality — start with one floor, one system, one asset category. Get that right. Prove the value internally. Then expand. A Digital Twin does not have to be perfect to be useful; it has to be trusted, and trust is built one accurate record at a time.

Labels:

* [Industry viewpoints](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/industry%20viewpoints)
* [Trending topics and solutions](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/trending%20topics%20and%20solutions)

0 Likes

[](https://forums.autodesk.com/t5/blogs/v2/blogarticlepage.kudosbuttonv2.kudoentity:kudoentity/kudosable-gid/13823145?t:ac=blog-id/architecture-engineering-construction-en-community-blog/article-id/1623&t:cp=kudos/contributions/tapletcontributionspage&ticket=AK1DjAXC6e94_-1 "Click here to like this post.")

2660 Views

Tags (5)

* Tags:
* [autodesk community](https://forums.autodesk.com/t5/tag/autodesk%20community/tg-p/board-id/architecture-engineering-construction-en-community-blog)
* [Autodesk Revit](https://forums.autodesk.com/t5/tag/Autodesk%20Revit/tg-p/board-id/architecture-engineering-construction-en-community-blog)
* [Autodesk Tandem](https://forums.autodesk.com/t5/tag/Autodesk%20Tandem/tg-p/board-id/architecture-engineering-construction-en-community-blog)
* [Digital twin](https://forums.autodesk.com/t5/tag/Digital%20twin/tg-p/board-id/architecture-engineering-construction-en-community-blog)
* [Facility Managment](https://forums.autodesk.com/t5/tag/Facility%20Managment/tg-p/board-id/architecture-engineering-construction-en-community-blog)

[Report](https://forums.autodesk.com/t5/notifications/notifymoderatorpage/message-uid/13823145)

* [Back to Blog](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog "Community Blog (AEC - English)")
* [Previous](https://forums.autodesk.com/t5/community-blog-aec-english/member-spotlight-firas-noori/ba-p/14067194 "Member Spotlight: Firas Noori")
* [Next](https://forums.autodesk.com/t5/community-blog-aec-english/information-governance-how-to-convert-data-to-assets/ba-p/14015596 "Information Governance:   How to Convert Data to Assets")

1 Comment

You must be a registered user to add a comment. If you've already registered, sign in. Otherwise, register and sign in.

* [Comment](https://forums.autodesk.com/plugins/common/feature/oauth2sso_v2/sso_login_redirect?redirectreason=permissiondenied&referer=https%3A%2F%2Fforums.autodesk.com%2Ft5%2Fcommunity-blog-aec-english%2Fbreaking-data-silos-managing-spatial-space-and-asset-information%2Fba-p%2F13823145%23comment-on-this)

Related blog posts

[](https://forums.autodesk.com/t5/community-blog-aec-english/revit-ai-development-practice-comparative-testing-of-four-coding/ba-p/14370461)

### [Revit AI Development Practice: Comparative Testing of Four Coding Agents and Skills, Agent:Revit-Bridge](https://forums.autodesk.com/t5/community-blog-aec-english/revit-ai-development-practice-comparative-testing-of-four-coding/ba-p/14370461)

This year, I shared my open-source project revit-rag at AU26. While preparing for the presentation, with the emergence of Fable and Astra, I gradually realized that much of the work that previously re...

23 min 16 sec read

12-07-2026

* [Tips](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tips)
* [Trending topics and solutions](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Trending%20topics%20and%20solutions)

[](https://forums.autodesk.com/t5/community-blog-aec-english/navisworks-nwf-vs-nwc-vs-nwd-what-s-the-difference/ba-p/14290286)

### [Navisworks NWF vs. NWC vs. NWD: What’s the Difference](https://forums.autodesk.com/t5/community-blog-aec-english/navisworks-nwf-vs-nwc-vs-nwd-what-s-the-difference/ba-p/14290286)

One of the most important items that’s misunderstood about Navisworks, next to Search Sets, isn’t the use of the software, It’s the file types. Navisworks has three types of files, NWFs, NWCs & NWDs. ...

2 min 53 sec read

12-03-2026

* [Customer stories](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Customer%20stories)
* [Industry viewpoints](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Industry%20viewpoints)
* [Tips](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tips)
* [Tutorials](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tutorials)

[Connects Claude and ChatGPT to Autodesk 3ds Max via MCP](https://forums.autodesk.com/t5/community-blog-m-e-english/connects-claude-and-chatgpt-to-autodesk-3ds-max-via-mcp/ba-p/14364196)

### [Connects Claude and ChatGPT to Autodesk 3ds Max via MCP](https://forums.autodesk.com/t5/community-blog-m-e-english/connects-claude-and-chatgpt-to-autodesk-3ds-max-via-mcp/ba-p/14364196)

With the arrival of 3ds Max 2027.3's native MCP server, we can now connect assistants like Claude and ChatGPT directly to our scenes. I share how to set up both connections, the details to consider an...

6 min 36 sec read

12-01-2026

* [Product news and updates](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Product%20news%20and%20updates)
* [Tips](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tips)
* [Trending topics and solutions](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Trending%20topics%20and%20solutions)
* [Tutorials](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tutorials)

[Georeferencing in Revit: understanding and mastering coordinates, from GIS to IFC](https://forums.autodesk.com/t5/community-blog-aec-english/georeferencing-in-revit-understanding-and-mastering-coordinates/ba-p/14348446)

### [Georeferencing in Revit: understanding and mastering coordinates, from GIS to IFC](https://forums.autodesk.com/t5/community-blog-aec-english/georeferencing-in-revit-understanding-and-mastering-coordinates/ba-p/14348446)

Georeferencing a Revit model is not just about moving a survey point or entering coordinates. To work correctly with a surveyor, a DWG file, Civil 3D, a GIS, or an IFC, you need to understand the rela...

15 min 2 sec read

11-24-2026

* [Industry viewpoints](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Industry%20viewpoints)
* [Tips](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tips)
* [Tutorials](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tutorials)

[The Future of Simulation: FlexSim, AI, and Digital Twins — ISC 2026 Overview](https://forums.autodesk.com/t5/community-blog-d-m-english/the-future-of-simulation-flexsim-ai-and-digital-twins-isc-2026/ba-p/14346991)

### [The Future of Simulation: FlexSim, AI, and Digital Twins — ISC 2026 Overview](https://forums.autodesk.com/t5/community-blog-d-m-english/the-future-of-simulation-flexsim-ai-and-digital-twins-isc-2026/ba-p/14346991)

Hello, Autodesk community!
       In today’s engineering world, we have long been accustomed to jewel-like precision in 3D design, deep parametric relationships, and routine automation with tools like...

10 min 6 sec read

11-23-2026

* [Customer stories](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Customer%20stories)
* [Industry viewpoints](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Industry%20viewpoints)
* [Product news and updates](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Product%20news%20and%20updates)
* [Tips](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tips)
* [Tutorials](https://forums.autodesk.com/t5/community-blog-aec-english/bg-p/architecture-engineering-construction-en-community-blog/label-name/Tutorials)

About the Author

[ChandanSutradhar](https://forums.autodesk.com/t5/user/viewprofilepage/user-id/2814750 "ChandanSutradhar")

### [ChandanSutradhar](https://forums.autodesk.com/t5/user/viewprofilepage/user-id/2814750)

### More from ChandanSutradhar

* [Veri Silolarını Kırmak: Daha Akıllı Dijital İkizler için Uzamsal, Mekan ve Varlık Bilgilerini Yönetme](https://forums.autodesk.com/t5/community-blog-aec-turkish/veri-silolarini-kirmak-daha-akilli-dijital-ikizler-icin-uzamsal/ba-p/14060208)
* [Briser les silos de données : Gestion des informations relatives à l’espace, à l’espace et aux actifs pour des jumeaux numériques plus intelligents](https://forums.autodesk.com/t5/community-blog-aec-french/briser-les-silos-de-donnees-gestion-des-informations-relatives-a/ba-p/14060195)
* [Aufbrechen von Datensilos: Verwaltung von Raum-, Raum- und Objektdaten für intelligentere digitale Zwillinge](https://forums.autodesk.com/t5/community-blog-aec-german/aufbrechen-von-datensilos-verwaltung-von-raum-raum-und/ba-p/14060181)
* [Подолання розрізненості даних: Керування просторовою, космічною інформацією та інформацією про активи для розумніших цифрових двійників](https://forums.autodesk.com/t5/community-blog/podolannya-rozriznenosti-danih-keruvannya-prostorovoyu-kosmichnoyu/ba-p/14060218)
* [打破数据孤岛：管理空间、空间和资产信息，实现更智能的数字孪生](https://forums.autodesk.com/t5/community-blog-aec-chinese/da-po-shu-ju-gu-dao-guan-li-kong-jian-kong-jian-he-zi-chan-xin-xi-shi-xian-geng-zhi-neng-de-shu-zi-luan-sheng/ba-p/14060213)

[Report a website issue](https://forums.autodesk.com/plugins/common/feature/oauth2sso_v2/sso_login_redirect?referer=https%3A%2F%2Fforums.autodesk.com%2Ft5%2Fcommunity-blog-aec-english%2Fbreaking-data-silos-managing-spatial-space-and-asset-information%2Fba-p%2F13823145)