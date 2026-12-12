import {
  Country,
  Destination,
  Stamp,
  Challenge,
  Guide,
  Experience,
  Product,
  Species,
  SightingReport,
  QuizQuestion,
  Reward,
  User,
  Passport,
  UserStamp,
  XpEvent,
  Booking,
  Payment,
  Payout,
  Review,
  Order,
  Coupon,
  SocialPost,
  AuditLog,
  Currency,
} from '../src/shared/types.ts';
import { blurCoordinates, computeLevelFromXp } from '../src/shared/utils.ts';

export interface DatabaseState {
  countries: Country[];
  destinations: Destination[];
  stamps: Stamp[];
  challenges: Challenge[];
  guides: Guide[];
  experiences: Experience[];
  products: Product[];
  species: Species[];
  sightings: SightingReport[];
  quizQuestions: QuizQuestion[];
  rewards: Reward[];
  users: User[];
  passports: Passport[];
  userStamps: UserStamp[];
  xpEvents: XpEvent[];
  bookings: Booking[];
  payments: Payment[];
  payouts: Payout[];
  reviews: Review[];
  orders: Order[];
  coupons: Coupon[];
  posts: SocialPost[];
  auditLogs: AuditLog[];
  savedItineraries: any[];
  lifeListEntries: { id: string; userId: string; speciesId: string; addedAt: string }[];
  usedIdempotencyKeys: string[];
}

const IMG_SAVANNA = '/src/assets/images/hero_east_africa_savanna_1794842320628.jpg';
const IMG_PASSPORT = '/src/assets/images/passport_leather_cover_1794842321396.jpg';
const IMG_GUIDE = '/src/assets/images/guide_portrait_kenya_1794842321444.jpg';
const IMG_CRAFT = '/src/assets/images/craft_beadwork_gear_1794842321460.jpg';
const IMG_KILI = '/src/assets/images/mountain_kilimanjaro_trail_1794842322450.jpg';
const IMG_RAINFOREST = '/src/assets/images/scenery_rainforest_mist_1794843752274.jpg';
const IMG_COAST_DHOW = '/src/assets/images/scenery_coast_dhow_1794843752809.jpg';
const IMG_RIFT_CRATER = '/src/assets/images/scenery_rift_crater_1794843753986.jpg';
const IMG_WATERFALLS = '/src/assets/images/scenery_waterfalls_nile_1794843754823.jpg';
const IMG_BAOBAB_TWILIGHT = '/src/assets/images/scenery_baobab_twilight_1794843755555.jpg';
const IMG_ADV_RAFTING = '/src/assets/images/adventure_rafting_nile_1794845081747.jpg';
const IMG_ADV_GORILLA = '/src/assets/images/adventure_gorilla_trek_1794845082419.jpg';
const IMG_ADV_BALLOON = '/src/assets/images/adventure_balloon_safari_1794845082903.jpg';
const IMG_ADV_CANYON = '/src/assets/images/adventure_canyon_hike_1794845083375.jpg';
const IMG_ADV_KAYAK = '/src/assets/images/adventure_kayak_coast_1794845082301.jpg';

