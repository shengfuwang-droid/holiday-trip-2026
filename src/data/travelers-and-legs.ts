import type {
  Leg,
  LocalizedText,
  TravelerGroup,
  TravelerMember,
} from '../types/index.ts';

export const travelers: readonly TravelerMember[] = [
  {
    id: 'shengfu',
    name: { en: 'Shengfu Wang', 'zh-TW': 'Shengfu Wang' },
    aliases: [],
    ageGroup: 'adult',
    age: null,
    householdGroupId: 'household-bay-area',
    activeDatesLabel: {
      en: 'Dec 19, 2026 – Jan 2, 2027',
      'zh-TW': '2026年12月19日 – 2027年1月2日',
    },
    accessibilityNotes: {
      en: 'Trip organizer & primary Avis SUV driver; joins Dec 19–21 Wynn couples stay and Dec 26 Antelope Canyon X tour.',
      'zh-TW': '行程總籌與主要 Avis 租車駕駛；參與 12/19–21 Wynn 雙人前導行程及 12/26 Antelope Canyon X 導覽（入住專案證件提醒請解鎖預訂保險箱）。',
    },
  },
  {
    id: 'wanning',
    name: { en: 'Wanning Tseng (Amber)', 'zh-TW': 'Wanning Tseng (Amber)' },
    aliases: ['Amber'],
    ageGroup: 'adult',
    age: null,
    householdGroupId: 'household-bay-area',
    activeDatesLabel: {
      en: 'Dec 19, 2026 – Jan 2, 2027',
      'zh-TW': '2026年12月19日 – 2027年1月2日',
    },
    accessibilityNotes: {
      en: 'Bay Area couple; joins Shengfu on Dec 19–21 Wynn Las Vegas pre-trip and Dec 26 Page AZ Antelope Canyon X tour.',
      'zh-TW': 'Bay Area 雙人組成員；參與 12/19–21 Wynn Las Vegas 雙人前導行程及 12/26 Page, AZ Antelope Canyon X 徒步導覽。',
    },
  },
  {
    id: 'polin',
    name: { en: 'Polin Wang', 'zh-TW': 'Polin Wang' },
    aliases: ['Po-Lin'],
    ageGroup: 'adult',
    age: null,
    householdGroupId: 'household-tampa',
    activeDatesLabel: {
      en: 'Dec 21, 2026 – Jan 2, 2027',
      'zh-TW': '2026年12月21日 – 2027年1月2日',
    },
    accessibilityNotes: {
      en: 'Flies TPA → LAS Mon Dec 21 (WN #4257), LAS → SFO Mon Dec 28 (UA 1924), and SFO → TPA Sat Jan 2 (UA 742); leads Dec 26 Zion shuttle day.',
      'zh-TW': '搭乘 12/21 WN #4257（TPA → LAS）、12/28 UA 1924（LAS → SFO）及 1/2 UA 742（SFO → TPA）；12/26 帶領五人組搭乘 Zion 免費接駁車遊園。',
    },
  },
  {
    id: 'meiyin',
    name: { en: 'Meiyin Chen (Ariel)', 'zh-TW': 'Meiyin Chen (Ariel)' },
    aliases: ['Ariel'],
    ageGroup: 'adult',
    age: null,
    householdGroupId: 'household-tampa',
    activeDatesLabel: {
      en: 'Dec 21, 2026 – Jan 2, 2027',
      'zh-TW': '2026年12月21日 – 2027年1月2日',
    },
    accessibilityNotes: {
      en: 'Holds ARIA Din Tai Fung bookings; deciding Sun Dec 27 6:00 PM dinner choice (Blossom Peking duck vs. Din Tai Fung).',
      'zh-TW': 'ARIA Din Tai Fung 訂位人；待拍板決定 12/27（週日）18:00 晚餐選擇（Blossom 北京烤鴨或 Din Tai Fung）。',
    },
  },
  {
    id: 'likuan',
    name: { en: 'Likuan Chen', 'zh-TW': 'Likuan Chen' },
    aliases: ['Mom'],
    ageGroup: 'senior',
    age: null,
    householdGroupId: 'household-mom',
    activeDatesLabel: {
      en: 'Dec 21, 2026 – Jan 2, 2027 (Return SFO → TPE Feb 22, 2027)',
      'zh-TW': '2026年12月21日 – 2027年1月2日（2027年2月22日 SFO → TPE）',
    },
    accessibilityNotes: {
      en: 'Senior family member: flies TPA → LAS Dec 21 (Extra Legroom 03C), LAS → SFO Dec 28, and STARLUX JX 011 Business Class SFO → TPE Mon Feb 22, 2027. Flat, step-free, senior-friendly routes prioritized.',
      'zh-TW': '長輩成員：12/21 搭 Southwest Airlines WN #4257（03C 加大腿部空間座位）抵達 Las Vegas、12/28 飛往 San Francisco，並於 2027/2/22 搭 STARLUX Airlines JX 011 商務艙飛往 Taipei (TPE)。全程優先安排平坦無階梯之長輩友善動線。',
    },
  },
  {
    id: 'enyu',
    name: { en: 'Enyu Wang', 'zh-TW': 'Enyu Wang' },
    aliases: [],
    ageGroup: 'child',
    age: 6,
    householdGroupId: 'household-tampa',
    activeDatesLabel: {
      en: 'Dec 21, 2026 – Jan 2, 2027',
      'zh-TW': '2026年12月21日 – 2027年1月2日',
    },
    accessibilityNotes: {
      en: 'Age 6; eligible for Zion Junior Ranger wooden badge program and Schulz Museum NYE balloon drops.',
      'zh-TW': '6 歲孩童；可參加 Zion National Park Junior Ranger 木質徽章認證與 Charles M. Schulz Museum 跨年氣球瀑布活動。',
    },
  },
  {
    id: 'pj',
    name: { en: 'PJ Wang', 'zh-TW': 'PJ Wang' },
    aliases: [],
    ageGroup: 'child',
    age: 4,
    householdGroupId: 'household-tampa',
    activeDatesLabel: {
      en: 'Dec 21, 2026 – Jan 2, 2027',
      'zh-TW': '2026年12月21日 – 2027年1月2日',
    },
    accessibilityNotes: {
      en: 'Age 4; stroller-friendly paths, indoor smoke-free routes, and Family Access (3+) hot springs prioritized.',
      'zh-TW': '4 歲幼童；全程優先規劃嬰兒推車友善步道、室內無菸路線及滿 3 歲可入場之親子溫泉區。',
    },
  },
];

