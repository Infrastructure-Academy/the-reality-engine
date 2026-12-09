from __future__ import annotations

import csv
import json
import math
from pathlib import Path
from uuid import uuid4

import ifcopenshell
import ifcopenshell.guid

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
RDS_PATH = DOCS / "eh2-complete-rds-register-v02.json"
IFC_PATH = DOCS / "eh2-bim-spatial-model-v01.ifc"
JSON_PATH = DOCS / "eh2-circulation-wayfinding-schedule-v01.json"
CSV_PATH = DOCS / "eh2-circulation-wayfinding-schedule-v01.csv"
TS_PATH = ROOT / "shared" / "eh2SpatialModel.ts"


def guid() -> str:
    return ifcopenshell.guid.compress(uuid4().hex)


def point(model, x, y, z):
    return model.create_entity("IfcCartesianPoint", Coordinates=(float(x), float(y), float(z)))


def placement(model, x=0, y=0, z=0):
    origin = point(model, x, y, z)
    axis = model.create_entity("IfcDirection", DirectionRatios=(0.0, 0.0, 1.0))
    ref = model.create_entity("IfcDirection", DirectionRatios=(1.0, 0.0, 0.0))
    return model.create_entity("IfcAxis2Placement3D", Location=origin, Axis=axis, RefDirection=ref)


def box_representation(model, context, length, width, height):
    profile = model.create_entity(
        "IfcRectangleProfileDef",
        ProfileType="AREA",
        XDim=float(length),
        YDim=float(width),
    )
    solid = model.create_entity(
        "IfcExtrudedAreaSolid",
        SweptArea=profile,
        Position=placement(model),
        ExtrudedDirection=model.create_entity("IfcDirection", DirectionRatios=(0.0, 0.0, 1.0)),
        Depth=float(height),
    )
    return model.create_entity(
        "IfcShapeRepresentation",
        ContextOfItems=context,
        RepresentationIdentifier="Body",
        RepresentationType="SweptSolid",
        Items=[solid],
    )


def add_pset(model, product, name, values):
    props = []
    for key, value in values.items():
        if isinstance(value, bool):
            nominal = model.create_entity("IfcBoolean", value)
        elif isinstance(value, (int, float)):
            nominal = model.create_entity("IfcReal", float(value))
        else:
            nominal = model.create_entity("IfcLabel", str(value))
        props.append(model.create_entity("IfcPropertySingleValue", Name=key, NominalValue=nominal))
    pset = model.create_entity("IfcPropertySet", GlobalId=guid(), Name=name, HasProperties=props)
    model.create_entity("IfcRelDefinesByProperties", GlobalId=guid(), RelatedObjects=[product], RelatingPropertyDefinition=pset)


