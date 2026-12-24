import type { LocalizedText } from '../types/index.ts';

export type ZionMapZoneId = 'canyon' | 'parkwide' | 'kolob';

export type ZionMapRegionId =
  | 'zion-canyon'
  | 'east-rim'
  | 'kolob-canyons'
  | 'kolob-terrace'
  | 'southwest-desert';

export type ZionTrailDifficulty = 'easy' | 'moderate' | 'strenuous';

export type ZionTrailStatus = 'open' | 'seasonal-caution' | 'closed';

export type ZionBrochureGroupId =
  | 'brochure-easy'
  | 'brochure-moderate'
  | 'brochure-strenuous'
  | 'brochure-kolob'
  | 'extended-nps';

export type ZionShuttleLineId = 'canyon' | 'springdale' | 'lodging';

export type ZionStopFacilityId =
  | 'restrooms'
  | 'water'
  | 'dining'
  | 'lodging'
  | 'picnic'
  | 'campground'
  | 'pets-at-parus'
  | 'biking'
  | 'clinic';

export interface ZionMapZoneMeta {
  readonly id: ZionMapZoneId;
  readonly label: LocalizedText;
  readonly shortLabel: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly viewBoxWidth: number;
  readonly viewBoxHeight: number;
}

export interface ZionMapRegionMeta {
  readonly id: ZionMapRegionId;
  readonly primaryZone: ZionMapZoneId;
  readonly title: LocalizedText;
  readonly shortLabel: LocalizedText;
  readonly summary: LocalizedText;
}

export interface ZionBrochureGroupMeta {
  readonly id: ZionBrochureGroupId;
  readonly label: LocalizedText;
}

export interface ZionMapPoint {
  readonly x: number;
  readonly y: number;
  readonly labelSide?: 'left' | 'right';
}

export interface ZionShuttleStopRecord {
  readonly id: string;
  readonly line: ZionShuttleLineId;
  readonly stopCode: string;
  readonly name: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly distanceFromVisitorCenter: LocalizedText;
  readonly downCanyonOnly: boolean;
  readonly flagStop: boolean;
  readonly adjacentToFamilyHotels?: boolean;
  readonly isFamilyHotelAnchor?: boolean;
  readonly facilities: readonly ZionStopFacilityId[];
  readonly boardingNote: LocalizedText;
  readonly winterNote: LocalizedText;
  readonly trailIds: readonly string[];
  readonly placeId?: string;
  readonly googleMapsUrl: string;
  readonly mapCoords: Partial<Record<ZionMapZoneId, ZionMapPoint>>;
}

export interface ZionTrailSvgGeometry {
  readonly points: string;
  readonly labelX: number;
  readonly labelY: number;
  readonly labelAlign?: 'start' | 'middle' | 'end';
  readonly shortMapLabel: string;
  readonly focusX: number;
  readonly focusY: number;
}

export interface ZionTrailRecord {
  readonly id: string;
  readonly name: LocalizedText;
  readonly brochureGroup: ZionBrochureGroupId;
  readonly isOnPrintedGuide: boolean;
  readonly region: ZionMapRegionId;
  readonly defaultZone: ZionMapZoneId;
  readonly zones: readonly ZionMapZoneId[];
  readonly shuttleStopIds: readonly string[];
  readonly trailheadLabel: LocalizedText;
  readonly difficulty: ZionTrailDifficulty;
  readonly difficultyNote?: LocalizedText;
  readonly status: ZionTrailStatus;
  readonly statusBadge: LocalizedText;
  readonly roundTripDistance: LocalizedText;
  readonly averageTime: LocalizedText;
  readonly elevationChange: LocalizedText;
  readonly petsAllowed: boolean;
  readonly bikesAllowed: boolean;
  readonly permitRequired: boolean;
  readonly isTripPick: boolean;
  readonly tripPlanBadge?: LocalizedText;
  readonly summary: LocalizedText;
  readonly winterAndSafetyNote: LocalizedText;
  readonly placeId?: string;
  readonly googleMapsUrl: string;
  readonly svgPaths: Partial<Record<ZionMapZoneId, ZionTrailSvgGeometry>>;
}

export interface ZionShuttleModeWindow {
  readonly id: string;
  readonly dateWindow: LocalizedText;
  readonly modeBadge: LocalizedText;
  readonly summary: LocalizedText;
}

export interface ZionSafetyRuleItem {
  readonly id: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly detail: LocalizedText;
}

export interface ZionEmergencyContact {
  readonly id: string;
  readonly title: LocalizedText;
  readonly detail: LocalizedText;
  readonly phone?: string;
  readonly googleMapsUrl?: string;
}

export interface ZionTrailMapDataset {
  readonly verifiedDate: string;
  readonly zones: readonly ZionMapZoneMeta[];
  readonly regions: readonly ZionMapRegionMeta[];
  readonly brochureGroups: readonly ZionBrochureGroupMeta[];
  readonly canyonStops: readonly ZionShuttleStopRecord[];
  readonly springdaleStops: readonly ZionShuttleStopRecord[];
  readonly familyHotelsMarker: ZionShuttleStopRecord;
  readonly trails: readonly ZionTrailRecord[];
  readonly shuttleScheduleWindows: readonly ZionShuttleModeWindow[];
  readonly shuttleLastBusWarning: LocalizedText;
  readonly safetyAndPermitRules: readonly ZionSafetyRuleItem[];
  readonly emergencyContacts: readonly ZionEmergencyContact[];
}

export const ZION_BROCHURE_GROUPS: readonly ZionBrochureGroupMeta[] = [
  {
    id: 'brochure-easy',
    label: {
      en: 'Brochure — Easy (4)',
      'zh-TW': '官方導覽摺頁 — 輕鬆 Easy (4)',
    },
  },
  {
    id: 'brochure-moderate',
    label: {
      en: 'Brochure — Moderate (7)',
      'zh-TW': '官方導覽摺頁 — 中等 Moderate (7)',
    },
  },
  {
    id: 'brochure-strenuous',
    label: {
      en: 'Brochure — Strenuous (3)',
      'zh-TW': '官方導覽摺頁 — 高難度 Strenuous (3)',
    },
  },
  {
    id: 'brochure-kolob',
    label: {
      en: 'Brochure — Kolob Canyons (4)',
      'zh-TW': '官方導覽摺頁 — Kolob Canyons (4)',
    },
  },
  {
    id: 'extended-nps',
    label: {
      en: 'More Official Zion Trails (10)',
      'zh-TW': '更多 NPS 官方園區步道 (10)',
    },
  },
];

/**
 * Exact IDs of all 16 Hiking Guide rows on the printed NPS Zion Information Guide
 * (plus Angels Landing & Hop Valley Trail shown on the printed sheet = 18 printed trails).
 */
export const PRINTED_HIKING_GUIDE_16_TRAIL_IDS: readonly string[] = [
  'parus-trail',
  'grotto-trail',
  'weeping-rock-trail',
  'riverside-walk',
  'canyon-overlook-trail',
  'watchman-trail',
  'sand-bench-trail',
  'kayenta-trail',
  'lower-emerald-pool',
  'middle-emerald-pools',
  'upper-emerald-pool',
  'scout-lookout-west-rim',
  'the-narrows-bottom-up',
  'timber-creek-overlook',
  'taylor-creek-trail',
  'kolob-arch-la-verkin',
] as const;

export const ZION_MAP_ZONES: readonly ZionMapZoneMeta[] = [
  {
    id: 'canyon',
    label: {
      en: 'Zion Canyon & Shuttle (Stops 1–9)',
      'zh-TW': 'Zion Canyon 與接駁車（第 1–9 站）',
    },
    shortLabel: {
      en: 'Zion Canyon & Shuttle',
      'zh-TW': 'Zion Canyon 與接駁車',
    },
    subtitle: {
      en: 'Main Canyon Scenic Drive Stops 1–9, Springdale Line S1–S9, East Tunnel & 15 Canyon Hikes',
      'zh-TW': '主峽谷 Scenic Drive 第 1–9 站、Springdale 鎮內線 S1–S9、東側隧道與 15 條峽谷步道',
    },
    viewBoxWidth: 820,
    viewBoxHeight: 1080,
  },
  {
    id: 'parkwide',
    label: {
      en: 'All 5 Park Regions',
      'zh-TW': '全園 5 大區域總覽',
    },
    shortLabel: {
      en: 'All 5 Park Regions',
      'zh-TW': '全園 5 大區域總覽',
    },
    subtitle: {
      en: 'Complete NPS Overview: Zion Canyon, East Rim, Kolob Canyons, Kolob Terrace & Southwest Desert',
      'zh-TW': 'Zion National Park 全區地圖：Zion Canyon、East Rim、Kolob Canyons、Kolob Terrace 與 Southwest Desert',
    },
    viewBoxWidth: 860,
    viewBoxHeight: 640,
  },
  {
    id: 'kolob',
    label: {
      en: 'Kolob Canyons (Exit 40)',
      'zh-TW': 'Kolob Canyons 特寫（Exit 40）',
    },
    shortLabel: {
      en: 'Kolob Canyons (Exit 40)',
      'zh-TW': 'Kolob Canyons 特寫',
    },
    subtitle: {
      en: 'Northwest Corner Inset off I-15 Exit 40: Taylor Creek, Kolob Arch, Hop Valley & Timber Creek Overlook',
      'zh-TW': '西北園區 I-15 Exit 40 放大圖：Taylor Creek、Kolob Arch、Hop Valley 與 Timber Creek Overlook',
    },
    viewBoxWidth: 820,
    viewBoxHeight: 540,
  },
];

export const ZION_MAP_REGIONS: readonly ZionMapRegionMeta[] = [
  {
    id: 'zion-canyon',
    primaryZone: 'canyon',
    title: {
      en: 'Zion Canyon (Main Scenic Drive)',
      'zh-TW': 'Zion Canyon（主峽谷景觀大道）',
    },
    shortLabel: {
      en: 'Zion Canyon',
      'zh-TW': 'Zion Canyon',
    },
    summary: {
      en: 'Soaring 2,000-ft Navajo sandstone walls along the North Fork of the Virgin River, served by Stops 1–9 (private cars Dec 23–25; Holiday Shuttle Dec 26–Jan 2).',
      'zh-TW': '沿 Virgin River 北支流聳立千呎赤色砂岩峽谷，涵蓋第 1–9 站經典步道（12/23–25 開放自駕；12/26–1/2 實施假日免費接駁車）。',
    },
  },
  {
    id: 'east-rim',
    primaryZone: 'parkwide',
    title: {
      en: 'East Rim & Zion–Mt. Carmel Highway',
      'zh-TW': 'East Rim 與 Zion–Mt. Carmel 東側高原',
    },
    shortLabel: {
      en: 'East Rim & Tunnel',
      'zh-TW': 'East Rim 東側',
    },
    summary: {
      en: 'Slickrock domes, Checkerboard Mesa, Canyon Overlook just east of the 1.1-mi tunnel, and high-plateau routes to Observation Point, Cable Mountain, and Deertrap Mountain.',
      'zh-TW': '東側隧道口 Canyon Overlook、Checkerboard Mesa 岩層，以及通往 Observation Point、Cable Mountain 與 Deertrap Mountain 的東側高原路線。',
    },
  },
  {
    id: 'kolob-canyons',
    primaryZone: 'kolob',
    title: {
      en: 'Kolob Canyons (Northwest Corner · I-15 Exit 40)',
      'zh-TW': 'Kolob Canyons（西北園區 · I-15 Exit 40）',
    },
    shortLabel: {
      en: 'Kolob Canyons',
      'zh-TW': 'Kolob Canyons',
    },
    summary: {
      en: '40 miles northwest of Zion Canyon off I-15 Exit 40; a 5-mile scenic road climbs crimson finger canyons to Taylor Creek, Lee Pass / Kolob Arch, Hop Valley, and Timber Creek Overlook.',
      'zh-TW': '距離主峽谷西北方約 40 英里（由 I-15 Exit 40 進入），5 英里景觀公路深入赤紅指狀峽谷，串聯 Taylor Creek、Kolob Arch、Hop Valley 與 Timber Creek Overlook。',
    },
  },
  {
    id: 'kolob-terrace',
    primaryZone: 'parkwide',
    title: {
      en: 'Kolob Terrace & High Wilderness',
      'zh-TW': 'Kolob Terrace 與高地荒野區',
    },
    shortLabel: {
      en: 'Kolob Terrace',
      'zh-TW': 'Kolob Terrace',
    },
    summary: {
      en: 'Reached via Kolob Terrace Road from Virgin, UT; lower elevations reach Left Fork (The Subway), while upper Maloney Hill and Lava Point roads close seasonally for winter snow.',
      'zh-TW': '由 Virgin 鎮沿 Kolob Terrace Road 北上，低海拔段可抵 Left Fork（The Subway），Maloney Hill 以上及 Lava Point Road 冬季因積雪季節性封路。',
    },
  },
  {
    id: 'southwest-desert',
    primaryZone: 'parkwide',
    title: {
      en: 'Southwest Desert (SR-9 Low Desert)',
      'zh-TW': 'Southwest Desert（SR-9 低海拔沙漠區）',
    },
    shortLabel: {
      en: 'Southwest Desert',
      'zh-TW': 'Southwest Desert',
    },
    summary: {
      en: 'Warm, snow-free winter desert benches beneath West Temple and Mount Kinesava near Rockville and Springdale, featuring petrified wood along Chinle Trail and Coalpits Wash.',
      'zh-TW': '位於 Rockville 與 Springdale 周邊的低海拔向陽沙漠台地，冬季少雪溫暖，以 Chinle Trail 與 Coalpits Wash 矽化木景觀著稱。',
    },
  },
];

