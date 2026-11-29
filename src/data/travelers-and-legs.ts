import type {
  Leg,
  LocalizedText,
  TravelerGroup,
  TravelerMember,
} from '../types/index.ts';

export const travelers: readonly TravelerMember[] = [
  {
    id: 'shengfu',
    name: { en: 'Shengfu Wang', 'zh-TW': 'Shengfu Wang（王勝富）' },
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
      'zh-TW': '行程總籌與主要租車駕駛；參與 12/19–21 永利雙人前導行程及 12/26 羚羊峽谷 X 區導覽（入住專案證件提醒請解鎖預訂保險箱）。',
    },
  },
  {
    id: 'wanning',
    name: { en: 'Wanning Tseng (Amber)', 'zh-TW': 'Wanning Tseng（Amber 曾婉寧）' },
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
      'zh-TW': '灣區雙人組成員；參與 12/19–21 永利雙人前導行程及 12/26 佩吉市羚羊峽谷 X 區徒步導覽。',
    },
  },
  {
    id: 'polin',
    name: { en: 'Polin Wang', 'zh-TW': 'Polin Wang（Po-Lin）' },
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
      'zh-TW': '搭乘 12/21 WN #4257（坦帕飛拉斯維加斯）、12/28 UA 1924（飛舊金山）及 1/2 UA 742（返坦帕）；12/26 帶領五人組搭乘錫安免費接駁車遊園。',
    },
  },
  {
    id: 'meiyin',
    name: { en: 'Meiyin Chen (Ariel)', 'zh-TW': 'Meiyin Chen（Ariel）' },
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
      'zh-TW': 'ARIA 鼎泰豐訂位人；待拍板決定 12/27（週日）18:00 晚餐選擇（Blossom 北京烤鴨或鼎泰豐）。',
    },
  },
  {
    id: 'likuan',
    name: { en: 'Likuan Chen (Mom)', 'zh-TW': '陳麗冠（媽媽 Likuan Chen）' },
    aliases: ['陳麗冠', 'Mom'],
    ageGroup: 'senior',
    age: null,
    householdGroupId: 'household-mom',
    activeDatesLabel: {
      en: 'Dec 21, 2026 – Jan 2, 2027 (Return SFO → TPE Feb 22, 2027)',
      'zh-TW': '2026年12月21日 – 2027年1月2日（2027年2月22日 舊金山返臺）',
    },
    accessibilityNotes: {
      en: 'Senior family member: flies TPA → LAS Dec 21 (Extra Legroom 03C), LAS → SFO Dec 28, and STARLUX JX 011 Business Class SFO → TPE Mon Feb 22, 2027. Flat, step-free, senior-friendly routes prioritized.',
      'zh-TW': '長輩成員：12/21 搭 WN #4257（03C 加大腿部空間座位）抵拉斯維加斯、12/28 飛舊金山，並於 2027/2/22 搭星宇航空 JX 011 商務艙返臺。全程優先安排平坦無階梯之長輩友善動線。',
    },
  },
  {
    id: 'enyu',
    name: { en: 'Enyu Wang (Age 6)', 'zh-TW': 'Enyu Wang（6 歲）' },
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
      'zh-TW': '6 歲孩童；可參加錫安國家公園小小巡邏員木質徽章認證與史努比博物館跨年氣球瀑布活動。',
    },
  },
  {
    id: 'pj',
    name: { en: 'PJ Wang (Age 4)', 'zh-TW': 'PJ Wang（4 歲）' },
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
    'zh-TW': "錫安國家公園：帕魯斯步道（Pa'rus Trail）為園內唯一允許繫繩寵物進入的步道；免費接駁車、河濱步道與翡翠池步道均禁止寵物（私家車行駛 UT-9 景觀公路與柏油觀景停車區可隨車同行）。",
  },
  {
    en: 'Antelope Canyon X (Page, AZ) & Downtown Container Park (Las Vegas): Strictly NO pets permitted.',
    'zh-TW': '羚羊峽谷 X 區與拉斯維加斯市中心貨櫃公園：嚴禁攜帶寵物入內（僅限合格服務犬）。',
  },
  {
    en: 'Hotels: Verify before Thu Dec 17 11:59 PM which specific Park MGM room(s) require pet registration on Dec 21–23 vs. Dec 27–28; Red Cliffs Lodge Zion Tampa family room includes pet registration.',
    'zh-TW': '住宿飯店提醒：請於 12/17 23:59 免費取消期限前確認 Park MGM 兩段住宿實際入住寵物的房號；錫安紅崖莊園坦帕家庭房已含寵物登記。',
  },
];