export const petTravelNotes: readonly LocalizedText[] = [
  {
    en: "Zion National Park: Pa'rus Trail is the ONLY trail in Zion open to leashed pets. Pets are prohibited on Springdale & Zion Canyon shuttles, Riverside Walk, and Emerald Pools (leashed pets may ride inside private cars along UT-9 / Zion–Mt. Carmel Highway pullouts).",
    'zh-TW': "Zion National Park：Pa'rus Trail 為園內唯一允許繫繩寵物進入的步道；Springdale 與 Zion Canyon 免費接駁車、The Riverside Walk 及 Emerald Pools 均禁止寵物（私家車行駛 UT-9 / Zion–Mt. Carmel Highway 景觀公路與柏油觀景停車區可隨車同行）。",
  },
  {
    en: 'Antelope Canyon X (Page, AZ) & Downtown Container Park (Las Vegas): Strictly NO pets permitted.',
    'zh-TW': 'Antelope Canyon X (Page, AZ) 與 Downtown Container Park (Las Vegas)：嚴禁攜帶寵物入內（僅限合格服務犬）。',
  },
  {
    en: 'Hotels: Verify before Thu Dec 17 11:59 PM which specific Park MGM room(s) require pet registration on Dec 21–23 vs. Dec 27–28; Red Cliffs Lodge Zion Tampa family room includes pet registration.',
    'zh-TW': '住宿飯店提醒：請於 12/17 23:59 免費取消期限前確認 Park MGM 兩段住宿實際入住寵物的房號；Red Cliffs Lodge Zion 的 Polin & Meiyin 家庭房已含寵物登記。',
  },
];