def make_schedule(rds):
    rooms = {room["id"]: room for room in rds["rooms"]}
    relay_ids = [f"R{i:02d}-HALL" for i in range(1, 13)]
    waypoints = []
    waypoints.append({"id": "WP-00", "kind": "arrival", "name": "Outside arrival", "x_m": 7.5, "y_m": 18.0, "z_m": 0.0, "room_id": "ARR-02"})
    waypoints.append({"id": "WP-01", "kind": "threshold", "name": "La Menara threshold", "x_m": 7.5, "y_m": 20.0, "z_m": 0.0, "room_id": "ARR-02"})
    waypoints.append({"id": "WP-02", "kind": "orientation", "name": "DAVID welcome clearing", "x_m": 5.0, "y_m": 24.0, "z_m": 0.0, "room_id": "ORI-01"})
    waypoints.append({"id": "WP-03", "kind": "hub", "name": "Planetary Engine garden court", "x_m": 15.0, "y_m": 28.0, "z_m": 0.0, "room_id": "HST-00"})
    for i, room_id in enumerate(relay_ids, start=1):
        room = rooms[room_id]
        waypoints.append({"id": f"WP-R{i:02d}", "kind": "relay", "name": room["name"], "x_m": room["x"] + room["length"] / 2, "y_m": room["y"] + room["width"] / 2, "z_m": 0.0, "room_id": room_id})
    waypoints.append({"id": "WP-EXIT", "kind": "completion", "name": "Fractal Connector / exit horizon", "x_m": 10.0, "y_m": 38.0, "z_m": 0.0, "room_id": "CIR-01"})

    thresholds = [
        {"id": "TH-ARR-01", "kind": "arrival", "from": "outside", "to": "ARR-02", "width_m": 1.5, "label": "La Menara double-arch arrival"},
        {"id": "TH-ARR-02", "kind": "threshold", "from": "ARR-02", "to": "ORI-01", "width_m": 1.5, "label": "DAVID handoff threshold"},
        {"id": "TH-HST-00", "kind": "hub", "from": "ORI-01", "to": "HST-00", "width_m": 1.5, "label": "Planetary Engine court opening"},
    ]
    for i, room_id in enumerate(relay_ids, start=1):
        thresholds.append({"id": f"TH-P{i:02d}", "kind": "relay-door", "from": "HST-00", "to": room_id, "width_m": 1.5, "label": f"P{i:02d} / R{i:02d} relay card-door"})
    thresholds.append({"id": "TH-EXIT-01", "kind": "exit", "from": "CIR-01", "to": "Fractal Connector", "width_m": 1.5, "label": "Completion / exit direction"})

    primary = []
    chain = ["WP-00", "WP-01", "WP-02", "WP-03"] + [f"WP-R{i:02d}" for i in range(1, 13)] + ["WP-EXIT"]
    for a, b in zip(chain, chain[1:]):
        primary.append({"id": f"SEG-{len(primary)+1:02d}", "from": a, "to": b, "route_type": "primary", "clear_width_m": 1.5, "logic": "visible forward sequence; landmark-to-landmark"})

    shortcuts = [
        {"id": "SC-01", "from": "HST-00", "to": "CIR-02", "route_type": "shortcut", "clear_width_m": 1.5, "logic": "recover from hub to relay cross-aisle"},
        {"id": "SC-02", "from": "CIR-02", "to": "CIR-01", "route_type": "shortcut", "clear_width_m": 1.5, "logic": "bypass a relay row without losing orientation"},
        {"id": "SC-03", "from": "MED-01", "to": "CIR-01", "route_type": "shortcut", "clear_width_m": 1.5, "logic": "leave archive and rejoin the forward spine"},
        {"id": "SC-04", "from": "ORI-01", "to": "ARR-02", "route_type": "recovery", "clear_width_m": 1.5, "logic": "return to arrival if visitor needs to pause or exit early"},
    ]

    decisions = [
        {"id": "DP-00", "at": "WP-00", "choice": "enter / read the invitation / continue", "cue": "La Menara portal and DAVID light"},
        {"id": "DP-01", "at": "WP-02", "choice": "understand route / choose pace", "cue": "DAVID handoff and visible hub"},
        {"id": "DP-HST", "at": "WP-03", "choice": "choose relay pillar-door", "cue": "12 labelled cards around Planetary Engine"},
    ]
    for i in range(1, 13):
        decisions.append({"id": f"DP-R{i:02d}", "at": f"WP-R{i:02d}", "choice": "choose Web branch / return to relay threshold", "cue": "five Web stations and visible exit point"})
    decisions.append({"id": "DP-EXIT", "at": "WP-EXIT", "choice": "complete / enter Fractal Connector", "cue": "forward horizon and completion marker"})

    pauses = [
        {"id": "PAUSE-01", "location": "ARR-01", "purpose": "deep-time look-back and sensory reset", "clear_route_m": 1.5},
        {"id": "PAUSE-02", "location": "ORI-01", "purpose": "family orientation and guide handoff", "clear_route_m": 1.5},
        {"id": "PAUSE-03", "location": "HST-00", "purpose": "central clearing; choose next relay without blocking", "clear_route_m": 1.5},
        {"id": "PAUSE-04", "location": "MED-01", "purpose": "quiet archive / manuscript study", "clear_route_m": 1.5},
        {"id": "PAUSE-05", "location": "CIR-01", "purpose": "recovery before completion horizon", "clear_route_m": 1.5},
    ]
    relay_mappings = []
    for i in range(1, 13):
        relay_id = f"R{i:02d}"
        room_id = f"R{i:02d}-HALL"
        room = rooms[room_id]
        stations = []
        for station in [x for x in rds["web_stations"] if x["relay_id"] == relay_id]:
            stations.append({
                "station_id": station["station_id"],
                "web": station["web"],
                "local_x_m": station["x_m"],
                "local_y_m": station["y_m"],
                "global_x_m": room["x"] + station["x_m"],
                "global_y_m": room["y"] + station["y_m"],
                "z_m": station["z_m"],
                "integration_levels": [
                    {"node_id": node["node_id"], "level_id": node["level_id"], "level_name": node["level_name"], "collateral_status": node["collateral_status"]}
                    for node in rds["integration_nodes"] if node["node_id"].startswith(station["station_id"] + "-")
                ],
            })
        relay_mappings.append({"relay_id": relay_id, "pillar_door_id": f"P{i:02d}-DOOR", "pillar_label": f"P{i:02d} · {room['name'].replace(' zone','')}", "room_id": room_id, "room_name": room["name"], "threshold_id": f"TH-P{i:02d}", "stations": stations})
    return {
        "project": rds["project"],
        "model_status": "BIM-ready provisional spatial and wayfinding model; not statutory or construction-ready",
        "coordinate_system": rds["coordinate_system"],
        "logic": {
            "primary_sequence": "WP-00 → WP-01 → WP-02 → WP-03 → WP-R01…WP-R12 → WP-EXIT",
            "visitor_control": "Every decision point has a visible destination, shortcut/recovery option or return path.",
            "app_contract": "The Three.js app must consume waypoint, threshold, room and route IDs from this schedule.",
            "bim_contract": "IFC IfcSpace, IfcDoor and property-set IDs must remain stable when geometry is revised.",
        },
        "waypoints": waypoints,
        "thresholds": thresholds,
        "primary_route": primary,
        "shortcuts_and_recovery": shortcuts,
        "decision_points": decisions,
        "pause_and_orientation_points": pauses,
        "relay_pillar_room_web_level_mappings": relay_mappings,
    }