export const travelerGroups: readonly TravelerGroup[] = [
  {
    id: 'all',
    label: { en: 'All Travelers (Full Trip)', 'zh-TW': '全體成員（完整總覽）' },
    shortLabel: { en: 'All (7)', 'zh-TW': '全部 (7人)' },
    description: {
      en: 'Complete Dec 19 – Jan 2 family holiday schedule plus Feb 22 extended return.',
      'zh-TW': '顯示 12/19–1/2 全家完整行程與 2/22 媽媽返臺航班。',
    },
    memberIds: ['shengfu', 'wanning', 'polin', 'meiyin', 'likuan', 'enyu', 'pj'],
    includesPetContext: true,
  },
  {
    id: 'couples-dec19-21',
    label: { en: 'Couples Pre-Trip (Dec 19–21)', 'zh-TW': '雙人前導行程（12/19–21 永利）' },
    shortLabel: { en: 'Couples Dec 19–21', 'zh-TW': '雙人 12/19–21' },
    description: {
      en: 'Shengfu & Wanning exclusive Wynn Las Vegas stay, Bilt breakfast/spa credits, SW Steakhouse & Kabuto before the family lands Mon Dec 21.',
      'zh-TW': 'Shengfu 與 Wanning 於家人抵達前下榻永利渡假飯店、使用 Bilt 早餐與水療禮遇，以及享用 SW 牛排館與 Kabuto 江戶前壽司。',
    },
    memberIds: ['shengfu', 'wanning'],
    dedicatedDates: ['2026-12-19', '2026-12-20', '2026-12-21'],
  },
  {
    id: 'dec26-zion',
    label: { en: 'Dec 26 Zion Shuttle Group (5)', 'zh-TW': '12/26 錫安免開車接駁車組（5人）' },
    shortLabel: { en: 'Dec 26 Zion (5)', 'zh-TW': '12/26 錫安組' },
    description: {
      en: 'Polin, Meiyin, Likuan (Mom), Enyu & PJ car-free Saturday in Zion Canyon via Springdale Stop 4 → Stop 1 → Stop 9 Riverside Walk → Stop 5 Red Rock Grill lunch → Pa\'rus Trail (5:45 PM last bus cutoff).',
      'zh-TW': 'Polin、Meiyin、媽媽、Enyu 與 PJ 週六免開車遊園計畫：鎮內第 4 站 → 遊客中心第 1 站 → 第 9 站河濱步道 → 第 5 站山莊 Red Rock Grill 午餐 → 帕魯斯步道（留意 17:45 末班接駁車）。',
    },
    memberIds: ['polin', 'meiyin', 'likuan', 'enyu', 'pj'],
    dedicatedDates: ['2026-12-26'],
  },
  {
    id: 'dec26-antelope',
    label: { en: 'Dec 26 Antelope Canyon Group (2)', 'zh-TW': '12/26 羚羊峽谷 X 雙人組（2人）' },
    shortLabel: { en: 'Dec 26 Antelope (2)', 'zh-TW': '12/26 羚羊峽谷組' },
    description: {
      en: 'Shengfu & Wanning Saturday drive to Page, AZ (~8:15 AM–3:30 PM) for 11:40 AM Antelope Canyon X Hiking Tour (check in by 11:20 AM; use Google Maps Plus Code RM9R+XH Page, Arizona — never Apple Maps).',
      'zh-TW': 'Shengfu 與 Wanning 週六自駕前往亞利桑那州佩吉市（約 08:15–15:30）參加 11:40 羚羊峽谷 X 區導覽（11:20 報到截止；務必用 Google 地圖導航 Plus Code，切勿用 Apple 地圖）。',
    },
    memberIds: ['shengfu', 'wanning'],
    dedicatedDates: ['2026-12-26'],
  },
  {
    id: 'household-bay-area',
    label: { en: 'Bay Area Couple (Shengfu & Wanning)', 'zh-TW': '灣區雙人組（Shengfu & Wanning）' },
    shortLabel: { en: 'Bay Area Couple', 'zh-TW': '灣區雙人組' },
    description: {
      en: 'All flights (AS 718, AS 613), Avis rental car, assigned rooms, and daily timeline items for Shengfu & Wanning across Dec 19 – Jan 2.',
      'zh-TW': 'Shengfu 與 Wanning 全程航班（AS 718、AS 613）、Avis 租車、專屬客房與每日行程。',
    },
    memberIds: ['shengfu', 'wanning'],
  },
  {
    id: 'household-tampa',
    label: { en: 'Tampa Family (Polin, Meiyin, Enyu & PJ)', 'zh-TW': '坦帕小家庭（Polin、Meiyin、Enyu、PJ）' },
    shortLabel: { en: 'Tampa Family (4)', 'zh-TW': '坦帕家庭 (4人)' },
    description: {
      en: 'All flights (WN #4257, UA 1924, UA 742), 2A+2K hotel rooms, Dec 26 Zion shuttle day, and daily family timeline items from Dec 21 through Jan 2.',
      'zh-TW': '坦帕一家四口全程航班（WN #4257、UA 1924、UA 742）、四人家庭房、12/26 錫安接駁車日與每日行程。',
    },
    memberIds: ['polin', 'meiyin', 'enyu', 'pj'],
    includesPetContext: true,
  },
  {
    id: 'household-mom',
    label: { en: 'Mom / 陳麗冠 (Likuan Chen)', 'zh-TW': '媽媽專區（陳麗冠 Likuan）' },
    shortLabel: { en: 'Mom (陳麗冠)', 'zh-TW': '媽媽（陳麗冠）' },
    description: {
      en: 'Likuan Chen flights (WN #4257 Dec 21, UA 1924 Dec 28, STARLUX JX 011 Feb 22, 2027), private 1-King / 1-BR Suite rooms, Dec 26 Zion shuttle day, and senior-friendly daily schedule.',
      'zh-TW': '媽媽全程專屬航班（12/21 WN #4257、12/28 UA 1924、2027/2/22 星宇 JX 011 商務艙返臺）、獨立大床房／套房與每日長輩友善行程。',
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
      'zh-TW': '第一段 · 拉斯維加斯雙人前導假（永利渡假飯店）',
    },
    dateRangeLabel: { en: 'Sat, Dec 19 – Mon, Dec 21, 2026 (2 Nights)', 'zh-TW': '2026/12/19（六）– 12/21（一）· 2 晚' },
    startDate: '2026-12-19',
    endDate: '2026-12-21',
    nights: 2,
    regionLabel: { en: 'Las Vegas, NV (Wynn & Chinatown)', 'zh-TW': '內華達州拉斯維加斯（永利與中國城）' },
    lodgingPlaceId: 'wynn-encore-las-vegas',
    lodgingSummary: {
      en: 'Wynn & Encore Las Vegas (1 Resort King room · Shengfu & Wanning)',
      'zh-TW': '永利與安可拉斯維加斯渡假飯店（1 間豪華大床房 · Shengfu & Wanning）',
    },
    travelerGroups: ['all', 'couples-dec19-21', 'household-bay-area'],
    highlights: {
      en: 'AS 718 arrival, Avis SUV pickup, Wynn Bilt breakfast & Five-Star spa credits, SW Steakhouse lakeside dinner, and Kabuto Edomae Sushi holiday omakase.',
      'zh-TW': 'AS 718 早班機抵達、Avis 取車、享用永利 Bilt 早餐與五星水療禮遇、SW 湖畔牛排館及 Kabuto 江戶前壽司板前饗宴。',
    },
  },
  {
    id: 'leg-2-vegas-family',
    legNumber: 2,
    title: {
      en: 'Leg 2 · Las Vegas Full Family Reunion (Park MGM)',
      'zh-TW': '第二段 · 拉斯維加斯全家大團圓（全館禁菸 Park MGM）',
    },
    dateRangeLabel: { en: 'Mon, Dec 21 – Wed, Dec 23, 2026 (2 Nights)', 'zh-TW': '2026/12/21（一）– 12/23（三）· 2 晚' },
    startDate: '2026-12-21',
    endDate: '2026-12-23',
    nights: 2,
    regionLabel: { en: 'Las Vegas, NV (Strip & Arts District)', 'zh-TW': '內華達州拉斯維加斯（大道與藝術特區）' },
    lodgingPlaceId: 'the-reserve-at-park-mgm',
    lodgingSummary: {
      en: 'The Reserve at Park MGM (3 rooms, 7 guests · 100% Smoke-Free Resort)',
      'zh-TW': '公園美高梅臻選飯店 The Reserve at Park MGM（3 間房共 7 人 · 全館禁菸）',
    },
    travelerGroups: ['all', 'couples-dec19-21', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'Tampa family & Mom land on WN #4257, Momofuku welcome dinner, 1228 Main artisan breakfast, The Wizard of Oz at Sphere (2:00 PM), and ARIA Din Tai Fung via indoor smoke-free route.',
      'zh-TW': '坦帕家人與媽媽搭 WN #4257 抵達會合、Momofuku 迎賓晚餐、1228 Main 烘焙早餐、Sphere 巨蛋《綠野仙蹤》沉浸式體驗，以及循無菸路線享用 ARIA 鼎泰豐。',
    },
  },
  {
    id: 'leg-3-zion-page',
    legNumber: 3,
    title: {
      en: 'Leg 3 · Zion National Park Christmas & Page AZ Split Day',
      'zh-TW': '第三段 · 錫安國家公園聖誕假期與佩吉羚羊峽谷分組日',
    },
    dateRangeLabel: { en: 'Wed, Dec 23 – Sun, Dec 27, 2026 (4 Nights)', 'zh-TW': '2026/12/23（三）– 12/27（日）· 4 晚' },
    startDate: '2026-12-23',
    endDate: '2026-12-27',
    nights: 4,
    regionLabel: { en: 'Springdale / Zion NP, UT & Page, AZ', 'zh-TW': '猶他州錫安國家公園與亞利桑那州佩吉市' },
    lodgingPlaceId: 'red-cliffs-lodge-zion',
    lodgingSummary: {
      en: 'Red Cliffs Lodge Zion, Springdale, UT (3 rooms, 7 guests)',
      'zh-TW': '錫安紅崖莊園飯店 Red Cliffs Lodge Zion（3 間房共 7 人）',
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
      'zh-TW': '小小巡邏員認證、平安夜公園野餐烤肉與 Spotted Dog 晚餐、聖誕節峽谷漫步與錫安山莊 Red Rock Grill 大餐，以及 12/26 分組體驗（羚羊峽谷 X 區導覽 vs. 錫安免費接駁車漫遊）。',
    },
  },
  {
    id: 'leg-4-vegas-return',
    legNumber: 4,
    title: {
      en: 'Leg 4 · Return Overnight in Las Vegas (Park MGM)',
      'zh-TW': '第四段 · 返回拉斯維加斯中繼住宿（Park MGM）',
    },
    dateRangeLabel: { en: 'Sun, Dec 27 – Mon, Dec 28, 2026 (1 Night)', 'zh-TW': '2026/12/27（日）– 12/28（一）· 1 晚' },
    startDate: '2026-12-27',
    endDate: '2026-12-28',
    nights: 1,
    regionLabel: { en: 'Las Vegas, NV', 'zh-TW': '內華達州拉斯維加斯' },
    lodgingPlaceId: 'the-reserve-at-park-mgm',
    lodgingSummary: {
      en: 'The Reserve at Park MGM (3 rooms, 7 guests · 100% Smoke-Free)',
      'zh-TW': '公園美高梅臻選飯店 The Reserve at Park MGM（3 間房共 7 人 · 全館禁菸）',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'Scenic return drive gaining 1 hour into Pacific Time, optional St. George Dinosaur Site stop, and ARIA 6:00 PM celebration dinner (Blossom Peking duck vs. Din Tai Fung — resolve by Dec 26).',
      'zh-TW': '由猶他州開車返回拉斯維加斯（跨時區賺回 1 小時）、可順遊聖喬治恐龍足跡博物館，晚間於 ARIA 享用 18:00 晚餐（Blossom 烤鴨或鼎泰豐，12/26 前擇一）。',
    },
  },
  {
    id: 'leg-5-bay-area-rest',
    legNumber: 5,
    title: {
      en: 'Leg 5 · Bay Area Home Base Rest & Regroup',
      'zh-TW': '第五段 · 舊金山灣區返家休整充電',
    },
    dateRangeLabel: { en: 'Mon, Dec 28 – Wed, Dec 30, 2026 (2 Nights)', 'zh-TW': '2026/12/28（一）– 12/30（三）· 2 晚' },
    startDate: '2026-12-28',
    endDate: '2026-12-30',
    nights: 2,
    regionLabel: { en: 'San Francisco Bay Area, CA', 'zh-TW': '加州舊金山灣區' },
    lodgingPlaceId: null,
    lodgingSummary: {
      en: 'Bay Area Home Base',
      'zh-TW': '舊金山灣區自宅休整',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'Early Avis SUV drop-off, AS 613 & UA 1924 morning flights LAS → SFO arriving ~45 min apart, laundry, rest & repacking before Sonoma.',
      'zh-TW': '清晨歸還 Avis 租車，搭乘 AS 613 與 UA 1924 班機先後抵達舊金山，返家休息洗衣並整理索諾瑪跨年行囊。',
    },
  },
  {
    id: 'leg-6-sonoma-nye',
    legNumber: 6,
    title: {
      en: 'Leg 6 · Sonoma Wine Country & New Year’s Eve Stay',
      'zh-TW': '第六段 · 索諾瑪酒鄉漫遊與跨年假期',
    },
    dateRangeLabel: { en: 'Wed, Dec 30, 2026 – Fri, Jan 1, 2027 (2 Nights)', 'zh-TW': '2026/12/30（三）– 2027/1/1（五）· 2 晚' },
    startDate: '2026-12-30',
    endDate: '2027-01-01',
    nights: 2,
    regionLabel: { en: 'Sonoma & Santa Rosa, CA', 'zh-TW': '加州索諾瑪與聖羅莎酒鄉' },
    lodgingPlaceId: 'the-lodge-at-sonoma-resort',
    lodgingSummary: {
      en: 'The Lodge at Sonoma Resort, Autograph Collection (3 rooms, 7 guests)',
      'zh-TW': '索諾瑪莊園渡假飯店 The Lodge at Sonoma Resort（3 間房共 7 人）',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'On-site Wit & Wisdom dinner (Dec 30), Charles M. Schulz Museum 12 PM & 3 PM NYE balloon drops + Snoopy\'s Home Ice or family wineries (Dec 31), Sonoma Plaza holiday lights, and El Dorado Kitchen 5:45 PM NYE Prix-Fixe.',
      'zh-TW': '12/30 飯店內 Wit & Wisdom 晚餐、12/31 史努比博物館跨年氣球雨派對（12:00 與 15:00）與冰宮或親子酒莊巡禮、索諾瑪廣場燈海，以及 17:45 El Dorado Kitchen 跨年大餐。',
    },
  },
  {
    id: 'leg-7-bay-area-departures',
    legNumber: 7,
    title: {
      en: 'Leg 7 · New Year’s Day Return & Airport Departures',
      'zh-TW': '第七段 · 元旦返程與機場賦歸（含 2/22 返臺航班）',
    },
    dateRangeLabel: { en: 'Fri, Jan 1 – Sat, Jan 2, 2027 (+ Mon, Feb 22 Return)', 'zh-TW': '2027/1/1（五）– 1/2（六）及 2/22（一）返臺' },
    startDate: '2027-01-01',
    endDate: '2027-02-22',
    nights: 1,
    regionLabel: { en: 'Sonoma → Bay Area → Tampa (TPA) & Taipei (TPE)', 'zh-TW': '索諾瑪 → 灣區 → 坦帕 (TPA) 與桃園 (TPE)' },
    lodgingPlaceId: null,
    lodgingSummary: {
      en: 'Bay Area Home Base & Return Flights',
      'zh-TW': '灣區自宅與返程航班',
    },
    travelerGroups: ['all', 'household-bay-area', 'household-tampa', 'household-mom'],
    highlights: {
      en: 'New Year\'s Day Sonoma brunch (Layla or Basque Boulangerie), drive back to Bay Area, Sat Jan 2 early 7:15 AM UA 742 SFO → TPA departure, and Mon Feb 22 STARLUX JX 011 SFO → TPE Business Class return for Mom.',
      'zh-TW': '元旦索諾瑪早午餐（推薦 Layla 或 Basque Boulangerie）、返回灣區整理行李、1/2 清晨 07:15 UA 742 送機返坦帕，以及 2/22 媽媽搭乘星宇 JX 011 商務艙返臺。',
    },
  },
];