export const travelerGroups: readonly TravelerGroup[] = [
  {
    id: 'all',
    label: { en: 'All Travelers (Full Trip)', 'zh-TW': '全部成員 · 完整總覽 (7人)' },
    shortLabel: { en: 'All (7)', 'zh-TW': '全部成員 (7人)' },
    description: {
      en: 'Complete Dec 19 – Jan 2 family holiday schedule plus Feb 22 extended return.',
      'zh-TW': '顯示 12/19–1/2 全家完整行程與 2/22 Likuan Chen 返程航班。',
    },
    memberIds: ['shengfu', 'wanning', 'polin', 'meiyin', 'likuan', 'enyu', 'pj'],
    includesPetContext: true,
  },
  {
    id: 'couples-dec19-21',
    label: { en: 'Couples Pre-Trip · Dec 19–21 (Shengfu & Wanning)', 'zh-TW': '雙人前導 · Dec 19–21 (Shengfu & Wanning)' },
    shortLabel: { en: 'Couples Dec 19–21', 'zh-TW': '雙人 Dec 19–21' },
    description: {
      en: 'Shengfu & Wanning exclusive Wynn Las Vegas stay, Bilt breakfast/spa credits, SW Steakhouse & Kabuto before the family lands Mon Dec 21.',
      'zh-TW': 'Shengfu 與 Wanning 於家人抵達前下榻 Wynn Las Vegas 渡假飯店、使用 Bilt 早餐與水療禮遇，以及享用 SW Steakhouse 與 Kabuto Edomae Sushi。',
    },
    memberIds: ['shengfu', 'wanning'],
    dedicatedDates: ['2026-12-19', '2026-12-20', '2026-12-21'],
  },
  {
    id: 'dec26-zion',
    label: { en: 'Dec 26 · Zion Car-Free Shuttle Group (5)', 'zh-TW': 'Dec 26 · Zion 無車接駁組 (5人)' },
    shortLabel: { en: 'Dec 26 Zion (5)', 'zh-TW': 'Dec 26 · Zion 組' },
    description: {
      en: "Polin, Meiyin, Likuan, Enyu & PJ car-free Saturday in Zion Canyon via Springdale Stop 4 → Stop 1 → Stop 9 Riverside Walk → Stop 5 Red Rock Grill lunch → Pa'rus Trail (5:45 PM last bus cutoff).",
      'zh-TW': "Polin、Meiyin、Likuan Chen、Enyu 與 PJ 週六免開車遊園計畫：Springdale Shuttle Stop 4 → Stop 1 Zion Visitor Center → Stop 9 The Riverside Walk → Stop 5 Zion Lodge Red Rock Grill 午餐 → Pa'rus Trail（留意 17:45 末班接駁車）。",
    },
    memberIds: ['polin', 'meiyin', 'likuan', 'enyu', 'pj'],
    dedicatedDates: ['2026-12-26'],
  },
  {
    id: 'dec26-antelope',
    label: { en: 'Dec 26 · Antelope Canyon X Group (Shengfu & Wanning)', 'zh-TW': 'Dec 26 · Antelope Canyon X 組 (Shengfu & Wanning)' },
    shortLabel: { en: 'Dec 26 Antelope (2)', 'zh-TW': 'Dec 26 · Antelope Canyon X 組' },
    description: {
      en: 'Shengfu & Wanning Saturday drive to Page, AZ (~8:15 AM–3:30 PM) for 11:40 AM Antelope Canyon X Hiking Tour (check in by 11:20 AM; use Google Maps Plus Code RM9R+XH Page, Arizona — never Apple Maps).',
      'zh-TW': 'Shengfu 與 Wanning 週六自駕前往 Page, AZ（約 08:15–15:30）參加 11:40 Antelope Canyon X 徒步導覽（11:20 報到截止；務必用 Google 地圖導航 Plus Code，切勿用 Apple 地圖）。',
    },
    memberIds: ['shengfu', 'wanning'],
    dedicatedDates: ['2026-12-26'],
  },
  {
    id: 'household-bay-area',
    label: { en: 'Bay Area Couple (Shengfu & Wanning)', 'zh-TW': 'Shengfu & Wanning (Bay Area)' },
    shortLabel: { en: 'Shengfu & Wanning', 'zh-TW': 'Shengfu & Wanning' },
    description: {
      en: 'All flights (AS 718, AS 613), Avis rental car, assigned rooms, and daily timeline items for Shengfu & Wanning across Dec 19 – Jan 2.',
      'zh-TW': 'Shengfu 與 Wanning 全程航班（AS 718、AS 613）、Avis 租車、專屬客房與每日行程。',
    },
    memberIds: ['shengfu', 'wanning'],
  },
  {
    id: 'household-tampa',
    label: { en: 'Tampa Family (Polin, Meiyin, Enyu & PJ)', 'zh-TW': 'Polin & Meiyin 一家 (4人)' },
    shortLabel: { en: 'Polin & Meiyin (4)', 'zh-TW': 'Polin & Meiyin 一家 (4人)' },
    description: {
      en: 'All flights (WN #4257, UA 1924, UA 742), 2A+2K hotel rooms, Dec 26 Zion shuttle day, and daily family timeline items from Dec 21 through Jan 2.',
      'zh-TW': 'Polin、Meiyin、Enyu 與 PJ 一家四口全程航班（WN #4257、UA 1924、UA 742）、四人家庭房、12/26 Zion 接駁車日與每日行程。',
    },
    memberIds: ['polin', 'meiyin', 'enyu', 'pj'],
    includesPetContext: true,
  },
  {
    id: 'household-mom',
    label: { en: 'Likuan Chen', 'zh-TW': 'Likuan Chen' },
    shortLabel: { en: 'Likuan Chen', 'zh-TW': 'Likuan Chen' },
    description: {
      en: 'Likuan Chen flights (WN #4257 Dec 21, UA 1924 Dec 28, STARLUX JX 011 Feb 22, 2027), private 1-King / 1-BR Suite rooms, Dec 26 Zion shuttle day, and senior-friendly daily schedule.',
      'zh-TW': 'Likuan Chen 全程專屬航班（12/21 WN #4257、12/28 UA 1924、2027/2/22 STARLUX Airlines JX 011 商務艙）、獨立大床房／套房與每日長輩友善行程。',
    },
    memberIds: ['likuan'],
  },
];

