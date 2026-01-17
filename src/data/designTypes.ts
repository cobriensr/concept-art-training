import type { DesignType, Difficulty, BreakdownCategory, ConditionalFieldConfig } from '../types';

export const DESIGN_TYPES: readonly DesignType[] = [
  'Character',
  'Environment',
  'Creature',
  'Prop',
  'Vehicle',
  'Weapon',
  'Architecture',
  'Mech/Robot',
  'Costume/Outfit',
  'Flora',
  'VFX/Magic',
  'Logo/Emblem/Heraldry',
  'Key Art',
  'UI/Interface',
  'Food/Consumable',
] as const;

export const DIFFICULTIES: readonly Difficulty[] = ['Easy', 'Medium', 'Hard'] as const;

// Define the structure for each design type's options
interface CharacterOptions {
  role: readonly string[];
  bodyType: readonly string[];
  ageRange: readonly string[];
}

interface EnvironmentOptions {
  locationType: readonly string[];
  timeOfDay: readonly string[];
  weatherMood: readonly string[];
}

interface CreatureOptions {
  creatureRole: readonly string[];
  locomotion: readonly string[];
  sizeClass: readonly string[];
}

interface PropOptions {
  category: readonly string[];
  interactionType: readonly string[];
  propSize: readonly string[];
}

interface VehicleOptions {
  vehicleType: readonly string[];
  purpose: readonly string[];
  capacity: readonly string[];
}

interface WeaponOptions {
  weaponType: readonly string[];
  fightingStyle: readonly string[];
  weaponEra: readonly string[];
}

interface ArchitectureOptions {
  buildingType: readonly string[];
  architecturePurpose: readonly string[];
  architectureScale: readonly string[];
}

interface MechRobotOptions {
  mechType: readonly string[];
  mechPurpose: readonly string[];
  pilotType: readonly string[];
}

interface CostumeOutfitOptions {
  occasion: readonly string[];
  socialStatus: readonly string[];
  practicalityLevel: readonly string[];
}

interface FloraOptions {
  floraType: readonly string[];
  floraEnvironment: readonly string[];
  floraSize: readonly string[];
}

interface VFXMagicOptions {
  vfxElement: readonly string[];
  vfxIntensity: readonly string[];
  vfxPurpose: readonly string[];
}

interface LogoEmblemOptions {
  emblemType: readonly string[];
  emblemComplexity: readonly string[];
  emblemPurpose: readonly string[];
}

interface KeyArtOptions {
  compositionType: readonly string[];
  keyArtFocus: readonly string[];
  marketingPurpose: readonly string[];
}

interface UIInterfaceOptions {
  uiType: readonly string[];
  uiStyle: readonly string[];
  uiContext: readonly string[];
}

interface FoodConsumableOptions {
  foodType: readonly string[];
  foodContext: readonly string[];
  foodPresentation: readonly string[];
}

interface ConditionalOptionsType {
  Character: CharacterOptions;
  Environment: EnvironmentOptions;
  Creature: CreatureOptions;
  Prop: PropOptions;
  Vehicle: VehicleOptions;
  Weapon: WeaponOptions;
  Architecture: ArchitectureOptions;
  'Mech/Robot': MechRobotOptions;
  'Costume/Outfit': CostumeOutfitOptions;
  Flora: FloraOptions;
  'VFX/Magic': VFXMagicOptions;
  'Logo/Emblem/Heraldry': LogoEmblemOptions;
  'Key Art': KeyArtOptions;
  'UI/Interface': UIInterfaceOptions;
  'Food/Consumable': FoodConsumableOptions;
}