def make_ifc(rds, schedule):
    model = ifcopenshell.file(schema="IFC4")
    person = model.create_entity("IfcPerson", Identification="EH2", FamilyName="Infrastructure Academy")
    org = model.create_entity("IfcOrganization", Identification="Infrastructure Academy", Name="Infrastructure Academy")
    person_org = model.create_entity("IfcPersonAndOrganization", ThePerson=person, TheOrganization=org)
    app = model.create_entity("IfcApplication", ApplicationDeveloper=org, Version="v01", ApplicationFullName="EH2 BIM Builder", ApplicationIdentifier="EH2-BIM")
    owner = model.create_entity("IfcOwnerHistory", OwningUser=person_org, OwningApplication=app, ChangeAction="ADDED", CreationDate=0)
    project = model.create_entity("IfcProject", GlobalId=guid(), OwnerHistory=owner, Name="An Infrastructure Odyssey — Earthbound Foundations", Description="EH2 BIM-ready spatial model")
    context = model.create_entity("IfcGeometricRepresentationContext", ContextIdentifier="Body", ContextType="Model", CoordinateSpaceDimension=3, Precision=1e-5, WorldCoordinateSystem=placement(model))
    unit = model.create_entity("IfcSIUnit", UnitType="LENGTHUNIT", Name="METRE")
    units = model.create_entity("IfcUnitAssignment", Units=[unit])
    project.UnitsInContext = units
    site = model.create_entity("IfcSite", GlobalId=guid(), OwnerHistory=owner, Name="EH2-LG-01 conceptual site", CompositionType="ELEMENT", ObjectPlacement=placement(model))
    building = model.create_entity("IfcBuilding", GlobalId=guid(), OwnerHistory=owner, Name="EH2 exhibition envelope", CompositionType="ELEMENT", ObjectPlacement=placement(model))
    storey = model.create_entity("IfcBuildingStorey", GlobalId=guid(), OwnerHistory=owner, Name="L00 exhibition floor", CompositionType="ELEMENT", ObjectPlacement=placement(model))
    model.create_entity("IfcRelAggregates", GlobalId=guid(), OwnerHistory=owner, RelatingObject=project, RelatedObjects=[site])
    model.create_entity("IfcRelAggregates", GlobalId=guid(), OwnerHistory=owner, RelatingObject=site, RelatedObjects=[building])
    model.create_entity("IfcRelAggregates", GlobalId=guid(), OwnerHistory=owner, RelatingObject=building, RelatedObjects=[storey])

    for room in rds["rooms"]:
        obj = model.create_entity(
            "IfcSpace", GlobalId=guid(), OwnerHistory=owner, Name=room["id"], LongName=room["name"], CompositionType="ELEMENT",
            ObjectPlacement=placement(model, room["x"], room["y"], room["z"]), Representation=model.create_entity("IfcProductDefinitionShape", Representations=[box_representation(model, context, room["length"], room["width"], room["clear_height"])]),
        )
        model.create_entity("IfcRelContainedInSpatialStructure", GlobalId=guid(), OwnerHistory=owner, RelatingStructure=storey, RelatedElements=[obj])
        add_pset(model, obj, "EH2_Spatial", {"StableID": room["id"], "Group": room["group"], "Length_m": room["length"], "Width_m": room["width"], "ClearHeight_m": room["clear_height"], "NetArea_m2": room["net_area"], "Status": room["status"], "CoordinateSystem": "EH2-LG-01"})

    for threshold in schedule["thresholds"]:
        door = model.create_entity("IfcDoor", GlobalId=guid(), OwnerHistory=owner, Name=threshold["id"], OverallWidth=threshold["width_m"], OverallHeight=2.1, PredefinedType="DOOR")
        model.create_entity("IfcRelContainedInSpatialStructure", GlobalId=guid(), OwnerHistory=owner, RelatingStructure=storey, RelatedElements=[door])
        add_pset(model, door, "EH2_Threshold", {"StableID": threshold["id"], "From": threshold["from"], "To": threshold["to"], "RouteType": threshold["kind"], "ClearWidth_m": threshold["width_m"], "Label": threshold["label"]})

    for waypoint in schedule["waypoints"]:
        proxy = model.create_entity("IfcAnnotation", GlobalId=guid(), OwnerHistory=owner, Name=waypoint["id"], ObjectType=waypoint["kind"], ObjectPlacement=placement(model, waypoint["x_m"], waypoint["y_m"], waypoint["z_m"]))
        model.create_entity("IfcRelContainedInSpatialStructure", GlobalId=guid(), OwnerHistory=owner, RelatingStructure=storey, RelatedElements=[proxy])
        add_pset(model, proxy, "EH2_Waypoint", {"StableID": waypoint["id"], "Name": waypoint["name"], "RoomID": waypoint["room_id"], "X_m": waypoint["x_m"], "Y_m": waypoint["y_m"], "Z_m": waypoint["z_m"]})

    for relay in schedule["relay_pillar_room_web_level_mappings"]:
        for station in relay["stations"]:
            station_obj = model.create_entity("IfcBuildingElementProxy", GlobalId=guid(), OwnerHistory=owner, Name=station["station_id"], ObjectType=f"Web station / {station['web']}", ObjectPlacement=placement(model, station["global_x_m"], station["global_y_m"], station["z_m"]))
            model.create_entity("IfcRelContainedInSpatialStructure", GlobalId=guid(), OwnerHistory=owner, RelatingStructure=storey, RelatedElements=[station_obj])
            add_pset(model, station_obj, "EH2_WebStation", {"StableID": station["station_id"], "RelayID": relay["relay_id"], "PillarDoorID": relay["pillar_door_id"], "RoomID": relay["room_id"], "Web": station["web"], "IntegrationLevels": ", ".join(x["level_id"] for x in station["integration_levels"]), "GlobalX_m": station["global_x_m"], "GlobalY_m": station["global_y_m"], "Z_m": station["z_m"]})

    add_pset(model, project, "EH2_ModelControl", {"StableID": "EH2-PROJECT", "CoordinateSystem": "EH2-LG-01", "Envelope": "20 m x 40 m / 800 m2", "ModelStatus": "BIM-ready provisional spatial and wayfinding model", "RouteLogic": "primary sequence + shortcuts + recovery + decision points"})
    model.write(str(IFC_PATH))