export const ZION_CANYON_SHUTTLE_STOPS: readonly ZionShuttleStopRecord[] = [
  {
    id: 'canyon-1',
    line: 'canyon',
    stopCode: '1',
    name: {
      en: 'Zion Canyon Visitor Center (Stop 1)',
      'zh-TW': 'Zion Canyon Visitor Center (Stop 1)',
    },
    subtitle: {
      en: 'Main Canyon Shuttle Hub · South Entrance · Campgrounds',
      'zh-TW': '峽谷接駁車起點總站 · 南口驗票處 · 露營區',
    },
    distanceFromVisitorCenter: {
      en: '0 mi / 0 km (Origin Hub)',
      'zh-TW': '0 英里 / 0 公里（起點總站）',
    },
    downCanyonOnly: false,
    flagStop: false,
    facilities: ['restrooms', 'water', 'campground', 'pets-at-parus', 'biking'],
    boardingNote: {
      en: 'Main transfer hub between the Springdale Town Line (across the pedestrian footbridge) and the Zion Canyon Line (Stops 1–9). Show America the Beautiful Pass + photo ID at the gate.',
      'zh-TW': 'Springdale 鎮內線（過行人橋）與峽谷線（第 1–9 站）轉乘總站；由行人入口進園請出示 America the Beautiful 國家公園年票與附照片證件。',
    },
    winterNote: {
      en: 'Dec 2026: Visitor Center open 8:00 AM–5:00 PM daily EXCEPT closed Christmas Day (Dec 25). Zion Nature Center is closed for winter; Watchman Trail is closed pending repairs.',
      'zh-TW': '2026 年 12 月：Visitor Center 每日 08:00–17:00 開放（12/25 聖誕節休館）；Zion Nature Center 冬季休館，Watchman Trail 整修封閉中。',
    },
    trailIds: ['parus-trail', 'watchman-trail'],
    placeId: 'zion-visitor-center-shuttle-hub',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Visitor+Center+Shuttle+Stop%2C+1+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 372, y: 710, labelSide: 'right' },
      parkwide: { x: 525, y: 455, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-2',
    line: 'canyon',
    stopCode: '2',
    name: {
      en: 'Zion Human History Museum (Stop 2)',
      'zh-TW': 'Zion Human History Museum (Stop 2)',
    },
    subtitle: {
      en: 'Down-Canyon Shuttle ONLY · Mid-Pa’rus Access',
      'zh-TW': '僅下山方向接駁車停靠 · Pa’rus Trail 中段出入口',
    },
    distanceFromVisitorCenter: {
      en: '0.5 mi / 0.8 km up-canyon',
      'zh-TW': 'Visitor Center 以北 0.5 英里 / 0.8 公里',
    },
    downCanyonOnly: true,
    flagStop: false,
    facilities: ['restrooms', 'water'],
    boardingNote: {
      en: 'DOWN-CANYON SHUTTLE ONLY: Up-canyon buses from Visitor Center do NOT stop here; board southbound buses returning from Canyon Junction or walk 0.5 mi along Pa’rus Trail.',
      'zh-TW': '【僅下山南向接駁車停靠】由 Visitor Center 上山班次不停靠本站；僅回程南下接駁車停靠，或可由 Pa’rus Trail 步行 0.5 英里抵達。',
    },
    winterNote: {
      en: 'Dec 2026: Zion Human History Museum indoor exhibits are closed for the winter season; outdoor patio view of Towers of the Virgin and restrooms remain open.',
      'zh-TW': '2026 年 12 月：Zion Human History Museum 室內展館冬季休館；戶外觀景露台（可仰望 Towers of the Virgin）與洗手間照常開放。',
    },
    trailIds: ['parus-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Human+History+Museum%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 344, y: 654, labelSide: 'left' },
    },
  },
  {
    id: 'canyon-3',
    line: 'canyon',
    stopCode: '3',
    name: {
      en: 'Canyon Junction (Stop 3)',
      'zh-TW': 'Canyon Junction (Stop 3)',
    },
    subtitle: {
      en: 'Down-Canyon Shuttle ONLY · Pa’rus North End · SR-9 Split',
      'zh-TW': '僅下山方向接駁車停靠 · Pa’rus 北端終點 · SR-9 交會口',
    },
    distanceFromVisitorCenter: {
      en: '1.7 mi / 2.7 km up-canyon',
      'zh-TW': 'Visitor Center 以北 1.7 英里 / 2.7 公里',
    },
    downCanyonOnly: true,
    flagStop: false,
    facilities: ['pets-at-parus', 'biking'],
    boardingNote: {
      en: 'DOWN-CANYON SHUTTLE ONLY: Northern turnaround of Pa’rus Trail where Zion–Mt. Carmel Highway splits east toward the tunnel. No private cars allowed north of this junction Dec 26–Jan 2.',
      'zh-TW': '【僅下山南向接駁車停靠】Pa’rus Trail 北端終點暨東側隧道公路分岔口；12/26–1/2 接駁車行駛期間，此路口以北禁止私家車駛入。',
    },
    winterNote: {
      en: 'Classic Virgin River bridge viewpoint looking toward The Watchman; drive straight east here on SR-9 anytime to reach Canyon Overlook Trail and Checkerboard Mesa.',
      'zh-TW': '著名的 Virgin River 橋上眺望 The Watchman 攝影點；自駕車輛可全年由此向東沿 SR-9 前往 Canyon Overlook Trail 與 Checkerboard Mesa。',
    },
    trailIds: ['parus-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Canyon+Junction+Shuttle+Stop%2C+Zion+National+Park%2C+UT+84767',
    mapCoords: {
      canyon: { x: 382, y: 598, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-4',
    line: 'canyon',
    stopCode: '4',
    name: {
      en: 'Court of the Patriarchs (Stop 4)',
      'zh-TW': 'Court of the Patriarchs (Stop 4)',
    },
    subtitle: {
      en: 'Three Towering Peaks Viewpoint · Sand Bench Trailhead',
      'zh-TW': '三巨峰觀景台 · Sand Bench Trail 起點',
    },
    distanceFromVisitorCenter: {
      en: '3.2 mi / 5.1 km up-canyon',
      'zh-TW': 'Visitor Center 以北 3.2 英里 / 5.1 公里',
    },
    downCanyonOnly: false,
    flagStop: false,
    facilities: [],
    boardingNote: {
      en: 'Both up-canyon and down-canyon shuttles stop here. A short paved 0.1-mi path climbs east to a viewpoint of Abraham, Isaac, and Jacob Peaks; Sand Bench Trail crosses west.',
      'zh-TW': '上山與下山接駁車雙向停靠。東側短坡步行約 2 分鐘即達 Abraham、Isaac 與 Jacob 三巨峰觀景台；西側過橋為 Sand Bench Trail 起點。',
    },
    winterNote: {
      en: 'Commercial horse rides on Sand Bench pause Nov–Feb, making winter the cleanest season to hike the sandy landslide loop beneath The Sentinel.',
      'zh-TW': 'Sand Bench Trail 每年 11 月至 2 月暫停騎馬團，冬季路面最為清爽，適合漫步於 The Sentinel 巨壁下方台地。',
    },
    trailIds: ['sand-bench-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Court+of+the+Patriarchs+Viewpoint%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 386, y: 506, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-5',
    line: 'canyon',
    stopCode: '5',
    name: {
      en: 'Zion Lodge (Stop 5)',
      'zh-TW': 'Zion Lodge (Stop 5)',
    },
    subtitle: {
      en: 'Red Rock Grill · Reopened Emerald Pools Footbridge',
      'zh-TW': 'Red Rock Grill 餐廳 · Emerald Pools 重開行人吊橋',
    },
    distanceFromVisitorCenter: {
      en: '4.3 mi / 6.9 km up-canyon',
      'zh-TW': 'Visitor Center 以北 4.3 英里 / 6.9 公里',
    },
    downCanyonOnly: false,
    flagStop: false,
    facilities: ['restrooms', 'water', 'dining', 'lodging'],
    boardingNote: {
      en: 'Mid-canyon hub with restrooms, water refill, Red Rock Grill dining, historic cottonwood lawn, and the reopened pedestrian bridge directly across the Virgin River to Emerald Pools.',
      'zh-TW': '峽谷中段核心大站，設有洗手間、飲水站、Red Rock Grill 餐廳與大草坪，並可由重新開放的行人吊橋直接跨越 Virgin River 前往 Emerald Pools。',
    },
    winterNote: {
      en: 'Dec 2026: Footbridge REOPENED June 10, 2025! Red Rock Grill is open daily (our Fri Dec 25 Christmas Dinner + Sat Dec 26 Shuttle Lunch stop); Castle Dome Cafe is closed for winter.',
      'zh-TW': '2026 年 12 月：行人吊橋已於 2025/6/10 重新開放！Red Rock Grill 每日營業（12/25 聖誕晚餐與 12/26 接駁日午餐站）；Castle Dome Cafe 冬季歇業。',
    },
    trailIds: [
      'lower-emerald-pool',
      'middle-emerald-pools',
      'upper-emerald-pool',
      'grotto-trail',
    ],
    placeId: 'zion-lodge-shuttle-stop-5',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+National+Park+Lodge%2C+1+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 392, y: 416, labelSide: 'right' },
      parkwide: { x: 534, y: 356, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-6',
    line: 'canyon',
    stopCode: '6',
    name: {
      en: 'The Grotto (Stop 6)',
      'zh-TW': 'The Grotto (Stop 6)',
    },
    subtitle: {
      en: 'Scout Lookout · Angels Landing · Kayenta · Picnic Area',
      'zh-TW': 'Scout Lookout · Angels Landing · Kayenta · 野餐區',
    },
    distanceFromVisitorCenter: {
      en: '4.9 mi / 7.9 km up-canyon',
      'zh-TW': 'Visitor Center 以北 4.9 英里 / 7.9 公里',
    },
    downCanyonOnly: false,
    flagStop: false,
    facilities: ['restrooms', 'water', 'picnic'],
    boardingNote: {
      en: 'Both directions stop here. Cross the Virgin River bridge west for West Rim Trail (Scout Lookout & Angels Landing) and Kayenta Trail to Emerald Pools, or walk south via Grotto Trail.',
      'zh-TW': '上山與下山雙向停靠。過橋向西即為 West Rim Trail（通往 Scout Lookout 與 Angels Landing）及 Kayenta Trail 起點；向南可走平緩的 Grotto Trail 回 Zion Lodge。',
    },
    winterNote: {
      en: 'Restrooms, water, and shaded picnic tables stay open; Rangers check Angels Landing permits + photo ID at the bridge and at Scout Lookout.',
      'zh-TW': '設有洗手間、飲水補給與野餐桌；國家公園巡邏員常於過橋處與 Scout Lookout 查驗 Angels Landing 抽籤許可證與附照片證件。',
    },
    trailIds: [
      'grotto-trail',
      'kayenta-trail',
      'scout-lookout-west-rim',
      'angels-landing',
      'lower-emerald-pool',
      'middle-emerald-pools',
      'upper-emerald-pool',
    ],
    placeId: 'grotto-shuttle-stop-6',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Grotto%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 396, y: 330, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-7',
    line: 'canyon',
    stopCode: '7',
    name: {
      en: 'Weeping Rock (Stop 7)',
      'zh-TW': 'Weeping Rock (Stop 7)',
    },
    subtitle: {
      en: 'Dripping Hanging-Garden Alcove (Reopened; Watch Ice)',
      'zh-TW': '滴水岩壁空中花園凹洞（已重開 · 留意冬季落冰）',
    },
    distanceFromVisitorCenter: {
      en: '6.5 mi / 10.5 km up-canyon',
      'zh-TW': 'Visitor Center 以北 6.5 英里 / 10.5 公里',
    },
    downCanyonOnly: false,
    flagStop: false,
    facilities: ['restrooms'],
    boardingNote: {
      en: 'Serves the short, steep Weeping Rock Trail (0.4 mi RT). Note: Hidden Canyon and the East Rim Trail climb up Echo Canyon from this trailhead remain indefinitely CLOSED by rockfall.',
      'zh-TW': '停靠短而陡的 Weeping Rock Trail（來回 0.4 英里）。注意：由此通往 Hidden Canyon 及 Echo Canyon / Observation Point 的舊山徑因落石無限期封閉。',
    },
    winterNote: {
      en: 'Reopened Sept 5, 2025 and cleared Dec 19, 2026 after a brief Dec 13–15 falling-ice closure — check overhead alcove icicles and wear traction on icy paved steps.',
      'zh-TW': '於 2025/9/5 修復重開，並於 2026/12/19 解除短暫落冰管制重新開放；冬季岩壁上方偶有冰柱掉落且階梯易結薄冰，請特別留意腳步與上方狀況。',
    },
    trailIds: ['weeping-rock-trail', 'hidden-canyon-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Weeping+Rock+Shuttle+Stop%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 448, y: 236, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-8',
    line: 'canyon',
    stopCode: '8',
    name: {
      en: 'Big Bend (Stop 8)',
      'zh-TW': 'Big Bend (Stop 8)',
    },
    subtitle: {
      en: 'Down-Canyon Shuttle ONLY · Angels Landing & Throne View',
      'zh-TW': '僅下山方向接駁車停靠 · 仰望 Angels Landing 與 Great White Throne',
    },
    distanceFromVisitorCenter: {
      en: '6.8 mi / 10.9 km up-canyon',
      'zh-TW': 'Visitor Center 以北 6.8 英里 / 10.9 公里',
    },
    downCanyonOnly: true,
    flagStop: false,
    facilities: [],
    boardingNote: {
      en: 'DOWN-CANYON SHUTTLE ONLY: Ride up to Stop 9 (Temple of Sinawava) first, then hop off here on your southbound shuttle for dramatic riverside views of Angels Landing & Great White Throne.',
      'zh-TW': '【僅下山南向接駁車停靠】建議先搭至終點 Stop 9 走完 Riverside Walk，下山回程再於本站下車，於河灣仰望 Angels Landing、Great White Throne 與 California Condor 棲地。',
    },
    winterNote: {
      en: 'Roadside viewpoint pullout along the sweeping hairpin curve of the Virgin River; prime winter spot to scan high cliffs for California Condors.',
      'zh-TW': 'Virgin River 壯觀大迴彎觀景點，冬季常有機會用肉眼或望遠鏡在高處崖壁發現野生 California Condor（北美神鷲）。',
    },
    trailIds: [],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Big+Bend+Shuttle+Stop%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 392, y: 172, labelSide: 'right' },
    },
  },
  {
    id: 'canyon-9',
    line: 'canyon',
    stopCode: '9',
    name: {
      en: 'Temple of Sinawava (Stop 9)',
      'zh-TW': 'Temple of Sinawava (Stop 9)',
    },
    subtitle: {
      en: 'Northern Terminus · Riverside Walk & The Narrows',
      'zh-TW': '峽谷最北終點站 · Riverside Walk 與 The Narrows 起點',
    },
    distanceFromVisitorCenter: {
      en: '7.7 mi / 12.4 km up-canyon',
      'zh-TW': 'Visitor Center 以北 7.7 英里 / 12.4 公里（峽谷終點）',
    },
    downCanyonOnly: false,
    flagStop: false,
    facilities: ['restrooms', 'water'],
    boardingNote: {
      en: 'End-of-the-line turnaround for Zion Canyon Scenic Drive. CRITICAL: During Dec 26–Jan 2 shuttle days, the final bus leaves Stop 9 at 5:45 PM sharp — line up by 4:45–5:00 PM!',
      'zh-TW': 'Zion Canyon Scenic Drive 終點迴轉站。【關鍵提醒】12/26–1/2 接駁車期間，本站最後一班下山接駁車為 17:45 準時發車，請務必於 16:45–17:00 前排隊上車！',
    },
    winterNote: {
      en: 'Starts our Sat Dec 26 Riverside Walk plan; shaded canyon walls stay cold in December — watch for thin ice patches near the river.',
      'zh-TW': '12/26（週六）遊園組首站走 Riverside Walk；12 月峽谷深處日照短較陰涼，請穿保暖外套並留意河畔局部薄冰。',
    },
    trailIds: ['riverside-walk', 'the-narrows-bottom-up'],
    placeId: 'temple-of-sinawava-shuttle-stop-9',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Temple+of+Sinawava%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 398, y: 96, labelSide: 'right' },
      parkwide: { x: 540, y: 245, labelSide: 'right' },
    },
  },
];

export const SPRINGDALE_SHUTTLE_STOPS: readonly ZionShuttleStopRecord[] = [
  {
    id: 'springdale-1',
    line: 'springdale',
    stopCode: 'S1',
    name: {
      en: 'Springdale Stop 1 · Zion Canyon Village',
      'zh-TW': 'Springdale Stop 1 · Zion Canyon Village',
    },
    subtitle: {
      en: 'Pedestrian Bridge to Park Gate · Outfitters & Brew Pub',
      'zh-TW': '園區南口行人橋 · 裝備租借與餐廳聚落',
    },
    distanceFromVisitorCenter: {
      en: '0.2 mi / 0.3 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 0.2 英里 / 0.3 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['restrooms', 'dining'],
    boardingNote: {
      en: 'Northern terminus of the free Springdale Line right outside the Virgin River pedestrian entrance bridge into Zion Canyon Visitor Center.',
      'zh-TW': 'Springdale 鎮內免費接駁車北端終點站，下車跨越 Virgin River 行人橋即達園區驗票口與 Zion Canyon Visitor Center。',
    },
    winterNote: {
      en: 'Runs Dec 26–Jan 2 (8:00 AM–6:00 PM, every 10–15 min); adjacent to Zion Outfitter (winter Narrows drysuit rentals) and Zion Canyon Brew Pub.',
      'zh-TW': '12/26–1/2 每日 08:00–18:00 行駛（約每 10–15 分鐘一班）；緊鄰冬季涉水防寒衣租借店與 Zion Canyon Brew Pub。',
    },
    trailIds: ['parus-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Village+Springdale+Shuttle+Stop+1%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 332, y: 754, labelSide: 'right' },
    },
  },
  {
    id: 'springdale-2',
    line: 'springdale',
    stopCode: 'S2',
    name: {
      en: 'Springdale Stop 2 · Hampton / Cliffrose & Lion Blvd',
      'zh-TW': 'Springdale Stop 2 · Hampton / Cliffrose & Lion Blvd',
    },
    subtitle: {
      en: 'Nearest Stop to Lion Blvd Medical Clinic & Town Park',
      'zh-TW': '鄰近 Lion Blvd 診所、Town Hall 與 Springdale Town Park',
    },
    distanceFromVisitorCenter: {
      en: '0.4 mi / 0.6 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 0.4 英里 / 0.6 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['clinic', 'picnic', 'restrooms'],
    boardingNote: {
      en: 'Flag-stop: wave to the shuttle driver to board, and let the driver know which stop you need on the return ride.',
      'zh-TW': '鎮內招呼站：候車時請向司機揮手示意上車，回程上車時可先告知司機欲下車的站號。',
    },
    winterNote: {
      en: 'Turn east onto Lion Boulevard here for Springdale Town Hall, the seasonal Medical Clinic behind Town Hall, and sunny Springdale Town Park.',
      'zh-TW': '由此轉入東側 Lion Boulevard 即達市政廳後方診所，以及向陽附設暖氣公廁的 Springdale Town Park 野餐烤肉公園。',
    },
    trailIds: [],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Lion+Blvd+%26+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 310, y: 788, labelSide: 'right' },
    },
  },
  {
    id: 'springdale-3',
    line: 'springdale',
    stopCode: 'S3',
    name: {
      en: 'Springdale Stop 3 · Flanigan’s / Whiptail / Sol Foods',
      'zh-TW': 'Springdale Stop 3 · Flanigan’s / Whiptail / Sol Foods',
    },
    subtitle: {
      en: 'Spotted Dog Cafe · Sol Foods Supermarket',
      'zh-TW': 'Spotted Dog Cafe 平安夜餐廳 · Sol Foods 超市補給',
    },
    distanceFromVisitorCenter: {
      en: '0.8 mi / 1.3 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 0.8 英里 / 1.3 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['dining'],
    boardingNote: {
      en: 'Flag-stop serving upper-mid Springdale village shops, Spotted Dog Cafe, Whiptail Grill, and Sol Foods Supermarket.',
      'zh-TW': '停靠 Springdale 北中段商圈、Spotted Dog Cafe（12/24 平安夜晚餐）、Whiptail Grill 與 Sol Foods Supermarket 超市。',
    },
    winterNote: {
      en: 'Runs Dec 26–Jan 2; walkable ~10 min north of Red Cliffs Lodge Zion.',
      'zh-TW': '12/26–1/2 免費行駛；距 Red Cliffs Lodge Zion 往北步行約 10 分鐘。',
    },
    trailIds: [],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sol+Foods+Supermarket%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 290, y: 822, labelSide: 'right' },
    },
  },
  {
    id: 'springdale-4',
    line: 'springdale',
    stopCode: 'S4',
    name: {
      en: 'Springdale Stop 4 · Desert Pearl / Ponderosa Ranch',
      'zh-TW': 'Springdale Stop 4 · Desert Pearl / Ponderosa Ranch',
    },
    subtitle: {
      en: '★ Primary Walkable Stop (~3–4 Min North of Our Hotel)',
      'zh-TW': '★ 家庭飯店北側首選站（步行約 3–4 分鐘）',
    },
    distanceFromVisitorCenter: {
      en: '1.0 mi / 1.6 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 1.0 英里 / 1.6 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    adjacentToFamilyHotels: true,
    facilities: ['lodging'],
    boardingNote: {
      en: 'OUR DEC 26 BOARDING STOP: Walk 3–4 minutes north from Red Cliffs Lodge Zion (792 Zion Park Blvd) to 707 Zion Park Blvd, wave to board northbound to S1, then cross into the park!',
      'zh-TW': '【12/26 五人遊園組首選上車站】由 Red Cliffs Lodge Zion（792 Zion Park Blvd）往北步行 3–4 分鐘即達，揮手搭乘免費北上接駁車直達 S1 行人入口！',
    },
    winterNote: {
      en: 'Active Sat Dec 26 – Sat Jan 2 (8:00 AM–6:00 PM, free, no reservation needed; no pets on buses).',
      'zh-TW': '12/26（週六）至 1/2 免費行駛（08:00–18:00，免預約購票；接駁車禁帶寵物）。',
    },
    trailIds: [],
    placeId: 'springdale-shuttle-stop-4',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Springdale+Shuttle+Stop+4%2C+707+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    mapCoords: {
      canyon: { x: 274, y: 856, labelSide: 'left' },
    },
  },
  {
    id: 'springdale-5',
    line: 'springdale',
    stopCode: 'S5',
    name: {
      en: 'Springdale Stop 5 · Bumbleberry / Driftwood Area',
      'zh-TW': 'Springdale Stop 5 · Bumbleberry / Driftwood Area',
    },
    subtitle: {
      en: '★ Walkable South Stop (~3–5 Min South of Our Hotel)',
      'zh-TW': '★ 家庭飯店南側招呼站（步行約 3–5 分鐘）',
    },
    distanceFromVisitorCenter: {
      en: '1.4 mi / 2.25 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 1.4 英里 / 2.25 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    adjacentToFamilyHotels: true,
    facilities: ['dining', 'lodging'],
    boardingNote: {
      en: 'Alternate walkable flag-stop 3–5 minutes south of Red Cliffs Lodge Zion at 897 Zion Park Blvd — convenient after grabbing morning pastries or coffee at Bonrue Bakery, Deep Creek Coffee Co., or Oscar’s Cafe.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 往南步行 3–5 分鐘處（897 Zion Park Blvd），若早晨先去 Bonrue Bakery、Deep Creek Coffee Co. 或 Oscar’s Cafe 買咖啡早餐，可就近由此站搭車北上。',
    },
    winterNote: {
      en: 'Active Sat Dec 26 – Sat Jan 2 (8:00 AM–6:00 PM); wave to board and announce your stop on return.',
      'zh-TW': '12/26（週六）至 1/2 免費行駛（08:00–18:00）；屬招呼站，上下車請向司機示意。',
    },
    trailIds: [],
    placeId: 'springdale-shuttle-stop-5',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bumbleberry+Inn+897+Zion+Park+Blvd+Springdale+UT+84767',
    mapCoords: {
      canyon: { x: 266, y: 902, labelSide: 'left' },
    },
  },
  {
    id: 'springdale-6',
    line: 'springdale',
    stopCode: 'S6',
    name: {
      en: 'Springdale Stop 6 · Quality Inn / Montclair / Holiday Inn Express',
      'zh-TW': 'Springdale Stop 6 · Quality Inn / Montclair / Holiday Inn Express',
    },
    subtitle: {
      en: 'Mid-South Springdale Lodging Corridor (SR-9)',
      'zh-TW': 'Springdale 中南段飯店區（SR-9）',
    },
    distanceFromVisitorCenter: {
      en: '1.8 mi / 2.9 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 1.8 英里 / 2.9 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['lodging', 'dining'],
    boardingNote: {
      en: 'Flag-stop serving Quality Inn & Suites Montclair, Holiday Inn Express Springdale, SpringHill Suites, and Camp Outpost.',
      'zh-TW': '停靠 Quality Inn & Suites Montclair、Holiday Inn Express Springdale、SpringHill Suites 與 Camp Outpost 周邊飯店群。',
    },
    winterNote: {
      en: 'Active Dec 26–Jan 2 (8:00 AM–6:00 PM); paid town parking spaces run along SR-9 throughout Springdale.',
      'zh-TW': '12/26–1/2 每日 08:00–18:00 行駛；SR-9 沿線設有鎮內付費路邊停車格。',
    },
    trailIds: [],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Springdale+Shuttle+Stop+6+Zion+Park+Blvd+Springdale+UT+84767',
    mapCoords: {
      canyon: { x: 242, y: 936, labelSide: 'right' },
    },
  },
  {
    id: 'springdale-7',
    line: 'springdale',
    stopCode: 'S7',
    name: {
      en: 'Springdale Stop 7 · La Quinta Inn & Suites',
      'zh-TW': 'Springdale Stop 7 · La Quinta Inn & Suites',
    },
    subtitle: {
      en: 'South-Central Springdale Flag-Stop',
      'zh-TW': 'Springdale 南中段招呼站',
    },
    distanceFromVisitorCenter: {
      en: '2.1 mi / 3.4 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 2.1 英里 / 3.4 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['lodging'],
    boardingNote: {
      en: 'Flag-stop on Zion Park Blvd serving La Quinta Inn & Suites and neighboring south-central lodges.',
      'zh-TW': '位於 Zion Park Blvd 南中段，服務 La Quinta Inn & Suites 與周邊住宿旅客之招呼站。',
    },
    winterNote: {
      en: 'Active Dec 26–Jan 2 (8:00 AM–6:00 PM) with ~10–15 min frequency.',
      'zh-TW': '12/26–1/2 每日 08:00–18:00 行駛，班距約 10–15 分鐘。',
    },
    trailIds: [],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=La+Quinta+Inn+%26+Suites+Springdale+Zion+Park+Blvd+Springdale+UT+84767',
    mapCoords: {
      canyon: { x: 230, y: 968, labelSide: 'right' },
    },
  },
  {
    id: 'springdale-8',
    line: 'springdale',
    stopCode: 'S8',
    name: {
      en: 'Springdale Stop 8 · Best Western / Bit & Spur',
      'zh-TW': 'Springdale Stop 8 · Best Western / Bit & Spur',
    },
    subtitle: {
      en: 'South Springdale · Anasazi Way / Chinle Turnoff Nearby',
      'zh-TW': 'Springdale 南段 · 鄰近 Anasazi Way / Chinle 路口',
    },
    distanceFromVisitorCenter: {
      en: '2.3 mi / 3.7 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 2.3 英里 / 3.7 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['lodging'],
    boardingNote: {
      en: 'Flag-stop in south Springdale; wave driver to board northbound to Zion Canyon Village (S1).',
      'zh-TW': 'Springdale 南段招呼站，揮手搭車可直達北端 S1 園區行人入口。',
    },
    winterNote: {
      en: 'Note: Bit & Spur Restaurant & Saloon next to this stop is closed for winter season during our Dec 23–27 stay.',
      'zh-TW': '注意：本站旁的 Bit & Spur 餐廳於 12/23–27 冬季期間季節性歇業。',
    },
    trailIds: ['chinle-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bit+and+Spur+1212+Zion+Park+Blvd+Springdale+UT+84767',
    mapCoords: {
      canyon: { x: 218, y: 1000, labelSide: 'right' },
    },
  },
  {
    id: 'springdale-9',
    line: 'springdale',
    stopCode: 'S9',
    name: {
      en: 'Springdale Stop 9 · Majestic View / Canyon Ranch / Hotel De Novo',
      'zh-TW': 'Springdale Stop 9 · Majestic View / Canyon Ranch / Hotel De Novo',
    },
    subtitle: {
      en: 'Southern Terminus of Springdale Shuttle Line (SR-9)',
      'zh-TW': 'Springdale 鎮內免費接駁車最南端起訖站（SR-9）',
    },
    distanceFromVisitorCenter: {
      en: '2.8 mi / 4.5 km south of Visitor Center',
      'zh-TW': 'Visitor Center 以南 2.8 英里 / 4.5 公里',
    },
    downCanyonOnly: false,
    flagStop: true,
    facilities: ['lodging', 'dining'],
    boardingNote: {
      en: 'Southern turnaround of the Springdale Line before SR-9 continues west toward Rockville, Grafton Ghost Town, Virgin, La Verkin, Hurricane, I-15, and St. George.',
      'zh-TW': 'Springdale 鎮內接駁車最南端起訖站；由此沿 SR-9 往西可開車前往 Rockville、Grafton Ghost Town、Virgin、La Verkin、Hurricane 與 St. George。',
    },
    winterNote: {
      en: 'Active Dec 26–Jan 2 (8:00 AM–6:00 PM); early northbound boarding guarantees empty seats before buses reach mid-town.',
      'zh-TW': '12/26–1/2 每日 08:00–18:00 行駛，為鎮內線最南端發車點。',
    },
    trailIds: ['chinle-trail', 'coalpits-wash-trail'],
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Majestic+View+Lodge+2400+Zion+Park+Blvd+Springdale+UT+84767',
    mapCoords: {
      canyon: { x: 206, y: 1032, labelSide: 'right' },
    },
  },
];

export const FAMILY_HOTELS_MARKER: ZionShuttleStopRecord = {
  id: 'family-hotels',
  line: 'lodging',
  stopCode: '★',
  name: {
    en: 'Red Cliffs Lodge Zion (Family Stay 3 · Between S4 & S5)',
    'zh-TW': 'Red Cliffs Lodge Zion（第三段家庭飯店 · 位於 S4 與 S5 之間）',
  },
  subtitle: {
    en: '792 Zion Park Blvd · 3–5 Min Walk to Springdale Stops S4 & S5 · Near SpringHill / Holiday Inn Corridor',
    'zh-TW': '792 Zion Park Blvd · 步行 3–5 分鐘即達 S4 與 S5 招呼站 · 鄰近鎮中心烘焙咖啡圈',
  },
  distanceFromVisitorCenter: {
    en: '1.3 mi / 2.1 km south of Visitor Center',
    'zh-TW': 'Visitor Center 以南 1.3 英里 / 2.1 公里',
  },
  downCanyonOnly: false,
  flagStop: false,
  isFamilyHotelAnchor: true,
  facilities: ['lodging', 'dining'],
  boardingNote: {
    en: 'Leave the rental car parked at the hotel on Sat Dec 26! Walk 3–4 min north to Stop S4 (707 Zion Park Blvd) or 3–5 min south to Stop S5 (897 Zion Park Blvd) to ride the free Springdale Shuttle.',
    'zh-TW': '12/26（週六）五人遊園組免開車！把車停在飯店，往北走 3–4 分鐘至 S4 或往南走 3–5 分鐘至 S5，即可搭免費接駁車直達園區入口。',
  },
  winterNote: {
    en: 'Confirmed 4-night stay (Wed Dec 23 – Sun Dec 27, 2026; 3 rooms, including Scout Bar & Grill 7:30 AM Christmas morning breakfast).',
    'zh-TW': '已確認 12/23–12/27 共 4 晚 3 間房住宿（含館內 Scout Bar & Grill 12/25 聖誕早晨 07:30 早餐訂位）。',
  },
  trailIds: ['parus-trail', 'riverside-walk', 'lower-emerald-pool'],
  placeId: 'red-cliffs-lodge-zion',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Red+Cliffs+Lodge+Zion%2C+a+Tribute+Portfolio+Hotel%2C+792+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
  mapCoords: {
    canyon: { x: 265, y: 879, labelSide: 'right' },
    parkwide: { x: 508, y: 502, labelSide: 'right' },
  },
};

export const ZION_TRAILS: readonly ZionTrailRecord[] = [
  // ============================================================================
  // BROCHURE — EASY (Exact 4 printed trails in top-to-bottom order)
  // ============================================================================
  {
    id: 'parus-trail',
    name: {
      en: "Pa'rus Trail",
      'zh-TW': "Pa'rus Trail",
    },
    brochureGroup: 'brochure-easy',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-1', 'canyon-2', 'canyon-3', 'springdale-1'],
    trailheadLabel: {
      en: 'Stop 1 Visitor Center ↔ Stop 3 Canyon Junction',
      'zh-TW': 'Stop 1 Visitor Center ↔ Stop 3 Canyon Junction',
    },
    difficulty: 'easy',
    status: 'open',
    statusBadge: {
      en: 'Open 24/7 · Only Pet-Friendly Trail',
      'zh-TW': '全天開放 · 全園唯一可帶寵物步道',
    },
    roundTripDistance: {
      en: '3.5 mi / 5.6 km RT',
      'zh-TW': '來回 3.5 英里 / 5.6 公里',
    },
    averageTime: {
      en: '2 hr',
      'zh-TW': '約 2 小時',
    },
    elevationChange: {
      en: '50 ft / 15 m',
      'zh-TW': '50 英尺 / 15 公尺',
    },
    petsAllowed: true,
    bikesAllowed: true,
    permitRequired: false,
    isTripPick: true,
    tripPlanBadge: {
      en: '★ Thu Dec 24 Plan',
      'zh-TW': '★ 12/24（週四）行程選走',
    },
    summary: {
      en: 'Paved trail following the Virgin River bridges from South Campground & Visitor Center to Canyon Junction with wide-open views of The Watchman. The ONLY trail in Zion National Park open to leashed pets and bicycles.',
      'zh-TW': '從 Visitor Center 北側沿 Virgin River 溪流橋梁通往 Canyon Junction 的寬敞向陽柏油步道，沿途飽覽 The Watchman 壯麗山景，為 Zion National Park 全園唯一開放繫繩寵物與自行車通行之步道。',
    },
    winterAndSafetyNote: {
      en: 'Open year-round with zero shuttle required — walk straight in from Visitor Center or South Entrance even if Scenic Drive temporarily closes to cars midday on Dec 24–25. Watch for bicycles and pull aside for park vehicles.',
      'zh-TW': '全年免搭接駁車即可從南口步行進入（即使 12/24–25 正午 Scenic Drive 車位客滿管制仍可暢行），午後日照充足溫暖；散步時請留意往來自行車。',
    },
    placeId: 'parus-trail-south-entrance',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Pa%27rus+Trail%2C+1+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '364,704 352,676 355,648 366,622 376,602',
        labelX: 332,
        labelY: 626,
        labelAlign: 'end',
        shortMapLabel: "Pa'rus Trail ★🐾",
        focusX: 360,
        focusY: 650,
      },
      parkwide: {
        points: '522,452 518,430 526,412',
        labelX: 506,
        labelY: 436,
        labelAlign: 'end',
        shortMapLabel: "Pa'rus ★🐾",
        focusX: 522,
        focusY: 432,
      },
    },
  },
  {
    id: 'grotto-trail',
    name: {
      en: 'The Grotto Trail',
      'zh-TW': 'The Grotto Trail',
    },
    brochureGroup: 'brochure-easy',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon'],
    shuttleStopIds: ['canyon-5', 'canyon-6'],
    trailheadLabel: {
      en: 'Stop 5 Zion Lodge ↔ Stop 6 The Grotto',
      'zh-TW': 'Stop 5 Zion Lodge ↔ Stop 6 The Grotto',
    },
    difficulty: 'easy',
    status: 'open',
    statusBadge: {
      en: 'Open · Flat Meadow Connector',
      'zh-TW': '開放中 · 平緩林間連通道',
    },
    roundTripDistance: {
      en: '1.0 mi / 1.6 km RT',
      'zh-TW': '來回 1.0 英里 / 1.6 公里',
    },
    averageTime: {
      en: '0.5 hr',
      'zh-TW': '約 30 分鐘',
    },
    elevationChange: {
      en: '35 ft / 11 m',
      'zh-TW': '35 英尺 / 11 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: true,
    tripPlanBadge: {
      en: '★ Sat Dec 26 Lodge–Grotto Link',
      'zh-TW': '★ 12/26 午餐後順遊連通',
    },
    summary: {
      en: 'Short, gentle trail through cottonwoods and pines paralleling Scenic Drive behind the shuttle stops, directly connecting Zion Lodge (Stop 5) and The Grotto Picnic Area (Stop 6).',
      'zh-TW': '位於接駁車站後方、與景觀大道平行的平緩林間小徑，輕鬆串聯 Stop 5 Zion Lodge 大草坪與 Stop 6 Grotto Picnic Area 野餐區。',
    },
    winterAndSafetyNote: {
      en: 'Great easy stroll between Stop 5 and Stop 6 without waiting for a shuttle bus; no pets or bicycles allowed.',
      'zh-TW': '往返第 5 站與第 6 站免等接駁車的輕鬆散步路線；禁止攜帶寵物與自行車。',
    },
    placeId: 'grotto-picnic-area',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Grotto+Trailhead%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '404,412 414,374 406,334',
        labelX: 428,
        labelY: 376,
        labelAlign: 'start',
        shortMapLabel: 'Grotto Trail ★',
        focusX: 408,
        focusY: 374,
      },
    },
  },
  {
    id: 'weeping-rock-trail',
    name: {
      en: 'Weeping Rock Trail',
      'zh-TW': 'Weeping Rock Trail',
    },
    brochureGroup: 'brochure-easy',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-7'],
    trailheadLabel: {
      en: 'Stop 7 Weeping Rock',
      'zh-TW': 'Stop 7 Weeping Rock',
    },
    difficulty: 'easy',
    status: 'seasonal-caution',
    statusBadge: {
      en: 'Reopened · Watch Winter Falling Ice',
      'zh-TW': '已重新開放 · 留意冬季結冰與落冰',
    },
    roundTripDistance: {
      en: '0.4 mi / 0.6 km RT',
      'zh-TW': '來回 0.4 英里 / 0.6 公里',
    },
    averageTime: {
      en: '0.5 hr',
      'zh-TW': '約 30 分鐘',
    },
    elevationChange: {
      en: '98 ft / 30 m',
      'zh-TW': '98 英尺 / 30 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Short, steep paved climb with minor drop-offs ending beneath a sculpted Navajo sandstone alcove with year-round dripping springs and hanging gardens facing Great White Throne.',
      'zh-TW': '短而偏陡的鋪面步道，終點位於終年滴水的砂岩凹洞與懸壁植物花園下方，可近距離仰望 Great White Throne 巨岩。',
    },
    winterAndSafetyNote: {
      en: 'Dec 2026 verified: Reopened Sept 5, 2025 from rockfall repairs and cleared Dec 19, 2026 after a brief Dec 13–15 falling-ice closure. Steps get slick with frozen spray and icicles can fall from the alcove rim — use caution in freezing weather.',
      'zh-TW': '2026 年 12 月最新狀態：已於 2025/9/5 修復重開，並於 2026/12/19 解除 12/13–15 的短暫落冰封閉；冬季水霧易在階梯結冰且岩簷偶有落冰，請穿著防滑鞋並留意上方冰柱。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Weeping+Rock+Trailhead%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '454,234 486,216 516,204',
        labelX: 524,
        labelY: 204,
        labelAlign: 'start',
        shortMapLabel: 'Weeping Rock ❄',
        focusX: 486,
        focusY: 218,
      },
      parkwide: {
        points: '544,304 568,292',
        labelX: 552,
        labelY: 284,
        labelAlign: 'start',
        shortMapLabel: 'Weeping Rock ❄',
        focusX: 556,
        focusY: 298,
      },
    },
  },
  {
    id: 'riverside-walk',
    name: {
      en: 'Riverside Walk',
      'zh-TW': 'Riverside Walk',
    },
    brochureGroup: 'brochure-easy',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-9'],
    trailheadLabel: {
      en: 'Stop 9 Temple of Sinawava',
      'zh-TW': 'Stop 9 Temple of Sinawava',
    },
    difficulty: 'easy',
    status: 'open',
    statusBadge: {
      en: 'Open · Paved Gorge Walk',
      'zh-TW': '開放中 · 峽谷河畔鋪面步道',
    },
    roundTripDistance: {
      en: '2.2 mi / 3.5 km RT',
      'zh-TW': '來回 2.2 英里 / 3.5 公里',
    },
    averageTime: {
      en: '1.5 hr',
      'zh-TW': '約 1.5 小時',
    },
    elevationChange: {
      en: '57 ft / 17 m',
      'zh-TW': '57 英尺 / 17 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: true,
    tripPlanBadge: {
      en: '★ Sat Dec 26 Morning Hike',
      'zh-TW': '★ 12/26（週六）上午首選步道',
    },
    summary: {
      en: 'Scenic paved trail hugging the Virgin River deep inside a narrow 2,000-ft sandstone corridor with hanging gardens, mule deer sightings, and a dramatic turnaround at the gateway to The Narrows.',
      'zh-TW': '自 Stop 9 沿 Virgin River 深入兩千呎高聳砂岩峽谷的經典鋪面步道，沿途可見懸壁滲水花園與野生鹿群，終點直抵 The Narrows 涉水峽谷入口。',
    },
    winterAndSafetyNote: {
      en: 'Deep gorge stays shaded and chilly in December — wear warm layers and watch for occasional sandy or icy patches. No pets allowed.',
      'zh-TW': '12 月峽谷深處日照較短、氣溫偏低，請做好保暖並留意背陰處局部積沙或薄冰；禁止攜帶寵物。',
    },
    placeId: 'riverside-walk-temple-of-sinawava',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Riverside+Walk+Trailhead%2C+Temple+of+Sinawava%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '390,94 382,74 386,52',
        labelX: 366,
        labelY: 74,
        labelAlign: 'end',
        shortMapLabel: 'Riverside Walk ★',
        focusX: 386,
        focusY: 74,
      },
      parkwide: {
        points: '538,244 536,216',
        labelX: 524,
        labelY: 214,
        labelAlign: 'end',
        shortMapLabel: 'Riverside Walk ★',
        focusX: 536,
        focusY: 228,
      },
    },
  },

  // ============================================================================
  // BROCHURE — MODERATE (Exact 7 printed trails in top-to-bottom order)
  // ============================================================================
  {
    id: 'canyon-overlook-trail',
    name: {
      en: 'Canyon Overlook Trail',
      'zh-TW': 'Canyon Overlook Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'east-rim',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'East Side of Zion–Mt. Carmel Tunnel (Private Car Only)',
      'zh-TW': 'Zion–Mt. Carmel Tunnel 東口（僅自駕抵達，無接駁車）',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Tiny Parking Lots at Tunnel Exit',
      'zh-TW': '開放中 · 隧道東口車位極有限',
    },
    roundTripDistance: {
      en: '1.0 mi / 1.6 km RT',
      'zh-TW': '來回 1.0 英里 / 1.6 公里',
    },
    averageTime: {
      en: '1 hr',
      'zh-TW': '約 1 小時',
    },
    elevationChange: {
      en: '163 ft / 50 m',
      'zh-TW': '163 英尺 / 50 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: true,
    tripPlanBadge: {
      en: '★ UT-9 Scenic Drive Pick',
      'zh-TW': '★ UT-9 東側景觀公路精選',
    },
    summary: {
      en: 'Uneven slickrock steps, sandstone alcoves, and railed cliff ledges above the Pine Creek slot ending at a breathtaking panoramic overlook of the Zion–Mt. Carmel switchbacks, Bridge Mountain, West Temple, and lower Zion Canyon.',
      'zh-TW': '沿途經過天然砂岩凹洞與附設欄杆的崖邊岩階，終點高處觀景台可一覽 Zion–Mt. Carmel 髮夾彎公路、Bridge Mountain、West Temple 與下段主峽谷壯闊全景。',
    },
    winterAndSafetyNote: {
      en: 'Not served by park shuttles. The 8-car lot right outside the east tunnel portal is right-turn-only when driving eastbound (small overflow pullout ~0.15 mi further east). Minor drop-offs and handrails; watch icy shaded steps.',
      'zh-TW': '無接駁車停靠，須自駕穿越 1.1 英里長隧道。出東口右側小型停車場僅能東向直接右轉進入（若滿位可往前約 0.15 英里停靠路側車格）；步道含岩階與高低落差，冬季背陰處請留意結冰。',
    },
    placeId: 'zion-mt-carmel-highway-checkerboard-mesa',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Overlook+Trailhead%2C+UT-9%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '658,576 646,548 622,526',
        labelX: 644,
        labelY: 514,
        labelAlign: 'start',
        shortMapLabel: 'Canyon Overlook ★',
        focusX: 642,
        focusY: 552,
      },
      parkwide: {
        points: '620,404 604,378',
        labelX: 588,
        labelY: 376,
        labelAlign: 'start',
        shortMapLabel: 'Canyon Overlook ★',
        focusX: 612,
        focusY: 392,
      },
    },
  },
  {
    id: 'watchman-trail',
    name: {
      en: 'Watchman Trail',
      'zh-TW': 'Watchman Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-1'],
    trailheadLabel: {
      en: 'Stop 1 Zion Canyon Visitor Center',
      'zh-TW': 'Stop 1 Zion Canyon Visitor Center',
    },
    difficulty: 'moderate',
    status: 'closed',
    statusBadge: {
      en: '⛔ CLOSED Pending Repairs (Aug 31, 2026 Alert)',
      'zh-TW': '⛔ 步道整修封閉中（2026/8/31 公告）',
    },
    roundTripDistance: {
      en: '3.3 mi / 5.3 km RT',
      'zh-TW': '來回 3.3 英里 / 5.3 公里',
    },
    averageTime: {
      en: '2 hr',
      'zh-TW': '約 2 小時',
    },
    elevationChange: {
      en: '368 ft / 112 m',
      'zh-TW': '368 英尺 / 112 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Foothill switchback climb east of Visitor Center leading to a mesa viewpoint overlooking Towers of the Virgin, lower Zion Canyon, and Springdale.',
      'zh-TW': '位於 Visitor Center 東側山麓的之字形步道，終點觀景台可俯瞰 Towers of the Virgin、南段峽谷與 Springdale 小鎮。',
    },
    winterAndSafetyNote: {
      en: 'CLOSED AS OF DEC 2026: Closed pending storm-damage trail repairs per NPS alert posted Aug 31, 2026 — do not enter closed trail corridor. Watchman Campground remains open; hike Pa’rus Trail for open views of The Watchman.',
      'zh-TW': '【2026 年 12 月封閉提醒】依 NPS 2026/8/31 公告，本步道因風災路基受損持續封閉整修中，請勿進入；Watchman Campground 露營區正常開放，欲欣賞 The Watchman 山景請改走 Pa’rus Trail。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Watchman+Trailhead%2C+1+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '382,708 432,692 478,670 496,650',
        labelX: 504,
        labelY: 664,
        labelAlign: 'start',
        shortMapLabel: 'Watchman Trail ✕',
        focusX: 446,
        focusY: 682,
      },
      parkwide: {
        points: '532,456 566,442',
        labelX: 572,
        labelY: 474,
        labelAlign: 'start',
        shortMapLabel: 'Watchman ✕',
        focusX: 550,
        focusY: 448,
      },
    },
  },
  {
    id: 'sand-bench-trail',
    name: {
      en: 'Sand Bench Trail',
      'zh-TW': 'Sand Bench Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon'],
    shuttleStopIds: ['canyon-4'],
    trailheadLabel: {
      en: 'Stop 4 Court of the Patriarchs',
      'zh-TW': 'Stop 4 Court of the Patriarchs',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Horse-Free Winter Season',
      'zh-TW': '開放中 · 冬季無馬隊季節',
    },
    roundTripDistance: {
      en: '4.0 mi / 6.4 km RT',
      'zh-TW': '來回 4.0 英里 / 6.4 公里',
    },
    averageTime: {
      en: '3 hr',
      'zh-TW': '約 3 小時',
    },
    elevationChange: {
      en: '466 ft / 142 m',
      'zh-TW': '466 英尺 / 142 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Crosses the Virgin River suspension bridge and loops atop a massive ancient landslide bench directly beneath The Sentinel with sweeping 360-degree views of Court of the Patriarchs and Streaked Wall.',
      'zh-TW': '跨越 Virgin River 橋後登上遠古崩塌砂岩台地的環狀步道，近距離仰望 The Sentinel 並飽覽 Court of the Patriarchs 環景山勢。',
    },
    winterAndSafetyNote: {
      en: 'Commercial horse rides run March–October only, so December hikers enjoy firm winter sand and quiet open views; minor drop-offs along bench edges.',
      'zh-TW': '商業騎馬團僅於 3 至 10 月營運，12 月冬季步道寧靜清爽且日照開闊；部分沙質坡段較鬆軟，台地邊緣請留意高低落差。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sand+Bench+Trailhead%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '378,506 322,516 276,544 294,572 342,548 378,506',
        labelX: 266,
        labelY: 548,
        labelAlign: 'end',
        shortMapLabel: 'Sand Bench',
        focusX: 320,
        focusY: 536,
      },
    },
  },
  {
    id: 'kayenta-trail',
    name: {
      en: 'Kayenta Trail',
      'zh-TW': 'Kayenta Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon'],
    shuttleStopIds: ['canyon-6', 'canyon-5'],
    trailheadLabel: {
      en: 'Stop 6 The Grotto ↔ Emerald Pools (Stop 5)',
      'zh-TW': 'Stop 6 The Grotto ↔ Emerald Pools (Stop 5)',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · River View Ledge Link',
      'zh-TW': '開放中 · 河谷高處連通山徑',
    },
    roundTripDistance: {
      en: '2.0 mi / 3.2 km RT',
      'zh-TW': '來回 2.0 英里 / 3.2 公里',
    },
    averageTime: {
      en: '1.5 hr',
      'zh-TW': '約 1.5 小時',
    },
    elevationChange: {
      en: '150 ft / 46 m',
      'zh-TW': '150 英尺 / 46 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Unpaved sandstone ledge trail climbing above the Virgin River from The Grotto (Stop 6) to connect directly into the Emerald Pools network — can be combined with Stop 5 Lodge Bridge for a point-to-point loop.',
      'zh-TW': '由 Stop 6 過橋後沿 Virgin River 高處岩壁蜿蜒爬升至 Emerald Pools 的未鋪面山徑，可與 Stop 5 行人吊橋串成不走回頭路的 A 進 B 出路線。',
    },
    winterAndSafetyNote: {
      en: 'Unfenced moderate drop-offs along uneven dirt/rock ledges; watch footing carefully after winter rain or frost.',
      'zh-TW': '沿途為無護欄的自然砂石岩階且有中度邊坡落差，冬季雨雪後路面較滑請留意腳步。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Kayenta+Trailhead%2C+The+Grotto%2C+Zion+National+Park%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '386,332 346,350 318,372 296,390',
        labelX: 344,
        labelY: 318,
        labelAlign: 'end',
        shortMapLabel: 'Kayenta Trail',
        focusX: 340,
        focusY: 362,
      },
    },
  },
  {
    id: 'lower-emerald-pool',
    name: {
      en: 'Lower Emerald Pool Trail',
      'zh-TW': 'Lower Emerald Pool Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-5', 'canyon-6'],
    trailheadLabel: {
      en: 'Stop 5 Zion Lodge Bridge (or Stop 6 The Grotto)',
      'zh-TW': 'Stop 5 Zion Lodge 行人吊橋（或由 Stop 6 經 Kayenta）',
    },
    difficulty: 'moderate',
    difficultyNote: {
      en: 'Easy–Moderate',
      'zh-TW': '輕鬆至中等',
    },
    status: 'open',
    statusBadge: {
      en: 'Open · Stop 5 Lodge Bridge Reopened',
      'zh-TW': '開放中 · Stop 5 行人吊橋已重開',
    },
    roundTripDistance: {
      en: '1.2 mi / 1.9 km RT via Stop 5 (2.0 mi / 3.2 km via Stop 6)',
      'zh-TW': '由 Stop 5 來回 1.2 英里 / 1.9 公里（由 Stop 6 來回 2.0 英里 / 3.2 公里）',
    },
    averageTime: {
      en: '1–1.5 hr',
      'zh-TW': '約 1–1.5 小時',
    },
    elevationChange: {
      en: '150 ft / 46 m',
      'zh-TW': '150 英尺 / 46 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: true,
    tripPlanBadge: {
      en: '★ Sat Dec 26 Optional Hike',
      'zh-TW': '★ 12/26（週六）午餐後選走',
    },
    summary: {
      en: 'Crosses the newly rebuilt Zion Lodge Virgin River footbridge (reopened June 10, 2025) into a lush box canyon and curves directly underneath the dripping waterfall alcove of Lower Emerald Pool.',
      'zh-TW': '由 2025/6/10 重建開放的 Stop 5 Zion Lodge 行人吊橋跨越 Virgin River，走進幽靜盒狀峽谷並穿過雙道瀑布垂落的岩壁凹洞下方。',
    },
    winterAndSafetyNote: {
      en: 'No swimming or wading in any Emerald Pool. Moderate drop-offs and steep grades near the alcove; waterfall mist freezes into slick ice patches in December — wear grippy shoes.',
      'zh-TW': '嚴禁下水游泳或戲水。岩壁凹洞下方步道有局部陡坡與邊緣落差，12 月瀑布水氣易結薄冰，請務必穿著防滑鞋款。',
    },
    placeId: 'lower-emerald-pool-trailhead',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Emerald+Pools+Trailhead%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '384,416 344,416 306,422 284,410',
        labelX: 312,
        labelY: 444,
        labelAlign: 'end',
        shortMapLabel: 'Lower Emerald Pool ★',
        focusX: 326,
        focusY: 416,
      },
      parkwide: {
        points: '530,356 498,358',
        labelX: 490,
        labelY: 362,
        labelAlign: 'end',
        shortMapLabel: 'Emerald Pools ★',
        focusX: 514,
        focusY: 356,
      },
    },
  },
  {
    id: 'middle-emerald-pools',
    name: {
      en: 'Middle Emerald Pools Trail',
      'zh-TW': 'Middle Emerald Pools Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon'],
    shuttleStopIds: ['canyon-5', 'canyon-6'],
    trailheadLabel: {
      en: 'Stop 5 Zion Lodge / Stop 6 The Grotto',
      'zh-TW': 'Stop 5 Zion Lodge / Stop 6 The Grotto',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Unpaved Ledge Climb',
      'zh-TW': '開放中 · 砂岩台地山徑',
    },
    roundTripDistance: {
      en: '2.2 mi / 3.5 km RT',
      'zh-TW': '來回 2.2 英里 / 3.5 公里',
    },
    averageTime: {
      en: '1.5 hr',
      'zh-TW': '約 1.5 小時',
    },
    elevationChange: {
      en: '150 ft / 45 m',
      'zh-TW': '150 英尺 / 45 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Unpaved climb to a broad sandstone ledge that parallels the lower trail at a higher elevation right above the Lower Emerald Pool waterfall.',
      'zh-TW': '沿未鋪面岩階爬升至 Lower Emerald Pool 瀑布頂端的開闊砂岩台地，與下層步道平行於更高處俯瞰峽谷。',
    },
    winterAndSafetyNote: {
      en: 'No swimming. Stay well back from wet slickrock edges above the Lower Pool waterfall drop-off, especially when frosted in winter mornings.',
      'zh-TW': '嚴禁游泳戲水。冬季清晨瀑布頂端濕滑砂岩易結霜，請遠離崖邊落差以策安全。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Middle+Emerald+Pools+Trail%2C+Zion+National+Park%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '284,410 262,394 296,390 340,408',
        labelX: 252,
        labelY: 398,
        labelAlign: 'end',
        shortMapLabel: 'Middle Pools',
        focusX: 286,
        focusY: 396,
      },
    },
  },
  {
    id: 'upper-emerald-pool',
    name: {
      en: 'Upper Emerald Pool Trail',
      'zh-TW': 'Upper Emerald Pool Trail',
    },
    brochureGroup: 'brochure-moderate',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon'],
    shuttleStopIds: ['canyon-6', 'canyon-5'],
    trailheadLabel: {
      en: 'Stop 6 The Grotto / Stop 5 Zion Lodge',
      'zh-TW': 'Stop 6 The Grotto / Stop 5 Zion Lodge',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Cliff Amphitheater Pool',
      'zh-TW': '開放中 · 絕壁圓形劇場水潭',
    },
    roundTripDistance: {
      en: '3.0 mi / 4.8 km RT',
      'zh-TW': '來回 3.0 英里 / 4.8 公里',
    },
    averageTime: {
      en: '2 hr',
      'zh-TW': '約 2 小時',
    },
    elevationChange: {
      en: '200 ft / 61 m',
      'zh-TW': '200 英尺 / 61 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Sandy and rocky climb with minor drop-offs leading into a dramatic shaded boulder amphitheater pool at the base of a sheer 300-ft sandstone cliff.',
      'zh-TW': '自 Middle Emerald Pools 繼續向上攀行沙石岩徑，終點抵達三百呎垂直絕壁環抱的靜謐水潭。',
    },
    winterAndSafetyNote: {
      en: 'No swimming. Shaded amphitheater floor holds snow and ice longer than the lower canyon; sturdy hiking footwear recommended.',
      'zh-TW': '嚴禁下水游泳。高處岩壁環繞終日少日照，冬季易殘留積雪與結冰，建議穿著抓地力佳的健行鞋。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Upper+Emerald+Pool+Trail%2C+Zion+National+Park%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '262,394 232,374 206,358',
        labelX: 288,
        labelY: 352,
        labelAlign: 'end',
        shortMapLabel: 'Upper Emerald Pool',
        focusX: 234,
        focusY: 374,
      },
    },
  },

  // ============================================================================
  // BROCHURE — STRENUOUS (Printed Scout Lookout + Angels Landing + The Narrows)
  // ============================================================================
  {
    id: 'scout-lookout-west-rim',
    name: {
      en: 'Scout Lookout via West Rim Trail',
      'zh-TW': 'Scout Lookout via West Rim Trail',
    },
    brochureGroup: 'brochure-strenuous',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-6'],
    trailheadLabel: {
      en: 'Stop 6 The Grotto',
      'zh-TW': 'Stop 6 The Grotto',
    },
    difficulty: 'strenuous',
    status: 'open',
    statusBadge: {
      en: 'Open · No Permit Needed to Scout Lookout',
      'zh-TW': '開放中 · 至 Scout Lookout 免許可證',
    },
    roundTripDistance: {
      en: '4.2 mi / 6.8 km RT',
      'zh-TW': '來回 4.2 英里 / 6.8 公里',
    },
    averageTime: {
      en: '3 hr',
      'zh-TW': '約 3 小時',
    },
    elevationChange: {
      en: '1,000 ft / 305 m',
      'zh-TW': '1,000 英尺 / 305 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Steep paved climb up Refrigerator Canyon and all 21 tight switchbacks of Walter’s Wiggles to the sweeping Scout Lookout saddle overlooking Angels Landing and Big Bend — no permit required if turning around at Scout Lookout.',
      'zh-TW': '自 Stop 6 過橋攀登 Refrigerator Canyon 與著名的 Walter’s Wiggles 連續 21 道髮夾彎，直抵高處鞍部觀景台俯瞰 Angels Landing 脊線與大峽谷——僅走到 Scout Lookout 折返無須抽籤許可證。',
    },
    winterAndSafetyNote: {
      en: 'Long drop-offs; not for young children or anyone afraid of heights. Shaded Refrigerator Canyon & Walter’s Wiggles often hold packed snow/ice in December — carry microspikes.',
      'zh-TW': '沿途有長距離懸崖落差，不適合幼童或懼高者；12 月 Refrigerator Canyon 與髮夾彎背陰處常有結冰積雪，建議攜帶簡易冰爪。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Scout+Lookout+Zion+National+Park+UT+84767',
    svgPaths: {
      canyon: {
        points: '388,328 344,310 310,276 284,234 298,208',
        labelX: 274,
        labelY: 222,
        labelAlign: 'end',
        shortMapLabel: 'Scout Lookout',
        focusX: 318,
        focusY: 266,
      },
      parkwide: {
        points: '534,332 500,308',
        labelX: 492,
        labelY: 312,
        labelAlign: 'end',
        shortMapLabel: 'Scout Lookout',
        focusX: 516,
        focusY: 320,
      },
    },
  },
  {
    id: 'angels-landing',
    name: {
      en: 'Angels Landing (via Scout Lookout)',
      'zh-TW': 'Angels Landing（經 Scout Lookout 鎖鏈刀脊段）',
    },
    brochureGroup: 'brochure-strenuous',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-6'],
    trailheadLabel: {
      en: 'Stop 6 The Grotto (Permit Gate at Scout Lookout)',
      'zh-TW': 'Stop 6 The Grotto（Scout Lookout 查驗許可證）',
    },
    difficulty: 'strenuous',
    status: 'seasonal-caution',
    statusBadge: {
      en: '🎫 Permit + ID Required · Hazardous if Icy',
      'zh-TW': '🎫 須抽籤許可證＋證件 · 結冰高風險',
    },
    roundTripDistance: {
      en: '5.4 mi / 8.7 km RT',
      'zh-TW': '來回 5.4 英里 / 8.7 公里',
    },
    averageTime: {
      en: '4 hr',
      'zh-TW': '約 4 小時',
    },
    elevationChange: {
      en: '1,488 ft / 453 m',
      'zh-TW': '1,488 英尺 / 453 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: true,
    isTripPick: false,
    summary: {
      en: 'Iconic 0.5-mi exposed sandstone fin extending east from Scout Lookout with anchor chains and sheer 1,000+ ft drop-offs on both sides to a 5,790-ft summit panorama in the middle of Zion Canyon.',
      'zh-TW': '由 Scout Lookout 沿錨定鐵鍊攀爬 0.5 英里狹窄砂岩刀脊，兩側皆為逾千呎垂直斷崖，登頂海拔 5,790 英尺飽覽 360 度峽谷全景。',
    },
    winterAndSafetyNote: {
      en: 'MANDATORY NPS PERMIT + PHOTO ID (Recreation.gov online lottery only; non-transferable). Never attempt the chained spine during winter snow, ice, high winds, or storms.',
      'zh-TW': '【必備 NPS 線上抽籤許可證＋本人附照片證件】（僅限 Recreation.gov 線上申請且不得轉讓）；冬季遇結冰、積雪或強風時切勿攀登鎖鏈刀脊。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Angels+Landing+Zion+National+Park+UT+84767',
    svgPaths: {
      canyon: {
        points: '298,208 334,202 366,204',
        labelX: 366,
        labelY: 184,
        labelAlign: 'end',
        shortMapLabel: 'Angels Landing 🎫',
        focusX: 334,
        focusY: 204,
      },
      parkwide: {
        points: '500,308 522,292',
        labelX: 492,
        labelY: 284,
        labelAlign: 'end',
        shortMapLabel: 'Angels Landing 🎫',
        focusX: 512,
        focusY: 298,
      },
    },
  },
  {
    id: 'the-narrows-bottom-up',
    name: {
      en: 'The Narrows (via Riverside Walk)',
      'zh-TW': 'The Narrows（經 Riverside Walk 逆流涉水段）',
    },
    brochureGroup: 'brochure-strenuous',
    isOnPrintedGuide: true,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon', 'parkwide'],
    shuttleStopIds: ['canyon-9'],
    trailheadLabel: {
      en: 'Stop 9 Temple of Sinawava (Out-and-Back River Hike)',
      'zh-TW': 'Stop 9 Temple of Sinawava（Riverside Walk 終點原路折返涉水）',
    },
    difficulty: 'strenuous',
    status: 'seasonal-caution',
    statusBadge: {
      en: '❄ Cold River Wading · Closes >150 cfs',
      'zh-TW': '❄ 冬季低溫涉水 · 流量 >150 cfs 封閉',
    },
    roundTripDistance: {
      en: 'Up to 9.4 mi / 15.1 km RT (to Big Spring)',
      'zh-TW': '來回最遠 9.4 英里 / 15.1 公里（至 Big Spring 折返）',
    },
    averageTime: {
      en: 'Up to 8 hr (turn around anytime)',
      'zh-TW': '最長約 8 小時（可隨時折返）',
    },
    elevationChange: {
      en: '334 ft / 102 m',
      'zh-TW': '334 英尺 / 102 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'World-famous slot-canyon river trek where the Virgin River IS the trail, wading upstream over slippery cobbles between soaring 1,000-ft walls toward Wall Street and Big Spring (no permit needed for bottom-up day hikes).',
      'zh-TW': '享譽全球的涉水峽谷健行，整條步道即為 Virgin River 河床，於千呎狹縫峭壁間踩踏河石逆流而上（由下往上當日往返免許可證；若由 Chamberlain’s Ranch 16 英里順流而下則須申請荒野許可證）。',
    },
    winterAndSafetyNote: {
      en: 'Check weather, water levels, and flash-flood potential before attempting. December water is ~38°F–44°F — full drysuit, neoprene socks, canyoneering boots & walking stick are essential. Closes automatically when river flow exceeds 150 cfs.',
      'zh-TW': '【冬季裝備與暴洪警示】出發前務必確認天氣、水位與暴洪風險；12 月水溫僅約 3°C–7°C，下水必備全套防寒乾式防寒衣（Drysuit）、溯溪鞋與木杖，流量超過 150 cfs 即強制封閉。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Narrows+Trailhead+Temple+of+Sinawava+Zion+National+Park+UT',
    svgPaths: {
      canyon: {
        points: '386,52 392,34 388,16',
        labelX: 404,
        labelY: 28,
        labelAlign: 'start',
        shortMapLabel: 'The Narrows ❄',
        focusX: 390,
        focusY: 36,
      },
      parkwide: {
        points: '536,216 534,174',
        labelX: 544,
        labelY: 184,
        labelAlign: 'start',
        shortMapLabel: 'The Narrows ❄',
        focusX: 536,
        focusY: 194,
      },
    },
  },

  // ============================================================================
  // BROCHURE — KOLOB CANYONS (Exact 3 Hiking Guide rows + Hop Valley on Inset)
  // ============================================================================
  {
    id: 'timber-creek-overlook',
    name: {
      en: 'Timber Creek Overlook Trail',
      'zh-TW': 'Timber Creek Overlook Trail',
    },
    brochureGroup: 'brochure-kolob',
    isOnPrintedGuide: true,
    region: 'kolob-canyons',
    defaultZone: 'kolob',
    zones: ['kolob', 'parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'End of Kolob Canyons Road (Viewpoint Parking · I-15 Exit 40)',
      'zh-TW': 'Kolob Canyons Road 公路終點觀景停車場（I-15 Exit 40）',
    },
    difficulty: 'easy',
    status: 'seasonal-caution',
    statusBadge: {
      en: 'Open Weather-Permitting · Check Snow Gate at Exit 40',
      'zh-TW': '視天候開放 · 雪暴期間公路可能短暫管制',
    },
    roundTripDistance: {
      en: '1.0 mi / 1.6 km RT',
      'zh-TW': '來回 1.0 英里 / 1.6 公里',
    },
    averageTime: {
      en: '0.5 hr',
      'zh-TW': '約 30 分鐘',
    },
    elevationChange: {
      en: '100 ft / 30 m',
      'zh-TW': '100 英尺 / 30 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Follows a ridge from the 6,200-ft Kolob Canyons Viewpoint at the end of the 5-mile scenic drive to sweeping views of Timber Creek, Kolob Terrace, and the Pine Valley Mountains.',
      'zh-TW': '由 5 英里景觀公路終點的 Kolob Canyons Viewpoint 沿山脊前行，短短半小時即可飽覽 Timber Creek、Kolob Terrace 赤紅指狀岩峰與遠方 Pine Valley Mountains 遼闊山景。',
    },
    winterAndSafetyNote: {
      en: 'Pets are prohibited on all Kolob Canyons trails. At 6,200+ ft elevation, Kolob Canyons Road can close temporarily during active winter snowstorms until plowed.',
      'zh-TW': 'Kolob Canyons 所有步道均禁止攜帶寵物；海拔逾 6,200 英尺，冬季遇降雪時景觀公路偶會暫時封閉待鏟雪後重開。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Timber+Creek+Overlook+Trailhead+Kolob+Canyons+Rd+New+Harmony+UT',
    svgPaths: {
      kolob: {
        points: '326,340 310,382 294,422',
        labelX: 282,
        labelY: 410,
        labelAlign: 'end',
        shortMapLabel: 'Timber Creek Overlook',
        focusX: 310,
        focusY: 382,
      },
      parkwide: {
        points: '154,162 142,194',
        labelX: 134,
        labelY: 208,
        labelAlign: 'middle',
        shortMapLabel: 'Timber Creek',
        focusX: 148,
        focusY: 178,
      },
    },
  },
  {
    id: 'taylor-creek-trail',
    name: {
      en: 'Taylor Creek Trail (Double Arch Alcove)',
      'zh-TW': 'Taylor Creek Trail（Middle Fork 與 Double Arch Alcove）',
    },
    brochureGroup: 'brochure-kolob',
    isOnPrintedGuide: true,
    region: 'kolob-canyons',
    defaultZone: 'kolob',
    zones: ['kolob', 'parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Taylor Creek Trailhead (Kolob Canyons Road · Mile 3.2)',
      'zh-TW': 'Taylor Creek Trailhead（Kolob Canyons Road 3.2 英里處）',
    },
    difficulty: 'moderate',
    status: 'seasonal-caution',
    statusBadge: {
      en: 'Open · Max 12 People/Group · Icy Creek Crossings',
      'zh-TW': '開放中 · 每團上限 12 人 · 冬季溪石易結冰',
    },
    roundTripDistance: {
      en: '5.0 mi / 8.0 km RT',
      'zh-TW': '來回 5.0 英里 / 8.0 公里',
    },
    averageTime: {
      en: '3.5 hr',
      'zh-TW': '約 3.5 小時',
    },
    elevationChange: {
      en: '450 ft / 137 m',
      'zh-TW': '450 英尺 / 137 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Follows the Middle Fork of Taylor Creek across shallow stream stones past two historic 1930s homestead log cabins (Larson & Fife Cabins) into the soaring crimson Double Arch Alcove.',
      'zh-TW': '沿 Middle Fork of Taylor Creek 多次踏石過溪，途經 1930 年代 Larson 與 Fife 兩座拓荒木屋古蹟，直抵宏偉壯麗的 Double Arch Alcove 雙拱岩穴。',
    },
    winterAndSafetyNote: {
      en: 'Maximum 12 people per group; no pets allowed. Dozens of shallow creek crossings can be icy in December — waterproof boots and trekking poles recommended.',
      'zh-TW': '【荒野區人數上限】每團最多 12 人（我們全團 7 人符合規範），嚴禁攜帶寵物；沿途須多次踏石過溪，12 月溪畔石塊易結冰，建議穿防水健行鞋並攜帶登山杖。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Taylor+Creek+Trailhead+Kolob+Canyons+Rd+New+Harmony+UT',
    svgPaths: {
      kolob: {
        points: '342,164 426,174 514,192 598,198',
        labelX: 486,
        labelY: 158,
        labelAlign: 'middle',
        shortMapLabel: 'Taylor Creek → Double Arch',
        focusX: 472,
        focusY: 184,
      },
      parkwide: {
        points: '164,114 226,120',
        labelX: 234,
        labelY: 118,
        labelAlign: 'start',
        shortMapLabel: 'Taylor Creek',
        focusX: 196,
        focusY: 118,
      },
    },
  },
  {
    id: 'kolob-arch-la-verkin',
    name: {
      en: 'Kolob Arch via La Verkin Creek Trail',
      'zh-TW': 'Kolob Arch via La Verkin Creek Trail',
    },
    brochureGroup: 'brochure-kolob',
    isOnPrintedGuide: true,
    region: 'kolob-canyons',
    defaultZone: 'kolob',
    zones: ['kolob', 'parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Lee Pass Trailhead (Kolob Canyons Road · Mile 3.8)',
      'zh-TW': 'Lee Pass Trailhead（Kolob Canyons Road 3.8 英里處）',
    },
    difficulty: 'strenuous',
    status: 'seasonal-caution',
    statusBadge: {
      en: 'Wilderness Day Hike Open · Max 12 People/Group',
      'zh-TW': '荒野長程健行 · 每團上限 12 人',
    },
    roundTripDistance: {
      en: '14.0 mi / 22.5 km RT (6.4 mi + 0.6 mi Arch spur)',
      'zh-TW': '來回 14.0 英里 / 22.5 公里（主線 6.4 英里＋拱門支線 0.6 英里）',
    },
    averageTime: {
      en: '8 hr',
      'zh-TW': '約 8 小時',
    },
    elevationChange: {
      en: '1,037 ft / 316 m',
      'zh-TW': '1,037 英尺 / 316 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Full-day backcountry trek descending Timber Creek and following La Verkin Creek beneath red finger cliffs, with a 0.6-mi side trail north to view massive 287-ft freestanding Kolob Arch.',
      'zh-TW': '自 Lee Pass 沿 Timber Creek 與 La Verkin Creek 深入赤壁河谷的全日長程健行，轉入 0.6 英里支線即可仰望跨距達 287 英尺的巨型天然拱門 Kolob Arch。',
    },
    winterAndSafetyNote: {
      en: 'Maximum 12 people per group; no pets; overnight camping requires a Wilderness Permit. Short December daylight (~9.5 hrs) makes this a dawn-start trek for experienced hikers only.',
      'zh-TW': '荒野區每團上限 12 人、禁帶寵物（當日往返免許可證，過夜露營須申請 Wilderness Permit）；12 月白晝僅約 9.5 小時，僅適合體能充沛且天亮即出發的登山者。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Lee+Pass+Trailhead+Kolob+Canyons+Rd+New+Harmony+UT',
    svgPaths: {
      kolob: {
        points: '364,254 352,328 368,396 454,432 514,412 522,368',
        labelX: 534,
        labelY: 368,
        labelAlign: 'start',
        shortMapLabel: 'Kolob Arch (0.6 mi spur)',
        focusX: 438,
        focusY: 374,
      },
      parkwide: {
        points: '168,144 198,194 234,186',
        labelX: 332,
        labelY: 182,
        labelAlign: 'end',
        shortMapLabel: 'Kolob Arch (14 mi)',
        focusX: 200,
        focusY: 180,
      },
    },
  },
  {
    id: 'hop-valley-trail',
    name: {
      en: 'Hop Valley Trail',
      'zh-TW': 'Hop Valley Trail',
    },
    brochureGroup: 'brochure-kolob',
    isOnPrintedGuide: true,
    region: 'kolob-canyons',
    defaultZone: 'kolob',
    zones: ['kolob', 'parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Hop Valley Trailhead (Kolob Terrace Rd) ↔ La Verkin Creek Junction',
      'zh-TW': 'Hop Valley Trailhead（Kolob Terrace Rd）↔ La Verkin Creek 交會口',
    },
    difficulty: 'strenuous',
    status: 'closed',
    statusBadge: {
      en: '⛔ South Trailhead Winter Road Closed (Kolob Link Open on Foot)',
      'zh-TW': '⛔ 南端登山口冬季封路（僅可由 Lee Pass 徒步縱走連通）',
    },
    roundTripDistance: {
      en: '13.0 mi / 20.9 km RT (6.5 mi / 10.5 km one-way)',
      'zh-TW': '來回 13.0 英里 / 20.9 公里（單程 6.5 英里）',
    },
    averageTime: {
      en: '5–7 hr',
      'zh-TW': '約 5–7 小時',
    },
    elevationChange: {
      en: '790 ft / 241 m',
      'zh-TW': '790 英尺 / 241 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Shown at the bottom-right of the printed Kolob Canyons map: climbs from La Verkin Creek (0.3 mi east of the Kolob Arch spur) through a deep sandy ranching valley framed by red Navajo sandstone walls toward Kolob Terrace.',
      'zh-TW': '官方摺頁左下角 Kolob Canyons 地圖右下段標示路線：自 Kolob Arch 岔路口以東 0.3 英里處轉向南行，穿越赤紅砂岩巨壁夾峙的開闊沙質溪谷通往 Kolob Terrace 高原。',
    },
    winterAndSafetyNote: {
      en: 'Hop Valley Trailhead sits above the Maloney Hill winter snow gate on Kolob Terrace Road (closed to vehicles in winter); max 12 people/group; do NOT drink stream water in Hop Valley due to livestock grazing upstream.',
      'zh-TW': '南端 Hop Valley 登山口位於 Kolob Terrace Road 冬季雪季封路柵欄上方（12 月車輛無法抵達）；荒野每團上限 12 人，且因上游牧場放牧，溪水即使過濾亦不可飲用。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Hop+Valley+Trailhead+Kolob+Terrace+Rd+Virgin+UT',
    svgPaths: {
      kolob: {
        points: '514,412 552,438 586,496',
        labelX: 544,
        labelY: 486,
        labelAlign: 'end',
        shortMapLabel: 'Hop Valley Trail ✕',
        focusX: 552,
        focusY: 454,
      },
      parkwide: {
        points: '234,196 276,226 306,248',
        labelX: 274,
        labelY: 252,
        labelAlign: 'middle',
        shortMapLabel: 'Hop Valley ✕',
        focusX: 272,
        focusY: 224,
      },
    },
  },

  // ============================================================================
  // EXTENDED OFFICIAL NPS TRAILS (10 Regional Trails across all 5 NPS Regions)
  // ============================================================================
  {
    id: 'hidden-canyon-trail',
    name: {
      en: 'Hidden Canyon Trail',
      'zh-TW': 'Hidden Canyon Trail',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'zion-canyon',
    defaultZone: 'canyon',
    zones: ['canyon'],
    shuttleStopIds: ['canyon-7'],
    trailheadLabel: {
      en: 'Stop 7 Weeping Rock (Closed Junction)',
      'zh-TW': 'Stop 7 Weeping Rock（封閉岔路口）',
    },
    difficulty: 'strenuous',
    status: 'closed',
    statusBadge: {
      en: '⛔ Long-Term Rockfall Closure',
      'zh-TW': '⛔ 巨型落石長期封閉',
    },
    roundTripDistance: {
      en: '2.5 mi / 4.0 km RT',
      'zh-TW': '來回 2.5 英里 / 4.0 公里',
    },
    averageTime: {
      en: '2.5 hr',
      'zh-TW': '約 2.5 小時',
    },
    elevationChange: {
      en: '850 ft / 259 m',
      'zh-TW': '850 英尺 / 259 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Historic cliff-face switchback route branching off above Weeping Rock into a hanging slot canyon.',
      'zh-TW': '昔日自 Weeping Rock 上方沿陡峭崖壁之字形攀升至懸谷裂隙的高難度步道。',
    },
    winterAndSafetyNote: {
      en: 'INDEFINITELY CLOSED due to the massive Cable Mountain rockfall that buried the East Rim / Echo Canyon switchbacks above Weeping Rock (Weeping Rock alcove itself reopened Sept 2025, but Hidden Canyon remains closed).',
      'zh-TW': '【長期封閉】因 Cable Mountain 巨型落石掩埋 Weeping Rock 上方的東壁之字形山徑，Hidden Canyon 與通往 Observation Point 的西側谷底路線仍無限期封閉（僅下方 Weeping Rock 觀景凹洞開放）。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Hidden+Canyon+Trail%2C+Zion+National+Park%2C+UT+84767',
    svgPaths: {
      canyon: {
        points: '456,238 504,258 552,276',
        labelX: 560,
        labelY: 280,
        labelAlign: 'start',
        shortMapLabel: 'Hidden Canyon ✕',
        focusX: 506,
        focusY: 258,
      },
    },
  },
  {
    id: 'many-pools-route',
    name: {
      en: 'Many Pools Trail (Cross-Country Route)',
      'zh-TW': 'Many Pools Trail（東側壺穴砂岩野徑）',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'east-rim',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Zion–Mt. Carmel Hwy (~1.8 mi East of Big Tunnel)',
      'zh-TW': 'Zion–Mt. Carmel Hwy（大隧道以東約 1.8 英里處）',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Unmarked Slickrock Drainage',
      'zh-TW': '開放中 · 無路標砂岩壺穴路線',
    },
    roundTripDistance: {
      en: '2.2 mi / 3.5 km RT',
      'zh-TW': '來回 2.2 英里 / 3.5 公里',
    },
    averageTime: {
      en: '2 hr',
      'zh-TW': '約 2 小時',
    },
    elevationChange: {
      en: '350 ft / 107 m',
      'zh-TW': '350 英尺 / 107 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Unmarked cross-country slickrock route climbing a scenic sandstone drainage along Upper Pine Creek dotted with dozens of water-carved potholes reflecting cross-bedded Navajo sandstone domes.',
      'zh-TW': '位於東側景觀公路旁、沿 Upper Pine Creek 砂岩河谷緩步上行的無路標野徑，沿途遍布數十座雨雪積水映照斜交層砂岩倒影的天然壺穴。',
    },
    winterAndSafetyNote: {
      en: 'Pullout parking on UT-9 near the small second tunnel; walk around potholes (never wade through fragile pothole ecosystems) and avoid wet or icy slickrock slopes.',
      'zh-TW': '於 UT-9 第二座短隧道附近路側停車進入；請繞行水窪切勿踩踏脆弱的壺穴生態，冬季砂岩結冰或潮濕時斜坡較滑請特別留意。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Many+Pools+Trailhead+Zion+National+Park+UT',
    svgPaths: {
      parkwide: {
        points: '724,422 732,390 742,364',
        labelX: 734,
        labelY: 346,
        labelAlign: 'start',
        shortMapLabel: 'Many Pools',
        focusX: 732,
        focusY: 390,
      },
    },
  },
  {
    id: 'observation-point-east-mesa',
    name: {
      en: 'Observation Point via East Mesa Trail',
      'zh-TW': 'Observation Point via East Mesa Trail',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'east-rim',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'East Mesa Trailhead (Via North Fork Rd / Zion Ponderosa)',
      'zh-TW': 'East Mesa Trailhead（經東區高原 North Fork Rd 土路）',
    },
    difficulty: 'moderate',
    status: 'seasonal-caution',
    statusBadge: {
      en: '❄ Only Open Route to Observation Pt · Winter Mud/Snow Roads',
      'zh-TW': '❄ 通往 Observation Point 唯一開放路線 · 冬季土路泥濘積雪',
    },
    roundTripDistance: {
      en: '6.8 mi / 11.0 km RT',
      'zh-TW': '來回 6.8 英里 / 11.0 公里',
    },
    averageTime: {
      en: '3 hr',
      'zh-TW': '約 3 小時',
    },
    elevationChange: {
      en: '300 ft / 90 m',
      'zh-TW': '300 英尺 / 90 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'High-plateau ponderosa pine trail crossing level mesa top from the east boundary directly to the 6,521-ft Observation Point cliff rim — looking straight DOWN onto Angels Landing and the entire length of Zion Canyon.',
      'zh-TW': '自園區東側高原森林平緩穿越台地，直抵海拔 6,521 英尺的 Observation Point 懸崖頂端，由高空俯視下方的 Angels Landing 與整條 Zion Canyon 壯闊縱谷。',
    },
    winterAndSafetyNote: {
      en: 'ONLY open trail to Observation Point since the Weeping Rock / Echo Canyon rockfall closure. Unpaved dirt roads beyond Zion Ponderosa require high-clearance 4WD or shuttles and frequently become impassable with deep mud/snow in December; park ONLY in designated trailhead spaces.',
      'zh-TW': '自谷底 Weeping Rock 落石封閉後，此為抵達 Observation Point 最主要的開放路線；惟園區外最後一段未鋪面泥土路於 12 月常因積雪或融雪泥濘難以讓一般租車通行，切勿冒險駛入泥濘路段，且僅限停放於指定車位。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=East+Mesa+Trailhead+Observation+Point+Zion+National+Park+UT',
    svgPaths: {
      parkwide: {
        points: '724,238 656,250 594,262',
        labelX: 836,
        labelY: 248,
        labelAlign: 'end',
        shortMapLabel: 'Observation Pt (East Mesa) ❄',
        focusX: 656,
        focusY: 250,
      },
    },
  },
  {
    id: 'east-rim-trail',
    name: {
      en: 'East Rim Trail (East Entrance to Stave Spring)',
      'zh-TW': 'East Rim Trail（East Entrance 至 Stave Spring 段）',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'east-rim',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'East Entrance Ranger Station (UT-9)',
      'zh-TW': 'East Entrance 東口檢查站（UT-9）',
    },
    difficulty: 'strenuous',
    status: 'seasonal-caution',
    statusBadge: {
      en: '❄ Open to High Rim · Does NOT Connect to Canyon Floor',
      'zh-TW': '❄ 高原段開放 · 不通谷底 Weeping Rock',
    },
    roundTripDistance: {
      en: '11.8 mi / 19.0 km RT (to Stave Spring)',
      'zh-TW': '來回 11.8 英里 / 19.0 公里（至 Stave Spring 折返）',
    },
    averageTime: {
      en: '6 hr',
      'zh-TW': '約 6 小時',
    },
    elevationChange: {
      en: '1,000 ft / 305 m',
      'zh-TW': '1,000 英尺 / 305 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Climbs 1,000 ft out of Clear Creek behind the East Entrance Ranger Station past Checkerboard Mesa views onto the forested 6,400-ft East Rim plateau to Jolley Gulch and Stave Spring.',
      'zh-TW': '自東口檢查站後方攀升千呎越過 Clear Creek 與 Checkerboard Mesa 北側山脊，登上 6,400 英尺松林高原通往 Jolley Gulch 與 Stave Spring。',
    },
    winterAndSafetyNote: {
      en: 'CRITICAL CLOSURE NOTE: Due to the Echo Canyon rockfall above Weeping Rock, East Rim Trail CANNOT descend into Zion Canyon — all hikers must exit back via East Entrance or Stave Spring. Expect snow at 6,400 ft in winter.',
      'zh-TW': '【重要路線中斷提醒】因 Echo Canyon / Weeping Rock 上方巨型落石長期封閉，本步道無法下切至 Zion Canyon 谷底，必須原路折返或由東側高原進出；冬季高海拔常有積雪。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=East+Rim+Trailhead+East+Entrance+Zion+National+Park+UT',
    svgPaths: {
      parkwide: {
        points: '776,432 748,374 718,322',
        labelX: 836,
        labelY: 404,
        labelAlign: 'end',
        shortMapLabel: 'East Rim Trail ❄',
        focusX: 748,
        focusY: 374,
      },
    },
  },
  {
    id: 'cable-deertrap-mountain',
    name: {
      en: 'Cable Mountain & Deertrap Mountain Trails',
      'zh-TW': 'Cable Mountain & Deertrap Mountain Trails',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'east-rim',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Stave Spring Trailhead (East Zion High Plateau)',
      'zh-TW': 'Stave Spring Trailhead（東側高原登山口）',
    },
    difficulty: 'strenuous',
    status: 'seasonal-caution',
    statusBadge: {
      en: '❄ High Rim Spurs · Snowy Dirt Access Roads',
      'zh-TW': '❄ 高原懸崖支線 · 冬季聯外土路積雪',
    },
    roundTripDistance: {
      en: '7.0–9.8 mi / 11.2–15.8 km RT (from Stave Spring)',
      'zh-TW': '自 Stave Spring 來回 7.0–9.8 英里 / 11.2–15.8 公里',
    },
    averageTime: {
      en: '3–5 hr',
      'zh-TW': '約 3–5 小時',
    },
    elevationChange: {
      en: '200–700 ft / 60–210 m',
      'zh-TW': '200–700 英尺 / 60–210 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Remote East Rim plateau spurs leading to the preserved 1901 Cable Mountain timber Draw Works perched 2,000 ft above Big Bend and the panoramic south-rim promontory of Deertrap Mountain.',
      'zh-TW': '延伸自東側高原的兩條壯麗懸崖支線，分別通往 1901 年運送木材下峽谷的 Cable Mountain Draw Works 歷史木造索道遺跡，以及俯瞰南段主峽谷的 Deertrap Mountain 絕壁觀景點。',
    },
    winterAndSafetyNote: {
      en: 'Stave Spring unpaved access roads beyond the east boundary are unplowed and muddy/snowbound in December; unfenced 2,000-ft cliff rims.',
      'zh-TW': '通往 Stave Spring 的園區外泥土路冬季不鏟雪、極易泥濘封阻，不適合一般租車前往；懸崖頂端完全無護欄請保持安全距離。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Stave+Spring+Trailhead+Cable+Mountain+Zion+National+Park+UT',
    svgPaths: {
      parkwide: {
        points: '718,322 642,312 586,318',
        labelX: 836,
        labelY: 314,
        labelAlign: 'end',
        shortMapLabel: 'Cable & Deertrap Mtn ❄',
        focusX: 650,
        focusY: 316,
      },
    },
  },
  {
    id: 'northgate-peaks-trail',
    name: {
      en: 'Northgate Peaks Trail',
      'zh-TW': 'Northgate Peaks Trail',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'kolob-terrace',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Wildcat Canyon Trailhead (Upper Kolob Terrace Road)',
      'zh-TW': 'Wildcat Canyon Trailhead（Kolob Terrace Road 高海拔段）',
    },
    difficulty: 'moderate',
    status: 'closed',
    statusBadge: {
      en: '⛔ Winter Road Snow Closure Above Maloney Hill',
      'zh-TW': '⛔ 冬季積雪封路（Maloney Hill 以上關閉）',
    },
    roundTripDistance: {
      en: '4.2 mi / 6.8 km RT',
      'zh-TW': '來回 4.2 英里 / 6.8 公里',
    },
    averageTime: {
      en: '2 hr',
      'zh-TW': '約 2 小時',
    },
    elevationChange: {
      en: '100 ft / 30 m',
      'zh-TW': '100 英尺 / 30 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Level ponderosa-forest walk along the 7,000-ft Kolob Terrace plateau ending on a dramatic lava-capped sandstone viewpoint between East and West Northgate Peaks overlooking the Great West Canyon.',
      'zh-TW': '穿行於海拔 7,000 英尺高地松林的平緩森林步道，終點觀景岩台坐落於東西雙峰之間，可俯瞰遼闊的 Great West Canyon 荒野峽谷。',
    },
    winterAndSafetyNote: {
      en: 'WINTER ROAD CLOSURE: Kolob Terrace Road is seasonally gated for winter snow at Maloney Hill (~5 miles below Wildcat Canyon Trailhead), making Northgate Peaks unreachable by car in late December.',
      'zh-TW': '【冬季季節性封路】Kolob Terrace Road 每年冬季於 Maloney Hill 設置雪季柵欄封閉（距登山口尚有約 5 英里），12 月下旬一般車輛無法抵達此登山口。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Wildcat+Canyon+Trailhead+Kolob+Terrace+Rd+Virgin+UT',
    svgPaths: {
      parkwide: {
        points: '342,164 374,192 398,214',
        labelX: 342,
        labelY: 150,
        labelAlign: 'middle',
        shortMapLabel: 'Northgate Peaks ✕',
        focusX: 368,
        focusY: 192,
      },
    },
  },
  {
    id: 'subway-left-fork',
    name: {
      en: 'The Subway (Left Fork of North Creek — Bottom-Up)',
      'zh-TW': 'The Subway（Left Fork of North Creek 荒野溯溪路線）',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'kolob-terrace',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: [],
    trailheadLabel: {
      en: 'Left Fork Trailhead (Kolob Terrace Road · 8.5 mi N of Virgin)',
      'zh-TW': 'Left Fork Trailhead（Virgin 以北 8.5 英里處）',
    },
    difficulty: 'strenuous',
    status: 'seasonal-caution',
    statusBadge: {
      en: '🎫 Wilderness Permit Required · Icy Boulder Scramble',
      'zh-TW': '🎫 須荒野許可證 · 冬季結冰溯溪高難度',
    },
    roundTripDistance: {
      en: '9.0 mi / 14.5 km RT',
      'zh-TW': '來回 9.0 英里 / 14.5 公里',
    },
    averageTime: {
      en: '6–8 hr',
      'zh-TW': '約 6–8 小時',
    },
    elevationChange: {
      en: '1,300 ft / 396 m',
      'zh-TW': '1,300 英尺 / 396 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: true,
    isTripPick: false,
    summary: {
      en: 'Unmaintained wilderness route dropping 400 ft into the Left Fork gorge and scrambling upstream over boulders and cascading pools into the famous tubular sandstone chamber of The Subway.',
      'zh-TW': '無人工步道的荒野溯溪路線，陡降 400 英尺切入 Left Fork 峽谷後沿溪床巨石與水潭逆流攀爬，終點抵達如地鐵隧道般圓弧雕刻的砂岩奇景 The Subway。',
    },
    winterAndSafetyNote: {
      en: 'MANDATORY WILDERNESS PERMIT + PHOTO ID for ALL hikers year-round (max 12 people; Left Fork Trailhead sits below the Maloney Hill snow gate, so the road is usually open, while icy creek crossings require drysuits/neoprene & route-finding skills).',
      'zh-TW': '【全年必備 Wilderness Permit 荒野許可證＋證件】（每團上限 12 人）；Left Fork 登山口位於雪季封路柵欄下方通常可開車抵達，但 12 月溪水結冰濕滑且需找路溯溪，僅限具備專業防寒溯溪裝備者前往。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Left+Fork+Trailhead+Kolob+Terrace+Rd+Virgin+UT',
    svgPaths: {
      parkwide: {
        points: '316,314 332,304 344,296',
        labelX: 318,
        labelY: 326,
        labelAlign: 'end',
        shortMapLabel: 'The Subway 🎫❄',
        focusX: 332,
        focusY: 304,
      },
    },
  },
  {
    id: 'lava-point-west-rim-top-down',
    name: {
      en: 'West Rim Trail (Top-Down from Lava Point)',
      'zh-TW': 'West Rim Trail（由 Lava Point 高原下切全線）',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'kolob-terrace',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: ['canyon-6'],
    trailheadLabel: {
      en: 'Lava Point / Upper West Rim Trailhead (7,890 ft)',
      'zh-TW': 'Lava Point / Upper West Rim Trailhead（海拔 7,890 英尺）',
    },
    difficulty: 'strenuous',
    status: 'closed',
    statusBadge: {
      en: '⛔ CLOSED for Winter Snow (Lava Point Rd Closed)',
      'zh-TW': '⛔ 冬季積雪封閉（Lava Point Road 季節性關閉）',
    },
    roundTripDistance: {
      en: '14.2 mi / 22.9 km one-way (to The Grotto Stop 6)',
      'zh-TW': '單程 14.2 英里 / 22.9 公里（下切至 Stop 6 The Grotto）',
    },
    averageTime: {
      en: '8–9 hr',
      'zh-TW': '約 8–9 小時',
    },
    elevationChange: {
      en: '1,500 ft climb / 3,500 ft descent',
      'zh-TW': '爬升 1,500 英尺 / 下降 3,500 英尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Epic high-rim traverse from 7,890-ft Lava Point along fiery sandstone cliffs overlooking Phantom Valley before descending Telephone Canyon and Scout Lookout into Zion Canyon.',
      'zh-TW': '自海拔 7,890 英尺的 Lava Point 沿高原懸崖縱走俯瞰 Phantom Valley，再經 Telephone Canyon 與 Scout Lookout 一路下切至主峽谷的經典長程縱走。',
    },
    winterAndSafetyNote: {
      en: 'CLOSED IN WINTER: NPS closes Lava Point Road, Lava Point Campground, and upper West Rim vehicle access each winter due to deep snowpack (lower West Rim up to Scout Lookout from Stop 6 remains open!).',
      'zh-TW': '【冬季封閉】因近八千呎高海拔厚雪，NPS 每年冬季封閉 Lava Point Road 與上段登山口車輛通行（若欲體驗 West Rim 精華段，仍可由峽谷 Stop 6 往上走至 Scout Lookout）。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Lava+Point+Overlook+Zion+National+Park+UT',
    svgPaths: {
      parkwide: {
        points: '446,126 462,188 486,250 500,308',
        labelX: 454,
        labelY: 114,
        labelAlign: 'middle',
        shortMapLabel: 'Lava Pt / Upper West Rim ✕',
        focusX: 468,
        focusY: 210,
      },
    },
  },
  {
    id: 'chinle-trail',
    name: {
      en: 'Chinle Trail (Petrified Forest)',
      'zh-TW': 'Chinle Trail（低海拔矽化木沙漠步道）',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'southwest-desert',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: ['springdale-8', 'springdale-9'],
    trailheadLabel: {
      en: 'Anasazi Way Trailhead (Off SR-9 in South Springdale / Rockville)',
      'zh-TW': 'Anasazi Way 登山口（Springdale 南側與 Rockville 交界 SR-9 轉入）',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Warm Low-Elevation Winter Sun',
      'zh-TW': '開放中 · 冬季低海拔溫暖向陽',
    },
    roundTripDistance: {
      en: 'Up to 16.2 mi / 26.1 km RT (popular 4–6 mi Petrified Forest turnaround)',
      'zh-TW': '來回最遠 16.2 英里 / 26.1 公里（常見走 4–6 英里賞矽化木折返）',
    },
    averageTime: {
      en: '2–6 hr (turn around anytime)',
      'zh-TW': '約 2–6 小時（可隨時折返）',
    },
    elevationChange: {
      en: '600 ft / 183 m',
      'zh-TW': '600 英尺 / 183 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Sunny 4,000-ft desert bench traverse beneath the towering southwest walls of Mount Kinesava and West Temple through pinyon-juniper mesa scattered with colorful 200-million-year-old petrified wood logs.',
      'zh-TW': '沿海拔約 4,000 英尺的向陽沙漠台地前行，近距離仰望 Mount Kinesava 與 West Temple 赤紅巨壁，沿途散布兩億年前的彩色矽化木化石（嚴禁撿拾帶走）。',
    },
    winterAndSafetyNote: {
      en: 'Best snow-free winter trail right next to Springdale. Stay strictly on durable trail tread to protect fragile dark biological soil crusts; no pets allowed; leave all petrified wood in place.',
      'zh-TW': '緊鄰 Springdale 最溫暖無雪的冬日健行路線；請走在既有步道上以免踩壞脆弱的沙漠生物土壤結皮（Biological Soil Crust），禁帶寵物並嚴禁撿拾任何矽化木。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Chinle+Trailhead+Anasazi+Way+Springdale+UT+84767',
    svgPaths: {
      parkwide: {
        points: '448,504 396,516 346,502',
        labelX: 404,
        labelY: 544,
        labelAlign: 'middle',
        shortMapLabel: 'Chinle Trail',
        focusX: 396,
        focusY: 512,
      },
    },
  },
  {
    id: 'coalpits-wash-trail',
    name: {
      en: 'Coalpits Wash Trail',
      'zh-TW': 'Coalpits Wash Trail',
    },
    brochureGroup: 'extended-nps',
    isOnPrintedGuide: false,
    region: 'southwest-desert',
    defaultZone: 'parkwide',
    zones: ['parkwide'],
    shuttleStopIds: ['springdale-9'],
    trailheadLabel: {
      en: 'Coalpits Wash Pullout (SR-9 · 1.5 mi West of Rockville / ~3 mi E of Grafton turnoff)',
      'zh-TW': 'Coalpits Wash 路側停車場（Rockville 以西約 1.5 英里 SR-9 旁）',
    },
    difficulty: 'moderate',
    status: 'open',
    statusBadge: {
      en: 'Open · Low-Desert Wash & Spring Oasis',
      'zh-TW': '開放中 · 低海拔沙漠河谷與湧泉綠洲',
    },
    roundTripDistance: {
      en: '7.2 mi / 11.6 km RT (to Coalpits Spring)',
      'zh-TW': '來回 7.2 英里 / 11.6 公里（至 Coalpits Spring 湧泉折返）',
    },
    averageTime: {
      en: '3–4 hr',
      'zh-TW': '約 3–4 小時',
    },
    elevationChange: {
      en: '300 ft / 91 m',
      'zh-TW': '300 英尺 / 91 公尺',
    },
    petsAllowed: false,
    bikesAllowed: false,
    permitRequired: false,
    isTripPick: false,
    summary: {
      en: 'Lowest-elevation trail in Zion National Park (~3,660 ft), following a quiet sandy desert wash framed by crimson mesas north to cottonwood-shaded Coalpits Spring and the Chinle/Scoggins trail junctions.',
      'zh-TW': 'Zion National Park 全園海拔最低（約 3,660 英尺）的沙漠河谷步道，沿赤色砂岩台地間的溪谷北上抵達綠樹成蔭的 Coalpits Spring 湧泉與 Chinle 交會口。',
    },
    winterAndSafetyNote: {
      en: 'Warmest winter hiking zone in the park; unbridged shallow stream crossings and soft sand sections; no pets allowed.',
      'zh-TW': '全園冬季最溫暖無雪的河谷路線，含淺溪踏石與鬆軟沙地路段；禁止攜帶寵物。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Coalpits+Wash+Trailhead+SR-9+Virgin+UT+84779',
    svgPaths: {
      parkwide: {
        points: '258,546 298,518 346,502',
        labelX: 252,
        labelY: 572,
        labelAlign: 'start',
        shortMapLabel: 'Coalpits Wash',
        focusX: 300,
        focusY: 522,
      },
    },
  },
];

export const ZION_SHUTTLE_SCHEDULE_WINDOWS: readonly ZionShuttleModeWindow[] = [
  {
    id: 'dec-23-25-private-cars',
    dateWindow: {
      en: 'Nov 29 – Fri Dec 25, 2026 (Includes Our Dec 23–25 Days)',
      'zh-TW': '2026/11/29 – 12/25（週五）（涵蓋我們 12/23–25 前三天）',
    },
    modeBadge: {
      en: '🚗 No Shuttles · Private Cars Allowed on Scenic Drive',
      'zh-TW': '🚗 接駁車停駛 · 開放私家車駛入 Scenic Drive',
    },
    summary: {
      en: 'Park shuttles do NOT run through Dec 25. Drive your rental cars directly up Zion Canyon Scenic Drive to Zion Lodge, The Grotto, and Temple of Sinawava — enter before 8:00–8:30 AM or after ~3:00 PM because NPS temporarily closes Canyon Junction gate midday (~9:30 AM–2:30 PM) once ~400 canyon spaces fill.',
      'zh-TW': '12/25 前無園區接駁車，可自行開車直達 Zion Lodge、The Grotto 與 Temple of Sinawava；惟峽谷內約 400 個車位常於 09:30–14:30 客滿而於 Canyon Junction 暫時管制，建議 08:00–08:30 前或 15:00 後進谷（12/25 聖誕晚餐請於 17:00–17:15 抵達停車）。',
    },
  },
  {
    id: 'dec-26-jan-2-holiday-shuttle',
    dateWindow: {
      en: 'Sat Dec 26, 2026 – Sat Jan 2, 2027 (Includes Our Sat Dec 26 Split Day)',
      'zh-TW': '2026/12/26（週六）– 2027/1/2（涵蓋 12/26 五人免開車遊園日）',
    },
    modeBadge: {
      en: '🚌 Mandatory Free Holiday Shuttle · No Cars North of Stop 3',
      'zh-TW': '🚌 全面改搭免費假日接駁車 · Stop 3 以北禁行私家車',
    },
    summary: {
      en: 'Zion Canyon Line: 8:00 AM first bus from Visitor Center (every 5–10 min), 4:30 PM last bus up-canyon, 5:45 PM STRICT final bus departing Stop 9 Temple of Sinawava. Springdale Town Line: 8:00 AM–6:00 PM (every 10–15 min) from S9 through S4/S5 (our hotel!) to S1 park pedestrian bridge. Free, no tickets needed; bicycles must pull over and stop to let shuttles pass.',
      'zh-TW': '峽谷線：08:00 首班自 Visitor Center 發車（每 5–10 分鐘一班）、16:30 最後上山接駁車、17:45 最後一班自 Stop 9 下山。Springdale 鎮內線：08:00–18:00（每 10–15 分鐘一班）串聯飯店旁 S4/S5 至 S1 行人橋。全程免費免預約；自行車遇接駁車須靠邊完全停讓。',
    },
  },
];

export const ZION_SHUTTLE_LAST_BUS_WARNING: LocalizedText = {
  en: 'NPS Brochure Warning: Be mindful of the time you board the shuttle back to Zion Canyon Visitor Center at the end of the day. Do NOT wait for the 5:45 PM last shuttle — if the last shuttle is full or missed, you may have to walk up to 9 miles back in the dark!',
  'zh-TW': '【官方摺頁最後一班接駁車警示】傍晚請務必提早搭車返回 Zion Canyon Visitor Center，切勿拖到 17:45 最後一班接駁車才排隊——若最後一班接駁車客滿或錯過，將被迫在入夜寒風中步行長達 8–9 英里出峽谷！',
};

export const ZION_SAFETY_AND_PERMIT_RULES: readonly ZionSafetyRuleItem[] = [
  {
    id: 'angels-landing-permit',
    badge: {
      en: '🎫 Angels Landing Permit',
      'zh-TW': '🎫 Angels Landing 抽籤許可證',
    },
    title: {
      en: 'Online Lottery Only + Carry Photo ID (Free Wi-Fi at VC & Zion Lodge)',
      'zh-TW': '僅限線上抽籤申請＋隨身攜帶附照片證件（Visitor Center 與 Zion Lodge 提供免費 Wi-Fi）',
    },
    detail: {
      en: 'Hikers going beyond Scout Lookout onto Angels Landing must apply online at Recreation.gov (free public Wi-Fi is available at Visitor Centers and Zion Lodge). Carry your permit and matching photo ID on the trail; permits are strictly non-transferable.',
      'zh-TW': '超越 Scout Lookout 攀登 Angels Landing 鎖鏈段必須事先於 Recreation.gov 線上抽籤（Visitor Center 與 Zion Lodge 皆提供免費 Wi-Fi）；健行時請隨身攜帶許可證與本人附照片證件，許可證嚴禁轉讓。',
    },
  },
  {
    id: 'wilderness-and-group-limits',
    badge: {
      en: '🏕️ Wilderness & Pets Rules',
      'zh-TW': '🏕️ 荒野許可與寵物規範',
    },
    title: {
      en: 'Subway / Top-Down Narrows Permits · Max 12/Group · Pets on Pa’rus ONLY',
      'zh-TW': 'The Subway 須許可證 · 荒野每團上限 12 人 · 僅 Pa’rus 可帶寵物',
    },
    detail: {
      en: 'Permits are required for The Subway (Left Fork), Top-Down Narrows, technical canyoneering, and all overnight backpack trips. Wilderness trails (including Kolob Canyons) cap group size at 12 people. Leashed pets are permitted ONLY on Pa’rus Trail, campgrounds, and paved parking areas — never on shuttles or other trails.',
      'zh-TW': 'The Subway、上而下縱走 The Narrows、技術溪降與所有過夜露營均須申請 Wilderness Permit；荒野步道（含 Kolob Canyons）每團人數上限 12 人。繫繩寵物全園僅限行走 Pa’rus Trail 與露營區柏油路，嚴禁進入其他步道或搭乘接駁車。',
    },
  },
  {
    id: 'tunnel-and-river-safety',
    badge: {
      en: '🌊 River, Flash Flood & Tunnel Rules',
      'zh-TW': '🌊 暴洪、河水警示與隧道管制',
    },
    title: {
      en: 'Check Flash Flood & >150 cfs Narrows Closures · Tunnel Size Limits',
      'zh-TW': '出發前確認暴洪與 >150 cfs 封閉標準 · 隧道禁行單車與行人',
    },
    detail: {
      en: 'Always check weather, Virgin River cfs flow, and flash-flood potential before entering The Narrows, Subway, or narrow canyons, and avoid contact with toxic cyanobacteria mats in river water. No pedestrians or bicycles are allowed inside the 1.1-mi Zion–Mt. Carmel Tunnel; oversized RVs/trailers require a tunnel escort.',
      'zh-TW': '進入狹縫峽谷前務必確認天氣與水位流量（超過 150 cfs 或發布暴洪警報即封閉），並避免飲用河水或接觸河床藍綠菌；全長 1.1 英里的 Zion–Mt. Carmel Tunnel 嚴禁行人與自行車進入（一般休旅與房車可直接通行，大型露營車須申請隧道護送）。',
    },
  },
];

export const ZION_EMERGENCY_CONTACTS: readonly ZionEmergencyContact[] = [
  {
    id: 'emergency-911',
    title: {
      en: '24-Hour Emergency Response: Call 911',
      'zh-TW': '24 小時緊急救護與報案專線：撥打 911',
    },
    detail: {
      en: 'For life-threatening medical, fire, or search-and-rescue emergencies anywhere in Zion National Park or Springdale, dial or text 911 immediately.',
      'zh-TW': '於園區或 Springdale 遇緊急醫療、火災或山難搜救需求，請立即撥打或傳簡訊至 911。',
    },
    phone: '911',
  },
  {
    id: 'park-dispatch',
    title: {
      en: 'Zion Park Emergencies (Daylight Hours): (435) 772-3322',
      'zh-TW': 'Zion 園區日間緊急通報專線：(435) 772-3322',
    },
    detail: {
      en: 'Direct NPS Zion emergency dispatch line during daylight hours as printed on the official Zion Information Guide (general park information: 435-772-3256).',
      'zh-TW': '官方導覽摺頁所列之日間國家公園緊急調度專線（一般園區語音與服務諮詢可撥 435-772-3256）。',
    },
    phone: '(435) 772-3322',
  },
  {
    id: 'lion-blvd-clinic',
    title: {
      en: 'Zion Canyon Medical Clinic (Lion Boulevard Behind Town Hall)',
      'zh-TW': 'Zion Canyon Medical Clinic（Springdale 市政廳後方 Lion Blvd 診所）',
    },
    detail: {
      en: '120 Lion Blvd, Springdale (near Springdale Shuttle Stop S2) — seasonal/limited weekday clinic hours right in town.',
      'zh-TW': '位於 120 Lion Blvd（近鎮內接駁車 S2 站、Springdale Town Hall 後方），提供鎮內限定時段門診服務。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Medical+Clinic+120+Lion+Blvd+Springdale+UT+84767',
  },
  {
    id: 'hurricane-urgent-care',
    title: {
      en: 'Hurricane Urgent Care (~30 Minutes West on SR-9)',
      'zh-TW': 'Hurricane 急診門診中心（沿 SR-9 往西車程約 30 分鐘）',
    },
    detail: {
      en: 'Nearest full urgent care clinics in the town of Hurricane, UT (~22 mi / 30 min west of Springdale via SR-9).',
      'zh-TW': '距離園區最近的完整急診門診（Urgent Care）位於 Hurricane 鎮（沿 SR-9 往西約 22 英里／30 分鐘車程）。',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Intermountain+Hurricane+Valley+InstaCare+Hurricane+UT',
  },
  {
    id: 'st-george-hospital',
    title: {
      en: 'St. George Regional Hospital (Nearest 24/7 Full Emergency Hospital)',
      'zh-TW': 'St. George Regional Hospital（最近 24 小時大型綜合急診醫院）',
    },
    detail: {
      en: '1380 E Medical Center Dr, St. George, UT (~43 mi / 55 min southwest via SR-9 & I-15) — Level II trauma center and nearest full hospital.',
      'zh-TW': '位於 St. George（1380 E Medical Center Dr，車程約 55 分鐘），為周邊最近之 24 小時全科急診與二級創傷中心醫院。',
    },
    phone: '(435) 251-1000',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=St.+George+Regional+Hospital+1380+E+Medical+Center+Dr+St.+George+UT+84790',
  },
];

export const ZION_STOP_FACILITY_LABELS: Readonly<Record<ZionStopFacilityId, LocalizedText>> = {
  restrooms: { en: '🚻 Restrooms', 'zh-TW': '🚻 洗手間' },
  water: { en: '💧 Drinking Water', 'zh-TW': '💧 飲水補給' },
  dining: { en: '🍴 Dining', 'zh-TW': '🍴 餐飲服務' },
  lodging: { en: '🏨 Lodging', 'zh-TW': '🏨 飯店住宿' },
  picnic: { en: '🧺 Picnic Area', 'zh-TW': '🧺 野餐區' },
  campground: { en: '⛺ Campground', 'zh-TW': '⛺ 露營區' },
  'pets-at-parus': { en: '🐾 Leashed Pets (Pa’rus)', 'zh-TW': '🐾 可帶寵物（限 Pa’rus）' },
  biking: { en: '🚲 Biking Access', 'zh-TW': '🚲 自行車通行' },
  clinic: { en: '✚ Clinic Nearby', 'zh-TW': '✚ 鄰近診所' },
};

export const ZION_TRAIL_MAP_DATA: ZionTrailMapDataset = {
  verifiedDate: '2026-12-23',
  zones: ZION_MAP_ZONES,
  regions: ZION_MAP_REGIONS,
  brochureGroups: ZION_BROCHURE_GROUPS,
  canyonStops: ZION_CANYON_SHUTTLE_STOPS,
  springdaleStops: SPRINGDALE_SHUTTLE_STOPS,
  familyHotelsMarker: FAMILY_HOTELS_MARKER,
  trails: ZION_TRAILS,
  shuttleScheduleWindows: ZION_SHUTTLE_SCHEDULE_WINDOWS,
  shuttleLastBusWarning: ZION_SHUTTLE_LAST_BUS_WARNING,
  safetyAndPermitRules: ZION_SAFETY_AND_PERMIT_RULES,
  emergencyContacts: ZION_EMERGENCY_CONTACTS,
};