export const CONDITIONAL_OPTIONS: ConditionalOptionsType = {
  Character: {
    role: [
      'Hero/Protagonist',
      'Villain/Antagonist',
      'Anti-hero',
      'Mentor',
      'Sidekick',
      'Love Interest',
      'Comic Relief',
      'Merchant/Vendor',
      'Soldier/Guard',
      'Royalty/Noble',
      'Peasant/Commoner',
      'Outcast/Exile',
      'Scholar/Sage',
      'Assassin/Rogue',
      'Healer/Medic',
      'Trickster',
      'Guardian/Protector',
      'Explorer/Adventurer',
      'Artisan/Craftsman',
      'Religious Figure',
      'Criminal/Thug',
      'Child/Youth',
      'Elder',
      'Monster Hunter',
      'Pirate',
      'Gladiator',
    ],
    bodyType: [
      'Athletic',
      'Muscular',
      'Slim',
      'Heavy-set',
      'Average',
      'Petite',
      'Tall/Lanky',
      'Stocky',
      'Imposing',
      'Diminutive',
      'Non-humanoid',
      'Exaggerated Proportions',
    ],
    ageRange: [
      'Child (5-12)',
      'Teen (13-17)',
      'Young Adult (18-25)',
      'Adult (26-40)',
      'Middle-aged (41-60)',
      'Elder (60+)',
      'Ageless/Immortal',
      'Ambiguous',
    ],
  },
  Environment: {
    locationType: [
      'Interior',
      'Exterior',
      'Interior/Exterior Transition',
      'Urban',
      'Suburban',
      'Rural',
      'Wilderness',
      'Underground',
      'Underwater',
      'Aerial/Sky',
      'Space',
      'Pocket Dimension',
      'Abstract/Surreal',
    ],
    timeOfDay: [
      'Dawn',
      'Morning',
      'Midday',
      'Afternoon',
      'Golden Hour',
      'Dusk/Twilight',
      'Night',
      'Midnight',
      'Overcast/Timeless',
      'Eclipse',
      'Multiple Times',
    ],
    weatherMood: [
      'Clear',
      'Cloudy',
      'Rainy',
      'Stormy',
      'Snowy',
      'Foggy/Misty',
      'Windy',
      'Extreme Heat',
      'Sandstorm',
      'Magical Weather',
      'Post-disaster',
    ],
  },
  Creature: {
    creatureRole: [
      'Mount/Rideable',
      'Companion/Pet',
      'Minion/Fodder Enemy',
      'Elite Enemy',
      'Boss/Apex Predator',
      'Wildlife/Ambient',
      'Domesticated',
      'Sacred/Divine',
      'Summon/Familiar',
      'Transformation',
      'Swarm/Hive',
      'Unique/One-of-a-kind',
    ],
    locomotion: [
      'Bipedal',
      'Quadruped',
      'Hexapod+',
      'Serpentine/Limbless',
      'Flight/Winged',
      'Aquatic/Swimming',
      'Burrowing',
      'Climbing/Arboreal',
      'Hovering/Floating',
      'Teleporting',
      'Amorphous/Shapeshifting',
      'Multiple Modes',
    ],
    sizeClass: [
      'Tiny (insect)',
      'Small (cat-sized)',
      'Medium (dog-sized)',
      'Large (horse-sized)',
      'Huge (elephant-sized)',
      'Massive (building-sized)',
      'Colossal (kaiju)',
      'Variable/Shapeshifter',
    ],
  },
  Prop: {
    category: [
      'Tool',
      'Container',
      'Furniture',
      'Decoration',
      'Consumable',
      'Key Item',
      'Quest Item',
      'Collectible',
      'Currency',
      'Document/Book',
      'Artifact/Relic',
      'Instrument',
      'Toy/Game',
      'Medical/Scientific',
      'Communication Device',
    ],
    interactionType: [
      'Held/Carried',
      'Worn',
      'Placed/Stationary',
      'Interactive/Usable',
      'Destructible',
      'Throwable',
      'Combinable',
      'Animated/Moving',
    ],
    propSize: [
      'Pocket-sized',
      'Handheld',
      'Two-handed',
      'Furniture-sized',
      'Room-sized',
      'Building-sized',
    ],
  },
  Vehicle: {
    vehicleType: [
      'Ground (Wheeled)',
      'Ground (Tracked)',
      'Ground (Legged)',
      'Hovering',
      'Watercraft',
      'Submarine',
      'Aircraft',
      'Spacecraft',
      'Hybrid/Multi-mode',
      'Animal-drawn',
      'Living Vehicle',
      'Mech/Walker',
    ],
    purpose: [
      'Personal Transport',
      'Public Transit',
      'Cargo/Freight',
      'Military Combat',
      'Military Transport',
      'Racing/Sport',
      'Exploration',
      'Emergency/Rescue',
      'Construction/Industrial',
      'Luxury/VIP',
      'Stealth/Infiltration',
    ],
    capacity: [
      'Single Occupant',
      'Small Crew (2-4)',
      'Medium Crew (5-20)',
      'Large Crew (20+)',
      'Unmanned/Drone',
      'Massive/City-sized',
    ],
  },
  Weapon: {
    weaponType: [
      'Sword/Blade',
      'Axe/Cleaver',
      'Polearm/Spear',
      'Blunt/Hammer',
      'Dagger/Knife',
      'Bow/Crossbow',
      'Firearm (Pistol)',
      'Firearm (Rifle)',
      'Firearm (Heavy)',
      'Thrown',
      'Whip/Chain',
      'Gauntlet/Fist',
      'Shield',
      'Siege Weapon',
      'Energy/Beam',
      'Magical/Staff',
      'Exotic/Unique',
      'Improvised',
    ],
    fightingStyle: [
      'One-handed',
      'Two-handed',
      'Dual Wield',
      'Ranged',
      'Thrown',
      'Defensive',
      'Reach/Polearm',
      'Stealth/Assassination',
      'Magical Enhancement',
    ],
    weaponEra: [
      'Primitive/Prehistoric',
      'Ancient',
      'Medieval',
      'Renaissance',
      'Flintlock Era',
      'Industrial',
      'Modern',
      'Futuristic',
      'Timeless/Fantasy',
    ],
  },
  Architecture: {
    buildingType: [
      'Residential',
      'Commercial',
      'Religious/Temple',
      'Government/Civic',
      'Military/Fortification',
      'Industrial/Factory',
      'Entertainment/Theater',
      'Educational',
      'Medical',
      'Transportation Hub',
      'Monument/Memorial',
      'Ruin/Abandoned',
      'Natural/Organic',
      'Megastructure',
    ],
    architecturePurpose: [
      'Inhabited/Active',
      'Abandoned',
      'Under Construction',
      'Being Destroyed',
      'Sacred/Forbidden',
      'Hub/Social Space',
      'Dungeon/Challenge',
      'Boss Arena',
    ],
    architectureScale: [
      'Small (hut/shrine)',
      'Medium (house/shop)',
      'Large (mansion/temple)',
      'Massive (castle/cathedral)',
      'Colossal (city/megastructure)',
    ],
  },
  'Mech/Robot': {
    mechType: [
      'Humanoid Mech',
      'Non-humanoid Mech',
      'Power Armor/Exosuit',
      'Android/Humanoid Robot',
      'Industrial Robot',
      'Military Drone',
      'AI Core/Stationary',
      'Transforming',
      'Gestalt/Combining',
      'Nano-swarm',
      'Cyborg/Hybrid',
    ],
    mechPurpose: [
      'Combat',
      'Labor/Construction',
      'Medical/Support',
      'Exploration',
      'Entertainment',
      'Companion/Service',
      'Infiltration',
      'Command/Control',
    ],
    pilotType: [
      'Piloted (Cockpit)',
      'Piloted (Neural Link)',
      'Remote Controlled',
      'AI/Autonomous',
      'Hybrid Control',
      'Bonded/Symbiotic',
    ],
  },
  'Costume/Outfit': {
    occasion: [
      'Everyday/Casual',
      'Formal/Ceremonial',
      'Combat/Battle',
      'Work/Professional',
      'Sleepwear',
      'Swimwear',
      'Cold Weather',
      'Hot Weather',
      'Disguise/Stealth',
      'Performance/Entertainment',
      'Religious/Ritual',
      'Athletic/Sport',
    ],
    socialStatus: [
      'Royalty/Elite',
      'Nobility/Upper Class',
      'Middle Class',
      'Working Class',
      'Poverty/Destitute',
      'Military Rank',
      'Religious Order',
      'Criminal/Outlaw',
      'Outsider/Foreigner',
      'Classless/Uniform Society',
    ],
    practicalityLevel: [
      'Fully Practical',
      'Mostly Practical',
      'Form over Function',
      'Ceremonial Only',
      'Fantastical/Impossible',
    ],
  },
  Flora: {
    floraType: [
      'Tree',
      'Bush/Shrub',
      'Flower',
      'Grass/Ground Cover',
      'Vine/Climbing',
      'Aquatic Plant',
      'Fungus/Mushroom',
      'Moss/Lichen',
      'Succulent/Cactus',
      'Carnivorous Plant',
      'Parasitic Plant',
      'Magical/Impossible',
    ],
    floraEnvironment: [
      'Forest/Woodland',
      'Jungle/Tropical',
      'Desert/Arid',
      'Arctic/Tundra',
      'Swamp/Wetland',
      'Grassland/Prairie',
      'Mountain/Alpine',
      'Coastal/Beach',
      'Underground/Cave',
      'Aquatic/Underwater',
      'Alien/Otherworldly',
    ],
    floraSize: [
      'Microscopic',
      'Small (herbs)',
      'Medium (bushes)',
      'Large (trees)',
      'Massive (giant trees)',
      'Colossal (world trees)',
    ],
  },
  'VFX/Magic': {
    vfxElement: [
      'Fire/Heat',
      'Water/Ice',
      'Lightning/Electric',
      'Earth/Rock',
      'Wind/Air',
      'Light/Holy',
      'Dark/Shadow',
      'Nature/Life',
      'Death/Decay',
      'Arcane/Pure Magic',
      'Psychic/Mental',
      'Time/Space',
      'Blood/Body',
      'Sound/Music',
      'Gravity',
      'Tech/Digital',
      'Cosmic/Celestial',
      'Void/Null',
    ],
    vfxIntensity: [
      'Subtle/Ambient',
      'Moderate/Combat',
      'Powerful/Dramatic',
      'Overwhelming/Ultimate',
      'Cataclysmic/World-ending',
    ],
    vfxPurpose: [
      'Attack/Offense',
      'Defense/Shield',
      'Healing/Restoration',
      'Buff/Enhancement',
      'Debuff/Curse',
      'Utility/Tool',
      'Transportation',
      'Communication',
      'Transformation',
    ],
  },
  'Logo/Emblem/Heraldry': {
    emblemType: [
      'Family Crest',
      'Military Insignia',
      'Guild/Faction Symbol',
      'Religious Icon',
      'Corporate Logo',
      'National Flag/Symbol',
      'Personal Mark',
      'Warning/Hazard Sign',
      'Magical Sigil',
      'Sports Team Logo',
    ],
    emblemComplexity: ['Minimalist/Simple', 'Moderate Detail', 'Highly Detailed', 'Ornate/Complex'],
    emblemPurpose: [
      'Identity/Branding',
      'Rank/Status',
      'Warning/Information',
      'Decoration',
      'Magical Function',
      'Historical Record',
    ],
  },
  'Key Art': {
    compositionType: [
      'Single Character Focus',
      'Group/Ensemble',
      'Action Scene',
      'Landscape/Vista',
      'Object Focus',
      'Abstract/Symbolic',
      'Narrative Moment',
      'Poster/Pin-up',
    ],
    keyArtFocus: [
      'Character(s)',
      'Environment',
      'Action/Combat',
      'Mood/Atmosphere',
      'Story Beat',
      'Product/Item',
      'Logo/Title Integration',
    ],
    marketingPurpose: [
      'Box Art/Cover',
      'Promotional Poster',
      'Social Media',
      'Print Ad',
      'Website Hero',
      'Event Banner',
      'Merchandise',
      'Concept Pitch',
    ],
  },
  'UI/Interface': {
    uiType: [
      'HUD/In-game Overlay',
      'Menu System',
      'Inventory Screen',
      'Dialogue Box',
      'Map/Navigation',
      'Skill Tree',
      'Character Sheet',
      'Loading Screen',
      'Title Screen',
      'Settings Menu',
      'Tutorial/Onboarding',
      'Notification/Pop-up',
    ],
    uiStyle: [
      'Diegetic (In-world)',
      'Non-diegetic (Traditional)',
      'Spatial (3D)',
      'Meta (4th wall)',
      'Minimalist',
      'Skeuomorphic',
      'Flat Design',
      'Hand-drawn',
      'Holographic',
    ],
    uiContext: [
      'Combat/Action',
      'Exploration',
      'Social/Dialogue',
      'Crafting/Building',
      'Management/Strategy',
      'Narrative/Story',
      'Competitive/Multiplayer',
    ],
  },
  'Food/Consumable': {
    foodType: [
      'Prepared Meal',
      'Raw Ingredient',
      'Beverage',
      'Snack/Treat',
      'Preserved/Cured',
      'Baked Good',
      'Potion/Elixir',
      'Medicine/Drug',
      'Poison/Toxin',
      'Magical Item',
      'Ration/Survival Food',
      'Feast/Banquet Spread',
    ],
    foodContext: [
      'Everyday/Common',
      'Luxury/Gourmet',
      'Poverty/Scraps',
      'Military/Ration',
      'Ritual/Ceremonial',
      'Medicinal',
      'Alien/Exotic',
      'Gross/Unappetizing',
    ],
    foodPresentation: [
      'Plated/Served',
      'In Container',
      'Raw/Unprepared',
      'In-progress Cooking',
      'Decayed/Spoiled',
      'Stylized/Artistic',
    ],
  },
};