def write_outputs(rds, schedule):
    JSON_PATH.write_text(json.dumps(schedule, indent=2))
    rows = []
    for group in ("waypoints", "thresholds", "primary_route", "shortcuts_and_recovery", "decision_points", "pause_and_orientation_points"):
        for item in schedule[group]:
            row = {"record_type": group}
            row.update(item)
            rows.append(row)
    keys = sorted({key for row in rows for key in row})
    with CSV_PATH.open("w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=keys)
        writer.writeheader()
        writer.writerows(rows)
    runtime_model = {
        "coordinateSystem": rds["coordinate_system"],
        "envelope": rds["envelope_m"],
        "rooms": rds["rooms"],
        "waypoints": schedule["waypoints"],
        "thresholds": schedule["thresholds"],
        "primaryRoute": schedule["primary_route"],
        "shortcutsAndRecovery": schedule["shortcuts_and_recovery"],
        "decisionPoints": schedule["decision_points"],
        "relayMappings": schedule["relay_pillar_room_web_level_mappings"],
    }
    TS_PATH.write_text(
        "/**\n * GENERATED from docs/eh2-complete-rds-register-v02.json and\n"
        " * docs/eh2-circulation-wayfinding-schedule-v01.json.\n"
        " * Do not edit by hand; rebuild with scripts/build_eh2_bim.py.\n"
        " */\n\n"
        "export const EH2_SPATIAL_MODEL = "
        + json.dumps(runtime_model, indent=2, ensure_ascii=False)
        + " as const;\n\n"
        "export type EH2RoomId = (typeof EH2_SPATIAL_MODEL.rooms)[number][\"id\"];\n"
        "export type EH2WaypointId = (typeof EH2_SPATIAL_MODEL.waypoints)[number][\"id\"];\n\n"
        "export const EH2_RELAY_NAMES = EH2_SPATIAL_MODEL.relayMappings.map((relay) => relay.room_name);\n"
        "export const EH2_PRIMARY_ROUTE = EH2_SPATIAL_MODEL.primaryRoute;\n"
        "export const EH2_WAYPOINT_BY_ID = Object.fromEntries(EH2_SPATIAL_MODEL.waypoints.map((waypoint) => [waypoint.id, waypoint]));\n"
    )


if __name__ == "__main__":
    rds = json.loads(RDS_PATH.read_text())
    schedule = make_schedule(rds)
    write_outputs(rds, schedule)
    make_ifc(rds, schedule)
    print(IFC_PATH)
    print(JSON_PATH)
    print(CSV_PATH)
    print("waypoints", len(schedule["waypoints"]), "thresholds", len(schedule["thresholds"]), "primary", len(schedule["primary_route"]))
