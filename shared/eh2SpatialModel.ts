/**
 * GENERATED from docs/eh2-complete-rds-register-v02.json and
 * docs/eh2-circulation-wayfinding-schedule-v01.json.
 * Do not edit by hand; rebuild with scripts/build_eh2_bim.py.
 */

export const EH2_SPATIAL_MODEL = {
  "coordinateSystem": {
    "name": "EH2-LG-01",
    "origin": "south-west corner of conceptual 20 m × 40 m envelope",
    "units": "metres",
    "level": "L00 exhibition floor",
    "status": "local design grid; not cadastral/survey coordinates"
  },
  "envelope": {
    "length": 20,
    "width": 40,
    "area_m2": 800
  },
  "rooms": [
    {
      "id": "ARR-01",
      "name": "Deep look-back vault",
      "group": "Arrival",
      "x": 0,
      "y": 18,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 6,
      "net_area": 30,
      "occupancy": 18,
      "finish": "dark mineral / projection surface",
      "equipment": "360 projection, directional audio, DAVID prelude",
      "services": "3-phase power; AV/data; dimmable lighting",
      "environment": "18–22°C target; low light",
      "acoustic": "absorptive ceiling and wall treatment",
      "access": "step-free; 1.5 m clear route",
      "adjacencies": "ARR-02; ORI-01",
      "notes": "Planetary formation and pre-settlement ages before 10,000 BCE.",
      "status": "Provisional compact geometry"
    },
    {
      "id": "ARR-02",
      "name": "La Menara threshold / arrival",
      "group": "Arrival",
      "x": 5,
      "y": 18,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 9,
      "net_area": 30,
      "occupancy": 12,
      "finish": "navy architectural shell; gold detailing; textured threshold",
      "equipment": "portal lighting; entry sensor; orientation plaque",
      "services": "power; low-voltage control; data",
      "environment": "22°C target; controlled lux",
      "acoustic": "portal reverberation controlled",
      "access": "step-free; minimum 1.5 m clear opening",
      "adjacencies": "ARR-01; HST-00; CIR-01",
      "notes": "Supplied La Menara reference composition and portal crossing.",
      "status": "Provisional compact geometry"
    },
    {
      "id": "HST-00",
      "name": "Planetary Engine host court",
      "group": "Shared host",
      "x": 10,
      "y": 24,
      "z": 0,
      "length": 10,
      "width": 8,
      "clear_height": 8,
      "net_area": 80,
      "occupancy": 20,
      "finish": "dark reflective floor; central host feature",
      "equipment": "planetary host; guide handoff point; 12-pillar field",
      "services": "3-phase power; AV/data; emergency lighting",
      "environment": "22°C target; theatrical dimming",
      "acoustic": "mixed reflective / absorptive",
      "access": "step-free; circular clear route",
      "adjacencies": "ARR-02; ORI-01; R01-HALL–R12-HALL",
      "notes": "Planet is zero/host, not Relay 13; learner/guide handoff is in front.",
      "status": "Provisional compact geometry"
    },
    {
      "id": "ORI-01",
      "name": "DAVID orientation / handoff",
      "group": "Shared learning",
      "x": 0,
      "y": 24,
      "z": 0,
      "length": 10,
      "width": 4,
      "clear_height": 5,
      "net_area": 40,
      "occupancy": 12,
      "finish": "dark blue wall; readable high-contrast graphics",
      "equipment": "touchless prompt; audio; guide position",
      "services": "power; data; assistive listening",
      "environment": "22°C target; 150–300 lux",
      "acoustic": "speech intelligibility priority",
      "access": "step-free; 1.5 m clear route",
      "adjacencies": "ARR-01; MED-01; HST-00",
      "notes": "Rules, family orientation, route choices and handoff to DAVID.",
      "status": "Provisional compact geometry"
    },
    {
      "id": "MED-01",
      "name": "Media / manuscript / archive",
      "group": "Shared learning",
      "x": 10,
      "y": 26,
      "z": 0,
      "length": 10,
      "width": 6,
      "clear_height": 5,
      "net_area": 60,
      "occupancy": 8,
      "finish": "archive-grade display surfaces",
      "equipment": "media server; display; manuscript facsimiles",
      "services": "power; data; humidity monitoring",
      "environment": "20–22°C; 45–55% RH target for physical archive",
      "acoustic": "quiet study zone",
      "access": "step-free; accessible turning space",
      "adjacencies": "ORI-01; CIR-01",
      "notes": "Shared source material, films, plates and manuscript access; area held within grossing model.",
      "status": "Area allocated as 100 m² shared allowance; exact room split pending RDS closure"
    },
    {
      "id": "CIR-01",
      "name": "Public circulation / walls / clearances",
      "group": "Circulation",
      "x": 0,
      "y": 36,
      "z": 0,
      "length": 20,
      "width": 4,
      "clear_height": 3.5,
      "net_area": 80,
      "occupancy": 30,
      "finish": "durable low-slip floor; protected wall edges",
      "equipment": "wayfinding; emergency signage; guide light",
      "services": "emergency lighting; power at nodes",
      "environment": "22°C target",
      "acoustic": "moderate background sound",
      "access": "minimum 1.5 m clear route",
      "adjacencies": "all relay halls; HST-00; BOS-01",
      "notes": "Main public spine and hall access; 120 m² target allowance is represented by this 5 × 24 m band.",
      "status": "Provisional compact geometry"
    },
    {
      "id": "CIR-02",
      "name": "Relay access cross-aisle",
      "group": "Circulation",
      "x": 0,
      "y": 16,
      "z": 0,
      "length": 20,
      "width": 2,
      "clear_height": 3.5,
      "net_area": 40,
      "occupancy": 20,
      "finish": "durable low-slip floor; protected wall edges",
      "equipment": "wayfinding; emergency signage",
      "services": "emergency lighting; power at nodes",
      "environment": "22°C target",
      "acoustic": "moderate background sound",
      "access": "minimum 1.5 m clear route",
      "adjacencies": "all relay halls; ARR-01; ARR-02; HST-00",
      "notes": "Cross-aisle between the relay field and arrival/host band.",
      "status": "Provisional compact geometry"
    },
    {
      "id": "BOS-01",
      "name": "Toilets / storage / plant / staff / service",
      "group": "Back of house",
      "x": 0,
      "y": 32,
      "z": 0,
      "length": 20,
      "width": 4,
      "clear_height": 3.5,
      "net_area": 80,
      "occupancy": 10,
      "finish": "service-grade; washable",
      "equipment": "cleaner store; AV spares; plant; staff lockers",
      "services": "MEP distribution; water; drainage; fire systems",
      "environment": "building-services design required",
      "acoustic": "service separation",
      "access": "staff/service access; public toilet access to be designed",
      "adjacencies": "MED-01; CIR-01; HST-00",
      "notes": "Back-of-house/service allowance; subdivide into statutory rooms during site design.",
      "status": "Area allowance; replace with coordinated RDS rooms"
    },
    {
      "id": "R01-HALL",
      "name": "Relay 01 Fire zone",
      "group": "Relay",
      "x": 0,
      "y": 0,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The First Infrastructure; era 10,000 BCE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Fire content-complete worked example"
    },
    {
      "id": "R02-HALL",
      "name": "Relay 02 Tree zone",
      "group": "Relay",
      "x": 5,
      "y": 0,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Living Structure; era 8,000 BCE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R03-HALL",
      "name": "Relay 03 River zone",
      "group": "Relay",
      "x": 10,
      "y": 0,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "Hydraulic Civilisation; era 6,000–3,000 BCE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R04-HALL",
      "name": "Relay 04 Horse zone",
      "group": "Relay",
      "x": 15,
      "y": 0,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Mobile Engine; era 4,000 BCE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R05-HALL",
      "name": "Relay 05 Roads zone",
      "group": "Relay",
      "x": 0,
      "y": 6,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Connectivity Network; era 500 BCE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R06-HALL",
      "name": "Relay 06 Ships zone",
      "group": "Relay",
      "x": 5,
      "y": 6,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Ocean Relay; era 500 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R07-HALL",
      "name": "Relay 07 Loom zone",
      "group": "Relay",
      "x": 10,
      "y": 6,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Pattern Engine; era 1780 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R08-HALL",
      "name": "Relay 08 Rail zone",
      "group": "Relay",
      "x": 15,
      "y": 6,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Iron Horse; era 1830 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R09-HALL",
      "name": "Relay 09 Engine zone",
      "group": "Relay",
      "x": 0,
      "y": 12,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Power Multiplier; era 1850 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R10-HALL",
      "name": "Relay 10 AAA Triad zone",
      "group": "Relay",
      "x": 5,
      "y": 12,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Modern Network; era 1900 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R11-HALL",
      "name": "Relay 11 Orbit zone",
      "group": "Relay",
      "x": 10,
      "y": 12,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "The Third Dimension; era 1960 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    },
    {
      "id": "R12-HALL",
      "name": "Relay 12 Human Nodes zone",
      "group": "Relay",
      "x": 15,
      "y": 12,
      "z": 0,
      "length": 5,
      "width": 6,
      "clear_height": 5,
      "net_area": 30,
      "occupancy": 8,
      "finish": "relay-specific immersive finish; resilient floor; controlled feature wall",
      "equipment": "five Web stations; one relay threshold; one exit/dilemma point; AV display; media playback",
      "services": "power/data at each station; dimmable lighting; emergency lighting",
      "environment": "22°C target; Web-specific lighting and sound cue",
      "acoustic": "acoustic separation between adjacent zones",
      "access": "step-free; 1.5 m clear internal route and 1.5 m approach",
      "adjacencies": "adjacent next relay via forward substrate spine; CIR-01; shared HST-00",
      "notes": "Programmable Humans; era 2000 CE. Five Web stations and five integration levels share this 30 m² zone.",
      "status": "Spatial shell and canon brief confirmed; detailed collateral harvest pending"
    }
  ],
  "waypoints": [
    {
      "id": "WP-00",
      "kind": "arrival",
      "name": "Outside arrival",
      "x_m": 7.5,
      "y_m": 18.0,
      "z_m": 0.0,
      "room_id": "ARR-02"
    },
    {
      "id": "WP-01",
      "kind": "threshold",
      "name": "La Menara threshold",
      "x_m": 7.5,
      "y_m": 20.0,
      "z_m": 0.0,
      "room_id": "ARR-02"
    },
    {
      "id": "WP-02",
      "kind": "orientation",
      "name": "DAVID welcome clearing",
      "x_m": 5.0,
      "y_m": 24.0,
      "z_m": 0.0,
      "room_id": "ORI-01"
    },
    {
      "id": "WP-03",
      "kind": "hub",
      "name": "Planetary Engine garden court",
      "x_m": 15.0,
      "y_m": 28.0,
      "z_m": 0.0,
      "room_id": "HST-00"
    },
    {
      "id": "WP-R01",
      "kind": "relay",
      "name": "Relay 01 Fire zone",
      "x_m": 2.5,
      "y_m": 3.0,
      "z_m": 0.0,
      "room_id": "R01-HALL"
    },
    {
      "id": "WP-R02",
      "kind": "relay",
      "name": "Relay 02 Tree zone",
      "x_m": 7.5,
      "y_m": 3.0,
      "z_m": 0.0,
      "room_id": "R02-HALL"
    },
    {
      "id": "WP-R03",
      "kind": "relay",
      "name": "Relay 03 River zone",
      "x_m": 12.5,
      "y_m": 3.0,
      "z_m": 0.0,
      "room_id": "R03-HALL"
    },
    {
      "id": "WP-R04",
      "kind": "relay",
      "name": "Relay 04 Horse zone",
      "x_m": 17.5,
      "y_m": 3.0,
      "z_m": 0.0,
      "room_id": "R04-HALL"
    },
    {
      "id": "WP-R05",
      "kind": "relay",
      "name": "Relay 05 Roads zone",
      "x_m": 2.5,
      "y_m": 9.0,
      "z_m": 0.0,
      "room_id": "R05-HALL"
    },
    {
      "id": "WP-R06",
      "kind": "relay",
      "name": "Relay 06 Ships zone",
      "x_m": 7.5,
      "y_m": 9.0,
      "z_m": 0.0,
      "room_id": "R06-HALL"
    },
    {
      "id": "WP-R07",
      "kind": "relay",
      "name": "Relay 07 Loom zone",
      "x_m": 12.5,
      "y_m": 9.0,
      "z_m": 0.0,
      "room_id": "R07-HALL"
    },
    {
      "id": "WP-R08",
      "kind": "relay",
      "name": "Relay 08 Rail zone",
      "x_m": 17.5,
      "y_m": 9.0,
      "z_m": 0.0,
      "room_id": "R08-HALL"
    },
    {
      "id": "WP-R09",
      "kind": "relay",
      "name": "Relay 09 Engine zone",
      "x_m": 2.5,
      "y_m": 15.0,
      "z_m": 0.0,
      "room_id": "R09-HALL"
    },
    {
      "id": "WP-R10",
      "kind": "relay",
      "name": "Relay 10 AAA Triad zone",
      "x_m": 7.5,
      "y_m": 15.0,
      "z_m": 0.0,
      "room_id": "R10-HALL"
    },
    {
      "id": "WP-R11",
      "kind": "relay",
      "name": "Relay 11 Orbit zone",
      "x_m": 12.5,
      "y_m": 15.0,
      "z_m": 0.0,
      "room_id": "R11-HALL"
    },
    {
      "id": "WP-R12",
      "kind": "relay",
      "name": "Relay 12 Human Nodes zone",
      "x_m": 17.5,
      "y_m": 15.0,
      "z_m": 0.0,
      "room_id": "R12-HALL"
    },
    {
      "id": "WP-EXIT",
      "kind": "completion",
      "name": "Fractal Connector / exit horizon",
      "x_m": 10.0,
      "y_m": 38.0,
      "z_m": 0.0,
      "room_id": "CIR-01"
    }
  ],
  "thresholds": [
    {
      "id": "TH-ARR-01",
      "kind": "arrival",
      "from": "outside",
      "to": "ARR-02",
      "width_m": 1.5,
      "label": "La Menara double-arch arrival"
    },
    {
      "id": "TH-ARR-02",
      "kind": "threshold",
      "from": "ARR-02",
      "to": "ORI-01",
      "width_m": 1.5,
      "label": "DAVID handoff threshold"
    },
    {
      "id": "TH-HST-00",
      "kind": "hub",
      "from": "ORI-01",
      "to": "HST-00",
      "width_m": 1.5,
      "label": "Planetary Engine court opening"
    },
    {
      "id": "TH-P01",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R01-HALL",
      "width_m": 1.5,
      "label": "P01 / R01 relay card-door"
    },
    {
      "id": "TH-P02",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R02-HALL",
      "width_m": 1.5,
      "label": "P02 / R02 relay card-door"
    },
    {
      "id": "TH-P03",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R03-HALL",
      "width_m": 1.5,
      "label": "P03 / R03 relay card-door"
    },
    {
      "id": "TH-P04",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R04-HALL",
      "width_m": 1.5,
      "label": "P04 / R04 relay card-door"
    },
    {
      "id": "TH-P05",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R05-HALL",
      "width_m": 1.5,
      "label": "P05 / R05 relay card-door"
    },
    {
      "id": "TH-P06",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R06-HALL",
      "width_m": 1.5,
      "label": "P06 / R06 relay card-door"
    },
    {
      "id": "TH-P07",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R07-HALL",
      "width_m": 1.5,
      "label": "P07 / R07 relay card-door"
    },
    {
      "id": "TH-P08",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R08-HALL",
      "width_m": 1.5,
      "label": "P08 / R08 relay card-door"
    },
    {
      "id": "TH-P09",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R09-HALL",
      "width_m": 1.5,
      "label": "P09 / R09 relay card-door"
    },
    {
      "id": "TH-P10",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R10-HALL",
      "width_m": 1.5,
      "label": "P10 / R10 relay card-door"
    },
    {
      "id": "TH-P11",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R11-HALL",
      "width_m": 1.5,
      "label": "P11 / R11 relay card-door"
    },
    {
      "id": "TH-P12",
      "kind": "relay-door",
      "from": "HST-00",
      "to": "R12-HALL",
      "width_m": 1.5,
      "label": "P12 / R12 relay card-door"
    },
    {
      "id": "TH-EXIT-01",
      "kind": "exit",
      "from": "CIR-01",
      "to": "Fractal Connector",
      "width_m": 1.5,
      "label": "Completion / exit direction"
    }
  ],
  "primaryRoute": [
    {
      "id": "SEG-01",
      "from": "WP-00",
      "to": "WP-01",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-02",
      "from": "WP-01",
      "to": "WP-02",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-03",
      "from": "WP-02",
      "to": "WP-03",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-04",
      "from": "WP-03",
      "to": "WP-R01",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-05",
      "from": "WP-R01",
      "to": "WP-R02",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-06",
      "from": "WP-R02",
      "to": "WP-R03",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-07",
      "from": "WP-R03",
      "to": "WP-R04",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-08",
      "from": "WP-R04",
      "to": "WP-R05",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-09",
      "from": "WP-R05",
      "to": "WP-R06",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-10",
      "from": "WP-R06",
      "to": "WP-R07",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-11",
      "from": "WP-R07",
      "to": "WP-R08",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-12",
      "from": "WP-R08",
      "to": "WP-R09",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-13",
      "from": "WP-R09",
      "to": "WP-R10",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-14",
      "from": "WP-R10",
      "to": "WP-R11",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-15",
      "from": "WP-R11",
      "to": "WP-R12",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    },
    {
      "id": "SEG-16",
      "from": "WP-R12",
      "to": "WP-EXIT",
      "route_type": "primary",
      "clear_width_m": 1.5,
      "logic": "visible forward sequence; landmark-to-landmark"
    }
  ],
  "shortcutsAndRecovery": [
    {
      "id": "SC-01",
      "from": "HST-00",
      "to": "CIR-02",
      "route_type": "shortcut",
      "clear_width_m": 1.5,
      "logic": "recover from hub to relay cross-aisle"
    },
    {
      "id": "SC-02",
      "from": "CIR-02",
      "to": "CIR-01",
      "route_type": "shortcut",
      "clear_width_m": 1.5,
      "logic": "bypass a relay row without losing orientation"
    },
    {
      "id": "SC-03",
      "from": "MED-01",
      "to": "CIR-01",
      "route_type": "shortcut",
      "clear_width_m": 1.5,
      "logic": "leave archive and rejoin the forward spine"
    },
    {
      "id": "SC-04",
      "from": "ORI-01",
      "to": "ARR-02",
      "route_type": "recovery",
      "clear_width_m": 1.5,
      "logic": "return to arrival if visitor needs to pause or exit early"
    }
  ],
  "decisionPoints": [
    {
      "id": "DP-00",
      "at": "WP-00",
      "choice": "enter / read the invitation / continue",
      "cue": "La Menara portal and DAVID light"
    },
    {
      "id": "DP-01",
      "at": "WP-02",
      "choice": "understand route / choose pace",
      "cue": "DAVID handoff and visible hub"
    },
    {
      "id": "DP-HST",
      "at": "WP-03",
      "choice": "choose relay pillar-door",
      "cue": "12 labelled cards around Planetary Engine"
    },
    {
      "id": "DP-R01",
      "at": "WP-R01",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R02",
      "at": "WP-R02",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R03",
      "at": "WP-R03",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R04",
      "at": "WP-R04",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R05",
      "at": "WP-R05",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R06",
      "at": "WP-R06",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R07",
      "at": "WP-R07",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R08",
      "at": "WP-R08",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R09",
      "at": "WP-R09",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R10",
      "at": "WP-R10",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R11",
      "at": "WP-R11",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-R12",
      "at": "WP-R12",
      "choice": "choose Web branch / return to relay threshold",
      "cue": "five Web stations and visible exit point"
    },
    {
      "id": "DP-EXIT",
      "at": "WP-EXIT",
      "choice": "complete / enter Fractal Connector",
      "cue": "forward horizon and completion marker"
    }
  ],
  "relayMappings": [
    {
      "relay_id": "R01",
      "pillar_door_id": "P01-DOOR",
      "pillar_label": "P01 · Relay 01 Fire",
      "room_id": "R01-HALL",
      "room_name": "Relay 01 Fire zone",
      "threshold_id": "TH-P01",
      "stations": [
        {
          "station_id": "R01-W01",
          "web": "Physical",
          "local_x_m": 0.35,
          "local_y_m": 0.35,
          "global_x_m": 0.35,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R01-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Fire collateral mapped below"
            }
          ]
        },
        {
          "station_id": "R01-W02",
          "web": "Biological",
          "local_x_m": 3.65,
          "local_y_m": 0.35,
          "global_x_m": 3.65,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R01-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Fire collateral mapped below"
            }
          ]
        },
        {
          "station_id": "R01-W03",
          "web": "Digital",
          "local_x_m": 0.35,
          "local_y_m": 4.4,
          "global_x_m": 0.35,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R01-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Fire collateral mapped below"
            }
          ]
        },
        {
          "station_id": "R01-W04",
          "web": "Social",
          "local_x_m": 3.65,
          "local_y_m": 4.4,
          "global_x_m": 3.65,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R01-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Fire collateral mapped below"
            }
          ]
        },
        {
          "station_id": "R01-W05",
          "web": "Consciousness",
          "local_x_m": 2.0,
          "local_y_m": 2.35,
          "global_x_m": 2.0,
          "global_y_m": 2.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R01-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Fire collateral mapped below"
            },
            {
              "node_id": "R01-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Fire collateral mapped below"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R02",
      "pillar_door_id": "P02-DOOR",
      "pillar_label": "P02 · Relay 02 Tree",
      "room_id": "R02-HALL",
      "room_name": "Relay 02 Tree zone",
      "threshold_id": "TH-P02",
      "stations": [
        {
          "station_id": "R02-W01",
          "web": "Physical",
          "local_x_m": 5.35,
          "local_y_m": 0.35,
          "global_x_m": 10.35,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R02-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R02-W02",
          "web": "Biological",
          "local_x_m": 8.65,
          "local_y_m": 0.35,
          "global_x_m": 13.65,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R02-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R02-W03",
          "web": "Digital",
          "local_x_m": 5.35,
          "local_y_m": 4.4,
          "global_x_m": 10.35,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R02-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R02-W04",
          "web": "Social",
          "local_x_m": 8.65,
          "local_y_m": 4.4,
          "global_x_m": 13.65,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R02-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R02-W05",
          "web": "Consciousness",
          "local_x_m": 7.0,
          "local_y_m": 2.35,
          "global_x_m": 12.0,
          "global_y_m": 2.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R02-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R02-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R03",
      "pillar_door_id": "P03-DOOR",
      "pillar_label": "P03 · Relay 03 River",
      "room_id": "R03-HALL",
      "room_name": "Relay 03 River zone",
      "threshold_id": "TH-P03",
      "stations": [
        {
          "station_id": "R03-W01",
          "web": "Physical",
          "local_x_m": 10.35,
          "local_y_m": 0.35,
          "global_x_m": 20.35,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R03-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R03-W02",
          "web": "Biological",
          "local_x_m": 13.65,
          "local_y_m": 0.35,
          "global_x_m": 23.65,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R03-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R03-W03",
          "web": "Digital",
          "local_x_m": 10.35,
          "local_y_m": 4.4,
          "global_x_m": 20.35,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R03-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R03-W04",
          "web": "Social",
          "local_x_m": 13.65,
          "local_y_m": 4.4,
          "global_x_m": 23.65,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R03-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R03-W05",
          "web": "Consciousness",
          "local_x_m": 12.0,
          "local_y_m": 2.35,
          "global_x_m": 22.0,
          "global_y_m": 2.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R03-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R03-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R04",
      "pillar_door_id": "P04-DOOR",
      "pillar_label": "P04 · Relay 04 Horse",
      "room_id": "R04-HALL",
      "room_name": "Relay 04 Horse zone",
      "threshold_id": "TH-P04",
      "stations": [
        {
          "station_id": "R04-W01",
          "web": "Physical",
          "local_x_m": 15.35,
          "local_y_m": 0.35,
          "global_x_m": 30.35,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R04-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R04-W02",
          "web": "Biological",
          "local_x_m": 18.65,
          "local_y_m": 0.35,
          "global_x_m": 33.65,
          "global_y_m": 0.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R04-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R04-W03",
          "web": "Digital",
          "local_x_m": 15.35,
          "local_y_m": 4.4,
          "global_x_m": 30.35,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R04-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R04-W04",
          "web": "Social",
          "local_x_m": 18.65,
          "local_y_m": 4.4,
          "global_x_m": 33.65,
          "global_y_m": 4.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R04-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R04-W05",
          "web": "Consciousness",
          "local_x_m": 17.0,
          "local_y_m": 2.35,
          "global_x_m": 32.0,
          "global_y_m": 2.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R04-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R04-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R05",
      "pillar_door_id": "P05-DOOR",
      "pillar_label": "P05 · Relay 05 Roads",
      "room_id": "R05-HALL",
      "room_name": "Relay 05 Roads zone",
      "threshold_id": "TH-P05",
      "stations": [
        {
          "station_id": "R05-W01",
          "web": "Physical",
          "local_x_m": 0.35,
          "local_y_m": 6.35,
          "global_x_m": 0.35,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R05-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R05-W02",
          "web": "Biological",
          "local_x_m": 3.65,
          "local_y_m": 6.35,
          "global_x_m": 3.65,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R05-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R05-W03",
          "web": "Digital",
          "local_x_m": 0.35,
          "local_y_m": 10.4,
          "global_x_m": 0.35,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R05-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R05-W04",
          "web": "Social",
          "local_x_m": 3.65,
          "local_y_m": 10.4,
          "global_x_m": 3.65,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R05-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R05-W05",
          "web": "Consciousness",
          "local_x_m": 2.0,
          "local_y_m": 8.35,
          "global_x_m": 2.0,
          "global_y_m": 14.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R05-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R05-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R06",
      "pillar_door_id": "P06-DOOR",
      "pillar_label": "P06 · Relay 06 Ships",
      "room_id": "R06-HALL",
      "room_name": "Relay 06 Ships zone",
      "threshold_id": "TH-P06",
      "stations": [
        {
          "station_id": "R06-W01",
          "web": "Physical",
          "local_x_m": 5.35,
          "local_y_m": 6.35,
          "global_x_m": 10.35,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R06-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R06-W02",
          "web": "Biological",
          "local_x_m": 8.65,
          "local_y_m": 6.35,
          "global_x_m": 13.65,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R06-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R06-W03",
          "web": "Digital",
          "local_x_m": 5.35,
          "local_y_m": 10.4,
          "global_x_m": 10.35,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R06-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R06-W04",
          "web": "Social",
          "local_x_m": 8.65,
          "local_y_m": 10.4,
          "global_x_m": 13.65,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R06-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R06-W05",
          "web": "Consciousness",
          "local_x_m": 7.0,
          "local_y_m": 8.35,
          "global_x_m": 12.0,
          "global_y_m": 14.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R06-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R06-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R07",
      "pillar_door_id": "P07-DOOR",
      "pillar_label": "P07 · Relay 07 Loom",
      "room_id": "R07-HALL",
      "room_name": "Relay 07 Loom zone",
      "threshold_id": "TH-P07",
      "stations": [
        {
          "station_id": "R07-W01",
          "web": "Physical",
          "local_x_m": 10.35,
          "local_y_m": 6.35,
          "global_x_m": 20.35,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R07-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R07-W02",
          "web": "Biological",
          "local_x_m": 13.65,
          "local_y_m": 6.35,
          "global_x_m": 23.65,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R07-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R07-W03",
          "web": "Digital",
          "local_x_m": 10.35,
          "local_y_m": 10.4,
          "global_x_m": 20.35,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R07-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R07-W04",
          "web": "Social",
          "local_x_m": 13.65,
          "local_y_m": 10.4,
          "global_x_m": 23.65,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R07-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R07-W05",
          "web": "Consciousness",
          "local_x_m": 12.0,
          "local_y_m": 8.35,
          "global_x_m": 22.0,
          "global_y_m": 14.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R07-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R07-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R08",
      "pillar_door_id": "P08-DOOR",
      "pillar_label": "P08 · Relay 08 Rail",
      "room_id": "R08-HALL",
      "room_name": "Relay 08 Rail zone",
      "threshold_id": "TH-P08",
      "stations": [
        {
          "station_id": "R08-W01",
          "web": "Physical",
          "local_x_m": 15.35,
          "local_y_m": 6.35,
          "global_x_m": 30.35,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R08-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R08-W02",
          "web": "Biological",
          "local_x_m": 18.65,
          "local_y_m": 6.35,
          "global_x_m": 33.65,
          "global_y_m": 12.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R08-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R08-W03",
          "web": "Digital",
          "local_x_m": 15.35,
          "local_y_m": 10.4,
          "global_x_m": 30.35,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R08-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R08-W04",
          "web": "Social",
          "local_x_m": 18.65,
          "local_y_m": 10.4,
          "global_x_m": 33.65,
          "global_y_m": 16.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R08-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R08-W05",
          "web": "Consciousness",
          "local_x_m": 17.0,
          "local_y_m": 8.35,
          "global_x_m": 32.0,
          "global_y_m": 14.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R08-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R08-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R09",
      "pillar_door_id": "P09-DOOR",
      "pillar_label": "P09 · Relay 09 Engine",
      "room_id": "R09-HALL",
      "room_name": "Relay 09 Engine zone",
      "threshold_id": "TH-P09",
      "stations": [
        {
          "station_id": "R09-W01",
          "web": "Physical",
          "local_x_m": 0.35,
          "local_y_m": 12.35,
          "global_x_m": 0.35,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R09-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R09-W02",
          "web": "Biological",
          "local_x_m": 3.65,
          "local_y_m": 12.35,
          "global_x_m": 3.65,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R09-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R09-W03",
          "web": "Digital",
          "local_x_m": 0.35,
          "local_y_m": 16.4,
          "global_x_m": 0.35,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R09-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R09-W04",
          "web": "Social",
          "local_x_m": 3.65,
          "local_y_m": 16.4,
          "global_x_m": 3.65,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R09-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R09-W05",
          "web": "Consciousness",
          "local_x_m": 2.0,
          "local_y_m": 14.35,
          "global_x_m": 2.0,
          "global_y_m": 26.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R09-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R09-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R10",
      "pillar_door_id": "P10-DOOR",
      "pillar_label": "P10 · Relay 10 AAA Triad",
      "room_id": "R10-HALL",
      "room_name": "Relay 10 AAA Triad zone",
      "threshold_id": "TH-P10",
      "stations": [
        {
          "station_id": "R10-W01",
          "web": "Physical",
          "local_x_m": 5.35,
          "local_y_m": 12.35,
          "global_x_m": 10.35,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R10-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R10-W02",
          "web": "Biological",
          "local_x_m": 8.65,
          "local_y_m": 12.35,
          "global_x_m": 13.65,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R10-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R10-W03",
          "web": "Digital",
          "local_x_m": 5.35,
          "local_y_m": 16.4,
          "global_x_m": 10.35,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R10-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R10-W04",
          "web": "Social",
          "local_x_m": 8.65,
          "local_y_m": 16.4,
          "global_x_m": 13.65,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R10-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R10-W05",
          "web": "Consciousness",
          "local_x_m": 7.0,
          "local_y_m": 14.35,
          "global_x_m": 12.0,
          "global_y_m": 26.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R10-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R10-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R11",
      "pillar_door_id": "P11-DOOR",
      "pillar_label": "P11 · Relay 11 Orbit",
      "room_id": "R11-HALL",
      "room_name": "Relay 11 Orbit zone",
      "threshold_id": "TH-P11",
      "stations": [
        {
          "station_id": "R11-W01",
          "web": "Physical",
          "local_x_m": 10.35,
          "local_y_m": 12.35,
          "global_x_m": 20.35,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R11-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R11-W02",
          "web": "Biological",
          "local_x_m": 13.65,
          "local_y_m": 12.35,
          "global_x_m": 23.65,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R11-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R11-W03",
          "web": "Digital",
          "local_x_m": 10.35,
          "local_y_m": 16.4,
          "global_x_m": 20.35,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R11-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R11-W04",
          "web": "Social",
          "local_x_m": 13.65,
          "local_y_m": 16.4,
          "global_x_m": 23.65,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R11-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R11-W05",
          "web": "Consciousness",
          "local_x_m": 12.0,
          "local_y_m": 14.35,
          "global_x_m": 22.0,
          "global_y_m": 26.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R11-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R11-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    },
    {
      "relay_id": "R12",
      "pillar_door_id": "P12-DOOR",
      "pillar_label": "P12 · Relay 12 Human Nodes",
      "room_id": "R12-HALL",
      "room_name": "Relay 12 Human Nodes zone",
      "threshold_id": "TH-P12",
      "stations": [
        {
          "station_id": "R12-W01",
          "web": "Physical",
          "local_x_m": 15.35,
          "local_y_m": 12.35,
          "global_x_m": 30.35,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R12-W01-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W01-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W01-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W01-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W01-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R12-W02",
          "web": "Biological",
          "local_x_m": 18.65,
          "local_y_m": 12.35,
          "global_x_m": 33.65,
          "global_y_m": 24.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R12-W02-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W02-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W02-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W02-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W02-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R12-W03",
          "web": "Digital",
          "local_x_m": 15.35,
          "local_y_m": 16.4,
          "global_x_m": 30.35,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R12-W03-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W03-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W03-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W03-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W03-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R12-W04",
          "web": "Social",
          "local_x_m": 18.65,
          "local_y_m": 16.4,
          "global_x_m": 33.65,
          "global_y_m": 28.4,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R12-W04-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W04-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W04-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W04-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W04-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        },
        {
          "station_id": "R12-W05",
          "web": "Consciousness",
          "local_x_m": 17.0,
          "local_y_m": 14.35,
          "global_x_m": 32.0,
          "global_y_m": 26.35,
          "z_m": 0.9,
          "integration_levels": [
            {
              "node_id": "R12-W05-L1",
              "level_id": "L1",
              "level_name": "Notice",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W05-L2",
              "level_id": "L2",
              "level_name": "Explain",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W05-L3",
              "level_id": "L3",
              "level_name": "Compare",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W05-L4",
              "level_id": "L4",
              "level_name": "Integrate",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            },
            {
              "node_id": "R12-W05-L5",
              "level_id": "L5",
              "level_name": "Decide",
              "collateral_status": "Confirmed slot; collateral harvest pending"
            }
          ]
        }
      ]
    }
  ]
} as const;

export type EH2RoomId = (typeof EH2_SPATIAL_MODEL.rooms)[number]["id"];
export type EH2WaypointId = (typeof EH2_SPATIAL_MODEL.waypoints)[number]["id"];

export const EH2_RELAY_NAMES = EH2_SPATIAL_MODEL.relayMappings.map((relay) => relay.room_name);
export const EH2_PRIMARY_ROUTE = EH2_SPATIAL_MODEL.primaryRoute;
export const EH2_WAYPOINT_BY_ID = Object.fromEntries(EH2_SPATIAL_MODEL.waypoints.map((waypoint) => [waypoint.id, waypoint]));