export function buildSeedDatabase(): DatabaseState {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
  const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
  const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();
  const hoursFromNow = (h: number) => new Date(now + h * 3_600_000).toISOString();

  const countries: Country[] = [
    {
      code: 'KE',
      name: 'Kenya',
      currency: 'KES',
      advisoryLevel: 'NORMAL',
      advisoryBanner: 'Standard park & coastal travel guidelines apply. Carry park smart-cards and follow KWS 25m wildlife distance rules.',
      stampCount: 20,
      highlight: 'Maasai Mara, Mt. Kenya, Great Rift Valley & Lamu Coast',
    },
    {
      code: 'TZ',
      name: 'Tanzania',
      currency: 'TZS',
      advisoryLevel: 'NORMAL',
      advisoryBanner: 'Kilimanjaro climbs require certified mountain guides & medical pulse-ox checks. Ngorongoro transit permits required.',
      stampCount: 16,
      highlight: 'Serengeti Plains, Kilimanjaro, Kitulo Plateau & Zanzibar',
    },
    {
      code: 'UG',
      name: 'Uganda',
      currency: 'UGX',
      advisoryLevel: 'NORMAL',
      advisoryBanner: 'Bwindi & Mgahinga gorilla trekking requires advance UWA permits and strict 10-meter primate distance protocols.',
      stampCount: 12,
      highlight: 'Bwindi Impenetrable Forest, Source of the Nile & Sipi Falls',
    },
    {
      code: 'RW',
      name: 'Rwanda',
      currency: 'RWF',
      advisoryLevel: 'NORMAL',
      advisoryBanner: 'Plastic-free national regulations enforced at all border posts and parks. Gorilla permits require advance booking.',
      stampCount: 8,
      highlight: 'Volcanoes National Park, Nyungwe Canopy & Lake Kivu',
    },
    {
      code: 'BI',
      name: 'Burundi',
      currency: 'USD',
      advisoryLevel: 'CAUTION',
      advisoryBanner: 'Travel with registered local guides along Lake Tanganyika & Kibira Forest; verify provincial transit checkpoints.',
      stampCount: 4,
      highlight: 'Lake Tanganyika Shores, Kibira Rainforest & Karera Waterfalls',
    },
    {
      code: 'SS',
      name: 'South Sudan',
      currency: 'USD',
      advisoryLevel: 'EXPERT_LED_ONLY',
      advisoryBanner: 'TRAVEL ADVISORY: South Sudan experiences are strictly expert-led only with admin-vetted expedition operators, security briefings, and satellite comms.',
      stampCount: 4,
      highlight: 'Boma-Badingilo Migration Corridor & Sudd Wetlands (Expert-Led Only)',
    },
  ];

  // Core curated destinations + programmatic expansion to 84 realistic East African places
  const coreDestinations: Omit<Destination, 'imageUrl'>[] = [
    // Kenya (26 destinations)
    { id: 'dest-mara', slug: 'maasai-mara', name: 'Maasai Mara National Reserve', countryCode: 'KE', region: 'Narok', lat: -1.4061, lng: 35.0169, elevationMeters: 1650, category: 'Safari', bestSeasons: ['Jul', 'Aug', 'Sep', 'Oct'], summary: 'Iconic savanna theater of the Mara River crossings and high big-cat density.', crowdLevel: 'High', offBeatenScore: 28, isHiddenGem: false, photoBearingDeg: 255, photoTip: 'Use low-angle morning light along Talek & Mara River bends; maintain 25m ethical distance.', ethicsRules: ['Minimum 25m from big cats', 'No off-road driving', 'No drones in reserve'], averageDailyBudgetMinor: 3200000, currency: 'KES' },
    { id: 'dest-mt-kenya', slug: 'mount-kenya', name: 'Mount Kenya — Point Lenana', countryCode: 'KE', region: 'Central Highlands', lat: -0.1521, lng: 37.3084, elevationMeters: 4985, category: 'Peak', bestSeasons: ['Jan', 'Feb', 'Aug', 'Sep'], summary: 'Ancient extinct volcano crowned with jagged equatorial glaciers and alpine tarns.', crowdLevel: 'Moderate', offBeatenScore: 68, isHiddenGem: false, photoBearingDeg: 72, photoTip: 'Summit Point Lenana before 06:20 for golden light across Batian and Nelion spires.', ethicsRules: ['Pack out all alpine waste', 'Acclimatize at Shipton Camp', 'Certified KWS mountain guide'], averageDailyBudgetMinor: 2200000, currency: 'KES' },
    { id: 'dest-hells-gate', slug: 'hells-gate', name: "Hell's Gate National Park", countryCode: 'KE', region: 'Naivasha', lat: -0.9157, lng: 36.3186, elevationMeters: 1900, category: 'Extreme', bestSeasons: ['Jan', 'Feb', 'Jun', 'Jul', 'Aug', 'Sep'], summary: 'Red basalt cliffs, geothermal steam vents, and cycling trails beside zebra and giraffe.', crowdLevel: 'Moderate', offBeatenScore: 54, isHiddenGem: false, photoBearingDeg: 285, photoTip: 'Frame Fischer’s Tower against late afternoon Rift Valley cloud shadows.', ethicsRules: ['Stay on marked cycling tracks', 'Check gorge flash-flood advisories'], averageDailyBudgetMinor: 950000, currency: 'KES' },
    { id: 'dest-menengai', slug: 'menengai-crater', name: 'Menengai Crater Rim', countryCode: 'KE', region: 'Nakuru', lat: -0.2000, lng: 36.0700, elevationMeters: 2278, category: 'Extreme', bestSeasons: ['Jan', 'Feb', 'Jun', 'Jul', 'Aug', 'Dec'], summary: 'One of the largest caldera volcanoes in the world, carpeted in indigenous forest and mountain biking singletrack.', crowdLevel: 'Low', offBeatenScore: 86, isHiddenGem: true, photoBearingDeg: 110, photoTip: 'Shoot from the eastern viewpoint overlooking the 12km caldera bowl at sunrise.', ethicsRules: ['Wear helmet on crater descent', 'Respect sacred caldera caves'], averageDailyBudgetMinor: 780000, currency: 'KES' },
    { id: 'dest-lamu', slug: 'lamu-old-town', name: 'Lamu Old Town & Shela', countryCode: 'KE', region: 'Lamu Archipelago', lat: -2.2696, lng: 40.9020, elevationMeters: 5, category: 'Culture', bestSeasons: ['Dec', 'Jan', 'Feb', 'Mar', 'Aug'], summary: 'UNESCO-listed Swahili coral-stone town where donkeys and wooden dhows remain primary transport.', crowdLevel: 'Low', offBeatenScore: 79, isHiddenGem: true, photoBearingDeg: 95, photoTip: 'Capture lateen sails catching warm monsoon breeze across Manda Channel.', ethicsRules: ['Dress modestly in Old Town alleys', 'Ask consent before photographing residents'], averageDailyBudgetMinor: 1650000, currency: 'KES' },
    { id: 'dest-ndere', slug: 'ndere-island', name: 'Ndere Island National Park', countryCode: 'KE', region: 'Lake Victoria', lat: -0.2055, lng: 34.5136, elevationMeters: 1140, category: 'Lake & Coast', bestSeasons: ['Jun', 'Jul', 'Aug', 'Dec', 'Jan'], summary: 'Uninhabited Lake Victoria sanctuary of rolling grasslands, impala, and African fish eagles.', crowdLevel: 'Low', offBeatenScore: 93, isHiddenGem: true, photoBearingDeg: 265, photoTip: 'Golden sunset silhouettes over Kisumu Bay from the central ridge.', ethicsRules: ['Licensed boat coxswain only', 'No single-use plastics on island'], averageDailyBudgetMinor: 820000, currency: 'KES' },
    { id: 'dest-ruma', slug: 'ruma-national-park', name: 'Ruma National Park', countryCode: 'KE', region: 'Homa Bay', lat: -0.6425, lng: 34.2817, elevationMeters: 1350, category: 'Safari', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan'], summary: 'Last remaining Kenyan refuge of the rare Roan antelope in the dramatic Lambwe Valley.', crowdLevel: 'Low', offBeatenScore: 91, isHiddenGem: true, photoBearingDeg: 245, photoTip: 'Morning mist lifting off tall red oat grass around Kanyamwa Escarpment.', ethicsRules: ['Stay 30m from Roan antelope herds', 'No flash photography'], averageDailyBudgetMinor: 1100000, currency: 'KES' },
    { id: 'dest-bogoria', slug: 'lake-bogoria', name: 'Lake Bogoria Geothermal Reserve', countryCode: 'KE', region: 'Baringo', lat: 0.2500, lng: 36.1000, elevationMeters: 990, category: 'Lake & Coast', bestSeasons: ['Jul', 'Aug', 'Sep', 'Oct', 'Jan'], summary: 'Alkaline Rift soda lake ringed by boiling geysers, lesser flamingos, and greater kudu.', crowdLevel: 'Low', offBeatenScore: 81, isHiddenGem: true, photoBearingDeg: 260, photoTip: 'Shoot back-lit geyser plumes and flamingo reflections at dawn.', ethicsRules: ['Keep clear of 95°C hot spring crusts', 'Do not startle flamingo flocks'], averageDailyBudgetMinor: 980000, currency: 'KES' },
    { id: 'dest-naivasha', slug: 'lake-naivasha', name: 'Lake Naivasha & Crescent Island', countryCode: 'KE', region: 'Nakuru', lat: -0.7667, lng: 36.3500, elevationMeters: 1884, category: 'Lake & Coast', bestSeasons: ['Year-round'], summary: 'Freshwater Rift lake framed by yellow-barked fever trees, hippos, and walking trails.', crowdLevel: 'Moderate', offBeatenScore: 52, isHiddenGem: false, photoBearingDeg: 275, photoTip: 'Frame papyrus fringes and fish-eagle dives in morning calm.', ethicsRules: ['Never approach hippos on shoreline', 'Stay with walking guide'], averageDailyBudgetMinor: 1050000, currency: 'KES' },
    { id: 'dest-kerio', slug: 'kerio-valley', name: 'Kerio Valley Escarpment', countryCode: 'KE', region: 'Elgeyo-Marakwet', lat: 0.6744, lng: 35.5639, elevationMeters: 2400, category: 'Extreme', bestSeasons: ['Jan', 'Feb', 'Jul', 'Aug', 'Dec'], summary: 'Dramatic 1,000-meter Rift drop famous for cross-country paragliding thermals and Kalenjin running camps.', crowdLevel: 'Low', offBeatenScore: 88, isHiddenGem: true, photoBearingDeg: 90, photoTip: 'Sunrise thermals illuminate the valley floor 1,200m below Iten.', ethicsRules: ['USHPA/FAI pilot rating required', 'Waiver mandatory for tandem flights'], averageDailyBudgetMinor: 1450000, currency: 'KES' },
    { id: 'dest-sagana', slug: 'sagana-rapids', name: 'Sagana White-Water Rapids', countryCode: 'KE', region: 'Kirinyaga', lat: -0.6667, lng: 37.2000, elevationMeters: 1210, category: 'Extreme', bestSeasons: ['Apr', 'May', 'Nov', 'Dec'], summary: 'Class III–V granite rapids fed by Mount Kenya snowmelt and highlands rain.', crowdLevel: 'Moderate', offBeatenScore: 73, isHiddenGem: true, photoBearingDeg: 140, photoTip: 'Action shots from boulder ledges above Devil’s Toilet rapid.', ethicsRules: ['PFDs and helmets mandatory', 'Certified river guide lead'], averageDailyBudgetMinor: 920000, currency: 'KES' },
    { id: 'dest-nanyuki-eq', slug: 'nanyuki-equator', name: 'Nanyuki Equator Marker', countryCode: 'KE', region: 'Laikipia', lat: 0.0067, lng: 37.0725, elevationMeters: 1947, category: 'Culture', bestSeasons: ['Year-round'], summary: 'Highland frontier town sitting directly on 0°00′00″ latitude at the foot of Mount Kenya.', crowdLevel: 'Moderate', offBeatenScore: 55, isHiddenGem: false, photoBearingDeg: 115, photoTip: 'Clear dawn reveals Mount Kenya rising directly behind the equator line.', ethicsRules: ['Support local artisans responsibly'], averageDailyBudgetMinor: 880000, currency: 'KES' },
    { id: 'dest-amboseli', slug: 'amboseli', name: 'Amboseli National Park', countryCode: 'KE', region: 'Kajiado', lat: -2.6527, lng: 37.2606, elevationMeters: 1150, category: 'Safari', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan'], summary: 'Dust-swept wetland basin famous for large-tusked elephant matriarchs beneath Kilimanjaro.', crowdLevel: 'High', offBeatenScore: 34, isHiddenGem: false, photoBearingDeg: 135, photoTip: 'Dawn window between 06:15–07:30 before clouds veil Kilimanjaro summit.', ethicsRules: ['Keep 30m from elephant herds', 'Respect Maasai community conservancy borders'], averageDailyBudgetMinor: 2700000, currency: 'KES' },
    { id: 'dest-samburu', slug: 'samburu-reserve', name: 'Samburu National Reserve', countryCode: 'KE', region: 'Samburu', lat: 0.5692, lng: 37.5342, elevationMeters: 860, category: 'Safari', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Dec', 'Jan'], summary: 'Arid northern riverine oasis home to the Samburu Special Five and proud nomadic culture.', crowdLevel: 'Low', offBeatenScore: 76, isHiddenGem: true, photoBearingDeg: 270, photoTip: 'Ewaso Nyiro doum palms glow amber during golden hour.', ethicsRules: ['No off-road tracking in riverbeds', 'Community consent for portraits'], averageDailyBudgetMinor: 2400000, currency: 'KES' },
    { id: 'dest-kakamega', slug: 'kakamega-forest', name: 'Kakamega Rainforest', countryCode: 'KE', region: 'Western Kenya', lat: 0.2833, lng: 34.8667, elevationMeters: 1550, category: 'Forest & Primate', bestSeasons: ['Dec', 'Jan', 'Feb', 'Jun', 'Jul'], summary: 'Kenya’s sole remnant of the ancient Guineo-Congolian equatorial rainforest.', crowdLevel: 'Low', offBeatenScore: 89, isHiddenGem: true, photoBearingDeg: 85, photoTip: 'Climb Buyangu Hill platform for canopy dawn mist and hornbill flights.', ethicsRules: ['Stay on forest trails', 'No flash around nocturnal primates'], averageDailyBudgetMinor: 850000, currency: 'KES' },
    { id: 'dest-fort-jesus', slug: 'fort-jesus-mombasa', name: 'Fort Jesus & Old Mombasa', countryCode: 'KE', region: 'Mombasa', lat: -4.0627, lng: 39.6797, elevationMeters: 12, category: 'Culture', bestSeasons: ['Dec', 'Jan', 'Feb', 'Aug', 'Sep'], summary: '16th-century coral limestone fortress guarding the Swahili-Indian Ocean maritime crossroads.', crowdLevel: 'Moderate', offBeatenScore: 48, isHiddenGem: false, photoBearingDeg: 100, photoTip: 'Morning sun strikes the eastern seawall ramparts above dhow moorings.', ethicsRules: ['Follow UNESCO heritage preservation rules'], averageDailyBudgetMinor: 900000, currency: 'KES' },

    // Tanzania (16 core)
    { id: 'dest-serengeti', slug: 'serengeti-north', name: 'Northern Serengeti — Kogatende', countryCode: 'TZ', region: 'Mara', lat: -1.6512, lng: 34.8619, elevationMeters: 1450, category: 'Safari', bestSeasons: ['Jul', 'Aug', 'Sep', 'Oct'], summary: 'Endless acacia grasslands and dramatic Mara River crossing bends in Tanzania.', crowdLevel: 'High', offBeatenScore: 36, isHiddenGem: false, photoBearingDeg: 260, photoTip: 'Position quietly 60m back from river crossing entry corridors.', ethicsRules: ['Never block river crossing corridors', 'No whistling or vehicle revving'], averageDailyBudgetMinor: 75000000, currency: 'TZS' },
    { id: 'dest-kili', slug: 'kilimanjaro-uhuru', name: 'Mount Kilimanjaro — Uhuru Peak', countryCode: 'TZ', region: 'Kilimanjaro', lat: -3.0674, lng: 37.3556, elevationMeters: 5895, category: 'Peak', bestSeasons: ['Jan', 'Feb', 'Jul', 'Aug', 'Sep', 'Oct'], summary: 'Africa’s highest freestanding volcanic peak rising from rainforest to glacial crater rim.', crowdLevel: 'Moderate', offBeatenScore: 45, isHiddenGem: false, photoBearingDeg: 88, photoTip: 'Sunrise illuminates Mawenzi and Rebmann Glacier from Stella Point.', ethicsRules: ['Fair porter weight limits (20kg max)', 'Licensed KINAPA guide required'], averageDailyBudgetMinor: 92000000, currency: 'TZS' },
    { id: 'dest-kitulo', slug: 'kitulo-plateau', name: 'Kitulo Plateau National Park', countryCode: 'TZ', region: 'Southern Highlands', lat: -9.0833, lng: 33.9000, elevationMeters: 2600, category: 'Forest & Primate', bestSeasons: ['Dec', 'Jan', 'Feb', 'Mar'], summary: 'Known locally as the Serengeti of Flowers with 45 endemic orchid species and zero crowds.', crowdLevel: 'Low', offBeatenScore: 96, isHiddenGem: true, photoBearingDeg: 250, photoTip: 'Macro lens at dawn when dew clings to wild terrestrial orchids.', ethicsRules: ['Zero picking of wild flora', 'Stay on designated footpaths'], averageDailyBudgetMinor: 28000000, currency: 'TZS' },
    { id: 'dest-stone-town', slug: 'zanzibar-stone-town', name: 'Zanzibar Stone Town', countryCode: 'TZ', region: 'Unguja', lat: -6.1622, lng: 39.1875, elevationMeters: 8, category: 'Culture', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan', 'Feb'], summary: 'Labyrinthine Swahili-Omani spice port of carved teak doors and sunset dhow sails.', crowdLevel: 'High', offBeatenScore: 40, isHiddenGem: false, photoBearingDeg: 270, photoTip: 'Sunset from Forodhani seawall facing the Indian Ocean dhows.', ethicsRules: ['Respect modest dress in residential alleys', 'Ask before photographing elders'], averageDailyBudgetMinor: 42000000, currency: 'TZS' },
    { id: 'dest-hadza', slug: 'lake-eyasi-hadza', name: 'Lake Eyasi & Hadzabe Lands', countryCode: 'TZ', region: 'Arusha South', lat: -3.6000, lng: 35.2500, elevationMeters: 1030, category: 'Culture', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan'], summary: 'Rift escarpment home of one of East Africa’s last hunter-gatherer communities.', crowdLevel: 'Low', offBeatenScore: 84, isHiddenGem: true, photoBearingDeg: 92, photoTip: 'Soft dawn glow beneath ancient baobab trees.', ethicsRules: ['Community-hosted visits only', '90% direct community revenue share', 'Consent-based photography'], averageDailyBudgetMinor: 35000000, currency: 'TZS' },
    { id: 'dest-bagamoyo', slug: 'bagamoyo-heritage', name: 'Bagamoyo Historic Port', countryCode: 'TZ', region: 'Pwani', lat: -6.4431, lng: 38.9042, elevationMeters: 10, category: 'Culture', bestSeasons: ['Jul', 'Aug', 'Sep', 'Jan'], summary: 'Quiet coastal heritage town of 13th-century Kaole ruins and traditional dhow boatyards.', crowdLevel: 'Low', offBeatenScore: 85, isHiddenGem: true, photoBearingDeg: 80, photoTip: 'Low tide exposes mangrove roots and coral ruins.', ethicsRules: ['Respect sacred historic sites'], averageDailyBudgetMinor: 24000000, currency: 'TZS' },
    { id: 'dest-ruaha', slug: 'ruaha-wilderness', name: 'Ruaha National Park', countryCode: 'TZ', region: 'Iringa', lat: -7.7000, lng: 34.9000, elevationMeters: 950, category: 'Safari', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct'], summary: 'Vast baobab-studded wilderness hosting 10% of the world’s remaining wild lions.', crowdLevel: 'Low', offBeatenScore: 89, isHiddenGem: true, photoBearingDeg: 260, photoTip: 'Dry riverbed elephants silhouetted beneath giant baobabs.', ethicsRules: ['Stay on authorized tracks', 'Zero baiting'], averageDailyBudgetMinor: 58000000, currency: 'TZS' },
    { id: 'dest-ngorongoro', slug: 'ngorongoro-crater', name: 'Ngorongoro Conservation Area', countryCode: 'TZ', region: 'Arusha', lat: -3.1618, lng: 35.5877, elevationMeters: 2286, category: 'Safari', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan', 'Feb'], summary: 'Intact volcanic caldera cradling soda lakes, fever forests, and black rhino habitat.', crowdLevel: 'High', offBeatenScore: 30, isHiddenGem: false, photoBearingDeg: 110, photoTip: 'Crater rim mist clears around 07:15 revealing the entire caldera floor.', ethicsRules: ['Strict rhino protection rules', '6-hour crater floor permit cap'], averageDailyBudgetMinor: 78000000, currency: 'TZS' },

    // Uganda (12 core)
    { id: 'dest-bwindi', slug: 'bwindi-impenetrable', name: 'Bwindi Impenetrable Forest', countryCode: 'UG', region: 'Kanungu', lat: -1.0472, lng: 29.6228, elevationMeters: 2200, category: 'Forest & Primate', bestSeasons: ['Jun', 'Jul', 'Aug', 'Dec', 'Jan', 'Feb'], summary: 'Ancient misty montane jungle harboring nearly half the planet’s mountain gorillas.', crowdLevel: 'Moderate', offBeatenScore: 62, isHiddenGem: false, photoBearingDeg: 95, photoTip: 'Fast prime lens (f/2.8, ISO 1600+) for emerald forest shadow canopy; zero flash.', ethicsRules: ['10-meter distance from gorillas', 'Surgical mask mandatory', 'Max 1 hour with family'], averageDailyBudgetMinor: 110000000, currency: 'UGX' },
    { id: 'dest-jinja', slug: 'jinja-source-nile', name: 'Jinja — Source of the Nile', countryCode: 'UG', region: 'Busoga', lat: 0.4244, lng: 33.2041, elevationMeters: 1134, category: 'Extreme', bestSeasons: ['Jan', 'Feb', 'Jun', 'Jul', 'Aug', 'Sep'], summary: 'Birthplace of the White Nile with world-class Grade V rapids and riverfront bungee.', crowdLevel: 'Moderate', offBeatenScore: 56, isHiddenGem: false, photoBearingDeg: 265, photoTip: 'Golden sunset over Nile headwaters and Speke monument.', ethicsRules: ['International Rafting Federation safety gear', 'Signed adventure waiver'], averageDailyBudgetMinor: 42000000, currency: 'UGX' },
    { id: 'dest-sipi', slug: 'sipi-falls', name: 'Sipi Falls & Arabica Terraces', countryCode: 'UG', region: 'Kapchorwa', lat: 1.3375, lng: 34.3783, elevationMeters: 1775, category: 'Lake & Coast', bestSeasons: ['Dec', 'Jan', 'Feb', 'Jun', 'Jul', 'Aug'], summary: 'Three thunderous volcanic waterfalls cascading off Mount Elgon amid smallholder coffee farms.', crowdLevel: 'Low', offBeatenScore: 87, isHiddenGem: true, photoBearingDeg: 270, photoTip: 'Afternoon rainbows form in the mist below the 100m main drop.', ethicsRules: ['Local Sabiny community guide required on cliff trails'], averageDailyBudgetMinor: 31000000, currency: 'UGX' },
    { id: 'dest-elgon', slug: 'mount-elgon', name: 'Mount Elgon — Wagagai Peak', countryCode: 'UG', region: 'Eastern Uganda', lat: 1.1372, lng: 34.5528, elevationMeters: 4321, category: 'Peak', bestSeasons: ['Dec', 'Jan', 'Feb', 'Jun', 'Jul', 'Aug'], summary: 'World’s largest volcanic caldera base with giant lobelia moorlands and zero summit queues.', crowdLevel: 'Low', offBeatenScore: 90, isHiddenGem: true, photoBearingDeg: 105, photoTip: 'Caldera rim clouds part around 07:00 revealing Jackson’s Summit.', ethicsRules: ['UWA ranger escort mandatory', 'Leave no trace in moorland'], averageDailyBudgetMinor: 54000000, currency: 'UGX' },
    { id: 'dest-ruboni', slug: 'ruboni-village', name: 'Ruboni Rwenzori Foothills', countryCode: 'UG', region: 'Kasese', lat: 0.3125, lng: 30.0158, elevationMeters: 1680, category: 'Culture', bestSeasons: ['Jun', 'Jul', 'Aug', 'Dec', 'Jan', 'Feb'], summary: 'Bakonzo community village guarding the glacial trails of the Mountains of the Moon.', crowdLevel: 'Low', offBeatenScore: 94, isHiddenGem: true, photoBearingDeg: 280, photoTip: 'Morning mist rising off Mubuku River valley below Rwenzori glaciers.', ethicsRules: ['Community-owned cooperative homestays'], averageDailyBudgetMinor: 28000000, currency: 'UGX' },
    { id: 'dest-murchison', slug: 'murchison-falls', name: 'Murchison Falls National Park', countryCode: 'UG', region: 'Nwoya', lat: 2.2775, lng: 31.6850, elevationMeters: 700, category: 'Safari', bestSeasons: ['Dec', 'Jan', 'Feb', 'Jun', 'Jul', 'Aug'], summary: 'Where the entire Nile squeezes through a 7-meter cleft and plunges 43 meters.', crowdLevel: 'Moderate', offBeatenScore: 67, isHiddenGem: false, photoBearingDeg: 255, photoTip: 'Top-of-the-falls spray catches warm afternoon cross-lighting.', ethicsRules: ['Lifejackets on Nile launch cruises'], averageDailyBudgetMinor: 58000000, currency: 'UGX' },
    { id: 'dest-kayabwe', slug: 'kayabwe-equator', name: 'Kayabwe Equator Line', countryCode: 'UG', region: 'Mpigi', lat: 0.0005, lng: 32.0086, elevationMeters: 1180, category: 'Culture', bestSeasons: ['Year-round'], summary: 'Famous Ugandan equatorial monument marking the crossing between hemispheres.', crowdLevel: 'Moderate', offBeatenScore: 50, isHiddenGem: false, photoBearingDeg: 90, photoTip: 'Morning light avoids highway glare on the twin equator rings.', ethicsRules: ['Support community craft cooperatives'], averageDailyBudgetMinor: 19000000, currency: 'UGX' },

    // Rwanda (8 core)
    { id: 'dest-virunga', slug: 'volcanoes-virunga', name: 'Volcanoes NP — Mount Karisimbi', countryCode: 'RW', region: 'Musanze', lat: -1.4820, lng: 29.4930, elevationMeters: 4507, category: 'Peak', bestSeasons: ['Jun', 'Jul', 'Aug', 'Dec', 'Jan', 'Feb'], summary: 'Misty bamboo slopes of the Virunga volcanic chain shared by silverback gorillas and golden monkeys.', crowdLevel: 'Moderate', offBeatenScore: 64, isHiddenGem: false, photoBearingDeg: 245, photoTip: 'Volcanic cones pierce morning valley mist from Kinigi ridge.', ethicsRules: ['RDB permit & 10m primate buffer', 'Zero single-use plastics'], averageDailyBudgetMinor: 49000000, currency: 'RWF' },
    { id: 'dest-nyungwe', slug: 'nyungwe-canopy', name: 'Nyungwe Forest Canopy', countryCode: 'RW', region: 'Rusizi', lat: -2.4789, lng: 29.2089, elevationMeters: 2100, category: 'Forest & Primate', bestSeasons: ['Jun', 'Jul', 'Aug', 'Jan', 'Feb'], summary: 'Ancient montane rainforest suspended beneath a 70m-high canopy walkway and wild chimpanzees.', crowdLevel: 'Low', offBeatenScore: 82, isHiddenGem: true, photoBearingDeg: 100, photoTip: 'Early mist drifting across the suspension bridge above giant mahogany crowns.', ethicsRules: ['No drones in Nyungwe airspace', 'Chimp trekking limited to 8 guests'], averageDailyBudgetMinor: 29000000, currency: 'RWF' },
    { id: 'dest-kivu', slug: 'lake-kivu-karongi', name: 'Lake Kivu — Karongi & Congo Nile Trail', countryCode: 'RW', region: 'Western Province', lat: -2.0603, lng: 29.3478, elevationMeters: 1460, category: 'Lake & Coast', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan'], summary: 'Terraced emerald hills plunging into calm freshwater bays along the Congo Nile cycling trail.', crowdLevel: 'Low', offBeatenScore: 80, isHiddenGem: true, photoBearingDeg: 265, photoTip: 'Traditional singing fishermen launch wooden trimarans at dusk.', ethicsRules: ['Support lakeside coffee washing stations'], averageDailyBudgetMinor: 18000000, currency: 'RWF' },

    // Burundi (4 core)
    { id: 'dest-tanganyika', slug: 'lake-tanganyika-bujumbura', name: 'Lake Tanganyika — Saga Resha', countryCode: 'BI', region: 'Bujumbura', lat: -3.4100, lng: 29.3400, elevationMeters: 773, category: 'Lake & Coast', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep'], summary: 'World’s second-deepest freshwater lake framed by misty Congolese mountains.', crowdLevel: 'Low', offBeatenScore: 92, isHiddenGem: true, photoBearingDeg: 270, photoTip: 'Fiery sunset reflections over the western rift escarpment.', ethicsRules: ['Travel with registered local guide'], averageDailyBudgetMinor: 14000, currency: 'USD' },
    { id: 'dest-kibira', slug: 'kibira-rainforest', name: 'Kibira National Park', countryCode: 'BI', region: 'Muramvya', lat: -2.9333, lng: 29.5000, elevationMeters: 2300, category: 'Forest & Primate', bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep'], summary: 'High-altitude cloud forest watershed feeding both the Nile and Congo basins.', crowdLevel: 'Low', offBeatenScore: 95, isHiddenGem: true, photoBearingDeg: 95, photoTip: 'Tea plantation terraces border the emerald cloud-forest edge at dawn.', ethicsRules: ['OBPE park ranger accompaniment mandatory'], averageDailyBudgetMinor: 12000, currency: 'USD' },

    // South Sudan (4 core - Expert-Led Only)
    { id: 'dest-boma', slug: 'boma-badingilo', name: 'Boma–Badingilo Migration Corridor', countryCode: 'SS', region: 'Eastern Equatoria', lat: 5.5000, lng: 32.5000, elevationMeters: 480, category: 'Safari', bestSeasons: ['Jan', 'Feb', 'Mar', 'Apr'], summary: 'Africa’s largest antelope migration of white-eared kob and tiang across untouched savanna. Expert-led expedition only.', crowdLevel: 'Low', offBeatenScore: 99, isHiddenGem: true, expertLedOnly: true, photoBearingDeg: 85, photoTip: 'Aerial & dawn ground vistas across endless savanna grasslands.', ethicsRules: ['Expert-led vetted operator only', 'Admin security clearance required', 'Satellite tracker check-in'], averageDailyBudgetMinor: 42000, currency: 'USD' },
    { id: 'dest-sudd', slug: 'sudd-wetlands', name: 'The Sudd Nile Wetlands', countryCode: 'SS', region: 'Jonglei', lat: 7.2000, lng: 30.8000, elevationMeters: 400, category: 'Lake & Coast', bestSeasons: ['Jan', 'Feb', 'Mar'], summary: 'Colossal papyrus labyrinth along the White Nile sheltering shoebill storks. Expert-led expedition only.', crowdLevel: 'Low', offBeatenScore: 98, isHiddenGem: true, expertLedOnly: true, photoBearingDeg: 260, photoTip: 'Shoebill stillness at dawn along papyrus channels.', ethicsRules: ['Expert-led vetted operator only', 'Strict local community coordination'], averageDailyBudgetMinor: 39000, currency: 'USD' },
  ];

  // Expand to 84 realistic destinations across East Africa
  const extraLocations: Array<{
    name: string;
    countryCode: Country['code'];
    region: string;
    lat: number;
    lng: number;
    elev: number;
    cat: Destination['category'];
    gem: boolean;
    score: number;
    crowd: Destination['crowdLevel'];
  }> = [
    { name: 'Tsavo East — Mudanda Rock', countryCode: 'KE', region: 'Taita-Taveta', lat: -3.18, lng: 38.76, elev: 520, cat: 'Safari', gem: false, score: 58, crowd: 'Moderate' },
    { name: 'Tsavo West — Mzima Springs', countryCode: 'KE', region: 'Taita-Taveta', lat: -2.98, lng: 38.02, elev: 780, cat: 'Safari', gem: false, score: 61, crowd: 'Moderate' },
    { name: 'Ol Pejeta Conservancy', countryCode: 'KE', region: 'Laikipia', lat: 0.004, lng: 36.96, elev: 1800, cat: 'Safari', gem: false, score: 53, crowd: 'Moderate' },
    { name: 'Shimba Hills Rainforest', countryCode: 'KE', region: 'Kwale', lat: -4.25, lng: 39.42, elev: 420, cat: 'Forest & Primate', gem: true, score: 85, crowd: 'Low' },
    { name: 'Watamu Marine Sanctuary', countryCode: 'KE', region: 'Kilifi', lat: -3.36, lng: 40.02, elev: 3, cat: 'Lake & Coast', gem: false, score: 52, crowd: 'Moderate' },
    { name: 'Chyulu Hills Cloud Ridge', countryCode: 'KE', region: 'Makueni', lat: -2.65, lng: 37.88, elev: 2100, cat: 'Peak', gem: true, score: 88, crowd: 'Low' },
    { name: 'Lake Turkana — Jade Sea', countryCode: 'KE', region: 'Turkana', lat: 3.52, lng: 36.05, elev: 360, cat: 'Lake & Coast', gem: true, score: 95, crowd: 'Low' },
    { name: 'Chalbi Desert Dunes', countryCode: 'KE', region: 'Marsabit', lat: 3.05, lng: 37.45, elev: 500, cat: 'Extreme', gem: true, score: 96, crowd: 'Low' },
    { name: 'Mathews Range Forest', countryCode: 'KE', region: 'Samburu', lat: 1.25, lng: 37.31, elev: 2300, cat: 'Forest & Primate', gem: true, score: 92, crowd: 'Low' },
    { name: 'Taita Hills Cloud Sanctuary', countryCode: 'KE', region: 'Taita', lat: -3.39, lng: 38.34, elev: 2050, cat: 'Forest & Primate', gem: true, score: 87, crowd: 'Low' },
    { name: 'Aberdare Moorlands', countryCode: 'KE', region: 'Nyeri', lat: -0.41, lng: 36.71, elev: 3200, cat: 'Peak', gem: false, score: 71, crowd: 'Low' },
    { name: 'Maseno Equator Point', countryCode: 'KE', region: 'Kisumu', lat: -0.001, lng: 34.60, elev: 1500, cat: 'Culture', gem: true, score: 80, crowd: 'Low' },
    { name: 'Takawiri White Sands', countryCode: 'KE', region: 'Lake Victoria', lat: -0.47, lng: 34.10, elev: 1135, cat: 'Lake & Coast', gem: true, score: 90, crowd: 'Low' },
    { name: 'Meru National Park', countryCode: 'KE', region: 'Meru', lat: 0.12, lng: 38.18, elev: 650, cat: 'Safari', gem: true, score: 84, crowd: 'Low' },
    { name: 'Tarangire Baobab Valley', countryCode: 'TZ', region: 'Manyara', lat: -3.83, lng: 36.00, elev: 1100, cat: 'Safari', gem: false, score: 49, crowd: 'Moderate' },
    { name: 'Lake Natron Flamingo Flats', countryCode: 'TZ', region: 'Arusha', lat: -2.41, lng: 36.00, elev: 610, cat: 'Extreme', gem: true, score: 88, crowd: 'Low' },
    { name: 'Ol Doinyo Lengai Crater', countryCode: 'TZ', region: 'Arusha', lat: -2.76, lng: 35.91, elev: 2962, cat: 'Peak', gem: true, score: 91, crowd: 'Low' },
    { name: 'Mahale Mountains Chimp Coast', countryCode: 'TZ', region: 'Kigoma', lat: -6.12, lng: 29.74, elev: 800, cat: 'Forest & Primate', gem: true, score: 94, crowd: 'Low' },
    { name: 'Katavi Floodplains', countryCode: 'TZ', region: 'Katavi', lat: -6.86, lng: 31.18, elev: 900, cat: 'Safari', gem: true, score: 95, crowd: 'Low' },
    { name: 'Nyerere Rufiji River', countryCode: 'TZ', region: 'Morogoro', lat: -7.75, lng: 38.15, elev: 180, cat: 'Safari', gem: true, score: 82, crowd: 'Low' },
    { name: 'Usambara Mountain Trails', countryCode: 'TZ', region: 'Tanga', lat: -4.83, lng: 38.30, elev: 1850, cat: 'Peak', gem: true, score: 86, crowd: 'Low' },
    { name: 'Mafia Island Whale Shark Reef', countryCode: 'TZ', region: 'Pwani', lat: -7.91, lng: 39.66, elev: 2, cat: 'Lake & Coast', gem: true, score: 89, crowd: 'Low' },
    { name: 'Gombe Stream Forest', countryCode: 'TZ', region: 'Kigoma', lat: -4.67, lng: 29.63, elev: 950, cat: 'Forest & Primate', gem: true, score: 83, crowd: 'Low' },
    { name: 'Pemba Clove Highlands', countryCode: 'TZ', region: 'Pemba', lat: -5.21, lng: 39.77, elev: 45, cat: 'Culture', gem: true, score: 87, crowd: 'Low' },
    { name: 'Mikumi Floodplain', countryCode: 'TZ', region: 'Morogoro', lat: -7.25, lng: 37.17, elev: 550, cat: 'Safari', gem: false, score: 62, crowd: 'Moderate' },
    { name: 'Udzungwa Falls Canopy', countryCode: 'TZ', region: 'Iringa', lat: -7.83, lng: 36.84, elev: 1400, cat: 'Forest & Primate', gem: true, score: 88, crowd: 'Low' },
    { name: 'Kidepo Valley Savanna', countryCode: 'UG', region: 'Kaabong', lat: 3.88, lng: 33.76, elev: 1200, cat: 'Safari', gem: true, score: 94, crowd: 'Low' },
    { name: 'Queen Elizabeth Kazinga Channel', countryCode: 'UG', region: 'Kasese', lat: -0.20, lng: 29.88, elev: 920, cat: 'Safari', gem: false, score: 54, crowd: 'Moderate' },
    { name: 'Kibale Chimpanzee Sanctuary', countryCode: 'UG', region: 'Kabarole', lat: 0.48, lng: 30.39, elev: 1450, cat: 'Forest & Primate', gem: false, score: 63, crowd: 'Moderate' },
    { name: 'Ziwa Rhino Sanctuary', countryCode: 'UG', region: 'Nakasongola', lat: 1.47, lng: 32.09, elev: 1080, cat: 'Safari', gem: false, score: 60, crowd: 'Moderate' },
    { name: 'Lake Bunyonyi Terraces', countryCode: 'UG', region: 'Kabale', lat: -1.29, lng: 29.91, elev: 1962, cat: 'Lake & Coast', gem: true, score: 81, crowd: 'Low' },
    { name: 'Rwenzori Margherita Base', countryCode: 'UG', region: 'Kasese', lat: 0.38, lng: 29.87, elev: 4500, cat: 'Peak', gem: true, score: 93, crowd: 'Low' },
    { name: 'Semuliki Hot Springs', countryCode: 'UG', region: 'Bundibugyo', lat: 0.83, lng: 30.15, elev: 720, cat: 'Forest & Primate', gem: true, score: 89, crowd: 'Low' },
    { name: 'Mgahinga Golden Monkeys', countryCode: 'UG', region: 'Kisoro', lat: -1.37, lng: 29.64, elev: 2500, cat: 'Forest & Primate', gem: true, score: 82, crowd: 'Low' },
    { name: 'Pian Upe Wildlife Reserve', countryCode: 'UG', region: 'Nakapiripirit', lat: 1.85, lng: 34.45, elev: 1150, cat: 'Safari', gem: true, score: 96, crowd: 'Low' },
    { name: 'Ssese Islands — Bugala', countryCode: 'UG', region: 'Kalangala', lat: -0.32, lng: 32.28, elev: 1135, cat: 'Lake & Coast', gem: true, score: 85, crowd: 'Low' },
    { name: 'Akagera Savanna Lakes', countryCode: 'RW', region: 'Kayonza', lat: -1.88, lng: 30.72, elev: 1350, cat: 'Safari', gem: false, score: 64, crowd: 'Moderate' },
    { name: 'Gishwati-Mukura Canopy', countryCode: 'RW', region: 'Rutsiro', lat: -1.82, lng: 29.36, elev: 2400, cat: 'Forest & Primate', gem: true, score: 91, crowd: 'Low' },
    { name: 'King’s Palace Nyanza', countryCode: 'RW', region: 'Nyanza', lat: -2.35, lng: 29.74, elev: 1780, cat: 'Culture', gem: false, score: 66, crowd: 'Low' },
    { name: 'Mount Bisoke Crater Lake', countryCode: 'RW', region: 'Musanze', lat: -1.46, lng: 29.49, elev: 3711, cat: 'Peak', gem: false, score: 70, crowd: 'Moderate' },
    { name: 'Musanze Lava Caves', countryCode: 'RW', region: 'Musanze', lat: -1.50, lng: 29.60, elev: 1850, cat: 'Extreme', gem: true, score: 78, crowd: 'Low' },
    { name: 'Huye Ethnographic Trail', countryCode: 'RW', region: 'Huye', lat: -2.59, lng: 29.74, elev: 1750, cat: 'Culture', gem: true, score: 82, crowd: 'Low' },
    { name: 'Karera Waterfalls', countryCode: 'BI', region: 'Rutana', lat: -3.83, lng: 30.14, elev: 1550, cat: 'Lake & Coast', gem: true, score: 93, crowd: 'Low' },
    { name: 'Source du Nil Rutovu', countryCode: 'BI', region: 'Bururi', lat: -3.91, lng: 29.84, elev: 2040, cat: 'Culture', gem: true, score: 94, crowd: 'Low' },
    { name: 'Ruvubu River Park', countryCode: 'BI', region: 'Cankuzo', lat: -3.12, lng: 30.48, elev: 1400, cat: 'Safari', gem: true, score: 96, crowd: 'Low' },
    { name: 'Rusizi Delta Hippo Lagoon', countryCode: 'BI', region: 'Bujumbura Rural', lat: -3.34, lng: 29.27, elev: 774, cat: 'Safari', gem: true, score: 88, crowd: 'Low' },
    { name: 'Nimule Nile Rapids', countryCode: 'SS', region: 'Eastern Equatoria', lat: 3.60, lng: 32.06, elev: 620, cat: 'Extreme', gem: true, score: 97, crowd: 'Low' },
    { name: 'Imatong Cloud Mountains', countryCode: 'SS', region: 'Torit', lat: 3.95, lng: 32.90, elev: 3187, cat: 'Peak', gem: true, score: 99, crowd: 'Low' },
    { name: 'Bandigilo Savanna Camp', countryCode: 'SS', region: 'Central Equatoria', lat: 5.20, lng: 32.15, elev: 490, cat: 'Safari', gem: true, score: 98, crowd: 'Low' },
    { name: 'Lado Enclave Nile Bend', countryCode: 'SS', region: 'Juba North', lat: 5.05, lng: 31.68, elev: 460, cat: 'Culture', gem: true, score: 96, crowd: 'Low' },
  ];

  const resolveExplorationScenery = (
    name: string,
    cat: string,
    countryCode: Country['code']
  ): string => {
    const n = name.toLowerCase();
    if (/rafting|rapids|jinja|sagana|nimule|whitewater|kayak/.test(n)) {
      return IMG_ADV_RAFTING;
    }
    if (/gorilla|bwindi|mgahinga|volcanoes|virunga|golden monkey/.test(n)) {
      return IMG_ADV_GORILLA;
    }
    if (/balloon|mara|serengeti|migration|big cat/.test(n)) {
      return IMG_ADV_BALLOON;
    }
    if (/hell's gate|hells gate|gorge|canyon|menengai|crater|climbing|abseil|kerio/.test(n) || cat === 'Extreme') {
      return IMG_ADV_CANYON;
    }
    if (/watamu|kivu|bunyonyi|tanganyika|ssese|takawiri|ndere|kayak|snorkel|paddle/.test(n)) {
      return IMG_ADV_KAYAK;
    }
    if (/falls|waterfall|nile|murchison|sipi|karera|sudd|rusizi|ruvubu|naivasha/.test(n)) {
      return IMG_WATERFALLS;
    }
    if (/lamu|zanzibar|stone town|bagamoyo|fort jesus|mombasa|mafia|pemba|turkana|lado/.test(n)) {
      return IMG_COAST_DHOW;
    }
    if (/bogoria|ngorongoro|natron|lengai|bisoke|musanze|chalbi|mudanda|springs/.test(n)) {
      return IMG_RIFT_CRATER;
    }
    if (
      /nyungwe|kibira|kakamega|kibale|gombe|mahale|shimba|mathews|taita|kitulo|udzungwa|gishwati|semuliki|forest|canopy|orchid|chimp/.test(
        n
      ) ||
      cat === 'Forest & Primate'
    ) {
      return IMG_RAINFOREST;
    }
    if (
      /kilimanjaro|mount kenya|mount elgon|karisimbi|rwenzori|aberdare|chyulu|usambara|imatong|peak/.test(n) ||
      cat === 'Peak' ||
      cat === 'Mountain'
    ) {
      return IMG_KILI;
    }
    if (
      /ruaha|tarangire|samburu|hadza|meru|tsavo|katavi|kidepo|pian upe|ruma|nyerere|nyanza|huye|ruboni|maseno|nanyuki|kayabwe|bandigilo|boma/.test(
        n
      ) ||
      cat === 'Culture' ||
      cat === 'Cultural'
    ) {
      return IMG_BAOBAB_TWILIGHT;
    }
    if (cat === 'Lake & Coast' || cat === 'Water') {
      return IMG_ADV_KAYAK;
    }
    if (countryCode === 'RW' || countryCode === 'BI') {
      return IMG_RAINFOREST;
    }
    return IMG_SAVANNA;
  };

  const currencyForCountry: Record<Country['code'], Currency> = {
    KE: 'KES',
    TZ: 'TZS',
    UG: 'UGX',
    RW: 'RWF',
    BI: 'USD',
    SS: 'USD',
  };

  const budgetByCountry: Record<Country['code'], number> = {
    KE: 1250000,
    TZ: 32000000,
    UG: 38000000,
    RW: 19000000,
    BI: 14000,
    SS: 38000,
  };

  const destinations: Destination[] = [
    ...coreDestinations.map((d) => ({
      ...d,
      imageUrl: resolveExplorationScenery(d.name, d.category, d.countryCode),
    })),
    ...extraLocations.map((loc, idx) => ({
      id: `dest-ext-${idx + 1}`,
      slug: loc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: loc.name,
      countryCode: loc.countryCode,
      region: loc.region,
      lat: loc.lat,
      lng: loc.lng,
      elevationMeters: loc.elev,
      category: loc.cat,
      bestSeasons: ['Jun', 'Jul', 'Aug', 'Sep', 'Jan', 'Feb'],
      summary: `${loc.name} in ${loc.region} offers authentic ${loc.cat.toLowerCase()} exploration with local conservation stewards.`,
      crowdLevel: loc.crowd,
      offBeatenScore: loc.score,
      isHiddenGem: loc.gem,
      expertLedOnly: loc.countryCode === 'SS',
      photoBearingDeg: (85 + idx * 17) % 360,
      photoTip: `Best golden-hour light arrives along the eastern rim at ${(85 + idx * 17) % 360}° compass bearing.`,
      ethicsRules:
        loc.countryCode === 'SS'
          ? ['Expert-led vetted operator only', 'Admin clearance required']
          : ['Follow park distance rules', 'Support community-owned stays'],
      averageDailyBudgetMinor: budgetByCountry[loc.countryCode],
      currency: currencyForCountry[loc.countryCode],
      imageUrl: resolveExplorationScenery(loc.name, loc.cat, loc.countryCode),
    })),
  ];

  // Build 64 Stamps (core signature stamps + destination stamps)
  const coreStamps: Stamp[] = [
    { id: 'stamp-mt-kenya', code: 'KE-LENANA', title: 'Point Lenana Summit (Mt. Kenya)', countryCode: 'KE', category: 'Peaks', rarity: 'Epic', xpValue: 250, description: 'Summit 4,985m on Kenya’s ancient volcanic spire.', destinationId: 'dest-mt-kenya', lat: -0.1521, lng: 37.3084, radiusMeters: 5000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'] },
    { id: 'stamp-big5-lion', code: 'KE-LION', title: 'Big Five: Savanna Lion', countryCode: 'KE', category: 'Wildlife', rarity: 'Common', xpValue: 100, description: 'Ethically observe wild Panthera leo from 25m+.', destinationId: 'dest-mara', lat: -1.4061, lng: 35.0169, radiusMeters: 12000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'], ethicsNote: '25m minimum distance, engine off when stationary.' },
    { id: 'stamp-big5-elephant', code: 'KE-ELEPHANT', title: 'Big Five: Amboseli Matriarch', countryCode: 'KE', category: 'Wildlife', rarity: 'Common', xpValue: 100, description: 'Observe African bush elephants with ethical clearance.', destinationId: 'dest-amboseli', lat: -2.6527, lng: 37.2606, radiusMeters: 12000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'] },
    { id: 'stamp-big5-leopard', code: 'KE-LEOPARD', title: 'Big Five: Samburu Leopard', countryCode: 'KE', category: 'Wildlife', rarity: 'Rare', xpValue: 175, description: 'Spot an elusive leopard along riverine acacia canopies.', destinationId: 'dest-samburu', lat: 0.5692, lng: 37.5342, radiusMeters: 12000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'] },
    { id: 'stamp-big5-buffalo', code: 'TZ-BUFFALO', title: 'Big Five: Cape Buffalo Herd', countryCode: 'TZ', category: 'Wildlife', rarity: 'Common', xpValue: 100, description: 'Witness a thunderous Ngorongoro Cape buffalo herd.', destinationId: 'dest-ngorongoro', lat: -3.1618, lng: 35.5877, radiusMeters: 15000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'] },
    { id: 'stamp-big5-rhino', code: 'KE-RHINO', title: 'Big Five: Black Rhino Guardian', countryCode: 'KE', category: 'Wildlife', rarity: 'Legendary', xpValue: 350, description: 'Ethical protected observation with ranger verification (location masked publicly).', destinationId: 'dest-mara', lat: -1.4061, lng: 35.0169, radiusMeters: 15000, allowedMethods: ['GUIDE_QR', 'BOOKING'], ethicsNote: 'Coordinates masked publicly for rhino anti-poaching safety.' },
    { id: 'stamp-gorilla-ug', code: 'UG-GORILLA', title: 'Bwindi Silverback Encounter', countryCode: 'UG', category: 'Wildlife', rarity: 'Legendary', xpValue: 400, description: 'Trek misty Bwindi trails with UWA rangers and masks.', destinationId: 'dest-bwindi', lat: -1.0472, lng: 29.6228, radiusMeters: 8000, allowedMethods: ['GUIDE_QR', 'BOOKING', 'GEOFENCE'] },
    { id: 'stamp-equator-ke', code: 'KE-EQUATOR', title: 'Zero Latitude: Nanyuki Crossing', countryCode: 'KE', category: 'Heritage', rarity: 'Common', xpValue: 75, description: 'Step across 0°00′00″ latitude at Mount Kenya’s base.', destinationId: 'dest-nanyuki-eq', lat: 0.0067, lng: 37.0725, radiusMeters: 3000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO', 'GUIDE_QR'] },
    { id: 'stamp-lamu-dhow', code: 'KE-LAMU-DHOW', title: 'Swahili Lateen Dhow Sail', countryCode: 'KE', category: 'Water', rarity: 'Rare', xpValue: 160, description: 'Sail Lamu Archipelago channels at sunset aboard a carved dhow.', destinationId: 'dest-lamu', lat: -2.2696, lng: 40.9020, radiusMeters: 5000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-maasai-culture', code: 'KE-MAASAI', title: 'Maasai Elder Fire & Lore', countryCode: 'KE', category: 'Culture', rarity: 'Rare', xpValue: 150, description: 'Community-hosted storytelling and pastoral ecology walk.', destinationId: 'dest-mara', lat: -1.4061, lng: 35.0169, radiusMeters: 15000, allowedMethods: ['GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-hells-gate', code: 'KE-HELLSGATE', title: "Hell's Gate Rift Cyclist", countryCode: 'KE', category: 'Hidden Gem', rarity: 'Common', xpValue: 120, description: 'Cycle past obsidian cliffs and geothermal vents.', destinationId: 'dest-hells-gate', lat: -0.9157, lng: 36.3186, radiusMeters: 4000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-menengai', code: 'KE-MENENGAI', title: 'Menengai Caldera Rim', countryCode: 'KE', category: 'Hidden Gem', rarity: 'Rare', xpValue: 160, description: 'Conquer the 12km volcanic caldera rim in Nakuru.', destinationId: 'dest-menengai', lat: -0.2000, lng: 36.0700, radiusMeters: 5000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO', 'GUIDE_QR'] },
    { id: 'stamp-bogoria', code: 'KE-BOGORIA', title: 'Bogoria Geyser & Flamingo Dawn', countryCode: 'KE', category: 'Hidden Gem', rarity: 'Rare', xpValue: 150, description: 'Witness boiling alkaline geysers at sunrise.', destinationId: 'dest-bogoria', lat: 0.2500, lng: 36.1000, radiusMeters: 5000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO', 'GUIDE_QR'] },
    { id: 'stamp-naivasha', code: 'KE-NAIVASHA', title: 'Crescent Island Footsteps', countryCode: 'KE', category: 'Water', rarity: 'Common', xpValue: 110, description: 'Walk beside giraffe on Lake Naivasha’s volcanic rim.', destinationId: 'dest-naivasha', lat: -0.7667, lng: 36.3500, radiusMeters: 5000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO'] },
    { id: 'stamp-kili', code: 'TZ-UHURU', title: 'Roof of Africa: Uhuru Peak (5,895m)', countryCode: 'TZ', category: 'Peaks', rarity: 'Legendary', xpValue: 500, description: 'Stand atop Africa’s highest volcanic crater rim.', destinationId: 'dest-kili', lat: -3.0674, lng: 37.3556, radiusMeters: 5000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-elgon', code: 'UG-ELGON', title: 'Wagagai Caldera Summit', countryCode: 'UG', category: 'Peaks', rarity: 'Epic', xpValue: 280, description: 'Hike Mount Elgon’s giant lobelia caldera.', destinationId: 'dest-elgon', lat: 1.1372, lng: 34.5528, radiusMeters: 6000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-virunga', code: 'RW-VIRUNGA', title: 'Karisimbi Volcanic Ascent', countryCode: 'RW', category: 'Peaks', rarity: 'Epic', xpValue: 300, description: 'Climb the bamboo slopes of the Virunga massif.', destinationId: 'dest-virunga', lat: -1.4820, lng: 29.4930, radiusMeters: 6000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-equator-ug', code: 'UG-EQUATOR', title: 'Kayabwe Equator Crossing', countryCode: 'UG', category: 'Heritage', rarity: 'Common', xpValue: 80, description: 'Cross the equatorial line on Uganda’s western highway.', destinationId: 'dest-kayabwe', lat: 0.0005, lng: 32.0086, radiusMeters: 3000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO'] },
    { id: 'stamp-jinja-nile', code: 'UG-NILE-SRC', title: 'Source of the White Nile', countryCode: 'UG', category: 'Water', rarity: 'Rare', xpValue: 180, description: 'Stand at the outflow of Lake Victoria into the Nile.', destinationId: 'dest-jinja', lat: 0.4244, lng: 33.2041, radiusMeters: 4000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-murchison', code: 'UG-MURCHISON', title: 'Murchison Devil’s Cauldron', countryCode: 'UG', category: 'Water', rarity: 'Rare', xpValue: 190, description: 'Feel the Nile thunder through a 7-meter basalt cleft.', destinationId: 'dest-murchison', lat: 2.2775, lng: 31.6850, radiusMeters: 6000, allowedMethods: ['GEOFENCE', 'GUIDE_QR', 'BOOKING'] },
    { id: 'stamp-zanzibar', code: 'TZ-STONETOWN', title: 'Zanzibar Spice & Carved Doors', countryCode: 'TZ', category: 'Heritage', rarity: 'Common', xpValue: 120, description: 'Trace centuries of Swahili maritime craft.', destinationId: 'dest-stone-town', lat: -6.1622, lng: 39.1875, radiusMeters: 4000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO', 'GUIDE_QR'] },
    { id: 'stamp-fort-jesus', code: 'KE-FORTJESUS', title: 'Fort Jesus Coral Bastion', countryCode: 'KE', category: 'Heritage', rarity: 'Common', xpValue: 110, description: 'Explore Mombasa’s 1593 UNESCO maritime fortress.', destinationId: 'dest-fort-jesus', lat: -4.0627, lng: 39.6797, radiusMeters: 3000, allowedMethods: ['GEOFENCE', 'EXIF_PHOTO'] },
    { id: 'stamp-bagamoyo', code: 'TZ-BAGAMOYO', title: 'Bagamoyo Coral Ruins', countryCode: 'TZ', category: 'Heritage', rarity: 'Rare', xpValue: 155, description: 'Walk the historic dhow shipyards of Pwani.', destinationId: 'dest-bagamoyo', lat: -6.4431, lng: 38.9042, radiusMeters: 4000, allowedMethods: ['GEOFENCE', 'GUIDE_QR'] },
    { id: 'stamp-sudd', code: 'SS-SUDD', title: 'Sudd Nile Papyrus Explorer', countryCode: 'SS', category: 'Water', rarity: 'Legendary', xpValue: 450, description: 'Expert-led White Nile shoebill expedition.', destinationId: 'dest-sudd', lat: 7.2000, lng: 30.8000, radiusMeters: 15000, allowedMethods: ['GUIDE_QR', 'BOOKING'] },
  ];

  const remainingDests = destinations.filter((d) => !coreStamps.some((s) => s.destinationId === d.id)).slice(0, 42);
  const generatedStamps: Stamp[] = remainingDests.map((d, idx) => ({
    id: `stamp-gen-${idx + 1}`,
    code: `${d.countryCode}-${d.slug.slice(0, 8).toUpperCase()}`,
    title: `${d.name.split('—')[0].trim()} Dispatch`,
    countryCode: d.countryCode,
    category: d.isHiddenGem ? 'Hidden Gem' : d.category === 'Peak' ? 'Peaks' : d.category === 'Culture' ? 'Culture' : d.category === 'Lake & Coast' ? 'Water' : 'Wildlife',
    rarity: d.offBeatenScore >= 90 ? 'Epic' : d.offBeatenScore >= 75 ? 'Rare' : 'Common',
    xpValue: d.offBeatenScore >= 90 ? 240 : d.offBeatenScore >= 75 ? 160 : 110,
    description: `Earn verified explorer credentials at ${d.name} (${d.region}).`,
    destinationId: d.id,
    lat: d.lat,
    lng: d.lng,
    radiusMeters: 5000,
    allowedMethods: d.expertLedOnly ? ['GUIDE_QR', 'BOOKING'] : ['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'],
  }));

  const stamps: Stamp[] = [...coreStamps, ...generatedStamps]; // 66 stamps

  const challenges: Challenge[] = [
    {
      id: 'chal-great-rift',
      slug: 'great-rift-challenge',
      title: 'The Great Rift Challenge',
      subtitle: 'Volcanic calderas, steaming geysers & Rift Valley lakes',
      description: 'Traverse Kenya’s tectonic spine from the 12km Menengai caldera to geothermal Lake Bogoria, Naivasha’s crescent shore, and Hell’s Gate obsidian gorges.',
      badgeTitle: 'Rift Tectonic Pathfinder',
      bonusXp: 500,
      difficulty: 'Moderate',
      steps: [
        { id: 'st-r1', order: 1, title: 'Menengai Crater Rim', destinationId: 'dest-menengai', stampId: 'stamp-menengai', experienceId: 'exp-menengai-bike' },
        { id: 'st-r2', order: 2, title: "Hell's Gate Gorge & Cliffs", destinationId: 'dest-hells-gate', stampId: 'stamp-hells-gate', experienceId: 'exp-hells-gate' },
        { id: 'st-r3', order: 3, title: 'Lake Bogoria Boiling Springs', destinationId: 'dest-bogoria', stampId: 'stamp-bogoria', experienceId: 'exp-bogoria-dawn' },
        { id: 'st-r4', order: 4, title: 'Lake Naivasha Crescent Walk', destinationId: 'dest-naivasha', stampId: 'stamp-naivasha', experienceId: 'exp-naivasha-sail' },
      ],
      completerIds: ['user-elena', 'user-kofi'],
    },
    {
      id: 'chal-peaks',
      slug: 'east-africa-peaks',
      title: 'East Africa Peaks',
      subtitle: 'Four volcanic & tectonic crowns above 4,300m',
      description: 'Climb Kilimanjaro, Mount Kenya’s Point Lenana, Mount Elgon’s caldera, and Rwanda’s Virunga massif with certified high-altitude mountain crews.',
      badgeTitle: 'Crown of the Rift',
      bonusXp: 900,
      difficulty: 'Expedition',
      steps: [
        { id: 'st-p1', order: 1, title: 'Mount Kilimanjaro — Uhuru Peak', destinationId: 'dest-kili', stampId: 'stamp-kili', experienceId: 'exp-kili-lemosho' },
        { id: 'st-p2', order: 2, title: 'Mount Kenya — Point Lenana', destinationId: 'dest-mt-kenya', stampId: 'stamp-mt-kenya', experienceId: 'exp-mt-kenya-sirimon' },
        { id: 'st-p3', order: 3, title: 'Mount Elgon — Wagagai Peak', destinationId: 'dest-elgon', stampId: 'stamp-elgon', experienceId: 'exp-elgon-sipi' },
        { id: 'st-p4', order: 4, title: 'Virunga — Mount Karisimbi', destinationId: 'dest-virunga', stampId: 'stamp-virunga', experienceId: 'exp-virunga-karisimbi' },
      ],
      completerIds: ['user-elena'],
    },
    {
      id: 'chal-big5',
      slug: 'big-five-challenge',
      title: 'Ethical Big Five Challenge',
      subtitle: 'Photograph all five iconic species without disturbance',
      description: 'Document Lion, Elephant, Leopard, Cape Buffalo, and Black Rhino while honoring strict ethical approach distances, zero off-roading, and zero baiting.',
      badgeTitle: 'Savanna Guardian',
      bonusXp: 700,
      difficulty: 'Moderate',
      ethicsReminder: 'Ethical rule: Stay 25m+ away, switch off vehicle engines near big cats, zero flash, and never pursue off-track.',
      steps: [
        { id: 'st-b1', order: 1, title: 'Savanna Lion (Maasai Mara)', destinationId: 'dest-mara', stampId: 'stamp-big5-lion', experienceId: 'exp-mara-migration' },
        { id: 'st-b2', order: 2, title: 'Amboseli Elephant Matriarch', destinationId: 'dest-amboseli', stampId: 'stamp-big5-elephant', experienceId: 'exp-amboseli-photo' },
        { id: 'st-b3', order: 3, title: 'Samburu Riverine Leopard', destinationId: 'dest-samburu', stampId: 'stamp-big5-leopard', experienceId: 'exp-samburu-special' },
        { id: 'st-b4', order: 4, title: 'Ngorongoro Cape Buffalo', destinationId: 'dest-ngorongoro', stampId: 'stamp-big5-buffalo', experienceId: 'exp-ngorongoro-dawn' },
        { id: 'st-b5', order: 5, title: 'Protected Black Rhino (Ranger-Led)', destinationId: 'dest-mara', stampId: 'stamp-big5-rhino', experienceId: 'exp-mara-migration' },
      ],
      completerIds: ['user-kofi'],
    },
    {
      id: 'chal-equator',
      slug: 'equator-crossings',
      title: 'Equator Crossings',
      subtitle: 'Stand at 0°00′00″ across Kenya and Uganda',
      description: 'Trace the zero-latitude line from highland Nanyuki through Western Kenya’s Maseno to Kayabwe in Uganda.',
      badgeTitle: 'Zero Latitude Navigator',
      bonusXp: 350,
      difficulty: 'Moderate',
      steps: [
        { id: 'st-e1', order: 1, title: 'Nanyuki Equator Line', destinationId: 'dest-nanyuki-eq', stampId: 'stamp-equator-ke', experienceId: 'exp-mt-kenya-sirimon' },
        { id: 'st-e2', order: 2, title: 'Kayabwe Equator Monument', destinationId: 'dest-kayabwe', stampId: 'stamp-equator-ug', experienceId: 'exp-bwindi-gorilla' },
        { id: 'st-e3', order: 3, title: 'Mt. Kenya Equatorial Foothills', destinationId: 'dest-mt-kenya', stampId: 'stamp-mt-kenya', experienceId: 'exp-mt-kenya-sirimon' },
      ],
      completerIds: ['user-amani-friend'],
    },
    {
      id: 'chal-nile',
      slug: 'source-of-the-nile-trail',
      title: 'Source of the Nile Trail',
      subtitle: 'Follow the White Nile from Lake Victoria to the Sudd',
      description: 'Journey north along Africa’s longest river from Jinja rapids to Murchison’s Devil’s Cauldron and the expert-led Sudd wetlands.',
      badgeTitle: 'White Nile Chronicler',
      bonusXp: 800,
      difficulty: 'Expedition',
      steps: [
        { id: 'st-n1', order: 1, title: 'Jinja Source & Grade V Rapids', destinationId: 'dest-jinja', stampId: 'stamp-jinja-nile', experienceId: 'exp-jinja-rafting' },
        { id: 'st-n2', order: 2, title: 'Murchison Falls Plunge', destinationId: 'dest-murchison', stampId: 'stamp-murchison', experienceId: 'exp-murchison-launch' },
        { id: 'st-n3', order: 3, title: 'The Sudd Wetlands (Expert-Led)', destinationId: 'dest-sudd', stampId: 'stamp-sudd', experienceId: 'exp-ss-sudd' },
      ],
      completerIds: [],
    },
    {
      id: 'chal-swahili',
      slug: 'coastal-swahili-heritage',
      title: 'Coastal Swahili Heritage',
      subtitle: 'Coral-stone cities, carved doors & monsoon dhows',
      description: 'Sail historic Indian Ocean trade harbors connecting Lamu Old Town, Mombasa’s Fort Jesus, Bagamoyo, and Zanzibar Stone Town.',
      badgeTitle: 'Monsoon Dhow Captain',
      bonusXp: 550,
      difficulty: 'Moderate',
      steps: [
        { id: 'st-s1', order: 1, title: 'Lamu Old Town Dhow Sail', destinationId: 'dest-lamu', stampId: 'stamp-lamu-dhow', experienceId: 'exp-lamu-dhow' },
        { id: 'st-s2', order: 2, title: 'Fort Jesus Mombasa', destinationId: 'dest-fort-jesus', stampId: 'stamp-fort-jesus', experienceId: 'exp-lamu-dhow' },
        { id: 'st-s3', order: 3, title: 'Bagamoyo Boatyards', destinationId: 'dest-bagamoyo', stampId: 'stamp-bagamoyo', experienceId: 'exp-zanzibar-spice' },
        { id: 'st-s4', order: 4, title: 'Zanzibar Stone Town', destinationId: 'dest-stone-town', stampId: 'stamp-zanzibar', experienceId: 'exp-zanzibar-spice' },
      ],
      completerIds: ['user-elena'],
    },
  ];

  // 25 Local Hero Guides
  const guideSeeds: Array<[string, Country['code'], string, string, string[], number, number, boolean, boolean]> = [
    ['Juma Ole Sankale', 'KE', 'Maasai Mara', 'Big Cat Ecology & Migration Crossings', ['English', 'Swahili', 'Maa'], 98, 2200000, true, false],
    ['Grace Wanjiku', 'KE', 'Nanyuki & Mt. Kenya', 'High-Altitude Alpine Ascents', ['English', 'Swahili', 'Kikuyu'], 95, 1950000, false, false],
    ['Baraka Mushi', 'TZ', 'Moshi & Kilimanjaro', 'Lemosho & Northern Circuit Mountaineering', ['English', 'Swahili', 'Chagga'], 97, 54000000, false, false],
    ['Aisha Nassor', 'TZ', 'Zanzibar & Bagamoyo', 'Swahili Maritime Heritage & Spice Walks', ['English', 'Swahili', 'Arabic'], 94, 34000000, false, false],
    ['Samuel Okello', 'UG', 'Jinja & Murchison', 'White-Water Nile Safety & Shoebill Tracking', ['English', 'Swahili', 'Luganda'], 96, 38000000, false, false],
    ['Prossy Namukasa', 'UG', 'Bwindi & Mgahinga', 'Mountain Gorilla Conservation Trekking', ['English', 'Luganda', 'Rukiga'], 95, 42000000, false, false],
    ['Jean-Paul Habimana', 'RW', 'Musanze & Nyungwe', 'Virunga Primate & Canopy Ecology', ['English', 'French', 'Kinyarwanda'], 94, 24000000, false, false],
    ['Thierry Niyonzima', 'BI', 'Bujumbura & Kibira', 'Lake Tanganyika & Cloud Forest Expeditions', ['French', 'Kirundi', 'Swahili', 'English'], 91, 18000, false, false],
    ['Deng Garang', 'SS', 'Juba & Boma', 'Expert-Led Badingilo Migration & Sudd Logistics', ['English', 'Arabic', 'Dinka'], 96, 48000, false, true],
    ['Nadia Ochieng', 'KE', 'Kisumu & Ruma', 'Lake Victoria Hidden Gems & Roan Antelope', ['English', 'Swahili', 'Dholuo'], 92, 1650000, false, false],
    ['Hassan Bakari', 'KE', 'Lamu Archipelago', 'Traditional Dhow Navigation & Reef Conservation', ['Swahili', 'English'], 93, 1700000, false, false],
    ['Kiprop Rotich', 'KE', 'Iten & Kerio Valley', 'Tandem Paragliding & Rift Escarpment', ['English', 'Swahili', 'Kalenjin'], 94, 2100000, false, false],
    ['Salim Lekishon', 'KE', 'Samburu & Mathews', 'Northern Special Five & Samburu Tracking', ['English', 'Swahili', 'Samburu'], 92, 1900000, false, false],
    ['Neema Mollel', 'TZ', 'Arusha & Eyasi', 'Hadza Cultural Liaison & Southern Plains', ['Swahili', 'English', 'Maa'], 95, 36000000, false, false],
    ['Petro Lyimo', 'TZ', 'Kitulo & Ruaha', 'Southern Highlands Orchid & Wilderness Safaris', ['Swahili', 'English'], 91, 32000000, false, false],
    ['Moses Chebet', 'UG', 'Sipi & Mt. Elgon', 'Caldera Ridge Trekking & Coffee Agroforestry', ['English', 'Kupsabiny', 'Swahili'], 90, 29000000, false, false],
    ['Ivan Muhindo', 'UG', 'Ruboni & Rwenzori', 'Community Alpine Guiding — Mountains of the Moon', ['English', 'Lukonzo'], 93, 35000000, false, false],
    ['Claudine Uwimana', 'RW', 'Lake Kivu & Karongi', 'Congo Nile Trail Cycling & Coffee Cooperatives', ['French', 'English', 'Kinyarwanda'], 92, 21000000, false, false],
    ['Emmanuel Gasana', 'RW', 'Akagera Plains', 'Savanna Conservation & Boat Birding', ['English', 'French', 'Kinyarwanda'], 89, 20000000, false, false],
    ['Celine Irakoze', 'BI', 'Rutana & Bururi', 'Highland Waterfalls & Cultural Heritage', ['French', 'Kirundi', 'English'], 88, 16000, false, false],
    ['Lual Mayom', 'SS', 'Badingilo & Sudd', 'Satellite-Supported Wildlife Expedition Lead', ['English', 'Arabic', 'Nuer'], 93, 46000, false, true],
    ['Wanjiru Kamau', 'KE', 'Nakuru & Naivasha', 'Great Rift Geology & Flamingo Photography', ['English', 'Swahili'], 91, 1550000, false, false],
    ['Dennis Mwangi', 'KE', 'Sagana & Aberdares', 'Swiftwater Rescue & White-Water Guiding', ['English', 'Swahili'], 92, 1600000, false, false],
    ['Zuhura Juma', 'TZ', 'Mafia & Pemba', 'Marine Ecology & Whale Shark Snorkel Lead', ['Swahili', 'English'], 93, 39000000, false, false],
    ['Kato Mugisha', 'UG', 'Kidepo & Kibale', 'Remote Savanna & Chimpanzee Habituation', ['English', 'Runyankole', 'Swahili'], 91, 37000000, false, false],
  ];

  const guides: Guide[] = guideSeeds.map((g, idx) => {
    const [name, countryCode, baseLocation, specialty, languages, adventureScore, dailyRateMinor, isMonth, ssLead] = g;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return {
      id: idx === 0 ? 'guide-juma' : `guide-${idx + 1}`,
      slug,
      userId: idx === 0 ? 'user-juma' : `user-guide-${idx + 1}`,
      name,
      countryCode,
      baseLocation,
      specialty,
      languages,
      bio: `${name} has led over ${110 + idx * 14} verified expeditions across ${baseLocation}, combining deep ecological literacy, first-aid certification, and community-first guiding.`,
      certifications: [
        { name: countryCode === 'KE' ? 'KPSGA Silver/Gold Guide' : countryCode === 'TZ' ? 'TATO Certified Naturalist' : 'National Wildlife Authority License', verified: true, issuer: `${countryCode} Tourism Board` },
        { name: 'Wilderness First Responder (WFR)', verified: true, issuer: 'NOLS / EAM' },
      ],
      adventureScore,
      verifiedTripsCount: 84 + idx * 9,
      responseTimeMins: 12 + (idx % 18),
      repeatBookingRate: 0.32 + (idx % 5) * 0.05,
      rating: Number((4.75 + (idx % 5) * 0.05).toFixed(2)),
      reviewCount: 24 + idx * 4,
      dailyRateMinor,
      currency: currencyForCountry[countryCode],
      isGuideOfMonth: isMonth,
      expertLedSouthSudan: ssLead,
      availableDates: [
        '2026-11-20', '2026-11-21', '2026-11-22', '2026-11-25', '2026-11-28', '2026-12-02', '2026-12-05', '2026-12-10',
      ],
      avatarUrl: IMG_GUIDE,
      gallery: [
        resolveExplorationScenery(baseLocation, specialty, countryCode),
        IMG_ADV_BALLOON,
        IMG_ADV_CANYON,
        IMG_ADV_RAFTING,
      ],
    };
  });

  // 30 Experiences (Safari, Cultural Community-Hosted, Extreme, Mountain, Water, Photography)
  const rawCoreExperiences: Experience[] = [
    {
      id: 'exp-mara-migration',
      slug: 'mara-river-crossing-expedition',
      title: 'Mara River Crossing Ethical Safari',
      countryCode: 'KE',
      destinationId: 'dest-mara',
      guideId: 'guide-juma',
      category: 'Safari',
      durationDays: 3,
      difficulty: 'Easy',
      priceMinor: 6400000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Three dawn-to-dusk drives tracking crossing corridors with certified Maasai naturalists.',
      isCommunityHosted: false,
      ethicsRules: ['25m wildlife distance', 'No crossing corridor blocking', 'Zero off-road'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-mt-kenya-sirimon',
      slug: 'mount-kenya-sirimon-lenana',
      title: 'Mount Kenya Sirimon–Chogoria Traverse',
      countryCode: 'KE',
      destinationId: 'dest-mt-kenya',
      guideId: 'guide-2',
      category: 'Mountain',
      durationDays: 5,
      difficulty: 'Hard',
      priceMinor: 7800000,
      depositPercent: 30,
      currency: 'KES',
      summary: '5-day equatorial alpine ascent to Point Lenana (4,985m) descending past Lake Michaelson.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 16,
      fitnessRequirement: 'High aerobic endurance; 6–8 hours trekking/day at altitude',
      safetyCertifications: ['KWS Mountain Rescue', 'Pulse-Ox Twice Daily', 'Gamow Bag Carried'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.9,
      ethicsRules: ['Fair porter weight cap', 'Pack-in pack-out waste'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-hells-gate',
      slug: 'hells-gate-geothermal-cycle',
      title: "Hell's Gate Canyon Cycle & Rock Climb",
      countryCode: 'KE',
      destinationId: 'dest-hells-gate',
      guideId: 'guide-22',
      category: 'Extreme',
      durationDays: 1,
      difficulty: 'Moderate',
      priceMinor: 1450000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Guided gravel ride past towering red basalt spires and geothermal steam vents.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 12,
      fitnessRequirement: 'Moderate cycling stamina (22km gravel)',
      safetyCertifications: ['UIAA Rock Anchors', 'First Aid'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.8,
      ethicsRules: ['Stay on park trails', 'Check flash-flood radio'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-menengai-bike',
      slug: 'menengai-caldera-ridge-biking',
      title: 'Menengai Caldera Rim MTB Descent',
      countryCode: 'KE',
      destinationId: 'dest-menengai',
      guideId: 'guide-22',
      category: 'Extreme',
      durationDays: 1,
      difficulty: 'Hard',
      priceMinor: 1650000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Technical volcanic singletrack along the 12km caldera rim above Nakuru.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 16,
      fitnessRequirement: 'Confident off-road braking & climbing',
      safetyCertifications: ['IMBA Trail First Aid'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.7,
      ethicsRules: ['Helmet & pads mandatory'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-bogoria-dawn',
      slug: 'lake-bogoria-geyser-walk',
      title: 'Lake Bogoria Geothermal Dawn Walk',
      countryCode: 'KE',
      destinationId: 'dest-bogoria',
      guideId: 'guide-22',
      category: 'Photography',
      durationDays: 2,
      difficulty: 'Easy',
      priceMinor: 2800000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Golden-hour photography of lesser flamingos, steaming geysers, and greater kudu.',
      isCommunityHosted: false,
      ethicsRules: ['No drones over flamingo roosts'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-naivasha-sail',
      slug: 'naivasha-crescent-walk',
      title: 'Lake Naivasha Dawn Boat & Crescent Walk',
      countryCode: 'KE',
      destinationId: 'dest-naivasha',
      guideId: 'guide-22',
      category: 'Water',
      durationDays: 1,
      difficulty: 'Easy',
      priceMinor: 1200000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Gentle lakeside birding and guided foot safari among giraffe and waterbuck.',
      isCommunityHosted: false,
      ethicsRules: ['Keep 30m from hippo pods'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-kerio-para',
      slug: 'kerio-valley-tandem-paragliding',
      title: 'Kerio Valley Thermal Tandem Paragliding',
      countryCode: 'KE',
      destinationId: 'dest-kerio',
      guideId: 'guide-12',
      category: 'Extreme',
      durationDays: 1,
      difficulty: 'Extreme',
      priceMinor: 2950000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Soar 1,200 meters above the Rift Valley floor with FAI-certified tandem pilots.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 16,
      fitnessRequirement: 'Able to sprint 15m on uneven grass launch',
      safetyCertifications: ['FAI Tandem Pro License', 'Reserve Chute Inspected'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.9,
      ethicsRules: ['Flight cancelled immediately in gust conditions'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-sagana-raft',
      slug: 'sagana-whitewater-rafting',
      title: 'Sagana Class IV White-Water Rafting',
      countryCode: 'KE',
      destinationId: 'dest-sagana',
      guideId: 'guide-23',
      category: 'Extreme',
      durationDays: 1,
      difficulty: 'Hard',
      priceMinor: 1500000,
      depositPercent: 30,
      currency: 'KES',
      summary: '16km of granite drops fed by Mount Kenya snowmelt with safety kayaker escort.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 14,
      fitnessRequirement: 'Basic swimming comfort & upper body paddling',
      safetyCertifications: ['IRF Grade IV Swiftwater Rescue'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.8,
      ethicsRules: ['PFDs & helmets locked at all times'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-lamu-dhow',
      slug: 'lamu-swahili-dhow-cultural',
      title: 'Lamu Traditional Dhow & Swahili Kitchen',
      countryCode: 'KE',
      destinationId: 'dest-lamu',
      guideId: 'guide-11',
      category: 'Cultural',
      durationDays: 2,
      difficulty: 'Easy',
      priceMinor: 2400000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Sail mangrove channels in a hand-built wooden dhow and cook coconut biryani with Shela families.',
      isCommunityHosted: true,
      communityBenefitPercent: 86,
      communityHostName: 'Shela Dhow & Kitchen Collective',
      whatWeShareStatement: 'We share historic dhow rigging, Swahili spice preparation, and coastal conservation — family interiors remain private.',
      etiquetteRules: ['Dress respectfully in Old Town', 'Ask before photographing artisans'],
      consentPhotographyRequired: true,
      ethicsRules: ['Zero reef anchoring on coral heads'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-maasai-warrior',
      slug: 'maasai-pastoral-training-storytelling',
      title: 'Maasai Tracking, Firecraft & Pastoral Ecology',
      countryCode: 'KE',
      destinationId: 'dest-mara',
      guideId: 'guide-juma',
      category: 'Cultural',
      durationDays: 1,
      difficulty: 'Easy',
      priceMinor: 1150000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Learn wildlife spoor reading, medicinal acacia botany, and fire-making with Talek elders.',
      isCommunityHosted: true,
      communityBenefitPercent: 88,
      communityHostName: 'Naboisho Women & Elders Cooperative',
      whatWeShareStatement: 'We share traditional tracking knowledge, beadwork meanings, and pasture rotation ecology.',
      etiquetteRules: ['Do not enter homesteads uninvited', 'Always ask verbal permission for portraits'],
      consentPhotographyRequired: true,
      ethicsRules: ['88% fee goes directly to village cooperative'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-samburu-special',
      slug: 'samburu-survival-special-five',
      title: 'Samburu Bushcraft & Special Five Safari',
      countryCode: 'KE',
      destinationId: 'dest-samburu',
      guideId: 'guide-13',
      category: 'Cultural',
      durationDays: 3,
      difficulty: 'Moderate',
      priceMinor: 4900000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Track Grevy’s zebra and reticulated giraffe alongside Samburu desert survival elders.',
      isCommunityHosted: true,
      communityBenefitPercent: 85,
      communityHostName: 'Kalama Community Conservancy',
      whatWeShareStatement: 'We share arid-land water finding and elephant coexistence strategies.',
      etiquetteRules: ['Respect elder storytelling protocols'],
      consentPhotographyRequired: true,
      ethicsRules: ['Zero off-road tracks'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-amboseli-photo',
      slug: 'amboseli-elephant-sunrise-photo',
      title: 'Amboseli Elephant & Kilimanjaro Photo Workshop',
      countryCode: 'KE',
      destinationId: 'dest-amboseli',
      guideId: 'guide-juma',
      category: 'Photography',
      durationDays: 3,
      difficulty: 'Easy',
      priceMinor: 5800000,
      depositPercent: 30,
      currency: 'KES',
      summary: 'Dedicated open-hatch photography vehicle timed for clear morning Kilimanjaro backdrops.',
      isCommunityHosted: false,
      ethicsRules: ['30m elephant buffer', 'No flash or vehicle crowding'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-kili-lemosho',
      slug: 'kilimanjaro-lemosho-8-day',
      title: 'Kilimanjaro Lemosho Glades 8-Day Expedition',
      countryCode: 'TZ',
      destinationId: 'dest-kili',
      guideId: 'guide-3',
      category: 'Mountain',
      durationDays: 8,
      difficulty: 'Extreme',
      priceMinor: 295000000,
      depositPercent: 25,
      currency: 'TZS',
      summary: 'High-success 8-day acclimatization climb to Uhuru Peak (5,895m) with KPAP-verified porters.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 16,
      fitnessRequirement: 'Multi-day mountain conditioning required',
      safetyCertifications: ['KINAPA Certified Lead', 'KPAP Ethical Porter Partner', 'Daily Oxygen Check'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.95,
      ethicsRules: ['20kg strict porter load limit', 'Living wages verified'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-serengeti-balloon',
      slug: 'serengeti-hot-air-balloon-dawn',
      title: 'Serengeti Plains Dawn Hot-Air Balloon',
      countryCode: 'TZ',
      destinationId: 'dest-serengeti',
      guideId: 'guide-14',
      category: 'Extreme',
      durationDays: 1,
      difficulty: 'Easy',
      priceMinor: 148000000,
      depositPercent: 30,
      currency: 'TZS',
      summary: 'Silent sunrise drift above acacia woodlands and migrating herds at 150m altitude.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 7,
      fitnessRequirement: 'Able to stand 1 hour and climb basket step',
      safetyCertifications: ['TCAA Commercial Balloon AOC'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.9,
      ethicsRules: ['Minimum wildlife altitude buffer maintained'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-hadza-traditions',
      slug: 'hadza-foraging-lake-eyasi',
      title: 'Hadzabe Morning Foraging & Bowcraft',
      countryCode: 'TZ',
      destinationId: 'dest-hadza',
      guideId: 'guide-14',
      category: 'Cultural',
      durationDays: 1,
      difficulty: 'Moderate',
      priceMinor: 38000000,
      depositPercent: 30,
      currency: 'TZS',
      summary: 'Walk at dawn with Hadzabe elders to learn wild tuber foraging, honeyguide bird calls, and bowcraft.',
      isCommunityHosted: true,
      communityBenefitPercent: 91,
      communityHostName: 'Mangola Hadza Community Council',
      whatWeShareStatement: 'We share bush foraging, baobab medicine, and traditional arrow fletching; sacred rites are not staged for visitors.',
      etiquetteRules: ['Small groups max 4 guests', 'No staged hunting requests', 'Consent required for photos'],
      consentPhotographyRequired: true,
      ethicsRules: ['91% revenue paid directly to community elders'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-ngorongoro-dawn',
      slug: 'ngorongoro-caldera-dawn-drive',
      title: 'Ngorongoro Caldera First-Light Safari',
      countryCode: 'TZ',
      destinationId: 'dest-ngorongoro',
      guideId: 'guide-14',
      category: 'Safari',
      durationDays: 2,
      difficulty: 'Easy',
      priceMinor: 112000000,
      depositPercent: 30,
      currency: 'TZS',
      summary: 'Enter the crater floor at 06:00 gate opening to photograph soda-lake lions and buffalo.',
      isCommunityHosted: false,
      ethicsRules: ['Stay on crater tracks', 'No rhino location broadcasting'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-zanzibar-spice',
      slug: 'zanzibar-spice-stone-town-walk',
      title: 'Zanzibar Spice Farm & Stone Town Heritage',
      countryCode: 'TZ',
      destinationId: 'dest-stone-town',
      guideId: 'guide-4',
      category: 'Cultural',
      durationDays: 1,
      difficulty: 'Easy',
      priceMinor: 26000000,
      depositPercent: 30,
      currency: 'TZS',
      summary: 'Harvest fresh cardamom, vanilla, and cloves with Kizimbani women growers followed by carved-door architecture.',
      isCommunityHosted: true,
      communityBenefitPercent: 84,
      communityHostName: 'Kizimbani Spice Growers Women Co-op',
      whatWeShareStatement: 'We share spice cultivation and Swahili heritage crafts.',
      etiquetteRules: ['Modest shoulder/knee attire in Stone Town'],
      consentPhotographyRequired: true,
      ethicsRules: ['Direct farm-gate purchases'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-kitulo-orchids',
      slug: 'kitulo-highlands-orchid-trek',
      title: 'Kitulo Plateau Wild Orchid Botanical Trek',
      countryCode: 'TZ',
      destinationId: 'dest-kitulo',
      guideId: 'guide-15',
      category: 'Safari',
      durationDays: 3,
      difficulty: 'Moderate',
      priceMinor: 72000000,
      depositPercent: 30,
      currency: 'TZS',
      summary: 'Botanical hike across 2,600m montane meadows bursting with rare wild orchids.',
      isCommunityHosted: false,
      ethicsRules: ['Stay strictly on paths; never pick flora'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-bwindi-gorilla',
      slug: 'bwindi-mountain-gorilla-trek',
      title: 'Bwindi Habituated Mountain Gorilla Trek',
      countryCode: 'UG',
      destinationId: 'dest-bwindi',
      guideId: 'guide-6',
      category: 'Safari',
      durationDays: 3,
      difficulty: 'Hard',
      priceMinor: 395000000,
      depositPercent: 35,
      currency: 'UGX',
      summary: 'Includes UWA gorilla permit, Buhoma community lodge, and Batwa forest heritage walk.',
      isCommunityHosted: false,
      ethicsRules: ['10m buffer', 'Masks mandatory', 'Max 1 hour viewing'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-jinja-rafting',
      slug: 'jinja-grade-5-nile-rafting',
      title: 'Nile Grade V White-Water & Bungee Combo',
      countryCode: 'UG',
      destinationId: 'dest-jinja',
      guideId: 'guide-5',
      category: 'Extreme',
      durationDays: 1,
      difficulty: 'Extreme',
      priceMinor: 52000000,
      depositPercent: 30,
      currency: 'UGX',
      summary: 'Tackle Itanda & Overtime rapids on the White Nile with optional 44m Nile High Bungee jump.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 15,
      fitnessRequirement: 'Comfortable swimming in moving water',
      safetyCertifications: ['IRF Certified River Masters', 'Safety Kayak Squad'],
      weatherDependent: false,
      waiverRequired: true,
      operatorSafetyRating: 4.9,
      ethicsRules: ['Certified buoyancy & helmet mandatory'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-sipi-coffee',
      slug: 'sipi-falls-abseil-coffee-farm',
      title: 'Sipi Falls Arabica Farm & Waterfall Trail',
      countryCode: 'UG',
      destinationId: 'dest-sipi',
      guideId: 'guide-16',
      category: 'Cultural',
      durationDays: 2,
      difficulty: 'Moderate',
      priceMinor: 41000000,
      depositPercent: 30,
      currency: 'UGX',
      summary: 'Roast shade-grown Bugisu Arabica over woodfire with Sabiny farmers before hiking all three falls.',
      isCommunityHosted: true,
      communityBenefitPercent: 89,
      communityHostName: 'Kapchorwa Women Coffee Guild',
      whatWeShareStatement: 'We share bean-to-cup wet processing and Mount Elgon terraced agriculture.',
      etiquetteRules: ['Ask before entering private coffee drying yards'],
      consentPhotographyRequired: true,
      ethicsRules: ['Fair-trade direct farm payment'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-elgon-sipi',
      slug: 'mount-elgon-wagagai-caldera',
      title: 'Mount Elgon Wagagai Caldera 4-Day Climb',
      countryCode: 'UG',
      destinationId: 'dest-elgon',
      guideId: 'guide-16',
      category: 'Mountain',
      durationDays: 4,
      difficulty: 'Hard',
      priceMinor: 118000000,
      depositPercent: 30,
      currency: 'UGX',
      summary: 'Ascend Sasa Trail through bamboo and giant lobelia gardens to 4,321m Wagagai Peak.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 15,
      fitnessRequirement: 'Strong hiking stamina',
      safetyCertifications: ['UWA Mountain Ranger'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.8,
      ethicsRules: ['Pack out all waste'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-murchison-launch',
      slug: 'murchison-nile-delta-safari',
      title: 'Murchison Nile Launch & Top-of-Falls Trek',
      countryCode: 'UG',
      destinationId: 'dest-murchison',
      guideId: 'guide-5',
      category: 'Water',
      durationDays: 2,
      difficulty: 'Easy',
      priceMinor: 78000000,
      depositPercent: 30,
      currency: 'UGX',
      summary: 'Boat up the Victoria Nile to the roaring cauldron and track shoebill storks in the delta.',
      isCommunityHosted: false,
      ethicsRules: ['Quiet engine drift near shoebill nests'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-ruboni-rwenzori',
      slug: 'ruboni-community-rwenzori-walk',
      title: 'Ruboni Bakonzo Foothills & Traditional Cooking',
      countryCode: 'UG',
      destinationId: 'dest-ruboni',
      guideId: 'guide-17',
      category: 'Cultural',
      durationDays: 2,
      difficulty: 'Moderate',
      priceMinor: 39000000,
      depositPercent: 30,
      currency: 'UGX',
      summary: 'Community-owned Rwenzori valley trek, medicinal plant tour, and clay-pot cooking class.',
      isCommunityHosted: true,
      communityBenefitPercent: 92,
      communityHostName: 'Ruboni Community Camp',
      whatWeShareStatement: '92% of fees fund local school bursaries and Bakonzo mountain trail stewardship.',
      etiquetteRules: ['Respect village quiet hours after 21:00'],
      consentPhotographyRequired: true,
      ethicsRules: ['Community cooperative ownership'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-virunga-karisimbi',
      slug: 'karisimbi-volcano-2-day-climb',
      title: 'Mount Karisimbi 2-Day Alpine Ascent',
      countryCode: 'RW',
      destinationId: 'dest-virunga',
      guideId: 'guide-7',
      category: 'Mountain',
      durationDays: 2,
      difficulty: 'Extreme',
      priceMinor: 68000000,
      depositPercent: 30,
      currency: 'RWF',
      summary: 'Climb Rwanda’s highest peak (4,507m) above misty Virunga bamboo forests.',
      isCommunityHosted: false,
      isExtreme: true,
      minAge: 16,
      fitnessRequirement: 'Steep muddy ascent; cold bivouac at 3,700m',
      safetyCertifications: ['RDB Armed Escort & Mountain Guide'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.8,
      ethicsRules: ['Zero single-use plastics'],
      imageUrl: IMG_KILI,
    },
    {
      id: 'exp-nyungwe-canopy',
      slug: 'nyungwe-canopy-chimp-trail',
      title: 'Nyungwe Canopy Suspension & Chimp Dawn',
      countryCode: 'RW',
      destinationId: 'dest-nyungwe',
      guideId: 'guide-7',
      category: 'Safari',
      durationDays: 2,
      difficulty: 'Moderate',
      priceMinor: 42000000,
      depositPercent: 30,
      currency: 'RWF',
      summary: 'Dawn chimpanzee tracking followed by the 70m-high Igishigishigi rainforest suspension bridge.',
      isCommunityHosted: false,
      ethicsRules: ['8m chimp distance', 'No drones'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-kivu-coffee',
      slug: 'lake-kivu-kayak-coffee-island',
      title: 'Lake Kivu Kayak & Napoleon Island Coffee',
      countryCode: 'RW',
      destinationId: 'dest-kivu',
      guideId: 'guide-18',
      category: 'Cultural',
      durationDays: 1,
      difficulty: 'Easy',
      priceMinor: 16500000,
      depositPercent: 30,
      currency: 'RWF',
      summary: 'Paddle across glassy Karongi bays to a smallholder Bourbon coffee washing cooperative.',
      isCommunityHosted: true,
      communityBenefitPercent: 85,
      communityHostName: 'Kivu Women Coffee Roasters',
      whatWeShareStatement: 'We share honey-process Bourbon roasting and lakeside paddling heritage.',
      etiquetteRules: ['Wear lifejacket while kayaking'],
      consentPhotographyRequired: true,
      ethicsRules: ['Zero shoreline litter'],
      imageUrl: IMG_CRAFT,
    },
    {
      id: 'exp-bi-tanganyika',
      slug: 'tanganyika-kibira-circuit',
      title: 'Lake Tanganyika & Kibira Cloud Forest',
      countryCode: 'BI',
      destinationId: 'dest-tanganyika',
      guideId: 'guide-8',
      category: 'Safari',
      durationDays: 3,
      difficulty: 'Moderate',
      priceMinor: 52000,
      depositPercent: 30,
      currency: 'USD',
      summary: 'Guided expedition pairing Lake Tanganyika shores with Kibira colobus monkey trails.',
      isCommunityHosted: false,
      ethicsRules: ['Licensed OBPE ranger accompaniment'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-ss-boma',
      slug: 'boma-badingilo-expert-expedition',
      title: 'Boma–Badingilo Migration (Expert-Led)',
      countryCode: 'SS',
      destinationId: 'dest-boma',
      guideId: 'guide-9',
      category: 'Safari',
      durationDays: 6,
      difficulty: 'Extreme',
      priceMinor: 285000,
      depositPercent: 40,
      currency: 'USD',
      summary: 'Admin-approved, expert-led expedition to Africa’s great white-eared kob migration with satellite safety.',
      isCommunityHosted: false,
      expertLedOnly: true,
      adminApproved: true,
      isExtreme: true,
      minAge: 18,
      fitnessRequirement: 'Remote expedition resilience',
      safetyCertifications: ['Satellite Beacon & Medevac Insurance Verified', 'Admin Clearance'],
      weatherDependent: true,
      waiverRequired: true,
      operatorSafetyRating: 4.8,
      ethicsRules: ['Expert-led operator only', 'Full community elder coordination'],
      imageUrl: IMG_SAVANNA,
    },
    {
      id: 'exp-ss-sudd',
      slug: 'sudd-wetlands-shoebill-expert',
      title: 'Sudd White Nile Shoebill Expedition (Expert-Led)',
      countryCode: 'SS',
      destinationId: 'dest-sudd',
      guideId: 'guide-21',
      category: 'Water',
      durationDays: 5,
      difficulty: 'Hard',
      priceMinor: 245000,
      depositPercent: 40,
      currency: 'USD',
      summary: 'Strictly vetted, expert-led river expedition into the Sudd papyrus wetlands.',
      isCommunityHosted: false,
      expertLedOnly: true,
      adminApproved: true,
      safetyCertifications: ['Satellite Comms', 'Admin Security Vetted'],
      waiverRequired: true,
      operatorSafetyRating: 4.7,
      ethicsRules: ['Expert-led operator only', 'Zero disturbance near shoebill nests'],
      imageUrl: IMG_SAVANNA,
    },
  ];
  const destinationImageMap = new Map(destinations.map((d) => [d.id, d.imageUrl]));
  const coreExperiences: Experience[] = rawCoreExperiences.map((exp) => ({
    ...exp,
    imageUrl:
      destinationImageMap.get(exp.destinationId) ||
      resolveExplorationScenery(exp.title, exp.category, exp.countryCode),
  }));

  // 20 Shop Products (Gear, Handmade Crafts, Packages, Photography Tours)
  const productSeeds: Array<[string, string, string, boolean, Country['code'], Product['category'], number, Currency, string]> = [
    ['maasai-beaded-camera-strap', 'Maasai Beaded Full-Grain Camera Strap', 'Kajiado Beadwork Guild', true, 'KE', 'Handmade Crafts', 680000, 'KES', 'Hand-stitched Kenyan vegetable-tanned leather with authentic Kajiado glass beadwork.'],
    ['kikoy-expedition-wrap', 'Lamu Handwoven Cotton Kikoy Wrap', 'Lamu Loom Collective', true, 'KE', 'Handmade Crafts', 290000, 'KES', 'Breathable sun & dust wrap woven on traditional wooden looms in Lamu.'],
    ['waxed-canvas-daypack', 'Rift Valley 24L Waxed Canvas Daypack', 'Nairobi Field Supply', true, 'KE', 'Safari Gear', 1450000, 'KES', 'Water-resistant cotton canvas pack sized for binoculars, mirrorless kit, and hydration.'],
    ['kisii-soapstone-rhino', 'Hand-Carved Kisii Olivewood & Soapstone Set', 'Tabaka Artisans Co-op', true, 'KE', 'Handmade Crafts', 450000, 'KES', 'Ethically carved wildlife figurines supporting 40 Tabaka artisan families.'],
    ['brass-field-compass', 'EastQuest Brass Expedition Compass', 'Nairobi Field Supply', true, 'KE', 'Safari Gear', 520000, 'KES', 'Liquid-damped sighting compass with degree bezel for golden-hour bearings.'],
    ['kilimanjaro-merino-layer', 'Kibo Alpine Merino Base Layer', 'Arusha Trek Outfitters', true, 'TZ', 'Safari Gear', 19500000, 'TZS', '240gsm breathable wool base layer tested on Barafu summit nights.'],
    ['zanzibar-spice-chest', 'Kizimbani Organic Spice & Tea Chest', 'Zanzibar Spice Guild', true, 'TZ', 'Handmade Crafts', 8200000, 'TZS', 'Whole cloves, cinnamon bark, cardamom, and Pemba lemongrass in carved cedar.'],
    ['barkcloth-field-journal', 'Buganda Barkcloth & Recycled Paper Journal', 'Kampala Craft House', true, 'UG', 'Handmade Crafts', 9500000, 'UGX', 'UNESCO-recognized Mutuba barkcloth bound with brass clasp for trail notes.'],
    ['gorilla-trek-gaiters', 'Bwindi Waterproof Mud & Nettle Gaiters', 'Kigezi Trail Gear', true, 'UG', 'Safari Gear', 16500000, 'UGX', 'Ripstop breathable gaiters built for steep montane rainforest undergrowth.'],
    ['kivu-bourbon-roast', 'Lake Kivu Single-Origin Whole Bean (500g)', 'Karongi Women Roasters', true, 'RW', 'Handmade Crafts', 2400000, 'RWF', 'Washed high-altitude Red Bourbon roasted weekly in Western Rwanda.'],
    ['imigongo-wall-panel', 'Eastern Rwanda Hand-Painted Imigongo Plaque', 'Nyakarambi Co-op', true, 'RW', 'Handmade Crafts', 5800000, 'RWF', 'Geometric monochrome relief craft made with natural mineral pigments.'],
    ['uv-safari-widebrim', 'Savanna Waxed Cotton Wide-Brim Hat', 'Nairobi Field Supply', true, 'KE', 'Safari Gear', 420000, 'KES', 'UPF 50+ breathable field hat with chin cord for open-top Land Cruiser drives.'],
    ['solar-powerbank-20k', 'Expedition Rugged Solar Powerbank 20,000mAh', 'Safari Tech EA', false, 'KE', 'Safari Gear', 890000, 'KES', 'Dustproof IP67 backup power for multi-day treks and GPS check-ins.'],
    ['binoculars-8x42', 'Savanna Dawn 8x42 ED Field Binoculars', 'Safari Tech EA', false, 'KE', 'Safari Gear', 3400000, 'KES', 'Nitrogen-purged low-light optics ideal for leopard spotting at dusk.'],
    ['mara-3day-package', 'Maasai Mara Migration 3-Day All-In Package', 'Mara Conservancies Trust', true, 'KE', 'Travel Packages', 8900000, 'KES', 'Includes 4x4 cruiser, conservancy fees, tented eco-camp, and Juma Ole Sankale.'],
    ['rift-4day-package', 'Great Rift 4-Lake Explorer Package', 'Rift Valley Guides', true, 'KE', 'Travel Packages', 6200000, 'KES', 'Guided circuit linking Menengai, Bogoria, Naivasha, and Hell’s Gate.'],
    ['serengeti-photo-tour', 'Serengeti Big Cats 5-Day Photo Expedition', 'Arusha Lens Collective', true, 'TZ', 'Photography Tours', 420000000, 'TZS', 'Custom pop-roof Land Cruiser with beanbag mounts & evening Lightroom critique.'],
    ['amboseli-photo-tour', 'Amboseli Kilimanjaro Dawn 3-Day Photo Tour', 'Nairobi Lens Collective', true, 'KE', 'Photography Tours', 7100000, 'KES', 'Timed around clear dawn windows for iconic tuskers under Kilimanjaro.'],
    ['bwindi-gorilla-package', 'Bwindi 3-Day Gorilla & Community Package', 'Kigezi Conservation Tours', true, 'UG', 'Travel Packages', 420000000, 'UGX', 'Includes UWA permit handling, eco-lodge, and Ruboni/Buhoma walk.'],
    ['burundi-coffee-craft', 'Kayanza Highland Specialty Coffee & Basket', 'Bujumbura Artisan Co-op', true, 'BI', 'Handmade Crafts', 4800, 'USD', 'Hand-woven agaseke peace basket paired with Kayanza washed coffee.'],
  ];

  const products: Product[] = productSeeds.map((p, idx) => ({
    id: `prod-${idx + 1}`,
    slug: p[0],
    title: p[1],
    vendorId: p[3] ? 'vendor-kibo' : `vendor-${(idx % 3) + 1}`,
    vendorName: p[2],
    madeInEastAfrica: p[3],
    countryCode: p[4],
    category: p[5],
    priceMinor: p[6],
    currency: p[7],
    shippingZones: ['Kenya', 'Tanzania', 'Uganda', 'Rwanda', 'Burundi', 'International Air'],
    stock: 14 + (idx % 12),
    rating: Number((4.6 + (idx % 4) * 0.1).toFixed(1)),
    description: p[8],
    imageUrl:
      p[5] === 'Photography Tours'
        ? IMG_ADV_BALLOON
        : p[5] === 'Travel Packages'
        ? p[0].includes('bwindi')
          ? IMG_ADV_GORILLA
          : p[0].includes('rift')
          ? IMG_ADV_CANYON
          : IMG_KILI
        : IMG_CRAFT,
  }));

  // 12 Species (including sensitive Rhino & Pangolin)
  const species: Species[] = [
    { id: 'sp-wildebeest', commonName: 'Blue Wildebeest', scientificName: 'Connochaetes taurinus', swahiliName: 'Nyumbu', conservationStatus: 'Least Concern', isSensitive: false, habitat: 'Open Savanna & Migration Corridors', regions: ['Maasai Mara', 'Serengeti', 'Ngorongoro'], funFact: 'Over 1.5 million wildebeest move in a continuous clockwise circuit guided by rain clouds.', ethicsDistanceMeters: 30 },
    { id: 'sp-lion', commonName: 'African Lion', scientificName: 'Panthera leo', swahiliName: 'Simba', conservationStatus: 'Vulnerable', isSensitive: false, habitat: 'Acacia Savanna & Woodlands', regions: ['Maasai Mara', 'Serengeti', 'Ruaha', 'Kidepo'], funFact: 'A lion’s roar can carry up to 8 kilometers across still morning grasslands.', ethicsDistanceMeters: 25 },
    { id: 'sp-leopard', commonName: 'African Leopard', scientificName: 'Panthera pardus pardus', swahiliName: 'Chui', conservationStatus: 'Vulnerable', isSensitive: false, habitat: 'Riverine Fig & Acacia Forests', regions: ['Samburu', 'Maasai Mara', 'Serengeti', 'Queen Elizabeth'], funFact: 'Leopards hoist prey heavier than themselves 6 meters up into fever trees.', ethicsDistanceMeters: 25 },
    { id: 'sp-elephant', commonName: 'African Savanna Elephant', scientificName: 'Loxodonta africana', swahiliName: 'Tembo / Ndovu', conservationStatus: 'Endangered', isSensitive: false, habitat: 'Wetlands, Savanna & Montane Forests', regions: ['Amboseli', 'Tarangire', 'Tsavo', 'Murchison Falls'], funFact: 'Elephants communicate across kilometers using sub-audible seismic rumbles through their feet.', ethicsDistanceMeters: 30 },
    { id: 'sp-buffalo', commonName: 'Cape Buffalo', scientificName: 'Syncerus caffer', swahiliName: 'Nyati / Mbogo', conservationStatus: 'Least Concern', isSensitive: false, habitat: 'Grasslands & Floodplains', regions: ['Ngorongoro', 'Kidepo', 'Akagera', 'Maasai Mara'], funFact: 'Herds collectively defend calves and vote on travel direction by standing and facing the chosen bearing.', ethicsDistanceMeters: 30 },
    { id: 'sp-rhino', commonName: 'Eastern Black Rhinoceros', scientificName: 'Diceros bicornis michaeli', swahiliName: 'Kifaru', conservationStatus: 'Critically Endangered', isSensitive: true, habitat: 'Dense Bush & Conservancy Sanctuaries', regions: ['Protected Conservancies (Location Masked)'], funFact: 'Black rhinos use a prehensile pointed lip to browse acacia shoots — public coordinates are strictly blurred.', ethicsDistanceMeters: 50 },
    { id: 'sp-pangolin', commonName: 'Giant Ground Pangolin', scientificName: 'Smutsia gigantea', swahiliName: 'Kakakuona', conservationStatus: 'Endangered', isSensitive: true, habitat: 'Forest Margins & Termite Savanna', regions: ['Protected Forests (Location Masked)'], funFact: 'The only mammals covered in keratin scales; sightings are delayed 48h and grid-blurred for anti-poaching safety.', ethicsDistanceMeters: 40 },
    { id: 'sp-gorilla', commonName: 'Mountain Gorilla', scientificName: 'Gorilla beringei beringei', swahiliName: 'Sokwe wa Mlimani', conservationStatus: 'Endangered', isSensitive: false, habitat: 'Montane Bamboo & Cloud Forest', regions: ['Bwindi', 'Mgahinga', 'Volcanoes NP'], funFact: 'Every mountain gorilla has a unique nose print just like human fingerprints.', ethicsDistanceMeters: 10 },
    { id: 'sp-shoebill', commonName: 'Shoebill Stork', scientificName: 'Balaeniceps rex', swahiliName: 'Korongo Mdomo-kiatu', conservationStatus: 'Vulnerable', isSensitive: false, habitat: 'Papyrus Swamps & Nile Wetlands', regions: ['Murchison Delta', 'The Sudd', 'Akagera'], funFact: 'Stands motionless for hours waiting to ambush lungfish in papyrus channels.', ethicsDistanceMeters: 35 },
    { id: 'sp-cheetah', commonName: 'East African Cheetah', scientificName: 'Acinonyx jubatus', swahiliName: 'Duma', conservationStatus: 'Vulnerable', isSensitive: false, habitat: 'Short Grass Plains', regions: ['Serengeti', 'Maasai Mara', 'Ruaha'], funFact: 'Cheetahs rely on open daytime sightlines and are highly sensitive to vehicle crowding.', ethicsDistanceMeters: 35 },
    { id: 'sp-zebra', commonName: 'Grevy’s Zebra', scientificName: 'Equus grevyi', swahiliName: 'Punda Milia wa Grevy', conservationStatus: 'Endangered', isSensitive: false, habitat: 'Arid Northern Scrub', regions: ['Samburu', 'Laikipia'], funFact: 'Tallest wild equid with narrow pinstripe patterns and large rounded ears.', ethicsDistanceMeters: 25 },
    { id: 'sp-kob', commonName: 'White-Eared Kob', scientificName: 'Kobus kob leucotis', swahiliName: 'Pongo', conservationStatus: 'Least Concern', isSensitive: false, habitat: 'Eastern Floodplain Savanna', regions: ['Boma–Badingilo (South Sudan)'], funFact: 'Forms the heart of the 6-million-animal Boma-Badingilo aerial migration.', ethicsDistanceMeters: 40 },
  ];

  // 150 Sighting Reports (including sensitive species auto-blurred + 48h delayed!)
  const herdAreas: Array<{ area: string; countryCode: Country['code']; lat: number; lng: number }> = [
    { area: 'Mara River — Crossing Point 4 (Lookout Hill)', countryCode: 'KE', lat: -1.531, lng: 35.025 },
    { area: 'Talek River Bend', countryCode: 'KE', lat: -1.442, lng: 35.192 },
    { area: 'Kogatende Northern Serengeti', countryCode: 'TZ', lat: -1.651, lng: 34.862 },
    { area: 'Lamai Wedge Crossing', countryCode: 'TZ', lat: -1.590, lng: 34.781 },
    { area: 'Seronera Central Plains', countryCode: 'TZ', lat: -2.435, lng: 34.828 },
    { area: 'Ndutu Southern Calving Grasslands', countryCode: 'TZ', lat: -3.005, lng: 35.012 },
    { area: 'Amboseli Observation Swamp', countryCode: 'KE', lat: -2.652, lng: 37.260 },
    { area: 'Samburu Ewaso Riverine', countryCode: 'KE', lat: 0.569, lng: 37.534 },
    { area: 'Bwindi Buhoma Ridge', countryCode: 'UG', lat: -1.047, lng: 29.622 },
    { area: 'Badingilo Savanna (South Sudan)', countryCode: 'SS', lat: 5.500, lng: 32.500 },
  ];

  const sightings: SightingReport[] = Array.from({ length: 150 }, (_, idx) => {
    const sp = species[idx % species.length];
    const zone = herdAreas[idx % herdAreas.length];
    const jitterLat = ((idx % 7) - 3) * 0.012;
    const jitterLng = ((idx % 5) - 2) * 0.014;
    const exactLat = Number((zone.lat + jitterLat).toFixed(4));
    const exactLng = Number((zone.lng + jitterLng).toFixed(4));
    const blurred = sp.isSensitive ? blurCoordinates(exactLat, exactLng) : { publicLat: exactLat, publicLng: exactLng };
    const minsOld = 8 + idx * 37;
    const reportedAt = minsAgo(minsOld);
    // Sensitive species delayed 48h publicly; older ones (>48h = 2880m) are visible blurred, recent ones held back until +48h
    const publicVisibleAt = sp.isSensitive
      ? new Date(new Date(reportedAt).getTime() + 48 * 3_600_000).toISOString()
      : reportedAt;

    const reporterType: SightingReport['reporterType'] = idx % 3 === 0 ? 'GUIDE' : idx % 7 === 0 ? 'RANGER' : 'TRAVELER';
    return {
      id: `sight-${idx + 1}`,
      speciesId: sp.id,
      speciesName: sp.commonName,
      category: sp.isSensitive
        ? 'Sensitive'
        : sp.id === 'sp-wildebeest' || sp.id === 'sp-kob'
        ? 'Migration Herd'
        : sp.id === 'sp-lion' || sp.id === 'sp-leopard' || sp.id === 'sp-cheetah'
        ? 'Big Cat'
        : sp.id === 'sp-gorilla'
        ? 'Primate'
        : sp.id === 'sp-shoebill'
        ? 'Bird'
        : 'Mammal',
      area: sp.isSensitive ? `${zone.countryCode} Protected Zone (Blurred)` : zone.area,
      countryCode: zone.countryCode,
      lat: exactLat,
      lng: exactLng,
      publicLat: blurred.publicLat,
      publicLng: blurred.publicLng,
      isSensitiveSpecies: sp.isSensitive,
      publicVisibleAt,
      reportedAt,
      reporterId: reporterType === 'GUIDE' ? 'user-juma' : 'user-amani',
      reporterName: reporterType === 'GUIDE' ? 'Juma Ole Sankale (Guide)' : reporterType === 'RANGER' ? 'Conservancy Ranger Unit' : 'Field Explorer',
      reporterType,
      reporterReputation: reporterType === 'TRAVELER' ? 78 : 96,
      confidenceScore: Math.min(98, 66 + (idx % 31)),
      notes: sp.id === 'sp-wildebeest'
        ? `Large column (~${1200 + (idx % 8) * 450} wildebeest & zebra) massing along riverbank grass.`
        : `Observed calmly from ${sp.ethicsDistanceMeters}m+ ethical distance in soft light.`,
      photoUrl: idx % 4 === 0 ? IMG_SAVANNA : undefined,
      upvotes: 4 + (idx % 28),
      upvoterIds: [],
      moderationStatus: idx === 148 || idx === 149 ? 'PENDING' : 'APPROVED',
      herdCountEstimate: sp.id === 'sp-wildebeest' ? 1400 + (idx % 9) * 350 : undefined,
    };
  });

  // 12 Animated Matchmaking Quiz Questions
  const quizQuestions: QuizQuestion[] = [
    {
      id: 'q1',
      order: 1,
      prompt: 'Your ideal 06:00 East African morning begins with…',
      options: [
        { id: 'q1-a', label: 'A Land Cruiser rolling across misty savanna grass', weights: { 'Safari Explorer': 3, 'Wildlife Photographer': 2 } },
        { id: 'q1-b', label: 'Lacing boots above the clouds toward a summit ridge', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q1-c', label: 'Sharing roasted coffee or chai with village elders', weights: { 'Culture Hunter': 3 } },
        { id: 'q1-d', label: 'Rigging paddles or sails before the wind picks up', weights: { 'Water Adventurer': 3 } },
      ],
    },
    {
      id: 'q2',
      order: 2,
      prompt: 'Which object lives permanently in your daypack?',
      options: [
        { id: 'q2-a', label: '70–200mm telephoto lens and beanbag mount', weights: { 'Wildlife Photographer': 3 } },
        { id: 'q2-b', label: 'Topographic trail map and altitude layers', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q2-c', label: 'A clothbound journal for names, recipes & Swahili phrases', weights: { 'Culture Hunter': 3 } },
        { id: 'q2-d', label: 'Dry-bag and waterproof reef sandals', weights: { 'Water Adventurer': 3 } },
      ],
    },
    {
      id: 'q3',
      order: 3,
      prompt: 'When you spot a leopard resting in a sausage tree, you…',
      options: [
        { id: 'q3-a', label: 'Wait patiently 45 minutes for golden rim-light', weights: { 'Wildlife Photographer': 3, 'Safari Explorer': 1 } },
        { id: 'q3-b', label: 'Ask your guide about territory calls & prey ecology', weights: { 'Safari Explorer': 3 } },
        { id: 'q3-c', label: 'Note its local Maa or Swahili name and folklore', weights: { 'Culture Hunter': 2, 'Safari Explorer': 1 } },
        { id: 'q3-d', label: 'Track how far the river crossing lies beyond it', weights: { 'Water Adventurer': 2, 'Mountain Conqueror': 1 } },
      ],
    },
    {
      id: 'q4',
      order: 4,
      prompt: 'Pick your signature physical challenge:',
      options: [
        { id: 'q4-a', label: 'Summit Kilimanjaro or Point Lenana at dawn', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q4-b', label: 'Run Class V Nile rapids at Jinja', weights: { 'Water Adventurer': 3 } },
        { id: 'q4-c', label: 'Trek steep muddy Bwindi trails for gorillas', weights: { 'Safari Explorer': 2, 'Wildlife Photographer': 2 } },
        { id: 'q4-d', label: 'Cycle 40km between Rift Valley farms & markets', weights: { 'Culture Hunter': 2, 'Mountain Conqueror': 1 } },
      ],
    },
    {
      id: 'q5',
      order: 5,
      prompt: 'How do you feel about crowds at famous landmarks?',
      options: [
        { id: 'q5-a', label: 'Take me straight to remote, 90+ off-beaten-path parks', weights: { 'Mountain Conqueror': 2, 'Safari Explorer': 2 } },
        { id: 'q5-b', label: 'I want quiet community villages nobody tours', weights: { 'Culture Hunter': 3 } },
        { id: 'q5-c', label: 'Empty river bends or islands give the cleanest shots', weights: { 'Wildlife Photographer': 3, 'Water Adventurer': 1 } },
        { id: 'q5-d', label: 'I go wherever the crossing or swell is strongest', weights: { 'Water Adventurer': 2, 'Safari Explorer': 2 } },
      ],
    },
    {
      id: 'q6',
      order: 6,
      prompt: 'Choose your dream dinner under East African skies:',
      options: [
        { id: 'q6-a', label: 'Swahili coconut fish aboard a moored Lamu dhow', weights: { 'Water Adventurer': 3, 'Culture Hunter': 1 } },
        { id: 'q6-b', label: 'Clay-pot stew cooked with Bakonzo hosts in Ruboni', weights: { 'Culture Hunter': 3 } },
        { id: 'q6-c', label: 'Hot soup at 4,600m Shipton’s Camp before summit push', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q6-d', label: 'Bush lantern supper listening to distant lions', weights: { 'Safari Explorer': 3, 'Wildlife Photographer': 1 } },
      ],
    },
    {
      id: 'q7',
      order: 7,
      prompt: 'What matters most when choosing a Local Hero Guide?',
      options: [
        { id: 'q7-a', label: 'Vehicle positioning for backlight and eye-level framing', weights: { 'Wildlife Photographer': 3 } },
        { id: 'q7-b', label: 'High-altitude medical training & rescue cert', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q7-c', label: 'Deep community trust & local language fluency', weights: { 'Culture Hunter': 3 } },
        { id: 'q7-d', label: 'Swiftwater or dhow navigation mastery', weights: { 'Water Adventurer': 3 } },
      ],
    },
    {
      id: 'q8',
      order: 8,
      prompt: 'Which soundscape gives you instant chills?',
      options: [
        { id: 'q8-a', label: '100,000 hooves thundering toward the Mara River', weights: { 'Safari Explorer': 3, 'Wildlife Photographer': 2 } },
        { id: 'q8-b', label: 'Wind whipping across glacial volcanic scree', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q8-c', label: 'Taarab lutes & wooden dhow rigging in Stone Town', weights: { 'Culture Hunter': 3 } },
        { id: 'q8-d', label: 'White-water roaring through Murchison’s cleft', weights: { 'Water Adventurer': 3 } },
      ],
    },
    {
      id: 'q9',
      order: 9,
      prompt: 'Your ideal trip pacing is…',
      options: [
        { id: 'q9-a', label: 'Slow and patient — 3 days in one rich ecosystem', weights: { 'Wildlife Photographer': 3, 'Safari Explorer': 1 } },
        { id: 'q9-b', label: 'Progressive multi-day ascent with summit goal', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q9-c', label: 'Homestays, craft workshops & market mornings', weights: { 'Culture Hunter': 3 } },
        { id: 'q9-d', label: 'High-adrenaline rivers, lakes & coastal winds', weights: { 'Water Adventurer': 3 } },
      ],
    },
    {
      id: 'q10',
      order: 10,
      prompt: 'How do you preserve memories of a journey?',
      options: [
        { id: 'q10-a', label: 'Curated RAW photo essays & golden-hour notes', weights: { 'Wildlife Photographer': 3 } },
        { id: 'q10-b', label: 'Elevation profiles & summit stamps in my passport', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q10-c', label: 'Handmade beadwork, spices & lifelong friend contacts', weights: { 'Culture Hunter': 3 } },
        { id: 'q10-d', label: 'Species life-list & park conservation check-ins', weights: { 'Safari Explorer': 3 } },
      ],
    },
    {
      id: 'q11',
      order: 11,
      prompt: 'Pick one bucket-list EastQuest stamp to unlock first:',
      options: [
        { id: 'q11-a', label: 'Ethical Big Five Guardian', weights: { 'Safari Explorer': 3, 'Wildlife Photographer': 2 } },
        { id: 'q11-b', label: 'Uhuru Peak 5,895m', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q11-c', label: 'Hadzabe & Maasai Living Heritage', weights: { 'Culture Hunter': 3 } },
        { id: 'q11-d', label: 'Source of the White Nile', weights: { 'Water Adventurer': 3 } },
      ],
    },
    {
      id: 'q12',
      order: 12,
      prompt: 'Which conservation rule do you champion most?',
      options: [
        { id: 'q12-a', label: 'Blurring rhino/pangolin coordinates & zero baiting', weights: { 'Wildlife Photographer': 2, 'Safari Explorer': 3 } },
        { id: 'q12-b', label: 'Fair porter wages & pack-in pack-out alpine trails', weights: { 'Mountain Conqueror': 3 } },
        { id: 'q12-c', label: '85%+ revenue flowing directly to host communities', weights: { 'Culture Hunter': 3 } },
        { id: 'q12-d', label: 'Clean freshwater sheds & coral-safe dhow moorings', weights: { 'Water Adventurer': 3 } },
      ],
    },
  ];

  // Rewards
  const rewards: Reward[] = [
    { id: 'rew-1', title: '10% Off Any Local Hero Guide Deposit', partner: 'EastQuest Guides Guild', requiredLevel: 'Pathfinder', xpCost: 250, discountText: '10% OFF', description: 'Applies to any verified Kenyan, Tanzanian, Ugandan, or Rwandan guide booking.' },
    { id: 'rew-2', title: 'Complimentary Lamu Sunset Dhow Upgrade', partner: 'Shela Dhow Collective', requiredLevel: 'Pathfinder', xpCost: 400, discountText: 'FREE UPGRADE', description: 'Private Swahili spice tea & dhow deck upgrade in Lamu Archipelago.' },
    { id: 'rew-3', title: '15% Off Made-in-East-Africa Gear', partner: 'Nairobi Field Supply', requiredLevel: 'Adventurer', xpCost: 600, discountText: '15% OFF', description: 'Valid on waxed canvas packs, beaded straps, and kikoys in the Shop.' },
    { id: 'rew-4', title: 'KWS / UWA Conservation Park Fee Voucher', partner: 'Conservation Alliance EA', requiredLevel: 'Legend of East Africa', xpCost: 1200, discountText: '$75 CREDIT', description: 'Direct park conservation entry voucher toward your next expedition.' },
  ];

  // Users (Traveler Amani + other roles for full end-to-end testing)
  const users: User[] = [
    {
      id: 'user-amani',
      email: 'amani@eastquest.africa',
      name: 'Amani Omondi',
      handle: 'amani_wanders',
      role: 'TRAVELER',
      country: 'Kenya',
      avatarUrl: IMG_GUIDE,
      preferredCurrency: 'KES',
      preferredLanguage: 'en',
      liteMode: false,
      archetype: {
        primary: 'Safari Explorer',
        secondary: 'Wildlife Photographer',
        breakdown: {
          'Safari Explorer': 38,
          'Wildlife Photographer': 27,
          'Mountain Conqueror': 16,
          'Culture Hunter': 11,
          'Water Adventurer': 8,
        },
        completedAt: daysAgo(12),
      },
      friends: ['user-elena', 'user-kofi'],
      following: ['guide-juma', 'user-elena'],
      savedDestinationIds: ['dest-mara', 'dest-menengai', 'dest-lamu', 'dest-sipi'],
      savedItineraryIds: [],
      lifeListSpeciesIds: ['sp-lion', 'sp-elephant', 'sp-wildebeest', 'sp-gorilla'],
      createdAt: daysAgo(65),
    },
    {
      id: 'user-juma',
      email: 'juma@eastquest.africa',
      name: 'Juma Ole Sankale',
      handle: 'juma_mara',
      role: 'GUIDE',
      country: 'Kenya',
      avatarUrl: IMG_GUIDE,
      preferredCurrency: 'KES',
      preferredLanguage: 'en',
      liteMode: false,
      friends: ['user-amani'],
      following: [],
      savedDestinationIds: ['dest-mara'],
      savedItineraryIds: [],
      lifeListSpeciesIds: ['sp-lion', 'sp-leopard', 'sp-rhino'],
      createdAt: daysAgo(240),
    },
    {
      id: 'user-kibo',
      email: 'crafts@kibogear.africa',
      name: 'Neema Kamau (Kibo & Craft Vendor)',
      handle: 'kibo_artisan',
      role: 'VENDOR',
      country: 'Kenya',
      avatarUrl: IMG_CRAFT,
      preferredCurrency: 'KES',
      preferredLanguage: 'en',
      liteMode: false,
      friends: [],
      following: [],
      savedDestinationIds: [],
      savedItineraryIds: [],
      lifeListSpeciesIds: [],
      createdAt: daysAgo(200),
    },
    {
      id: 'user-host',
      email: 'shela@community.africa',
      name: 'Fatma Ali (Shela Community Host)',
      handle: 'shela_collective',
      role: 'COMMUNITY_HOST',
      country: 'Kenya',
      avatarUrl: IMG_CRAFT,
      preferredCurrency: 'KES',
      preferredLanguage: 'sw',
      liteMode: false,
      friends: [],
      following: [],
      savedDestinationIds: ['dest-lamu'],
      savedItineraryIds: [],
      lifeListSpeciesIds: [],
      createdAt: daysAgo(190),
    },
    {
      id: 'user-admin',
      email: 'steward@eastquest.africa',
      name: 'Dr. Wanjiru Mwangi (Admin)',
      handle: 'eq_steward',
      role: 'ADMIN',
      country: 'Kenya',
      avatarUrl: IMG_GUIDE,
      preferredCurrency: 'USD',
      preferredLanguage: 'en',
      liteMode: false,
      friends: [],
      following: [],
      savedDestinationIds: [],
      savedItineraryIds: [],
      lifeListSpeciesIds: [],
      createdAt: daysAgo(300),
    },
    {
      id: 'user-elena',
      email: 'elena@example.com',
      name: 'Elena Rostova',
      handle: 'elena_peaks',
      role: 'TRAVELER',
      country: 'Rwanda',
      avatarUrl: IMG_KILI,
      preferredCurrency: 'USD',
      preferredLanguage: 'fr',
      liteMode: false,
      friends: ['user-amani'],
      following: ['user-amani'],
      savedDestinationIds: ['dest-kili', 'dest-virunga'],
      savedItineraryIds: [],
      lifeListSpeciesIds: ['sp-gorilla', 'sp-lion'],
      createdAt: daysAgo(140),
    },
    {
      id: 'user-kofi',
      email: 'kofi@example.com',
      name: 'Kofi Mensah',
      handle: 'kofi_lens',
      role: 'TRAVELER',
      country: 'Tanzania',
      avatarUrl: IMG_SAVANNA,
      preferredCurrency: 'TZS',
      preferredLanguage: 'en',
      liteMode: false,
      friends: ['user-amani'],
      following: ['user-amani'],
      savedDestinationIds: ['dest-serengeti', 'dest-kitulo'],
      savedItineraryIds: [],
      lifeListSpeciesIds: ['sp-lion', 'sp-leopard', 'sp-elephant', 'sp-buffalo'],
      createdAt: daysAgo(120),
    },
  ];

  // Amani's half-filled passport (12 verified stamps, 1,735 XP = Pathfinder, close to Adventurer 2,000!)
  const amaniStampDefs: Array<{ stampId: string; method: UserStamp['method']; meta: string; days: number }> = [
    { stampId: 'stamp-big5-lion', method: 'GUIDE_QR', meta: 'Verified by Juma Ole Sankale at Talek Gate', days: 42 },
    { stampId: 'stamp-big5-elephant', method: 'EXIF_PHOTO', meta: 'EXIF GPS -2.651, 37.262 matched Amboseli', days: 38 },
    { stampId: 'stamp-equator-ke', method: 'GEOFENCE', meta: 'GPS within 120m of Nanyuki Equator Line', days: 34 },
    { stampId: 'stamp-hells-gate', method: 'GEOFENCE', meta: 'GPS within 480m of Fischer’s Tower', days: 29 },
    { stampId: 'stamp-menengai', method: 'EXIF_PHOTO', meta: 'EXIF GPS -0.201, 36.071 matched Menengai Rim', days: 25 },
    { stampId: 'stamp-naivasha', method: 'BOOKING', meta: 'Completed Booking #EQ-B102', days: 24 },
    { stampId: 'stamp-lamu-dhow', method: 'BOOKING', meta: 'Completed Dhow Sail with Hassan Bakari', days: 18 },
    { stampId: 'stamp-maasai-culture', method: 'GUIDE_QR', meta: 'Community Host QR verified at Naboisho', days: 14 },
    { stampId: 'stamp-zanzibar', method: 'GEOFENCE', meta: 'GPS within 310m of Stone Town Forodhani', days: 10 },
    { stampId: 'stamp-jinja-nile', method: 'EXIF_PHOTO', meta: 'EXIF GPS 0.425, 33.203 matched Jinja Source', days: 6 },
    { stampId: 'stamp-equator-ug', method: 'GEOFENCE', meta: 'GPS within 90m of Kayabwe Monument', days: 5 },
    { stampId: 'stamp-fort-jesus', method: 'GEOFENCE', meta: 'GPS within 180m of Fort Jesus Bastion', days: 2 },
  ];

  const userStamps: UserStamp[] = [
    ...amaniStampDefs.map((s, idx) => ({
      id: `us-amani-${idx + 1}`,
      userId: 'user-amani',
      stampId: s.stampId,
      method: s.method,
      verifiedAt: daysAgo(s.days),
      verificationMeta: s.meta,
    })),
    // Elena (Legend-tier competitor on leaderboard)
    ...stamps.slice(0, 28).map((s, idx) => ({
      id: `us-elena-${idx + 1}`,
      userId: 'user-elena',
      stampId: s.id,
      method: 'GUIDE_QR' as const,
      verifiedAt: daysAgo(idx + 3),
      verificationMeta: 'Verified expedition stamp',
    })),
    // Kofi (Adventurer-tier competitor)
    ...stamps.slice(2, 18).map((s, idx) => ({
      id: `us-kofi-${idx + 1}`,
      userId: 'user-kofi',
      stampId: s.id,
      method: 'GEOFENCE' as const,
      verifiedAt: daysAgo(idx + 2),
      verificationMeta: 'Geofenced check-in',
    })),
  ];

  const xpEvents: XpEvent[] = [
    ...amaniStampDefs.map((s, idx) => {
      const st = stamps.find((x) => x.id === s.stampId)!;
      return {
        id: `xp-amani-${idx + 1}`,
        userId: 'user-amani',
        sourceType: 'STAMP' as const,
        sourceId: st.id,
        amount: st.xpValue,
        description: `Verified stamp: ${st.title} (${s.method})`,
        createdAt: daysAgo(s.days),
      };
    }),
    {
      id: 'xp-amani-quiz',
      userId: 'user-amani',
      sourceType: 'QUIZ',
      sourceId: 'quiz-1',
      amount: 100,
      description: 'Completed Explorer Matchmaking Quiz (Safari Explorer)',
      createdAt: daysAgo(12),
    },
    {
      id: 'xp-elena-1',
      userId: 'user-elena',
      sourceType: 'CHALLENGE',
      sourceId: 'chal-peaks',
      amount: 6420,
      description: 'Completed East Africa Peaks & 28 verified stamps',
      createdAt: daysAgo(4),
    },
    {
      id: 'xp-kofi-1',
      userId: 'user-kofi',
      sourceType: 'CHALLENGE',
      sourceId: 'chal-big5',
      amount: 2890,
      description: 'Completed Ethical Big Five & 16 verified stamps',
      createdAt: daysAgo(3),
    },
  ];

  const computePassport = (userId: string, num: string, issuedDays: number): Passport => {
    const xp = xpEvents.filter((e) => e.userId === userId).reduce((acc, e) => acc + e.amount, 0);
    const lvl = computeLevelFromXp(xp);
    const uStamps = userStamps.filter((us) => us.userId === userId);
    const countriesSet = new Set(
      uStamps.map((us) => stamps.find((s) => s.id === us.stampId)?.countryCode).filter(Boolean) as string[]
    );
    return {
      id: `pass-${userId}`,
      userId,
      passportNumber: num,
      issuedAt: daysAgo(issuedDays),
      xp,
      level: lvl.level,
      nextLevelXp: lvl.nextLevelXp,
      verifiedCountries: Array.from(countriesSet),
      stampsCount: uStamps.length,
    };
  };

  const passports: Passport[] = [
    computePassport('user-amani', 'EQ-KE-004821', 65),
    computePassport('user-elena', 'EQ-RW-001104', 140),
    computePassport('user-kofi', 'EQ-TZ-002917', 120),
    computePassport('user-juma', 'EQ-KE-000102', 240),
  ];

  const bookings: Booking[] = [
    {
      id: 'book-101',
      userId: 'user-amani',
      experienceId: 'exp-lamu-dhow',
      guideId: 'guide-11',
      startDate: daysAgo(19).slice(0, 10),
      guests: 2,
      totalMinor: 4800000,
      depositMinor: 1440000,
      balanceMinor: 3360000,
      platformCommissionMinor: 576000,
      currency: 'KES',
      status: 'COMPLETED',
      waiverSigned: true,
      cancellationPolicy: 'Free cancellation up to 7 days prior; 50% refund 3–6 days prior.',
      createdAt: daysAgo(25),
    },
  ];

  const payments: Payment[] = [
    {
      id: 'pay-101',
      reference: 'MPESA-DEMO-94821',
      userId: 'user-amani',
      bookingId: 'book-101',
      method: 'MPESA_DARAJA',
      amountMinor: 1440000,
      currency: 'KES',
      status: 'CONFIRMED',
      phoneNumber: '+254712345678',
      providerMode: 'DEMO',
      idempotencyKey: 'seed-pay-101',
      createdAt: daysAgo(25),
      confirmedAt: daysAgo(25),
    },
  ];

  const payouts: Payout[] = [
    {
      id: 'payout-1',
      recipientId: 'guide-juma',
      recipientRole: 'GUIDE',
      amountMinor: 4200000,
      currency: 'KES',
      status: 'PAID',
      requestedAt: daysAgo(8),
    },
  ];

  const reviews: Review[] = [
    {
      id: 'rev-1',
      bookingId: 'book-101',
      userId: 'user-amani',
      userName: 'Amani Omondi',
      guideId: 'guide-11',
      experienceId: 'exp-lamu-dhow',
      rating: 5,
      comment: 'Hassan sailed us silently into Manda Bay at sunset and his family’s coconut biryani was unforgettable.',
      verifiedBooking: true,
      createdAt: daysAgo(17),
    },
  ];

  const posts: SocialPost[] = [
    {
      id: 'post-1',
      userId: 'user-amani',
      userName: 'Amani Omondi',
      userHandle: 'amani_wanders',
      type: 'JOURNAL',
      title: 'Dawn on Menengai Caldera Rim',
      body: 'Left Nakuru at 05:15 with warm Kenyan chai. Mist clung to the 12km caldera bowl while crowned eagles circled below us — not another soul on the trail.',
      countryCode: 'KE',
      destinationName: 'Menengai Crater Rim',
      imageUrl: IMG_ADV_CANYON,
      likes: 34,
      likedBy: ['user-elena', 'user-kofi'],
      comments: [
        { id: 'c-1', userId: 'user-elena', userName: 'Elena Rostova', text: 'Menengai’s morning fog is pure magic! Did you bike the eastern singletrack?', createdAt: daysAgo(4) },
      ],
      flagged: false,
      createdAt: daysAgo(5),
    },
    {
      id: 'post-2',
      userId: 'user-kofi',
      userName: 'Kofi Mensah',
      userHandle: 'kofi_lens',
      type: 'SPOTTED',
      title: 'Matriarch Leading 34 Elephants Across Amboseli Marsh',
      body: 'Patience paid off at 06:35 when Kilimanjaro cleared above the palms. Stayed 40m back with engines off.',
      countryCode: 'KE',
      destinationName: 'Amboseli National Park',
      imageUrl: IMG_ADV_BALLOON,
      likes: 61,
      likedBy: ['user-amani'],
      comments: [],
      flagged: false,
      createdAt: daysAgo(2),
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'aud-1',
      actorId: 'user-admin',
      action: 'APPROVE_EXPERT_EXPEDITION',
      targetType: 'Experience',
      targetId: 'exp-ss-boma',
      details: 'Verified satellite safety & operator credentials for South Sudan Boma-Badingilo corridor.',
      createdAt: daysAgo(10),
    },
  ];

  return {
    countries,
    destinations,
    stamps,
    challenges,
    guides,
    experiences: coreExperiences,
    products,
    species,
    sightings,
    quizQuestions,
    rewards,
    users,
    passports,
    userStamps,
    xpEvents,
    bookings,
    payments,
    payouts,
    reviews,
    orders: [],
    coupons: [],
    posts,
    auditLogs,
    savedItineraries: [],
    lifeListEntries: [
      { id: 'll-1', userId: 'user-amani', speciesId: 'sp-lion', addedAt: daysAgo(40) },
      { id: 'll-2', userId: 'user-amani', speciesId: 'sp-elephant', addedAt: daysAgo(35) },
      { id: 'll-3', userId: 'user-amani', speciesId: 'sp-wildebeest', addedAt: daysAgo(20) },
    ],
    usedIdempotencyKeys: ['seed-pay-101'],
  };
}