const FIELD_CONFIGS: Record<DesignType, ConditionalFieldConfig[]> = {
  Character: [
    {
      key: 'conditionalField1',
      label: 'Character Role',
      options: [...CONDITIONAL_OPTIONS.Character.role],
    },
    {
      key: 'conditionalField2',
      label: 'Body Type',
      options: [...CONDITIONAL_OPTIONS.Character.bodyType],
    },
    {
      key: 'conditionalField3',
      label: 'Age Range',
      options: [...CONDITIONAL_OPTIONS.Character.ageRange],
    },
  ],
  Environment: [
    {
      key: 'conditionalField1',
      label: 'Location Type',
      options: [...CONDITIONAL_OPTIONS.Environment.locationType],
    },
    {
      key: 'conditionalField2',
      label: 'Time of Day',
      options: [...CONDITIONAL_OPTIONS.Environment.timeOfDay],
    },
    {
      key: 'conditionalField3',
      label: 'Weather/Atmosphere',
      options: [...CONDITIONAL_OPTIONS.Environment.weatherMood],
    },
  ],
  Creature: [
    {
      key: 'conditionalField1',
      label: 'Creature Role',
      options: [...CONDITIONAL_OPTIONS.Creature.creatureRole],
    },
    {
      key: 'conditionalField2',
      label: 'Locomotion',
      options: [...CONDITIONAL_OPTIONS.Creature.locomotion],
    },
    {
      key: 'conditionalField3',
      label: 'Size Class',
      options: [...CONDITIONAL_OPTIONS.Creature.sizeClass],
    },
  ],
  Prop: [
    {
      key: 'conditionalField1',
      label: 'Category',
      options: [...CONDITIONAL_OPTIONS.Prop.category],
    },
    {
      key: 'conditionalField2',
      label: 'Interaction Type',
      options: [...CONDITIONAL_OPTIONS.Prop.interactionType],
    },
    { key: 'conditionalField3', label: 'Size', options: [...CONDITIONAL_OPTIONS.Prop.propSize] },
  ],
  Vehicle: [
    {
      key: 'conditionalField1',
      label: 'Vehicle Type',
      options: [...CONDITIONAL_OPTIONS.Vehicle.vehicleType],
    },
    {
      key: 'conditionalField2',
      label: 'Purpose',
      options: [...CONDITIONAL_OPTIONS.Vehicle.purpose],
    },
    {
      key: 'conditionalField3',
      label: 'Capacity',
      options: [...CONDITIONAL_OPTIONS.Vehicle.capacity],
    },
  ],
  Weapon: [
    {
      key: 'conditionalField1',
      label: 'Weapon Type',
      options: [...CONDITIONAL_OPTIONS.Weapon.weaponType],
    },
    {
      key: 'conditionalField2',
      label: 'Fighting Style',
      options: [...CONDITIONAL_OPTIONS.Weapon.fightingStyle],
    },
    { key: 'conditionalField3', label: 'Era', options: [...CONDITIONAL_OPTIONS.Weapon.weaponEra] },
  ],
  Architecture: [
    {
      key: 'conditionalField1',
      label: 'Building Type',
      options: [...CONDITIONAL_OPTIONS.Architecture.buildingType],
    },
    {
      key: 'conditionalField2',
      label: 'State/Purpose',
      options: [...CONDITIONAL_OPTIONS.Architecture.architecturePurpose],
    },
    {
      key: 'conditionalField3',
      label: 'Scale',
      options: [...CONDITIONAL_OPTIONS.Architecture.architectureScale],
    },
  ],
  'Mech/Robot': [
    {
      key: 'conditionalField1',
      label: 'Mech Type',
      options: [...CONDITIONAL_OPTIONS['Mech/Robot'].mechType],
    },
    {
      key: 'conditionalField2',
      label: 'Purpose',
      options: [...CONDITIONAL_OPTIONS['Mech/Robot'].mechPurpose],
    },
    {
      key: 'conditionalField3',
      label: 'Control Type',
      options: [...CONDITIONAL_OPTIONS['Mech/Robot'].pilotType],
    },
  ],
  'Costume/Outfit': [
    {
      key: 'conditionalField1',
      label: 'Occasion',
      options: [...CONDITIONAL_OPTIONS['Costume/Outfit'].occasion],
    },
    {
      key: 'conditionalField2',
      label: 'Social Status',
      options: [...CONDITIONAL_OPTIONS['Costume/Outfit'].socialStatus],
    },
    {
      key: 'conditionalField3',
      label: 'Practicality',
      options: [...CONDITIONAL_OPTIONS['Costume/Outfit'].practicalityLevel],
    },
  ],
  Flora: [
    {
      key: 'conditionalField1',
      label: 'Plant Type',
      options: [...CONDITIONAL_OPTIONS.Flora.floraType],
    },
    {
      key: 'conditionalField2',
      label: 'Environment',
      options: [...CONDITIONAL_OPTIONS.Flora.floraEnvironment],
    },
    { key: 'conditionalField3', label: 'Size', options: [...CONDITIONAL_OPTIONS.Flora.floraSize] },
  ],
  'VFX/Magic': [
    {
      key: 'conditionalField1',
      label: 'Element/Type',
      options: [...CONDITIONAL_OPTIONS['VFX/Magic'].vfxElement],
    },
    {
      key: 'conditionalField2',
      label: 'Intensity',
      options: [...CONDITIONAL_OPTIONS['VFX/Magic'].vfxIntensity],
    },
    {
      key: 'conditionalField3',
      label: 'Purpose',
      options: [...CONDITIONAL_OPTIONS['VFX/Magic'].vfxPurpose],
    },
  ],
  'Logo/Emblem/Heraldry': [
    {
      key: 'conditionalField1',
      label: 'Emblem Type',
      options: [...CONDITIONAL_OPTIONS['Logo/Emblem/Heraldry'].emblemType],
    },
    {
      key: 'conditionalField2',
      label: 'Complexity',
      options: [...CONDITIONAL_OPTIONS['Logo/Emblem/Heraldry'].emblemComplexity],
    },
    {
      key: 'conditionalField3',
      label: 'Purpose',
      options: [...CONDITIONAL_OPTIONS['Logo/Emblem/Heraldry'].emblemPurpose],
    },
  ],
  'Key Art': [
    {
      key: 'conditionalField1',
      label: 'Composition',
      options: [...CONDITIONAL_OPTIONS['Key Art'].compositionType],
    },
    {
      key: 'conditionalField2',
      label: 'Focus',
      options: [...CONDITIONAL_OPTIONS['Key Art'].keyArtFocus],
    },
    {
      key: 'conditionalField3',
      label: 'Marketing Purpose',
      options: [...CONDITIONAL_OPTIONS['Key Art'].marketingPurpose],
    },
  ],
  'UI/Interface': [
    {
      key: 'conditionalField1',
      label: 'UI Type',
      options: [...CONDITIONAL_OPTIONS['UI/Interface'].uiType],
    },
    {
      key: 'conditionalField2',
      label: 'Style',
      options: [...CONDITIONAL_OPTIONS['UI/Interface'].uiStyle],
    },
    {
      key: 'conditionalField3',
      label: 'Context',
      options: [...CONDITIONAL_OPTIONS['UI/Interface'].uiContext],
    },
  ],
  'Food/Consumable': [
    {
      key: 'conditionalField1',
      label: 'Food Type',
      options: [...CONDITIONAL_OPTIONS['Food/Consumable'].foodType],
    },
    {
      key: 'conditionalField2',
      label: 'Context',
      options: [...CONDITIONAL_OPTIONS['Food/Consumable'].foodContext],
    },
    {
      key: 'conditionalField3',
      label: 'Presentation',
      options: [...CONDITIONAL_OPTIONS['Food/Consumable'].foodPresentation],
    },
  ],
};

/**
 * Get conditional field configuration for a design type
 */
export const getConditionalFields = (designType: DesignType): ConditionalFieldConfig[] => {
  return FIELD_CONFIGS[designType] ?? [];
};

export const BREAKDOWN_CATEGORIES: readonly BreakdownCategory[] = [
  { id: 'silhouette', name: 'Silhouette & Shape Language', icon: '◆', color: 'indigo' },
  { id: 'color', name: 'Color & Value', icon: '🎨', color: 'pink' },
  { id: 'materials', name: 'Materials & Textures', icon: '🧱', color: 'amber' },
  { id: 'function', name: 'Function & Mechanics', icon: '⚙️', color: 'slate' },
  { id: 'context', name: 'World & Context', icon: '🌍', color: 'emerald' },
  { id: 'emotion', name: 'Emotion & Story', icon: '💭', color: 'purple' },
  { id: 'technical', name: 'Technical Requirements', icon: '📐', color: 'blue' },
  { id: 'research', name: 'Research Needed', icon: '📚', color: 'orange' },
  { id: 'questions', name: 'Client Questions', icon: '❓', color: 'red' },
] as const;
