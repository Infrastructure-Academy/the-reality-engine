# EH3 compliance matrix — v0.1

## Status

The current EH3 drawings are **not compliant approval documents**. They are concept/BIM coordination records. The matrix below records what the current package addresses and what must be completed by the appointed professional team.

| Requirement or best-practice control | Source | Current EH3 response | Status | Evidence still required |
|---|---|---|---|---|
| Define information requirements and information exchanges | [1] | Stable IDs, RDS, area schedule, wireframe contract and handoff README define the first exchange package. | Partial | Project information requirements, exchange information requirements, level of information need, BEP, TIDP/MIDP and CDE status workflow. |
| Coordinate repeat elements and maintain a single source of truth | [2] | One relay-room wireframe module is instantiated for twelve realms using `Pxx / TH-Pxx / Rxx-HALL / W1–W5 / L1–L5`. | Partial | Native BIM model, model federation, clash/coordination checks, object properties, revision control and discipline sign-off. |
| Occupancy and exhibition use classification | [3] | Programme areas are recorded. | Not demonstrated | Hong Kong use classification, occupant-load calculation, peak visitor assumptions and reviewed room schedule. |
| Number and width of exit doors and independent exit routes | [3] | A conceptual route and threshold sequence are shown. | Not demonstrated | Code-calculated exit count, door widths, travel distances, discharge route, fire strategy and professional review. |
| Fire compartmentation and fire-resisting construction | [3] | No fire compartments or ratings are fixed. | Open | Fire strategy, compartment plan, FRR schedule, protected openings and fire-services coordination. |
| Continuous accessible route | [4] | A conceptual visitor route is shown. | Not demonstrated | Dimensioned accessible route, minimum clear widths, turns, door clear widths, level changes, tactile guidance and obstruction review. |
| Accessible exhibition circulation and wayfinding | [5] | Calling-card-above-gate naming and a visitor route are proposed. | Partial | Lighting, contrast, readable labels, clear headroom, seating, stable surfaces, accessible floorplan and inclusive user testing. |
| Consistent museum wayfinding and complete journey testing | [6] | The same card/gate/realm rule and stable names are used across the twelve realms. | Partial | Test journey from entrance to selected realm, return and exit with first-time users, access users and front-of-house review. |
| Digital twin / app-to-space mapping | [1][2] | App IDs and wireframe IDs are aligned in the exchange register. | Partial | Coordinated 3D/BIM model, approved coordinate system, asset properties, versioned app contract and model-to-runtime validation. |
| Site, lease and survey basis | [1][3] | 86 m × 54 m is labelled as a concept envelope. | Not demonstrated | Survey, lease boundary, site constraints, coordinate reference, existing conditions and measured area schedule. |
| Professional approval | [1][2][3][4] | No approval is claimed. | Open | Review comments, responses, design freeze and formal approval by the appointed professional team. |

## What can honestly be claimed now

EH3 has a documented concept route, stable identifiers, a repeatable relay-room wireframe, a twelve-room instantiation register, a programme schedule and an audit archive. These align with the information-management and repeat-element principles in the cited BIM guidance.

EH3 cannot claim Hong Kong statutory compliance, fire compliance, accessibility compliance, construction readiness, final cost or Arup approval. Those claims require the missing evidence in this matrix.

## Required next issue

The next professional issue must be a coordinated model package containing the site/lease basis, room and door geometry, code occupancy, escape and access calculations, fire strategy inputs, accessibility checks, equipment and services zones, model properties, revision/status metadata and a review record. The 3D Guided Learning Platform should then be generated from that accepted geometry rather than from the macro diagram alone.

## References

[1]: https://ukbimframework.org/wp-content/uploads/2020/05/ISO19650-2Edition4.pdf "UK BIM Framework ISO 19650-2 Guidance"

[2]: https://www.arup.com/en-us/services/building-information-modeling-bim/ "Arup Building Information Modeling"

[3]: https://www.bd.gov.hk/doc/en/resources/codes-and-references/code-and-design-manuals/fs_code2011.pdf "Hong Kong Code of Practice for Fire Safety in Buildings 2011"

[4]: https://www.bd.gov.hk/doc/en/resources/codes-and-references/code-and-design-manuals/BFA2008_e.pdf "Hong Kong Design Manual Barrier Free Access 2008"

[5]: https://www.sifacilities.si.edu/sites/default/files/Files/Accessibility/accessible-exhibition-design1.pdf "Smithsonian Guidelines for Accessible Exhibition Design"

[6]: https://www.museumnext.com/article/developing-wayfinding-systems-in-museums/ "MuseumNext Museum Wayfinding"