export const legs: readonly Leg[] = [
  {
    id: 'leg-1-wynn-couples',
    legNumber: 1,
    title: {
      en: 'Leg 1 · Las Vegas Couples Pre-Trip (Wynn)',
      'zh-TW': '第一段 · Las Vegas 雙人前導假期 (Wynn)',
    },
    dateRangeLabel: { en: 'Sat, Dec 19 – Mon, Dec 21, 2026 (2 Nights)', 'zh-TW': '2026/12/19（六）– 12/21（一）· 2 晚' },
    startDate: '2026-12-19',
    endDate: '2026-12-21',
    nights: 2,
    regionLabel: { en: 'Las Vegas, NV (Wynn & Chinatown)', 'zh-TW': 'Las Vegas, NV (Wynn & Chinatown)' },
    lodgingPlaceId: 'wynn-encore-las-vegas',
    lodgingSummary: {
      en: 'Wynn & Encore Las Vegas (1 Resort King room · Shengfu & Wanning)',
      'zh-TW': 'Wynn & Encore Las Vegas 渡假飯店（1 間豪華大床房 · Shengfu & Wanning）',
    },
    travelerGroups: ['all', 'couples-dec19-21', 'household-bay-area'],
    highlights: {
      en: 'AS 718 arrival, Avis SUV pickup, Wynn Bilt breakfast & Five-Star spa credits, SW Steakhouse lakeside dinner, and Kabuto Edomae Sushi holiday omakase.',
      'zh-TW': 'AS 718 早班機抵達、Avis 取車、享用 Wynn Bilt 早餐與五星水療禮遇、SW Steakhouse 湖畔晚餐及 Kabuto Edomae Sushi 板前饗宴。',
    },
  },
  {
    id: 'leg-2-vegas-family',
    legNumber: 2,
    title: {
      en: 'Leg 2 · Las Vegas Full Family Reunion (Park MGM)',
      'zh-TW': '第二段 · Las Vegas 全家大團圓（全館禁菸 Park MGM）',
    },
    dateRangeLabel: { en: 'Mon, Dec 21 – Wed, Dec 23, 2026 (2 Nights)', 'zh-TW': '2026/12/21（一）– 12/23（三）· 2 晚' },
    startDate: '2026-12-21',
    endDate: '2026-12-23',
    nights: 2,
    regionLabel: { en: 'Las Vegas, NV (Strip & Arts District)', 'zh-TW': 'Las Vegas, NV (Strip & Arts District)' },
    lodgingPlaceId: 'the-reserve-at-park-mgm',
    lodgingSummary: {
      en: 'The Reserve at Park MGM (3 rooms, 7 guests · 100% Smoke-Free Resort)',
      'zh-TW': 'The Reserve at Park MGM 精品飯店（3 間房共 7 人 · 全館禁菸）',
    },
    travelerGroups: ['all', 'couples-dec19-21', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'Tampa family & Likuan Chen land on WN #4257, Momofuku welcome dinner, 1228 Main artisan breakfast, The Wizard of Oz at Sphere (2:00 PM), and ARIA Din Tai Fung via indoor smoke-free route.',
      'zh-TW': 'Polin & Meiyin 一家與 Likuan Chen 搭 WN #4257 抵達會合、Momofuku Las Vegas 迎賓晚餐、1228 Main 烘焙早餐、The Wizard of Oz at Sphere 沉浸式演出，以及循無菸路線享用 ARIA Din Tai Fung。',
    },
  },
  {
    id: 'leg-3-zion-page',
    legNumber: 3,
    title: {
      en: 'Leg 3 · Zion National Park Christmas & Page AZ Split Day',
      'zh-TW': '第三段 · Zion National Park 聖誕假期與 Page, AZ 分組日',
    },
    dateRangeLabel: { en: 'Wed, Dec 23 – Sun, Dec 27, 2026 (4 Nights)', 'zh-TW': '2026/12/23（三）– 12/27（日）· 4 晚' },
    startDate: '2026-12-23',
    endDate: '2026-12-27',
    nights: 4,
    regionLabel: { en: 'Springdale / Zion NP, UT & Page, AZ', 'zh-TW': 'Springdale / Zion National Park, UT & Page, AZ' },
    lodgingPlaceId: 'red-cliffs-lodge-zion',
    lodgingSummary: {
      en: 'Red Cliffs Lodge Zion, Springdale, UT (3 rooms, 7 guests)',
      'zh-TW': 'Red Cliffs Lodge Zion 渡假飯店（3 間房共 7 人）',
    },
    travelerGroups: [
      'all',
      'dec26-zion',
      'dec26-antelope',
      'household-bay-area',
      'household-tampa',
      'household-mom',
    ],
    highlights: {
      en: 'Junior Ranger badges, Christmas Eve Town Park BBQ & Spotted Dog dinner, Christmas Day scenic canyon stroll & Red Rock Grill dinner at Zion Lodge, and Sat Dec 26 split day (Antelope Canyon X vs. Car-Free Zion Shuttle).',
      'zh-TW': 'Junior Ranger 徽章認證、平安夜 Springdale Town Park 野餐烤肉與 Spotted Dog Cafe 晚餐、聖誕節峽谷漫步與 Zion Lodge Red Rock Grill 大餐，以及 12/26 分組體驗（Antelope Canyon X 導覽 vs. Zion 免費接駁車漫遊）。',
    },
  },
  {
    id: 'leg-4-vegas-return',
    legNumber: 4,
    title: {
      en: 'Leg 4 · Return Overnight in Las Vegas (Park MGM)',
      'zh-TW': '第四段 · 返回 Las Vegas 中繼住宿 (Park MGM)',
    },
    dateRangeLabel: { en: 'Sun, Dec 27 – Mon, Dec 28, 2026 (1 Night)', 'zh-TW': '2026/12/27（日）– 12/28（一）· 1 晚' },
    startDate: '2026-12-27',
    endDate: '2026-12-28',
    nights: 1,
    regionLabel: { en: 'Las Vegas, NV', 'zh-TW': 'Las Vegas, NV' },
    lodgingPlaceId: 'the-reserve-at-park-mgm',
    lodgingSummary: {
      en: 'The Reserve at Park MGM (3 rooms, 7 guests · 100% Smoke-Free)',
      'zh-TW': 'The Reserve at Park MGM 精品飯店（3 間房共 7 人 · 全館禁菸）',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'Scenic return drive gaining 1 hour into Pacific Time, optional St. George Dinosaur Site stop, and ARIA 6:00 PM celebration dinner (Blossom Peking duck vs. Din Tai Fung — resolve by Dec 26).',
      'zh-TW': '由 Springdale 開車返回 Las Vegas（跨時區賺回 1 小時）、可順遊 St. George Dinosaur Discovery Site，晚間於 ARIA 享用 18:00 晚餐（Blossom 烤鴨或 Din Tai Fung，12/26 前擇一）。',
    },
  },
  {
    id: 'leg-5-bay-area-rest',
    legNumber: 5,
    title: {
      en: 'Leg 5 · Bay Area Home Base Rest & Regroup',
      'zh-TW': '第五段 · San Francisco Bay Area 返家休整充電',
    },
    dateRangeLabel: { en: 'Mon, Dec 28 – Wed, Dec 30, 2026 (2 Nights)', 'zh-TW': '2026/12/28（一）– 12/30（三）· 2 晚' },
    startDate: '2026-12-28',
    endDate: '2026-12-30',
    nights: 2,
    regionLabel: { en: 'San Francisco Bay Area, CA', 'zh-TW': 'San Francisco Bay Area, CA' },
    lodgingPlaceId: null,
    lodgingSummary: {
      en: 'Bay Area Home Base',
      'zh-TW': 'Bay Area 自宅休整',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'Early Avis SUV drop-off, AS 613 & UA 1924 morning flights LAS → SFO arriving ~45 min apart, laundry, rest & repacking before Sonoma.',
      'zh-TW': '清晨歸還 Avis 租車，搭乘 AS 613 與 UA 1924 班機先後抵達 SFO，返家休息洗衣並整理 Sonoma 跨年行囊。',
    },
  },
  {
    id: 'leg-6-sonoma-nye',
    legNumber: 6,
    title: {
      en: 'Leg 6 · Sonoma Wine Country & New Year’s Eve Stay',
      'zh-TW': '第六段 · Sonoma Wine Country 漫遊與跨年假期',
    },
    dateRangeLabel: { en: 'Wed, Dec 30, 2026 – Fri, Jan 1, 2027 (2 Nights)', 'zh-TW': '2026/12/30（三）– 2027/1/1（五）· 2 晚' },
    startDate: '2026-12-30',
    endDate: '2027-01-01',
    nights: 2,
    regionLabel: { en: 'Sonoma & Santa Rosa, CA', 'zh-TW': 'Sonoma & Santa Rosa, CA' },
    lodgingPlaceId: 'the-lodge-at-sonoma-resort',
    lodgingSummary: {
      en: 'The Lodge at Sonoma Resort, Autograph Collection (3 rooms, 7 guests)',
      'zh-TW': 'The Lodge at Sonoma Resort 渡假飯店（3 間房共 7 人）',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: "On-site Wit & Wisdom dinner (Dec 30), Charles M. Schulz Museum 12 PM & 3 PM NYE balloon drops + Snoopy's Home Ice or family wineries (Dec 31), Sonoma Plaza holiday lights, and El Dorado Kitchen 5:45 PM NYE Prix-Fixe.",
      'zh-TW': "12/30 飯店內 Wit & Wisdom 晚餐、12/31 Charles M. Schulz Museum 跨年氣球雨派對（12:00 與 15:00）與 Snoopy's Home Ice 溜冰或親子酒莊巡禮、Historic Sonoma Plaza 燈海，以及 17:45 El Dorado Kitchen 跨年大餐。",
    },
  },
  {
    id: 'leg-7-bay-area-departures',
    legNumber: 7,
    title: {
      en: 'Leg 7 · New Year’s Day Return & Airport Departures',
      'zh-TW': '第七段 · 元旦返程與機場賦歸（含 2/22 SFO → TPE）',
    },
    dateRangeLabel: { en: 'Fri, Jan 1 – Sat, Jan 2, 2027 (+ Mon, Feb 22 Return)', 'zh-TW': '2027/1/1（五）– 1/2（六）及 2/22（一）返程' },
    startDate: '2027-01-01',
    endDate: '2027-02-22',
    nights: 1,
    regionLabel: { en: 'Sonoma → Bay Area → Tampa (TPA) & Taipei (TPE)', 'zh-TW': 'Sonoma → Bay Area → Tampa (TPA) & Taipei (TPE)' },
    lodgingPlaceId: null,
    lodgingSummary: {
      en: 'Bay Area Home Base & Return Flights',
      'zh-TW': 'Bay Area 自宅與返程航班',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: "New Year's Day Sonoma brunch (Layla or Basque Boulangerie), drive back to Bay Area, Sat Jan 2 early 7:15 AM UA 742 SFO → TPA departure, and Mon Feb 22 STARLUX JX 011 SFO → TPE Business Class return for Likuan Chen.",
      'zh-TW': '元旦 Sonoma 早午餐（推薦 Layla at MacArthur Place 或 Basque Boulangerie Café）、返回 Bay Area 整理行李、1/2 清晨 07:15 UA 742 送機飛往 Tampa (TPA)，以及 2/22 Likuan Chen 搭乘 STARLUX Airlines JX 011 商務艙飛往 Taipei (TPE)。',
    },
  },
];
