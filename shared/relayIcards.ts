export type RelayICard = {
  relay: number;
  name: string;
  era: string;
  subtitle: string;
  image: string;
  sensory: {
    sight: string;
    sound: string;
    touch: string;
    smell: string;
    temperature: string;
  };
};

/**
 * Nigel-supplied exhibition iCards. The source plates define the intended
 * visual, sensory and interaction language of each relay landing.
 * Fractal Connector is intentionally excluded: it is the separate epilogue.
 */
export const RELAY_ICARDS: readonly RelayICard[] = [
  {
    relay: 1,
    name: "Fire",
    era: "10,000 BCE",
    subtitle: "The First Spark",
    image: "/manus-storage/public/82f11f50-0df7-40c1-9018-fe3738f8aff2_05991560.jpg",
    sensory: { sight: "Flickering flame projections, cave-art animations.", sound: "Crackling fire ambience, tribal drums.", touch: "Warm air currents, rough stone surfaces.", smell: "Woodsmoke scent diffusion.", temperature: "Warm zone (28°C)." },
  },
  {
    relay: 2,
    name: "Tree",
    era: "8,000 BCE",
    subtitle: "Agriculture and Settlement",
    image: "/manus-storage/public/9c0c3bf6-f497-44f9-8fa8-3ba3d885dcb5_2f805900.jpg",
    sensory: { sight: "LED canopy, growth time-lapse projections.", sound: "Birdsong, wind through leaves, rain.", touch: "Real bark textures, seed specimens.", smell: "Fresh earth, grass, botanical scents.", temperature: "Temperate zone (22°C)." },
  },
  {
    relay: 3,
    name: "River",
    era: "5,000 BCE",
    subtitle: "Water Engineering and Civilisation",
    image: "/manus-storage/public/ab5c471f-561f-403d-9118-1f54808d665e_36f09992.jpg",
    sensory: { sight: "Flowing water, ripple projections, aqueduct models.", sound: "Running water, river ambience.", touch: "Water interaction station, clay tablets.", smell: "Fresh water mist.", temperature: "Cool zone (20°C)." },
  },
  {
    relay: 4,
    name: "Horse",
    era: "4,000 BCE",
    subtitle: "Domestication and Mobility",
    image: "/manus-storage/public/2afb98ff-c705-4126-a202-1d9b65431b86_e3291fc4.jpg",
    sensory: { sight: "Horse projections, Silk Road floor map, tack evolution.", sound: "Galloping hooves, horse whinnies, wind.", touch: "Leather saddle replicas, horsehair.", smell: "Leather, hay scent.", temperature: "Warm zone (24°C)." },
  },
  {
    relay: 5,
    name: "Roads",
    era: "3,000 BCE",
    subtitle: "Connecting Civilisations",
    image: "/manus-storage/public/b6cf56b4-b863-4c78-a9df-4a3c0f986245_89c449f4.jpg",
    sensory: { sight: "Illuminated floor map, road cross-sections, milestone markers.", sound: "Marching feet, cart wheels on stone, distant horns.", touch: "Cobblestone walkway, road surface samples.", smell: "Dust, warm stone, earth.", temperature: "Warm zone (25°C)." },
  },
  {
    relay: 6,
    name: "Ships",
    era: "2,000 BCE",
    subtitle: "Maritime Engineering",
    image: "/manus-storage/public/11ea3068-ea4e-4f9b-823b-cf46daaf04b1_178ba78e.jpg",
    sensory: { sight: "Suspended ship hull, wave projections, star-navigation ceiling.", sound: "Ocean waves, creaking timber, seabirds, wind.", touch: "Rope rigging, ship timber, navigation tools.", smell: "Salt air, tar, ocean mist.", temperature: "Cool zone (19°C)." },
  },
  {
    relay: 7,
    name: "Loom",
    era: "1,000 BCE",
    subtitle: "Pattern and Programme",
    image: "/manus-storage/public/60191938-25d6-4330-b9d0-5b2dd26d2811_a1218ab3.jpg",
    sensory: { sight: "Giant loom, light-thread patterns, Jacquard cards, binary-code walls.", sound: "Rhythmic shuttle, thread-tension hum.", touch: "Fabric samples, punch cards, thread textures.", smell: "Cotton, linen, natural fibres.", temperature: "Temperate zone (22°C)." },
  },
  {
    relay: 8,
    name: "Rail",
    era: "1825 CE",
    subtitle: "The Iron Network",
    image: "/manus-storage/public/c2b8c9cc-68f5-48a8-8a52-4b739a7d9bd6_f0411567.jpg",
    sensory: { sight: "Railway track, locomotive replica, network-expansion maps.", sound: "Steam hiss, train whistle, rhythmic clacking on rails.", touch: "Iron rails, riveted steel, engineering models.", smell: "Coal smoke, machine oil, hot metal.", temperature: "Warm zone (26°C)." },
  },
  {
    relay: 9,
    name: "Engine",
    era: "1769 CE",
    subtitle: "Power Amplification",
    image: "/manus-storage/public/43e264f2-fdaa-467f-9a91-318382426e48_56c767d0.jpg",
    sensory: { sight: "Transparent engine model, evolution timeline, gear mechanisms.", sound: "Rhythmic pistons, steam release, electric hum.", touch: "Gear mechanisms, pressure gauges, throttle controls.", smell: "Machine oil, hot metal, ozone.", temperature: "Warm zone (27°C)." },
  },
  {
    relay: 10,
    name: "AAA Triad",
    era: "1903 CE",
    subtitle: "Actual · Augmented · Avatar",
    image: "/manus-storage/public/a02b3156-e2a1-48c9-820d-fcab560dcaff_bf3b7f30.jpg",
    sensory: { sight: "Three-zone split, holographic overlays, avatar-creation screens.", sound: "Mixed-reality audio, spatial sound shifting between zones.", touch: "Physical models vs haptic gloves vs touchscreens.", smell: "Neutral clean air, ozone from electronics.", temperature: "Controlled zone (21°C)." },
  },
  {
    relay: 11,
    name: "Orbit",
    era: "1957 CE",
    subtitle: "Beyond the Atmosphere",
    image: "/manus-storage/public/c47969d6-e1e7-4237-8498-71d42a2da5d1_6b53fe64.jpg",
    sensory: { sight: "Earth panorama, satellite models, star-field ceiling, mission control.", sound: "Radio chatter, countdown sequences, orbital silence.", touch: "Spacesuit materials, zero-G simulation handles.", smell: "Clean filtered air, metallic.", temperature: "Cool zone (18°C)." },
  },
  {
    relay: 12,
    name: "Human Nodes",
    era: "2024 CE",
    subtitle: "The Living Network",
    image: "/manus-storage/public/e9cfd1b1-98e9-4ad9-bab6-266e99cac609_0ce0edb5.jpg",
    sensory: { sight: "Real-time network visualisation, connection lines.", sound: "Heartbeat rhythms syncing, crowd murmur becoming harmony.", touch: "Biometric handshake stations, pulse sensors.", smell: "Human warmth, subtle vanilla.", temperature: "Body-responsive zone (23°C)." },
  },
];

export const relayICardFor = (relay: number) => RELAY_ICARDS.find((card) => card.relay === relay);
