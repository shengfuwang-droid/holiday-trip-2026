import type {
  ActionAlert,
  ChronologicalCutoff,
  GuideEntry,
  GuideSectionMeta,
  UnresolvedDocComment,
} from '../types/index.ts';

export const guideSections: readonly GuideSectionMeta[] = [
  {
    id: 'vegasActivities',
    tabSectionCode: 'Tab 2 · Sec 1',
    title: {
      en: 'Las Vegas Kids & Group Activities',
      'zh-TW': 'Las Vegas 親子與長輩同遊景點',
    },
    intro: {
      en: 'Climate-controlled, stroller-friendly Strip and Downtown attractions suited to all 7 family members alongside Tuesday\'s confirmed Sphere show.',
      'zh-TW': '適合全家 7 人（含長輩及 4 歲、6 歲幼童）的室內恆溫與嬰兒推車友善景點精選。',
    },
    regionFilter: 'las-vegas',
  },
  {
    id: 'zionSights',
    tabSectionCode: 'Tab 2 · Sec 2',
    title: {
      en: 'Zion National Park & Area Sights',
      'zh-TW': 'Zion National Park 平坦步道與周邊景點',
    },
    intro: {
      en: 'Gentle paved canyon trails, Junior Ranger badges, Christmas Day scenic drive, confirmed Antelope Canyon X tour, and nearby indoor/hot-spring excursions from Red Cliffs Lodge Zion.',
      'zh-TW': '從 Red Cliffs Lodge Zion 出發的平緩柏油步道、Junior Ranger 體驗、聖誕節景觀公路、Antelope Canyon X 導覽與溫泉／恐龍博物館指南。',
    },
    regionFilter: 'zion-utah',
  },
  {
    id: 'zionDining',
    tabSectionCode: 'Tab 2 · Sec 2.1',
    title: {
      en: 'Zion & Springdale Dining, Breakfasts & Transit/Parking Strategy (Dec 23–27)',
      'zh-TW': 'Zion & Springdale 餐飲、早餐與交通停車攻略（12/23–27）',
    },
    intro: {
      en: "Confirmed Zion-area meals (Scout Bar & Grill Dec 23 dinner & Dec 25 7:30 AM breakfast, Spotted Dog Cafe, Red Rock Grill at Zion Lodge), Springdale breakfast/lunch cafés (Bonrue Bakery, Deep Creek Coffee Co., MeMe's Café, The Park House), Christmas Day open/closed notes, and Sec 2.2 Zion shuttle & parking strategy (all travelers carry America the Beautiful National Park Passes + photo ID; Dec 23–25 drive Scenic Drive <8:30 AM or >3:00 PM; Dec 26 leave cars at Red Cliffs Lodge & ride Stop 4/5 flag-stop shuttles, boarding return bus by 4:30–4:45 PM).",
      'zh-TW': "彙整 Zion 與 Springdale 已訂位餐廳（Scout Bar & Grill 12/23 晚餐與 12/25 07:30 早餐、Spotted Dog Cafe、Red Rock Grill）、鎮內早午餐名店（Bonrue Bakery、Deep Creek Coffee Company、MeMe's Café、The Park House）、12/25 聖誕節營業／公休清單，以及 Sec 2.2 交通停車策略（全家攜帶 America the Beautiful 國家公園年票＋證件；12/23–25 於 08:30 前或 15:00 後自駕入谷；12/26 車輛留停飯店改由 Stop 4/5 搭免費接駁車並於 16:30–16:45 搭車返程）。",
    },
    regionFilter: 'zion-utah',
  },
  {
    id: 'vegasStripValleyDining',
    tabSectionCode: 'Tab 2 · Sec 3.1',
    title: {
      en: 'Strip & Valley Favorites (Asian, Italian, Japanese, Steakhouses & Brunch)',
      'zh-TW': 'Las Vegas Strip 與市區美食精選（亞洲料理、義式、日料、牛排與早午餐）',
    },
    intro: {
      en: 'Confirmed Las Vegas group meals (Momofuku, 1228 Main, Din Tai Fung & Blossom) alongside Asian, Taiwanese, Italian, Japanese, steakhouse & brunch picks for 7 guests.',
      'zh-TW': '彙整 Las Vegas 已訂位聚餐（Momofuku、1228 Main、Din Tai Fung、Blossom）以及亞洲、台式、義式、日料、牛排與早午餐精選，適合 7 人彈性安排。',
    },
    regionFilter: 'las-vegas',
  },
  {
    id: 'vegasKoreanDining',
    tabSectionCode: 'Tab 2 · Sec 3.2',
    title: {
      en: 'Las Vegas Korean Deep-Dive (Smoke-Free Soup vs. Smokeless KBBQ)',
      'zh-TW': 'Las Vegas 韓式料理指南（無油煙湯飯 vs. 無煙桌邊燒肉）',
    },
    intro: {
      en: 'Split into calm, zero-smoke soup/hansang houses (easiest with seniors & young kids) and downdraft/tableside KBBQ rooms (aim for 5:00 PM opening).',
      'zh-TW': '貼心區分為「零油煙無明火清爽湯飯館」（最安靜、最適合長輩與幼童）與「下吸排煙／專人代烤韓式燒肉」（建議預約 17:00 開店時段最舒適）。',
    },
    regionFilter: 'las-vegas',
  },
  {
    id: 'wynnGuide',
    tabSectionCode: 'Tab 2 · Sec 4',
    title: {
      en: 'Wynn Couples Dining, Bilt Credits & Show Guide (Dec 19–20)',
      'zh-TW': 'Wynn 雙人精緻餐飲、Bilt 禮遇與娛樂指南（12/19–20）',
    },
    intro: {
      en: 'Exclusive couples window before kids arrive (Wynn signature fine dining excludes children under 5), including booked SW Steakhouse & KABUTO EDOMAE SUSHI dinners plus 2026 permanent closures of Jardin & Awakening.',
      'zh-TW': 'Shengfu & Wanning 專屬雙人時光（Wynn 高級餐廳謝絕未滿 5 歲幼童），含已訂位 SW Steakhouse 與 KABUTO EDOMAE SUSHI 晚餐，並清楚標示 2026 年永久歇業的 Jardin 與《Awakening》。',
    },
    regionFilter: 'wynn',
  },
  {
    id: 'sonomaActivitiesWineries',
    tabSectionCode: 'Tab 2 · Sec 5.1',
    title: {
      en: 'Sonoma Daytime Family Activities & Kid-/Senior-Friendly Wineries (Wed, Dec 30 – Fri, Jan 1)',
      'zh-TW': 'Sonoma 親子跨年活動、長輩友善酒莊與返程紅木公園指南（12/30–1/1）',
    },
    intro: {
      en: 'Midweek-verified family outings, wineries & Fri Jan 1 Muir Woods return stop (noting Sonoma TrainTown midweek winter closure and Larson Wednesday closure).',
      'zh-TW': '精選週三至週五開放之親子活動、平坦酒莊與 1/1 返程 Muir Woods National Monument 紅木漫步（標註 Sonoma TrainTown Railroad 冬季平日休園與 Larson Family Winery 週三公休）。',
    },
    regionFilter: 'sonoma-ca',
  },
  {
    id: 'sonomaBackupDining',
    tabSectionCode: 'Tab 2 · Sec 5.2',
    title: {
      en: "Sonoma Dining, New Year's Day Brunch & Sausalito Dinner Guide",
      'zh-TW': 'Sonoma 精選餐廳、1/1 元旦早午餐與 Sausalito 晚餐指南',
    },
    intro: {
      en: "Confirmed Sonoma dinners (Wit & Wisdom Dec 30 & El Dorado Kitchen NYE Dec 31), top Fri Jan 1 New Year's Day brunch picks (since Wit & Wisdom is closed Jan 1), confirmed Sausalito waterfront dinner at Le Garage (with Bridgeway backups), and Sonoma Valley / Santa Rosa backups.",
      'zh-TW': '彙整已訂位 Sonoma 跨年晚餐（12/30 Wit & Wisdom 與 12/31 El Dorado Kitchen）、1/1 元旦早午餐推薦（Wit & Wisdom 元旦公休）、已確認 1/1 Sausalito 水岸 Le Garage 晚餐（含 Bridgeway 備選），以及 Historic Sonoma Plaza 與 Santa Rosa 備選餐廳。',
    },
    regionFilter: 'sonoma-ca',
  },
];

export const guideEntries: readonly GuideEntry[] = [
  // Section 1: Vegas Kids & Group Activities (6)
  {
    id: 'guide-vegas-sphere',
    sectionId: 'vegasActivities',
    placeId: 'sphere-las-vegas-wizard-of-oz',
    categoryLabel: {
      en: '✓ Booked: Tue, Dec 22 • 2:00 PM · Immersive Show',
      'zh-TW': '✓ 已預訂：12/22（二）14:00 · 沉浸式演出',
    },
    bestForLabel: { en: 'All 7 (Full Family)', 'zh-TW': '全家 7 人同行' },
    distanceOrHoursLabel: {
      en: 'Park MGM: ~2.3 mi N (~10 min) · Wynn: ~0.8 mi E · Doors 1:15 PM',
      'zh-TW': '距 Park MGM 向北約 10 分鐘（Wynn 向東約 5 分鐘）· 13:15 開放入場',
    },
    highlights: {
      en: 'Immersive 16K wraparound screen with 4D seat haptics, wind, mist & scent. STRICT NO LATE SEATING; small clutches/clear bags only (max 6"×6"×2"); strollers checked at Guest Services (unlock BookingVault for seats & order details).',
      'zh-TW':
        '16K 球幕搭配 4D 震動座椅、微風、水霧與氣味特效。【嚴格禁止遲到入場】，僅限 6"×6"×2" 隨身小包，嬰兒推車可寄放於 Guest Services（座位與訂位代號請解鎖預訂保險箱）。',
    },
  },
  {
    id: 'guide-vegas-shark-reef',
    sectionId: 'vegasActivities',
    placeId: 'shark-reef-aquarium',
    secondaryPlaceIds: ['excalibur-mandalay-bay-tram'],
    categoryLabel: { en: 'Indoor Aquarium', 'zh-TW': '室內水族館' },
    bestForLabel: { en: 'Ages 4 & 6 · 100% Indoor', 'zh-TW': '4 歲與 6 歲首選 · 100% 室內' },
    distanceOrHoursLabel: {
      en: '1.0 mi S of Park MGM (4 min drive or free Excalibur tram) · Daily 10 AM–8 PM',
      'zh-TW': '距 Park MGM 向南 1 英里（車程 4 分鐘或搭免費 Excalibur–Mandalay Bay Tram）· 每日 10:00–20:00',
    },
    highlights: {
      en: 'Walk-through acrylic shark, sea-turtle & giant ray tunnels plus shallow stingray touch pool; flat stroller-friendly walkways.',
      'zh-TW': '海底透明鯊魚與海龜隧道、淺水魟魚觸摸池，全程恆溫平坦，嬰兒推車友善且長輩友善。',
    },
  },
  {
    id: 'guide-vegas-bellagio',
    sectionId: 'vegasActivities',
    placeId: 'bellagio-conservatory-and-fountains',
    secondaryPlaceIds: ['aria-express-tram-park-mgm', 'aria-express-tram-bellagio'],
    categoryLabel: { en: 'Botanical Display & Fountains', 'zh-TW': '冬季溫室花展與音樂噴泉' },
    bestForLabel: { en: 'All Ages · Free', 'zh-TW': '全齡適合 · 免費參觀' },
    distanceOrHoursLabel: {
      en: '~5 min free indoor ARIA Express Tram from Park MGM · Open 24/7',
      'zh-TW': '自 Park MGM 搭免費 ARIA Express Tram 約 5 分鐘無菸直達 · 24 小時開放',
    },
    highlights: {
      en: '14,000-sq-ft winter wonderland holiday display (animatronic polar bears, holiday trees, miniature trains) + lakeside fountain benches for seniors.',
      'zh-TW': '14,000 平方英尺冬季聖誕奇幻花展（北極熊、聖誕樹與小火車）＋戶外音樂噴泉湖畔長椅，長輩友善。',
    },
  },
  {
    id: 'guide-vegas-discovery-museum',
    sectionId: 'vegasActivities',
    placeId: 'discovery-childrens-museum',
    categoryLabel: { en: "Hands-On Children's Museum", 'zh-TW': '互動式兒童科學博物館' },
    bestForLabel: { en: 'Ages 4 & 6 · 3 Indoor Floors', 'zh-TW': '4 歲與 6 歲放電首選 · 三層室內' },
    distanceOrHoursLabel: {
      en: '15 min N of Park MGM (free garage) · Tue–Sat 10 AM–5 PM, Sun 12–5 PM',
      'zh-TW': '距 Park MGM 北上約 15 分鐘（免費停車塔）· 週二至六 10–17、週日 12–17',
    },
    highlights: {
      en: '58,000 sq ft featuring 70-ft Summit climbing/slide tower, Water World, and kid-sized EcoCity.',
      'zh-TW': '擁有 70 英尺攀爬滑梯塔、Water World 與迷你 EcoCity 角色扮演區，室內設有電梯。',
    },
    dateSuitabilityNote: {
      en: 'CLOSED MONDAYS (closed Mon Dec 21 & Mon Dec 28; open Tue Dec 22 & Sun Dec 27).',
      'zh-TW': '每週一休館（12/21 與 12/28 不開放；12/22 週二與 12/27 週日正常開放）。',
    },
  },
  {
    id: 'guide-vegas-high-roller',
    sectionId: 'vegasActivities',
    placeId: 'high-roller-and-the-linq',
    categoryLabel: { en: 'Observation Wheel', 'zh-TW': '景觀摩天輪與徒步街' },
    bestForLabel: { en: 'All Ages · Enclosed Cabin', 'zh-TW': '全齡適合 · 恆溫大車廂' },
    distanceOrHoursLabel: {
      en: '1.5 mi N of Park MGM · Daily from 12:30 PM',
      'zh-TW': '距 Park MGM 北側 1.5 英里 · 每日 12:30 起營業',
    },
    highlights: {
      en: 'Slow 30-min rotation in spacious climate-controlled 40-person glass cabin with 360° views; kids under 4 free.',
      'zh-TW': '30 分鐘平穩繞行一圈，寬敞恆溫玻璃車廂可直接推入嬰兒推車並附長輩座位；未滿 4 歲免費。',
    },
  },
  {
    id: 'guide-vegas-container-park',
    sectionId: 'vegasActivities',
    placeId: 'downtown-container-park',
    secondaryPlaceIds: ['container-park-parking-7th-st', 'llama-lot-fremont-parking'],
    categoryLabel: { en: 'Outdoor Play Plaza & Eats', 'zh-TW': '戶外文創廣場與樹屋溜滑梯' },
    bestForLabel: { en: 'All Ages · Free Entry', 'zh-TW': '全齡免費入場（22:00 前）' },
    distanceOrHoursLabel: {
      en: '~12–15 min N of Park MGM · Opens 10/11:30 AM (Closed Dec 25)',
      'zh-TW': '距 Park MGM 北上約 12–15 分鐘 · 聖誕節休園',
    },
    highlights: {
      en: 'Central Treehouse slide & play zone, evening fire-breathing Mantis sculpture, Mob Pie, Waffelato & Sugar Shop. No strollers inside Treehouse; no outside food/drink.',
      'zh-TW': '中央 Treehouse 大型溜滑梯、夜間噴火 Mantis 雕塑與 Mob Pie／Waffelato／The Sugar Shop；樹屋內禁推推車、禁帶外食。',
    },
  },

  // Section 2: Zion National Park & Area Sights (8)
  {
    id: 'guide-zion-antelope-x',
    sectionId: 'zionSights',
    placeId: 'antelope-canyon-x-taadidiin-tours',
    categoryLabel: {
      en: '✓ Booked: Sat, Dec 26 • 11:40 AM · Guided Canyon Tour',
      'zh-TW': '✓ 已預訂：12/26（六）11:40 · 狹縫峽谷徒步導覽',
    },
    bestForLabel: {
      en: '2 Adults (Shengfu & Wanning)',
      'zh-TW': '雙人成人組（Shengfu & Wanning）',
    },
    distanceOrHoursLabel: {
      en: '~117 mi E via UT-9 → US-89 (~2.5 hrs each way · Check in 11:20 AM AZ/MST)',
      'zh-TW': '經 UT-9 → US-89 向東約 2.5 小時車程 · 11:20 報到截止（與 UT 無時差）',
    },
    highlights: {
      en: 'Guided Navajo slot-canyon hike (aim 8:00 AM Springdale departure for South Entrance queue & UT-9 frost buffer, return ~3:30 PM; fuel up in St. George/Hurricane and download offline Google Maps). Hand-held items only — no bags, tripods, selfie sticks, GoPros, or video. Navigate ONLY via Google Maps Plus Code RM9R+XH Page, Arizona (never Apple Maps); unlock BookingVault for booking code & waiver link.',
      'zh-TW':
        '由 Navajo 導遊帶領深入峽谷健行（建議 08:00 自 Springdale 出發以因應南口排隊與 UT-9 冬季結霜、約 15:30 返抵；請於 St. George／Hurricane 加滿油並下載離線 Google 地圖）。僅限手持物品——嚴禁攜帶背包、腳架、自拍棒、GoPro 或錄影。務必以 Google 地圖導航 Plus Code（嚴禁使用 Apple 地圖）；訂位代號與切結書連結請解鎖預訂保險箱。',
    },
  },
  {
    id: 'guide-zion-visitor-center',
    sectionId: 'zionSights',
    placeId: 'zion-visitor-center-junior-ranger',
    categoryLabel: { en: 'Ranger Station & Badges', 'zh-TW': '遊客中心與 Junior Ranger' },
    bestForLabel: { en: 'Ages 4 & 6 · Junior Ranger', 'zh-TW': '4 歲與 6 歲必訪徽章任務' },
    distanceOrHoursLabel: {
      en: '1.3 mi N of Red Cliffs Lodge · Winter 8 AM–5 PM (Closed Dec 25)',
      'zh-TW': '距 Red Cliffs Lodge Zion 北側 1.3 英里 · 08:00–17:00（12/25 聖誕節休館）',
    },
    highlights: {
      en: 'Free Junior Ranger booklets & wooden badge swear-in, 3D relief map, bookstore & heated restrooms.',
      'zh-TW': '免費領取 Junior Ranger 手冊並由解說員授證木質徽章，附設暖氣洗手間與立體峽谷模型。',
    },
    dateSuitabilityNote: {
      en: 'Typically CLOSED Christmas Day (Dec 25) — visit Thu Dec 24 or Sat Dec 26.',
      'zh-TW': '12/25 聖誕節當日休館——請於 12/24 或 12/26 前往辦理。',
    },
  },
  {
    id: 'guide-zion-riverside-walk',
    sectionId: 'zionSights',
    placeId: 'riverside-walk-temple-of-sinawava',
    secondaryPlaceIds: ['temple-of-sinawava-shuttle-stop-9'],
    categoryLabel: { en: 'Paved Canyon Trail', 'zh-TW': '平坦峽谷溪畔步道' },
    bestForLabel: { en: 'All Ages & Strollers (No Pets)', 'zh-TW': '全齡與嬰兒推車友善（禁寵物）' },
    distanceOrHoursLabel: {
      en: 'Stop 9 (~8 mi up canyon · Car Dec 23–25, Shuttle Dec 26+) · 2.2 mi RT',
      'zh-TW': 'Stop 9 終點（12/23–25 可自駕；12/26 起搭接駁車）· 來回 2.2 英里',
    },
    highlights: {
      en: 'Flat paved path beside the Virgin River beneath soaring 1,000-ft walls; mule deer & shallow pebble riverbanks.',
      'zh-TW': '沿 Virgin River 蜿蜒於千呎赤壁下的平坦柏油路，常可見鹿群，長輩與推車皆輕鬆好走。',
    },
  },
  {
    id: 'guide-zion-parus-trail',
    sectionId: 'zionSights',
    placeId: 'parus-trail-south-entrance',
    categoryLabel: { en: 'Sunny Paved Multi-Use Trail', 'zh-TW': '向陽平坦河谷景觀步道' },
    bestForLabel: { en: 'Seniors & Strollers', 'zh-TW': '長輩友善與嬰兒推車友善' },
    distanceOrHoursLabel: {
      en: 'Starts at Visitor Center (1.3 mi N of hotel) · 3.5 mi RT · Open 24/7',
      'zh-TW': 'Zion Canyon Visitor Center 旁起點（免搭接駁車）· 來回 3.5 英里 · 全天候開放',
    },
    highlights: {
      en: 'Wide sunny paved multi-use trail with Virgin River bridges and open Watchman views; wheelchair- and stroller-friendly.',
      'zh-TW': '日照充足、橫跨多座 Virgin River 溪橋並仰望 The Watchman 岩峰的平坦柏油步道，輪椅與嬰兒推車友善。',
    },
  },
  {
    id: 'guide-zion-grafton',
    sectionId: 'zionSights',
    placeId: 'grafton-ghost-town',
    categoryLabel: { en: 'Historic Pioneer Settlement', 'zh-TW': '1859 年西部拓荒歷史聚落' },
    bestForLabel: { en: 'Full Group of 7 · Open Dec 25', 'zh-TW': '適合全家 7 人 · 聖誕節開放' },
    distanceOrHoursLabel: {
      en: '7.1 mi SW of hotel (~18 min drive) · Dawn to Dusk · Free',
      'zh-TW': '距飯店西南約 18 分鐘車程 · 破曉至黃昏免費開放',
    },
    highlights: {
      en: 'Peaceful flat 1886 adobe schoolhouse/church, log cabins & orchards (no on-site restrooms; avoid unpaved road if wet mud/snow).',
      'zh-TW': '幽靜平坦的百年土坯教堂校舍與木屋群（現場無廁所請先於飯店如廁；晴天休旅車好開）。',
    },
  },
  {
    id: 'guide-zion-mt-carmel-drive',
    sectionId: 'zionSights',
    placeId: 'zion-mt-carmel-highway-checkerboard-mesa',
    categoryLabel: { en: 'Historic Tunnel Scenic Drive', 'zh-TW': '百年隧道與砂岩景觀公路' },
    bestForLabel: { en: 'Seniors & Kids · Christmas Pick', 'zh-TW': '長輩幼童免健行 · 聖誕節自駕首選' },
    distanceOrHoursLabel: {
      en: '~30 min each way on UT-9 E · Open to cars year-round',
      'zh-TW': 'UT-9 E 單程約 30 分鐘 · 全年開放私家車通行',
    },
    highlights: {
      en: 'Red-rock switchbacks, 1.1-mi 1930 tunnel (Equinox needs no escort), bighorn sheep & Checkerboard Mesa pullout (skip unfenced Canyon Overlook Trail with young kids).',
      'zh-TW': '穿越赤色砂岩髮夾彎與 1.1 英里歷史山洞直達 Checkerboard Mesa 觀景台，幾乎免步行（請避開無護欄懸崖步道）。',
    },
  },
  {
    id: 'guide-zion-hot-springs',
    sectionId: 'zionSights',
    placeId: 'zion-canyon-hot-springs',
    categoryLabel: { en: 'Geothermal Mineral Pools', 'zh-TW': '天然地熱礦物溫泉園區' },
    bestForLabel: { en: 'All Ages (Family Side Ages 3+)', 'zh-TW': '親子區滿 3 歲可泡 · 冬季暖身' },
    distanceOrHoursLabel: {
      en: '20 mi W in La Verkin (~25 min drive) · Daily 10 AM–11 PM',
      'zh-TW': '距飯店向西約 25 分鐘車程（La Verkin）· 10:00–23:00（聖誕時段請電洽）',
    },
    highlights: {
      en: 'Family Access features 14 mineral pools + warm freshwater family pool, towels, RFID lockers & café (separate 21+ side). Passes also sold at Red Cliffs Lodge front desk.',
      'zh-TW': '親子區含 14 座礦物湯池與大型溫水家庭池，附毛巾、電子置物櫃與熱水淋浴（Red Cliffs Lodge Zion 櫃檯亦可購票）。',
    },
    dateSuitabilityNote: {
      en: 'Call (435) 503-3575 ahead to verify Christmas Eve (Dec 24) & Christmas Day (Dec 25) session hours.',
      'zh-TW': '前往前請先致電 (435) 503-3575 確認平安夜（12/24）與聖誕節（12/25）營業時間。',
    },
  },
  {
    id: 'guide-zion-dinosaur-site',
    sectionId: 'zionSights',
    placeId: 'st-george-dinosaur-discovery-site',
    categoryLabel: { en: 'Heated Indoor Fossil Museum', 'zh-TW': '室內暖氣恐龍足跡博物館' },
    bestForLabel: { en: 'Ages 4 & 6 · Road-Trip Stop', 'zh-TW': '4 歲與 6 歲超愛 · 往返 Las Vegas 順遊' },
    distanceOrHoursLabel: {
      en: '44 mi W in St. George (~50 min on I-15 route) · Daily 10 AM–5 PM',
      'zh-TW': '位於 St. George I-15 順路處（距 Springdale 約 50 分鐘）· 10:00–17:00',
    },
    highlights: {
      en: 'Thousands of real Jurassic dinosaur tracks in situ, life-sized animatronics & kid track-making stations.',
      'zh-TW': '原地保存數千枚真實侏羅紀恐龍腳印化石與恐龍模型，全室內恆溫無障礙。',
    },
    dateSuitabilityNote: {
      en: 'CLOSED Christmas Day (Dec 25) & New Year\'s Day — ideal on Wed Dec 23 or Sun Dec 27 drive.',
      'zh-TW': '12/25 聖誕節休館——最適合於 12/23 去程或 12/27 回程途中順道參觀。',
    },
  },

  // Section 2.1–2.2: Zion & Springdale Dining, Breakfasts & Transit/Parking Strategy (8)
  {
    id: 'guide-zion-scout-bar-grill',
    sectionId: 'zionDining',
    placeId: 'scout-bar-and-grill',
    categoryLabel: {
      en: '✓ Booked: Wed Dec 23 (6 PM) & Fri Dec 25 (7:30 AM) · On-Site Dining',
      'zh-TW': '✓ 已訂位：12/23 18:00 晚餐 & 12/25 07:30 聖誕早餐',
    },
    bestForLabel: {
      en: 'On-Site at Red Cliffs Lodge Zion · 7 Guests · Open Dec 25',
      'zh-TW': '下榻飯店一樓直達 · 7 位 · 12/25 營業',
    },
    distanceOrHoursLabel: {
      en: 'Lobby Level (Zero Driving) · Daily Breakfast 7:00–11:00 AM (No Lunch) & Dinner',
      'zh-TW': 'Red Cliffs Lodge Zion 大廳層（免開車）· 每日早餐 07:00–11:00（無午餐）與晚餐',
    },
    priceTier: '$$',
    highlights: {
      en: 'Two confirmed OpenTable bookings for 7 right inside the hotel: Wed Dec 23 6:00 PM arrival dinner and Fri Dec 25 7:30 AM Christmas breakfast (updated Dec 17). Best bet for Christmas morning before early <8:30 AM Scenic Drive entry (unlock BookingVault for confirmation codes).',
      'zh-TW':
        '已確認兩筆飯店內 7 人 OpenTable 訂位：12/23 18:00 抵達首晚晚餐，以及 12/25 07:30 聖誕節早餐（12/17 調整時段）。聖誕早晨免外出即可飽餐並趕在 08:30 前入谷（訂位代號請見預訂保險箱）。',
    },
  },
  {
    id: 'guide-zion-spotted-dog',
    sectionId: 'zionDining',
    placeId: 'spotted-dog-cafe',
    secondaryPlaceIds: ['springdale-town-park'],
    categoryLabel: {
      en: '✓ Booked: Thu, Dec 24 • 5:30 PM · Christmas Eve Dinner',
      'zh-TW': '✓ 已訂位：12/24（四）17:30 · 平安夜晚餐',
    },
    bestForLabel: {
      en: 'Springdale · 7 Guests · Confirmed Open Dec 25 (12–8 PM)',
      'zh-TW': 'Springdale · 7 位 · 12/25 亦確認 12:00–20:00 營業',
    },
    distanceOrHoursLabel: {
      en: "~0.5 mi / ~10-min walk N of Red Cliffs Lodge (Flanigan's Resort; 2-min drop-off if cold)",
      'zh-TW': "距 Red Cliffs Lodge Zion 向北約 0.5 英里（步行約 10 分鐘；天冷可開車 2 分鐘先送長輩幼童）",
    },
    priceTier: '$$$',
    highlights: {
      en: 'Confirmed Christmas Eve contemporary American bistro dinner for 7 (also confirmed open Dec 25 12:00–8:00 PM). Daytime Dec 24 option: Springdale Town Park walk-up BBQ lunch (11:30 AM–1:30 PM, charcoal grills, sunny tables, heated restrooms & playground).',
      'zh-TW':
        '已確認 7 人平安夜現代美式餐酒館晚餐（12/25 聖誕節亦確認 12:00–20:00 營業）。12/24 白天可搭配 Springdale Town Park 戶外向陽野餐烤肉午餐（11:30–13:30，免費炭烤爐、暖氣公廁與遊戲場）。',
    },
  },
  {
    id: 'guide-zion-red-rock-grill',
    sectionId: 'zionDining',
    placeId: 'red-rock-grill-zion-lodge',
    categoryLabel: {
      en: '✓ Booked: Fri, Dec 25 • 6:00 PM · Christmas Day Dinner',
      'zh-TW': '✓ 已訂位：12/25（五）18:00 · 聖誕節晚餐',
    },
    bestForLabel: {
      en: 'Inside Zion National Park (Zion Lodge) · 7 Guests · Open Dec 25 (7:30 AM–9 PM)',
      'zh-TW': 'Zion National Park 園內山莊 · 7 位 · 12/25 07:30–21:00 營業',
    },
    distanceOrHoursLabel: {
      en: '1 Zion Lodge (Stop 5 · Sole Open Winter Dining Inside Park · Lunch 11:30 AM–4 PM)',
      'zh-TW': 'Zion Lodge 二樓（Stop 5 · 冬季園內唯一營業餐廳 · 午餐 11:30–16:00）',
    },
    priceTier: '$$$',
    highlights: {
      en: 'Confirmed Christmas Day canyon dinner inside Zion National Park — ARRIVE EARLY (~5:00–5:15 PM) to secure 2-car Zion Lodge parking (limited lot, no shuttles Dec 25; dining booking does not grant gate access if Scenic Drive closes). Also the sole open restaurant inside Zion Canyon for Sat Dec 26 lunch (Castle Dome Café, Bit & Spur Dec 15–27, and King\'s Landing Bistro Dec–Feb are closed).',
      'zh-TW':
        '已確認 7 人聖誕節峽谷晚餐——【請提早於 17:00–17:15 抵達】以停妥 2 輛車（12/25 無接駁車且山莊車位有限，訂位無法於封路時通行）。亦為 12/26 免費接駁車日園內唯一營業餐廳（Castle Dome Café 冬季歇業、Bit & Spur 12/15–27 公休、King\'s Landing Bistro 12–2 月歇業）。',
    },
  },
  {
    id: 'guide-zion-oscars-cafe',
    sectionId: 'zionDining',
    placeId: 'oscars-cafe',
    secondaryPlaceIds: [
      'wild-thyme-bistro',
      'zion-canyon-brew-pub',
      'whiptail-grill',
      'camp-outpost',
      'sol-foods-supermarket',
    ],
    categoryLabel: {
      en: 'Planned Walk-In: Sat, Dec 26 ~6:00 PM · Regroup Dinner & Hearty Breakfast',
      'zh-TW': '預計現場候位：12/26（六）約 18:00 · 團圓晚餐與美式早餐',
    },
    bestForLabel: {
      en: '0.3 mi (~6-Min Walk) from Lodge · Full Group of 7',
      'zh-TW': '距飯店步行約 6 分鐘 · 全家 7 人會合',
    },
    distanceOrHoursLabel: {
      en: '948 Zion Park Blvd · Daily 8:00 AM–8:00 PM (Walk-In Only; Takeout (435) 772-3232)',
      'zh-TW': '948 Zion Park Blvd · 每日 08:00–20:00（現場候位；外帶電話 (435) 772-3232）',
    },
    priceTier: '$$',
    highlights: {
      en: 'Walk from Red Cliffs Lodge to skip tiny restaurant lots and paid town street parking. Great for hearty pancakes/omelets or Sat Dec 26 reunion dinner. Lunch & dinner backups: Zion Canyon Brew Pub (Stop 1, phone res), Wild Thyme Bistro (elevated bowls/salads), Sol Foods Market (daily 7 AM–11 PM picnic supplies), Whiptail Grill & Camp Outpost.',
      'zh-TW':
        '由 Red Cliffs Lodge Zion 步行即達，免去鎮內停車煩惱；早午晚餐皆宜（鬆餅歐姆蛋、漢堡與美墨料理）。順路備選：Zion Canyon Brew Pub（Stop 1 可電訂）、Wild Thyme Bistro、Sol Foods Supermarket（07:00–23:00 峽谷野餐採買）、Whiptail Grill 與 Camp Outpost Co.。',
    },
  },
  {
    id: 'guide-zion-bonrue-bakery',
    sectionId: 'zionDining',
    placeId: 'bonrue-bakery',
    categoryLabel: {
      en: 'Artisan Bakery & Picnic Sandwiches (Dec 24, 26 & 27)',
      'zh-TW': '職人烘焙坊與峽谷野餐三明治（12/24、26、27 推薦）',
    },
    bestForLabel: {
      en: '1-Min Walk from Lodge · Pastries & Trail Picnic',
      'zh-TW': '距飯店步行 1 分鐘 · 可頌早餐與野餐採買',
    },
    distanceOrHoursLabel: {
      en: '828 Zion Park Blvd · Daily 7:00 AM–3:00 PM (Closed Fri Dec 25)',
      'zh-TW': '828 Zion Park Blvd · 每日 07:00–15:00（12/25 聖誕節公休）',
    },
    priceTier: '$$',
    highlights: {
      en: 'Step right next door from Red Cliffs Lodge for warm croissants, artisan pastries, espresso & gourmet sandwiches to pack into Zion Canyon on Dec 24, 26 & 27.',
      'zh-TW':
        '緊鄰 Red Cliffs Lodge Zion 步行僅 1 分鐘，供應現烤可頌、職人烘焙糕點、咖啡與三明治，極適合 12/24、12/26 與 12/27 買早餐及峽谷野餐。',
    },
    dateSuitabilityNote: {
      en: 'CLOSED Fri Dec 25 (Christmas Day) — stock up on Dec 24 or enjoy Dec 26–27 mornings.',
      'zh-TW': '12/25（週五）聖誕節公休——建議 12/24 先行採買或於 12/26–27 造訪。',
    },
  },
  {
    id: 'guide-zion-deep-creek-coffee',
    sectionId: 'zionDining',
    placeId: 'deep-creek-coffee-company',
    categoryLabel: {
      en: 'Early-Bird Coffee & Breakfast Burritos',
      'zh-TW': '早鳥手沖咖啡與墨西哥早餐捲',
    },
    bestForLabel: {
      en: '3-Min Walk from Lodge · Early 6 AM Open',
      'zh-TW': '距飯店步行 3 分鐘 · 清晨 06:00 即營業',
    },
    distanceOrHoursLabel: {
      en: '932 Zion Park Blvd, Unit 3 · Daily 6:00 AM–2:00 PM',
      'zh-TW': '932 Zion Park Blvd, Unit 3 · 每日 06:00–14:00',
    },
    highlights: {
      en: 'Earliest coffee & hot breakfast burrito grab-and-go in Springdale — ideal before an <8:30 AM Scenic Drive entry or Shengfu & Wanning\'s 8:00 AM Sat Dec 26 departure to Page. Confirm Dec 25 hours locally on Dec 23/24.',
      'zh-TW':
        'Springdale 最早開門的自家烘焙咖啡與熱騰騰早餐捲小店，非常適合 08:30 前入谷或 12/26 08:00 前往 Page 前外帶補給（12/25 營業時間請於 12/23–24 現場確認）。',
    },
  },
  {
    id: 'guide-zion-memes-cafe',
    sectionId: 'zionDining',
    placeId: 'memes-cafe',
    categoryLabel: {
      en: 'Sweet & Savory Crepes & All-Day Family Café',
      'zh-TW': '法式甜鹹可麗餅與親子全天候咖啡館',
    },
    bestForLabel: {
      en: '6-Min Walk (Near Stop 5) · Kids Menu & High Chairs',
      'zh-TW': '步行 6 分鐘（近 Stop 5）· 附兒童餐與餐椅',
    },
    distanceOrHoursLabel: {
      en: '975 Zion Park Blvd · Daily 8:00 AM–8:00 PM (Breakfast 8–11:30 AM)',
      'zh-TW': '975 Zion Park Blvd · 每日 08:00–20:00（早餐 08:00–11:30）',
    },
    priceTier: '$$',
    highlights: {
      en: 'Family-favorite Springdale café serving breakfast 8:00–11:30 AM plus sweet & savory crepes, salads & burgers all day right near Springdale Shuttle Stop 5. Confirm Dec 25 hours locally on Dec 23/24.',
      'zh-TW':
        '深受親子家庭喜愛的溫馨咖啡館，供應 08:00–11:30 早餐與全天候甜鹹可麗餅、沙拉及漢堡，鄰近 Springdale Shuttle Stop 5（12/25 營業時間請於 12/23–24 現場確認）。',
    },
  },
  {
    id: 'guide-zion-the-park-house',
    sectionId: 'zionDining',
    placeId: 'the-park-house',
    categoryLabel: {
      en: 'Classic Sit-Down Breakfast & Lunch Café',
      'zh-TW': '經典現做坐食早午餐咖啡館',
    },
    bestForLabel: {
      en: '4-Min Drive South · Relaxed Sit-Down Table',
      'zh-TW': '向南車程 4 分鐘 · 悠閒內用早午餐',
    },
    distanceOrHoursLabel: {
      en: '1880 Zion Park Blvd · Daily 8:00 AM–2:00 PM (On-Site Parking)',
      'zh-TW': '1880 Zion Park Blvd · 每日 08:00–14:00（附停車場）',
    },
    priceTier: '$$',
    highlights: {
      en: 'Cozy sit-down Springdale café for made-to-order omelets, skillet breakfasts, baked goods & lunch sandwiches when the family wants a calm table before heading out. Confirm Dec 25 hours locally on Dec 23/24.',
      'zh-TW':
        '環境舒適的經典美式坐食早午餐店，提供現做歐姆蛋、烘焙點心與午餐三明治，適合全家悠閒坐下用餐（12/25 營業時間請於 12/23–24 現場確認）。',
    },
  },

  // Section 3.1: Vegas Strip & Valley Favorites (18)
  {
    id: 'guide-strip-dtf',
    sectionId: 'vegasStripValleyDining',
    placeId: 'din-tai-fung-aria',
    categoryLabel: {
      en: '✓ Booked: Tue, Dec 22 • 6:00 PM',
      'zh-TW': '✓ 已訂位：12/22（二）18:00',
    },
    bestForLabel: { en: 'ARIA Main Lobby · Kids & Seniors', 'zh-TW': 'ARIA Main Lobby 旁 · 老少咸宜' },
    distanceOrHoursLabel: { en: 'ARIA Central Strip · Mon–Sun', 'zh-TW': 'ARIA Resort · 走 Vdara 無菸路線' },
    ratingLabel: '4.3★ Google / 4.0★ Yelp',
    priceTier: '$$$',
    highlights: {
      en: 'Glass dumpling-viewing kitchen, high chairs & roomy booths; Kurobuta Xiao Long Bao, braised beef noodle soup & chocolate buns.',
      'zh-TW': '透明櫥窗看師傅現包小籠包，黑豚小籠包、紅燒牛肉麵與巧克力小籠包深受小孩喜愛。',
    },
  },
  {
    id: 'guide-strip-momofuku',
    sectionId: 'vegasStripValleyDining',
    placeId: 'momofuku-las-vegas',
    categoryLabel: {
      en: '✓ Booked: Mon, Dec 21 • 6:30 PM · Asian-American',
      'zh-TW': '✓ 已訂位：12/21（一）18:30 · 創意亞美料理',
    },
    bestForLabel: {
      en: 'The Cosmopolitan (Blvd L2) · Welcome Dinner (7)',
      'zh-TW': 'The Cosmopolitan 二樓 · 全家 7 人迎賓晚餐',
    },
    distanceOrHoursLabel: {
      en: '~8–10 min smoke-free tram/walk from Park MGM · Daily',
      'zh-TW': '自 Park MGM 搭輕軌至 Crystals 走無菸連通道約 8–10 分鐘',
    },
    ratingLabel: '4.4★ Google / 4.1★ Yelp',
    priceTier: '$$$',
    highlights: {
      en: "David Chang's lively group-friendly Strip flagship for all 7 guests on family arrival night. Pork belly buns, ramen, crispy Brussels sprouts & family-style sharing plates (unlock BookingVault for confirmation code).",
      'zh-TW':
        '名廚 David Chang 人氣旗艦餐廳，適合 7 人歡聚迎賓晚餐；必點刈包、拉麵、酥脆抱子甘藍與大盤分享料理（訂位代號請見預訂保險箱）。',
    },
  },
  {
    id: 'guide-strip-blossom',
    sectionId: 'vegasStripValleyDining',
    placeId: 'blossom-aria',
    categoryLabel: {
      en: '✓ Booked: Sun, Dec 27 • 6:00 PM · Peking Duck Pre-Reserved',
      'zh-TW': '✓ 已訂位：12/27（日）18:00 · 已預留北京烤鴨',
    },
    bestForLabel: {
      en: 'ARIA (Central Strip) · Cantonese / Peking Duck (7)',
      'zh-TW': 'ARIA Resort · 精緻粵菜與北京烤鴨（7 位）',
    },
    distanceOrHoursLabel: {
      en: 'ARIA Main Lobby · Use Vdara Smoke-Free Route · 5:00–10:30 PM',
      'zh-TW': 'ARIA Main Lobby 旁 · 建議走 Vdara 無菸路線',
    },
    ratingLabel: '4.1★ Google / 4.2★ Yelp',
    priceTier: '$$$$',
    highlights: {
      en: 'Upscale Cantonese dining room for 7 guests with Peking duck pre-reserved and young kids confirmed welcome (unlock BookingVault for confirmation code).',
      'zh-TW': '高雅粵菜與中式料理餐廳，已提前預留北京烤鴨並確認歡迎幼童同行（訂位代號請見預訂保險箱）。',
    },
  },
  {
    id: 'guide-strip-old-taro',
    sectionId: 'vegasStripValleyDining',
    placeId: 'old-taro-taiwanese',
    categoryLabel: { en: 'Taiwanese · Homestyle Comfort', 'zh-TW': '道地台式家常小吃' },
    bestForLabel: { en: 'Spring Valley · Free Lot', 'zh-TW': 'Spring Valley 免費停車 · 家鄉味首選' },
    distanceOrHoursLabel: { en: '15 min SW of Park MGM · Daily 11 AM–9 PM', 'zh-TW': '距 Park MGM 約 15 分鐘 · 11:00–21:00' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Family-run spot with high chairs & changing tables; traditional beef noodle soup, popcorn chicken rice & pan-fried dumplings.',
      'zh-TW': '溫馨家庭式台菜，備有兒童椅與尿布台；紅燒牛肉麵、鹽酥雞飯與煎餃道地暖胃。',
    },
  },
  {
    id: 'guide-strip-pot-on-fire',
    sectionId: 'vegasStripValleyDining',
    placeId: 'pot-on-fire',
    categoryLabel: { en: 'Taiwanese · Individual Hot Pot', 'zh-TW': '台式個人電磁爐小火鍋' },
    bestForLabel: { en: 'Chinatown · Custom Kid Broths', 'zh-TW': 'Chinatown · 大人小孩各選湯頭' },
    distanceOrHoursLabel: { en: '4355 W Spring Mtn Rd · Daily 11:30 AM–10 PM', 'zh-TW': 'Chinatown 免費停車 · 11:30–22:00' },
    ratingLabel: '4.8★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Safe individual induction burners so kids get mild sweet corn/beef broths while adults enjoy spicy/herbal pots + fresh boba.',
      'zh-TW': '一人一鍋安全電磁爐，孩童點玉米甜湯、大人選麻辣藥膳互不干擾，附現搖珍奶吧。',
    },
  },
  {
    id: 'guide-strip-carmines',
    sectionId: 'vegasStripValleyDining',
    placeId: 'carmines-las-vegas',
    categoryLabel: { en: 'Italian · Family-Style Platters', 'zh-TW': '南義大份量家庭分享餐' },
    bestForLabel: { en: 'Forum Shops · Built for 7', 'zh-TW': 'The Forum Shops 無菸商場 · 7 人分享首選' },
    distanceOrHoursLabel: { en: 'Caesars Forum Shops · Daily 11 AM–11 PM', 'zh-TW': '每日 11:00–23:00' },
    ratingLabel: '4.5★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Giant sharing platters of penne alla vodka, chicken parmigiana, meatballs & cannoli inside smoke-free Forum Shops.',
      'zh-TW': '超大盤分享式義大利麵、帕瑪森雞排與肉丸，位於禁菸購物中心內氣氛熱鬧親切。',
    },
  },
  {
    id: 'guide-strip-maggianos',
    sectionId: 'vegasStripValleyDining',
    placeId: 'maggianos-little-italy',
    categoryLabel: { en: 'Italian · Kids Menu & Patio', 'zh-TW': '義式家庭餐廳（附兒童菜單）' },
    bestForLabel: { en: 'Fashion Show Mall (Across from Wynn)', 'zh-TW': 'Wynn 對面 Fashion Show Mall 禁菸商場' },
    distanceOrHoursLabel: { en: '3200 S Las Vegas Blvd · Daily 11 AM–11 PM', 'zh-TW': '每日 11:00–23:00' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$',
    highlights: {
      en: "Dedicated kids' menu, classic family-style pastas, and Strip-view seating.",
      'zh-TW': '備有專屬兒童菜單、經典家庭分享義大利麵與 Las Vegas Strip 景觀座位。',
    },
  },
  {
    id: 'guide-strip-ferraros',
    sectionId: 'vegasStripValleyDining',
    placeId: 'ferraros-ristorante',
    categoryLabel: { en: 'Italian · Classic Off-Strip', 'zh-TW': '大道外圍老牌手工義式料理' },
    bestForLabel: { en: 'Off-Strip · Free Valet/Self Park', 'zh-TW': '免進賭場 · 免費停車長輩友善' },
    distanceOrHoursLabel: { en: '4480 Paradise Rd · Lunch Weekdays / Dinner Nightly', 'zh-TW': '距 Strip 1.2 英里 · 慢燉牛膝名店' },
    ratingLabel: '4.7★ Google',
    priceTier: '$$$',
    highlights: {
      en: 'Family-owned institution famed for house-made pastas and slow-braised Osso Buco without casino crowds.',
      'zh-TW': '家族經營數十年義式名店，手工義大利麵與慢燉牛膝極受推崇，無賭場人潮與菸味。',
    },
  },
  {
    id: 'guide-strip-sushisamba',
    sectionId: 'vegasStripValleyDining',
    placeId: 'sushisamba-las-vegas',
    categoryLabel: { en: 'Japanese-Brazilian-Peruvian', 'zh-TW': '日巴秘魯創意融合料理' },
    bestForLabel: { en: 'Palazzo Shoppes · Kids Menu', 'zh-TW': 'The Palazzo 禁菸商場 · 附兒童菜單' },
    distanceOrHoursLabel: { en: 'Grand Canal Shoppes · Daily from 11:30 AM', 'zh-TW': '每日 11:30 起營業' },
    ratingLabel: '4.5★ Google',
    priceTier: '$$$',
    highlights: {
      en: "3D tree-canopy dining room with kids' menu (mild sushi, chicken katsu, sliders), A5 Wagyu gyoza & robata.",
      'zh-TW': '吸睛樹冠造型空間，提供不辣兒童壽司與炸雞排套餐，大人可享 A5 和牛煎餃與爐端燒。',
    },
  },
  {
    id: 'guide-strip-osaka',
    sectionId: 'vegasStripValleyDining',
    placeId: 'osaka-japanese-bistro',
    categoryLabel: { en: 'Japanese · Teppanyaki & Sushi', 'zh-TW': '老牌日本料理與互動鐵板燒' },
    bestForLabel: { en: 'W Sahara · Tatami & Teppanyaki', 'zh-TW': '免費平面停車 · 鐵板燒小孩超愛' },
    distanceOrHoursLabel: { en: '4205 W Sahara Ave · Daily from 11:30 AM', 'zh-TW': '每日 11:30 起營業（建議電洽訂鐵板桌）' },
    ratingLabel: '4.5★ Google',
    priceTier: '$$',
    highlights: {
      en: '1967 local legend with interactive teppanyaki chefs and sunken tatami rooms for groups of 7.',
      'zh-TW': '1967 年開業至今的在地名店，主廚桌邊花式鐵板燒互動十足，亦可預約 7 人榻榻米包廂。',
    },
  },
  {
    id: 'guide-strip-morimoto',
    sectionId: 'vegasStripValleyDining',
    placeId: 'morimoto-las-vegas',
    categoryLabel: { en: 'Japanese · Iron Chef Flagship', 'zh-TW': 'Iron Chef 旗艦現代日料' },
    bestForLabel: { en: 'MGM Grand · Kid-Friendly Ramen/Tempura', 'zh-TW': 'MGM Grand · 拉麵天婦羅與銀鱈' },
    distanceOrHoursLabel: { en: 'MGM Grand · Nightly from 5:00 PM', 'zh-TW': '每晚 17:00 起營業' },
    ratingLabel: '4.5★ Google',
    priceTier: '$$$',
    highlights: {
      en: 'Redesigned room serving kid-friendly ramen, skewers & tempura alongside signature braised black cod.',
      'zh-TW': '全新改裝空間，提供孩童喜愛的拉麵、炸蝦天婦羅及招牌西京燒銀鱈。',
    },
  },
  {
    id: 'guide-strip-bavettes',
    sectionId: 'vegasStripValleyDining',
    placeId: 'bavettes-steakhouse',
    categoryLabel: { en: 'Steakhouse · 100% Smoke-Free', 'zh-TW': '法式復古牛排館 · 全館禁菸' },
    bestForLabel: { en: 'Inside Park MGM Home Base', 'zh-TW': '就在下榻 Park MGM 一樓' },
    distanceOrHoursLabel: { en: 'Park MGM Ground Floor · Nightly from 4:30 PM', 'zh-TW': '每晚 16:30 起營業' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$$$',
    highlights: {
      en: 'Downstairs from The Reserve in 100% smoke-free Park MGM; bone-in ribeyes, sourdough & towering chocolate pie.',
      'zh-TW': '從客房搭電梯下樓即達、全程零菸味！紅絲絨卡座享用頂級肋眼牛排與招牌巧克力派。',
    },
  },
  {
    id: 'guide-strip-flemings',
    sectionId: 'vegasStripValleyDining',
    placeId: 'flemings-prime-steakhouse-town-square',
    categoryLabel: { en: 'Steakhouse · Kids Menu & Easy Parking', 'zh-TW': '頂級牛排館 · 露天商場好停車' },
    bestForLabel: { en: 'Town Square (South Strip)', 'zh-TW': 'South Strip Town Square · 附兒童套餐' },
    distanceOrHoursLabel: { en: '6515 S Las Vegas Blvd · Daily from 11 AM', 'zh-TW': '每日 11:00 起營業' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$$',
    highlights: {
      en: "Prime steaks with dedicated children's menu, high chairs & easy open-air village parking.",
      'zh-TW': '免進賭場、停車超方便，提供完善兒童牛排套餐與兒童座椅，長輩友善。',
    },
  },
  {
    id: 'guide-strip-the-steak-house',
    sectionId: 'vegasStripValleyDining',
    placeId: 'the-steak-house-circus-circus',
    categoryLabel: { en: 'Classic Dry-Aged Steakhouse', 'zh-TW': '40 年老字號炭烤乾式熟成牛排' },
    bestForLabel: { en: 'Old-School Value · Family Welcoming', 'zh-TW': '高 CP 值經典牛排 · 附沙拉配菜' },
    distanceOrHoursLabel: { en: 'Circus Circus · Nightly from 4:00 PM', 'zh-TW': 'Circus Circus · 每晚 16:00 起營業' },
    ratingLabel: '4.4★ Google',
    priceTier: '$$$',
    highlights: {
      en: 'Mesquite-grilled dry-aged cuts where entrees still include warm bread, salad & potato sides.',
      'zh-TW': '傳統炭火直烤熟成牛排，主餐皆含現烤麵包、沙拉與馬鈴薯配菜，服務親切溫馨。',
    },
  },
  {
    id: 'guide-strip-bouchon',
    sectionId: 'vegasStripValleyDining',
    placeId: 'bouchon-venetian',
    categoryLabel: { en: 'French Bistro & Garden Brunch', 'zh-TW': '法式花園小酒館早午餐' },
    bestForLabel: { en: 'Venetian 10th Fl (Bypasses Casino)', 'zh-TW': 'The Venetian 10 樓空中花園（避開賭場）' },
    distanceOrHoursLabel: { en: 'Brunch Thu–Sun ONLY · Dinner Nightly', 'zh-TW': '早午餐僅限週四至週日 · 晚餐每日' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$$',
    highlights: {
      en: "Thomas Keller's sunlit Parisian bistro: fresh croissants, Croque Madame, Pain Perdu & roasted chicken.",
      'zh-TW': '名廚 Thomas Keller 主理，現烤可頌、法式吐司與烤雞水準極高，搭 Venezia Tower 專屬電梯免經賭場。',
    },
    dateSuitabilityNote: {
      en: 'NO BRUNCH Mon–Wed (unavailable Dec 21–23 & Dec 28; open for brunch Sun Dec 20 & Sun Dec 27).',
      'zh-TW': '週一至週三無早午餐（12/21–23 及 12/28 早午餐不營業；12/20 與 12/27 週日可享早午餐）。',
    },
  },
  {
    id: 'guide-strip-1228-main',
    sectionId: 'vegasStripValleyDining',
    placeId: '1228-main',
    categoryLabel: {
      en: '✓ Booked: Tue, Dec 22 • 9:00 AM · Artisan Brunch',
      'zh-TW': '✓ 已訂位：12/22（二）09:00 · 手工烘焙早午餐',
    },
    bestForLabel: {
      en: 'Downtown Arts District · Full Family Breakfast (7)',
      'zh-TW': 'Arts District · 全家 7 人早餐',
    },
    distanceOrHoursLabel: {
      en: '1228 S Main St (~10–12 min N of Park MGM) · Step-Free Bakery',
      'zh-TW': '1228 S Main St（距 Park MGM 北上約 10–12 分鐘）· 無障礙平面',
    },
    ratingLabel: '4.7★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Wolfgang Puck group artisan bakery-café ahead of Tuesday afternoon at Sphere. House-laminated croissants, cruffins, sourdough & hearty breakfast plates (unlock BookingVault for confirmation code).',
      'zh-TW':
        '名廚 Wolfgang Puck 集團旗下人氣手工烘焙咖啡館，為週二下午前往 Sphere 演出前的絕佳早餐開場；主打現烤可頌、酸種麵包與豐盛早餐盤（訂位代號請見預訂保險箱）。',
    },
  },
  {
    id: 'guide-strip-hash-house',
    sectionId: 'vegasStripValleyDining',
    placeId: 'hash-house-a-go-go-linq',
    categoryLabel: { en: 'Hearty American Brunch', 'zh-TW': '超澎湃美式早午餐' },
    bestForLabel: { en: 'The LINQ Hotel L2 · Kids Menu', 'zh-TW': 'The LINQ Hotel 二樓 · 巨人份量鬆餅' },
    distanceOrHoursLabel: { en: 'Sun–Thu 7:30 AM–3 PM · Fri–Sat till 9 PM', 'zh-TW': '每日 07:30 起營業' },
    ratingLabel: '4.8★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Sage fried chicken & waffles, giant tractor-sized flapjacks, high chairs & kids menu.',
      'zh-TW': '招牌炸雞鬆餅塔與超大尺寸美式煎餅，適合多人分食，備有兒童餐椅。',
    },
  },
  {
    id: 'guide-strip-blueberry-hill',
    sectionId: 'vegasStripValleyDining',
    placeId: 'blueberry-hill-west-flamingo',
    categoryLabel: { en: 'Classic Family Diner & Bakery', 'zh-TW': '經典美式家庭鬆餅烘焙餐廳' },
    bestForLabel: { en: '8 Min W of Park MGM · Free Lot', 'zh-TW': '距 Park MGM 8 分鐘 · 免費大停車場' },
    distanceOrHoursLabel: { en: '4875 W Flamingo Rd · Daily 6 AM–9 PM', 'zh-TW': '每日 06:00–21:00' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Coloring placemats, scratch buttermilk pancakes, omelets & fresh bakery pies in a standalone smoke-free diner.',
      'zh-TW': '提供兒童塗鴉紙、現煎鬆餅、歐姆蛋與手工派，獨立平房免走賭場，早起長輩與小孩最自在。',
    },
  },

  // Section 3.2: Vegas Korean Deep-Dive (10)
  {
    id: 'guide-korean-moobongri',
    sectionId: 'vegasKoreanDining',
    placeId: 'moobongri-soondae',
    categoryLabel: { en: 'Smoke-Free Soup House', 'zh-TW': '零油煙清爽湯飯館' },
    koreanSubcategory: 'smoke-free-soup',
    bestForLabel: { en: 'Bright & Quiet · Seniors & Kids', 'zh-TW': '明亮無明火 · 長輩幼童首選' },
    distanceOrHoursLabel: { en: '3385 S Decatur · Daily 10 AM–11 PM', 'zh-TW': '每日 10:00–23:00（12/21、12/27 皆營業）' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$',
    highlights: {
      en: '2026 LVRJ Top 100. Rich pork-bone broths, bossam boiled pork wraps, galbi-jjim braised short ribs & cold noodles.',
      'zh-TW': '2026 百大餐廳。濃醇豬骨湯、菜包肉、甜鹹燉牛小排與冷麵，桌面無烤爐最安全清爽。',
    },
  },
  {
    id: 'guide-korean-garionban',
    sectionId: 'vegasKoreanDining',
    placeId: 'garionban',
    categoryLabel: { en: 'Smoke-Free Hansang & Soup House', 'zh-TW': '零油煙韓定食湯飯館' },
    koreanSubcategory: 'smoke-free-soup',
    bestForLabel: { en: 'Wood-Toned Calm · Group Sets', 'zh-TW': '木質簡約空間 · 適合 7 人分享套餐' },
    distanceOrHoursLabel: { en: '4545 Spring Mtn #102 · Daily 11 AM–3 AM', 'zh-TW': '每日 11:00–03:00' },
    ratingLabel: '4.4★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Minimalist zero-smoke room serving shared bossam, jokbal, galbi-jjim & clear galbitang beef rib soup.',
      'zh-TW': '零油煙韓定食空間，主打菜包肉、滷豬腳、燉牛小排與清甜牛肋排湯。',
    },
  },
  {
    id: 'guide-korean-yis-soup',
    sectionId: 'vegasKoreanDining',
    placeId: 'yis-traditional-korean-beef-soup',
    categoryLabel: { en: 'Smoke-Free Ox-Bone Soup House', 'zh-TW': '零油煙 24 小時慢熬雪濃湯' },
    koreanSubcategory: 'smoke-free-soup',
    bestForLabel: { en: 'Gentle Milky Broth · Walk-In', 'zh-TW': '溫潤乳白牛骨湯 · 幼童長輩最愛' },
    distanceOrHoursLabel: { en: '3560 S Jones · Mon & Wed–Sun 8:30 AM–10 PM', 'zh-TW': '12/21(一)及12/27(日) 08:30–22:00' },
    ratingLabel: '4.8★ Google',
    priceTier: '$$',
    highlights: {
      en: '2025 LVRJ Top 100 & Infatuation pick. Pure unseasoned milky seolleongtang (season to taste at table) & galbitang.',
      'zh-TW': '純天然慢熬無添加牛骨雪濃湯（上桌自行加鹽與蔥花調味），清淡營養極適合小朋友與長輩。',
    },
    dateSuitabilityNote: {
      en: 'Closes early Tuesdays at 4:00 PM (Tue Dec 22); full evening hours Mon Dec 21 & Sun Dec 27.',
      'zh-TW': '注意每週二（12/22）提早於 16:00 打烊；12/21（週一）與 12/27（週日）全天正常營業。',
    },
  },
  {
    id: 'guide-korean-777',
    sectionId: 'vegasKoreanDining',
    placeId: '777-korean-restaurant',
    categoryLabel: { en: 'Smoke-Free Homestyle Korean', 'zh-TW': '零油煙韓式家常菜與十品小菜' },
    koreanSubcategory: 'smoke-free-soup',
    bestForLabel: { en: 'No Open Flame · 10+ Banchan', 'zh-TW': '桌邊無明火 · 附十多道手工小菜' },
    distanceOrHoursLabel: { en: '3401 S Jones · Daily 8 AM–11 PM', 'zh-TW': '每日 08:00–23:00' },
    ratingLabel: '4.8★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Calm homestyle room serving short-rib galbitang soup, crispy seafood pancakes & generous homemade banchan.',
      'zh-TW': '家常牛肋排湯、酥脆海鮮煎餅與豐富自製韓式小菜，早午晚餐皆宜。',
    },
  },
  {
    id: 'guide-korean-1953-brother',
    sectionId: 'vegasKoreanDining',
    placeId: '1953-brother-kitchen',
    categoryLabel: { en: 'Smoke-Free Busan Pork Soup', 'zh-TW': '零油煙 Busan 70 年豬肉湯飯' },
    koreanSubcategory: 'smoke-free-soup',
    bestForLabel: { en: 'Sept 2026 U.S. Debut · Stone-Pot Rice', 'zh-TW': '2026 全美首店 · 現煮石鍋飯配湯飯' },
    distanceOrHoursLabel: { en: '4375 W Desert Inn #A · Confirm Dec Eve Hours', 'zh-TW': '建議出發前致電 (702) 331-3400 確認晚間時段' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Bright smoke-free room serving Busan dwaeji gukbap with freshly steamed pot rice, milmyeon & bossam.',
      'zh-TW': '明亮乾淨無油煙，招牌豬肉湯飯搭配現炊石鍋飯、小麥冷麵與白切肉。',
    },
    dateSuitabilityNote: {
      en: 'Call (702) 331-3400 ahead to verify December holiday evening closing hours.',
      'zh-TW': '新開幕名店，12 月節慶晚間時段建議先撥電話確認。',
    },
  },
  {
    id: 'guide-korean-meat-salon',
    sectionId: 'vegasKoreanDining',
    placeId: 'meat-salon-korean-bbq',
    categoryLabel: { en: 'Smokeless Downdraft KBBQ', 'zh-TW': '下吸式無煙韓式燒肉' },
    koreanSubcategory: 'smokeless-kbbq',
    bestForLabel: { en: 'Calmest KBBQ Room · Wide Booths', 'zh-TW': '最安靜無油煙味燒肉 · 寬敞卡座' },
    distanceOrHoursLabel: { en: '9550 S Eastern #100 · Daily 11:30 AM–1 AM', 'zh-TW': '每日 11:30–01:00' },
    ratingLabel: '4.5★ Google',
    priceTier: '$$$',
    highlights: {
      en: 'Under-grill downdraft smoke vacuums (zero overhead pipes or smoke odor on clothes), wide booths, high chairs & stews.',
      'zh-TW': '爐下強力抽風系統讓衣物完全不殘留烤肉味，座位寬敞並附兒童餐椅，長輩與小孩最舒適的燒肉選擇。',
    },
  },
  {
    id: 'guide-korean-8oz',
    sectionId: 'vegasKoreanDining',
    placeId: '8oz-korean-steak-house',
    categoryLabel: { en: 'Tableside Korean Steakhouse', 'zh-TW': '專人桌邊代烤頂級韓式牛排' },
    koreanSubcategory: 'smokeless-kbbq',
    bestForLabel: { en: 'Staff Grills Tableside · Prime Cuts', 'zh-TW': '專人代烤免動手 · 預約 17:00 最安靜' },
    distanceOrHoursLabel: { en: 'Mon 5–11 PM · Sun 11:30 AM–11 PM', 'zh-TW': '12/21(一) 17:00 起 · 12/27(日) 11:30 起' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$$',
    highlights: {
      en: 'Staff grill USDA Prime beef & Berkshire pork tableside; cleaner and calmer than AYCE halls.',
      'zh-TW': '全程由店員桌邊精準代烤 USDA Prime 頂級牛肉與黑毛豬，比吃到飽燒肉店更乾淨從容。',
    },
  },
  {
    id: 'guide-korean-hobak',
    sectionId: 'vegasKoreanDining',
    placeId: 'hobak-korean-bbq',
    categoryLabel: { en: 'Tableside Marinated Galbi KBBQ', 'zh-TW': '專人代烤秘製醬醃牛小排' },
    koreanSubcategory: 'smokeless-kbbq',
    bestForLabel: { en: 'Chinatown Classic · Arrive 5 PM', 'zh-TW': 'Chinatown 人氣名店 · 建議 17:00 早場入座' },
    distanceOrHoursLabel: { en: '5808 Spring Mtn #101 · Daily 11:30 AM–10 PM', 'zh-TW': '每日 11:30–22:00' },
    ratingLabel: '4.6★ Google',
    priceTier: '$$$',
    highlights: {
      en: 'Famed marinated USDA Prime short ribs grilled tableside in brick-and-wood booths.',
      'zh-TW': '招牌醬醃牛小排軟嫩甘甜深受大人小孩喜愛，建議訂 17:00 避開晚間排隊與音樂音量。',
    },
  },
  {
    id: 'guide-korean-nalsso',
    sectionId: 'vegasKoreanDining',
    placeId: 'nalsso-kbbq-and-sushi',
    categoryLabel: { en: 'Well-Ventilated AYCE KBBQ + Sushi', 'zh-TW': '排風良好韓式燒肉＋壽司吃到飽' },
    koreanSubcategory: 'smokeless-kbbq',
    bestForLabel: { en: 'Wide Aisles · BBQ + Kids Sushi', 'zh-TW': '走道寬敞附兒童椅 · 燒肉壽司一次滿足' },
    distanceOrHoursLabel: { en: '4480 Spring Mtn #300 · Daily from 11:30 AM', 'zh-TW': '每日 11:30 起營業' },
    ratingLabel: '4.8★ Google',
    priceTier: '$$',
    highlights: {
      en: 'Spacious well-ventilated dining room pairing Korean BBQ meats with sushi rolls and appetizers.',
      'zh-TW': '空間寬敞明亮且抽風強勁，同時供應韓式烤肉與多款熟食壽司卷。',
    },
  },
  {
    id: 'guide-korean-cote',
    sectionId: 'vegasKoreanDining',
    placeId: 'cote-vegas',
    categoryLabel: { en: 'Michelin Korean Steakhouse', 'zh-TW': '米其林星級無煙韓式牛排館' },
    koreanSubcategory: 'smokeless-kbbq',
    bestForLabel: { en: 'The Venetian · Call for Party of 7', 'zh-TW': 'The Venetian · 7 人需致電訂位' },
    distanceOrHoursLabel: { en: 'Venetian · Nightly from 5:00 PM', 'zh-TW': '每晚 17:00 起營業' },
    ratingLabel: '4.7★ Google',
    priceTier: '$$$$',
    highlights: {
      en: "Smokeless gold downdraft grills & tableside Butcher's Feast; book 5:00 PM before DJ volume increases.",
      'zh-TW': "金色無煙下吸烤爐與主廚精選 Butcher's Feast 熟成牛肉饗宴；線上訂位上限 6 人，7 人請致電 (702) 607-2683 預訂。",
    },
  },

  // Section 4: Wynn Couples Dining, Bilt Credits & Show Guide (10 entries: 2 booked + backups, Bilt cafes, Spa & closures)
  {
    id: 'guide-wynn-sw',
    sectionId: 'wynnGuide',
    placeId: 'sw-steakhouse',
    categoryLabel: {
      en: '✓ Booked: Sat, Dec 19 • 6:00 PM · Fine Steakhouse',
      'zh-TW': '✓ 已訂位：12/19（六）18:00 · Lake of Dreams 湖畔頂級牛排',
    },
    bestForLabel: { en: 'Couples Dinner · Lake of Dreams', 'zh-TW': '雙人約會首晚（未滿 5 歲不入場）' },
    distanceOrHoursLabel: { en: 'Wynn · Daily from 5:30 PM', 'zh-TW': 'Wynn · 每日 17:30 起' },
    priceTier: '$$$$',
    highlights: {
      en: 'Certified Kobe & A5 Wagyu, dry-aged prime steaks & chilled seafood towers beside Lake of Dreams.',
      'zh-TW': '認證神戶牛與 A5 和牛、乾式熟成牛排與海鮮塔，伴隨每半小時 Lake of Dreams 水舞秀。',
    },
  },
  {
    id: 'guide-wynn-kabuto',
    sectionId: 'wynnGuide',
    placeId: 'kabuto-edomae-sushi',
    categoryLabel: {
      en: '✓ Booked: Sun, Dec 20 • 5:30 PM · Edomae Sushi Omakase',
      'zh-TW': '✓ 已訂位：12/20（日）17:30 · 江戶前無菜單板前壽司',
    },
    bestForLabel: {
      en: 'Couples Dinner (Shengfu & Wanning) · Chinatown',
      'zh-TW': '雙人約會晚餐（Shengfu & Wanning）· Chinatown',
    },
    distanceOrHoursLabel: {
      en: '5040 W Spring Mtn #4 (~12–15 min W of Wynn) · Seatings 5:30 & 7:45 PM',
      'zh-TW': '距 Wynn 向西約 12–15 分鐘車程 · 每晚 17:30／19:45 兩場',
    },
    priceTier: '$$$$',
    highlights: {
      en: 'Michelin-recommended intimate Edomae sushi bar confirmed for 2 guests at the Sushi Bar for the seasonal holiday omakase (Amex Resy credit eligible; unlock BookingVault for pricing & booking details).',
      'zh-TW':
        '米其林指南推薦精品江戶前壽司名店，已確認雙人板前節慶無菜單料理席次（適用 Amex Resy 折抵；費用與訂位代號請解鎖預訂保險箱）。',
    },
    dateSuitabilityNote: {
      en: 'Report food allergies & any changes ≥24 hrs ahead (by Sat, Dec 19 at 5:30 PM PT).',
      'zh-TW': '請於 12/19（週六）17:30 免費取消期限前 24 小時完成過敏食材通報或異動。',
    },
  },
  {
    id: 'guide-wynn-mizumi',
    sectionId: 'wynnGuide',
    placeId: 'mizumi-wynn',
    categoryLabel: { en: 'Japanese Waterfall Fine Dining', 'zh-TW': '日式庭園瀑布懷石壽司' },
    bestForLabel: { en: 'Couples Swap/Backup (5+ Only)', 'zh-TW': '雙人晚餐備選（未滿 5 歲不入場）' },
    distanceOrHoursLabel: { en: 'Wynn · Daily from 5:00 PM', 'zh-TW': 'Wynn · 每日 17:00 起' },
    priceTier: '$$$$',
    highlights: {
      en: 'Sushi, sashimi, Hokkaido scallops & A5 Wagyu overlooking Japanese gardens and 90-ft waterfall.',
      'zh-TW': '面對 90 英尺庭園瀑布享用空運壽司、干貝與 A5 和牛（建議指定主庭園廳）。',
    },
  },
  {
    id: 'guide-wynn-pisces',
    sectionId: 'wynnGuide',
    placeId: 'pisces-bar-and-seafare-wynn',
    categoryLabel: { en: 'Coastal Mediterranean Seafood', 'zh-TW': '2025 新開幕湖畔地中海海鮮' },
    bestForLabel: { en: 'Couples Lakeside Dining (5+ Only)', 'zh-TW': '雙人湖畔海鮮備選（未滿 5 歲不入場）' },
    distanceOrHoursLabel: { en: 'Wynn · Daily 5:00–10:00 PM', 'zh-TW': 'Wynn Lake of Dreams 畔 · 每日 17:00 起' },
    priceTier: '$$$$',
    highlights: {
      en: 'Crudo, oysters, caviar & whole line-caught fish directly on the Lake of Dreams terrace.',
      'zh-TW': '緊鄰 Lake of Dreams 水岸，主打生食海鮮吧、魚子醬與現流鮮魚料理。',
    },
  },
  {
    id: 'guide-wynn-wing-lei',
    sectionId: 'wynnGuide',
    placeId: 'wing-lei-wynn',
    categoryLabel: { en: 'Forbes 5-Star Cantonese', 'zh-TW': 'Forbes 五星頂級粵菜' },
    bestForLabel: { en: 'Open Sat Dec 19 & Sun Dec 20 (5+ Only)', 'zh-TW': '12/19–20 均營業（週二三公休）' },
    distanceOrHoursLabel: { en: 'Wynn · Thu–Mon from 5:30 PM', 'zh-TW': 'Wynn · 週四至週一 17:30 起' },
    priceTier: '$$$$',
    highlights: {
      en: 'Gold-leaf dining room famed for tableside-carved Imperial Peking Duck, live seafood & dim sum.',
      'zh-TW': '金箔華麗廳堂，以桌邊片皮烤鴨與精緻粵式海鮮點心聞名。',
    },
  },
  {
    id: 'guide-wynn-sinatra-wakuda',
    sectionId: 'wynnGuide',
    placeId: 'sinatra-encore',
    secondaryPlaceIds: ['wakuda-palazzo'],
    categoryLabel: { en: 'Encore Italian / Palazzo Tokyo Sushi', 'zh-TW': 'Encore 經典義菜／The Palazzo 星級日料' },
    bestForLabel: { en: 'Couples Evening Alternatives', 'zh-TW': '雙人晚間換味備選' },
    distanceOrHoursLabel: { en: 'Encore / Palazzo · Nightly from 5:00 PM', 'zh-TW': '每晚 17:00 起營業' },
    priceTier: '$$$$',
    highlights: {
      en: 'Handmade pastas & Osso Buco at Sinatra (Encore), or walk 5–8 min across the bridge to WAKUDA at Palazzo.',
      'zh-TW': 'Encore 的 Sinatra 義式燉牛膝，或走天橋 5–8 分鐘至 The Palazzo 享用米其林二星名廚 WAKUDA 日料。',
    },
  },
  {
    id: 'guide-wynn-tableau',
    sectionId: 'wynnGuide',
    placeId: 'tableau-wynn',
    secondaryPlaceIds: ['terrace-pointe-cafe-wynn', 'caffe-al-teatro-wynn', 'espresso-encore', 'tower-suites-bar-wynn'],
    categoryLabel: { en: 'Bilt Breakfast Credit · Verified Open', 'zh-TW': 'Bilt 早餐禮遇首選（已確認正常營業）' },
    bestForLabel: { en: 'Sun Dec 20 & Mon Dec 21 Breakfast', 'zh-TW': '12/20 與 12/21 雙人早餐折抵' },
    distanceOrHoursLabel: { en: 'Wynn Tower Suites · Daily 7:00 AM–3:00 PM', 'zh-TW': 'Wynn Tower Suites · 每日 07:00–15:00' },
    priceTier: '$$$',
    highlights: {
      en: 'Reserve Tableau one morning and Terrace Pointe Café the other (Caffè Al Teatro, Espresso & Tower Suites Bar also eligible for Bilt credit).',
      'zh-TW': '建議一天訂 Tableau 溫室花園早餐、另一天享 Terrace Pointe Café 池畔早午餐（Caffè Al Teatro、Espresso 與 Tower Suites Bar 亦適用折抵）。',
    },
  },
  {
    id: 'guide-wynn-jardin-closed',
    sectionId: 'wynnGuide',
    placeId: 'jardin-encore',
    secondaryPlaceIds: ['terrace-pointe-cafe-wynn', 'urth-caffe-wynn'],
    categoryLabel: { en: '⚠ Permanently Closed (Do Not Book)', 'zh-TW': '⚠ 已永久歇業（切勿前往）' },
    bestForLabel: { en: 'Closed Spring/June 2026 · Use Tableau/Terrace Pointe', 'zh-TW': '2026 年歇業改建 · 請改訂 Tableau' },
    distanceOrHoursLabel: { en: 'Encore · PERMANENTLY CLOSED', 'zh-TW': 'Encore · 永久歇業（另注意 Urth Caffé 不適用折抵）' },
    highlights: {
      en: 'Jardin permanently closed in 2026 for remodel; also remember Urth Caffé and in-room dining are EXCLUDED from Bilt breakfast credits.',
      'zh-TW': 'Jardin 已於 2026 年歇業翻修；同時提醒 Wynn Plaza 的 Urth Caffé 與客房餐飲皆不適用 Bilt 早餐禮遇。',
    },
  },
  {
    id: 'guide-wynn-spa',
    sectionId: 'wynnGuide',
    placeId: 'the-spa-at-wynn-and-encore',
    categoryLabel: { en: 'Bilt Spa Credit · Forbes Five-Star', 'zh-TW': 'Bilt 水療禮遇 · Forbes 五星水療' },
    bestForLabel: { en: 'Sat Dec 19 or Sun Dec 20 Reset (18+)', 'zh-TW': '12/19 或 12/20 雙人放鬆（限 18 歲以上）' },
    distanceOrHoursLabel: { en: 'Wynn & Encore Spas · Daily 7:00 AM–7:00 PM', 'zh-TW': '每日 07:00–19:00（需 6 小時前取消）' },
    highlights: {
      en: 'Redeem once-per-stay Bilt spa/salon credit after Saturday morning\'s 7:00 AM flight or on Sunday afternoon.',
      'zh-TW': '週六早班機抵達入住後或週日午後，可使用單次 Bilt 水療／美髮折抵禮遇舒緩旅途疲勞。',
    },
  },
  {
    id: 'guide-wynn-awakening-closed',
    sectionId: 'wynnGuide',
    placeId: 'awakening-wynn-theater',
    categoryLabel: { en: '⚠ Show Permanently Closed (Oct 10, 2026)', 'zh-TW': '⚠ 劇目已於 2026/10/10 永久停演' },
    bestForLabel: { en: 'Closed · See Lake of Dreams / Encore Theater', 'zh-TW': '已謝幕 · 改賞 Lake of Dreams 或 Encore Theater' },
    distanceOrHoursLabel: { en: 'Wynn Theater · PERMANENTLY CLOSED', 'zh-TW': 'Wynn Theater · 已永久停演' },
    highlights: {
      en: 'Awakening ended its four-year run on Oct 10, 2026; enjoy free Lake of Dreams shows every 30 min from dusk or check Encore Theater touring headliners.',
      'zh-TW': '《Awakening》已於 2026/10/10 正式停演；入夜後可每 30 分鐘免費觀賞 Lake of Dreams 光影水舞或查詢 Encore Theater 當期演出。',
    },
  },

  // Section 5.1: Sonoma Daytime Family Activities & Wineries (7 entries covering all 11 Sonoma daytime venues + TrainTown closure)
  {
    id: 'guide-sonoma-schulz-snoopy',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'charles-m-schulz-museum',
    secondaryPlaceIds: ['snoopys-home-ice', 'warm-puppy-cafe'],
    categoryLabel: { en: 'Daytime NYE Celebration & Ice Rink', 'zh-TW': '日間跨年氣球雨派對與溜冰場' },
    bestForLabel: { en: 'Top Kid Pick Thu Dec 31 · 12 PM & 3 PM Drops', 'zh-TW': '12/31 親子跨年首選 · 12:00 & 15:00 氣球雨' },
    distanceOrHoursLabel: {
      en: '~30–35 min N in Santa Rosa · Wed 11–5, Thu Dec 31 10 AM–4 PM (Closed Jan 1)',
      'zh-TW': 'Santa Rosa（北上約 30–35 分鐘）· 12/31 10:00–16:00（1/1 元旦休館）',
    },
    highlights: {
      en: '"Happy New Year, Charlie Brown!" on Thu Dec 31 features balloon drops at 12:00 PM & 3:00 PM, Snoopy meet-and-greets, public skating across the lane at Snoopy\'s Home Ice (12:30–3:30 PM), and hot cocoa at Warm Puppy Café.',
      'zh-TW': "12/31 舉辦中午 12:00 與下午 15:00 兩場氣球瀑布派對及 Snoopy 見面會，對街 Snoopy's Home Ice 12:30–15:30 開放大眾溜冰並可於 The Warm Puppy Café 喝熱可可！",
    },
  },
  {
    id: 'guide-sonoma-plaza-park',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'historic-sonoma-plaza',
    secondaryPlaceIds: [
      'sonoma-state-historic-park',
      'mission-san-francisco-solano',
      'basque-boulangerie-cafe',
      'sweet-scoops-homemade-ice-cream',
    ],
    categoryLabel: { en: 'Historic Plaza Lights & Adobe Mission', 'zh-TW': '歷史廣場節慶燈海與百年傳道院' },
    bestForLabel: { en: '4 Min N of Hotel · Flat & Stroller-Friendly', 'zh-TW': '距飯店 4 分鐘 · 平坦推車與長輩友善' },
    distanceOrHoursLabel: {
      en: 'Plaza open 24/7 (Lights nightly) · State Park 10 AM–5 PM Dec 30–31 (Closed Jan 1)',
      'zh-TW': '廣場全天免費開放 · Sonoma State Historic Park 12/30–31 開放（1/1 休館）',
    },
    highlights: {
      en: '8-acre plaza with holiday lights, duck pond, two playgrounds, Mission San Francisco Solano, Basque Boulangerie pastries & Sweet Scoops ice cream.',
      'zh-TW': '8 英畝綠蔭廣場點亮跨年燈海，擁有鴨子池、兩座遊戲場、Mission San Francisco Solano、Basque Boulangerie Café 與 Sweet Scoops 冰淇淋。',
    },
  },
  {
    id: 'guide-sonoma-benziger',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'benziger-family-winery',
    categoryLabel: { en: 'Seated Biodynamic Tractor-Tram Winery', 'zh-TW': '葡萄園曳引觀光車導覽酒莊' },
    bestForLabel: { en: 'Zero Uphill Walking for Seniors · Fun for Kids', 'zh-TW': '長輩免爬坡、孩童愛搭車首選酒莊' },
    distanceOrHoursLabel: {
      en: '15 min N in Glen Ellen · Open Dec 30–31 10 AM–5 PM (Closed Jan 1)',
      'zh-TW': 'Glen Ellen（向北 15 分鐘）· 12/30–31 10:00–17:00（請先預約觀光車；1/1 休莊）',
    },
    highlights: {
      en: '45-min seated Tractor-Tram Tour through hillside vineyards, gardens & wine caves ending with a seated tasting.',
      'zh-TW': '45 分鐘入座式 Biodynamic Tractor-Tram Tour 遊覽山坡葡萄園與酒窖並含品酒席，三代同堂皆輕鬆盡興。',
    },
  },
  {
    id: 'guide-sonoma-buena-vista-carneros',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'buena-vista-winery',
    secondaryPlaceIds: ['cline-family-cellars', 'jacuzzi-family-vineyards'],
    categoryLabel: { en: 'Historic 1857 Cellars & Carneros Estates', 'zh-TW': '1857 聲光博物館酒莊與 Carneros 花園酒莊' },
    bestForLabel: { en: 'Open Both Wed Dec 30 & Thu Dec 31', 'zh-TW': '12/30 與 12/31 均正常開放' },
    distanceOrHoursLabel: {
      en: '8 min E / 8 min S of hotel · 10/11 AM–5 PM (Confirm early NYE close; Closed Jan 1)',
      'zh-TW': '距飯店僅 8 分鐘車程 · 1/1 元旦休莊',
    },
    highlights: {
      en: 'Buena Vista (animated Wine Tool light/sound show), Cline (flat lawns, fish/turtle ponds & Missions museum), and Jacuzzi (Italian stone villa & olive-oil tasting).',
      'zh-TW': 'Buena Vista Winery 釀酒工具聲光秀、Cline Family Cellars 大草坪烏龜錦鯉池，以及對街 Jacuzzi Family Vineyards 義式石莊與初榨橄欖油品嚐吧。',
    },
  },
  {
    id: 'guide-sonoma-larson',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'larson-family-winery',
    categoryLabel: { en: 'Country Ranch Winery, Bocce & Dogs', 'zh-TW': '鄉村牧場滾球與拉布拉多犬酒莊' },
    bestForLabel: { en: 'CLOSED Wed Dec 30 · OPEN Thu Dec 31', 'zh-TW': '12/30（週三）公休 · 12/31（週四）開放' },
    distanceOrHoursLabel: {
      en: '10 min S of hotel · Thu–Mon 11 AM–5 PM (Closed Tue & Wed)',
      'zh-TW': '距飯店向南 10 分鐘 · 週四至週一 11:00–17:00',
    },
    highlights: {
      en: 'Relaxed ranch patio with bocce courts, farm animals & friendly winery Labradors — visit on Thu Dec 31 (not Wed Dec 30).',
      'zh-TW': '設有滾球場、農場動物與親人酒莊拉布拉多犬，戶外歡迎孩童與寵物——請務必排在 12/31（週四）造訪。',
    },
    dateSuitabilityNote: {
      en: 'CLOSED Wednesdays (Dec 30); OPEN Thursday Dec 31 (book ahead for 7).',
      'zh-TW': '週二、週三公休（12/30 休莊）；12/31 週四正常營業（7 人請先預約）。',
    },
  },
  {
    id: 'guide-sonoma-traintown-closed',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'sonoma-traintown-railroad',
    categoryLabel: { en: '⚠ Closed Midweek in Winter', 'zh-TW': '⚠ 冬季平日休園（切勿撲空）' },
    bestForLabel: { en: 'Sat & Sun Only in Winter (Closed Dec 30 – Jan 1)', 'zh-TW': '秋冬僅週末營業（12/30–1/1 全程休園）' },
    distanceOrHoursLabel: { en: '0.4 mi S of hotel · CLOSED Wed–Fri', 'zh-TW': '入住期間不開放' },
    highlights: {
      en: 'Verified weekend-only winter schedule — skip during our Wed Dec 30 – Fri Jan 1 stay and visit Charles M. Schulz Museum instead.',
      'zh-TW': '冬季僅週六日開放，本趟週三至週五停留期間皆休園，請改前往 Charles M. Schulz Museum 遊玩。',
    },
  },
  {
    id: 'guide-sonoma-jack-london',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'jack-london-state-historic-park',
    categoryLabel: { en: 'Historic Redwood Park & Ranch', 'zh-TW': '紅木森林歷史公園與牧場遺址' },
    bestForLabel: { en: 'Open Dec 31 & Jan 1 · 5 Min from Benziger', 'zh-TW': '12/31 與 1/1 開放 · 距 Benziger 僅 5 分鐘' },
    distanceOrHoursLabel: {
      en: '~15 min N in Glen Ellen · Daily 9 AM–5 PM (Museum 10–5; Cottage 12–4)',
      'zh-TW': 'Glen Ellen（向北約 15 分鐘）· 每日 09:00–17:00（博物館 10:00–17:00；Cottage 12:00–16:00）',
    },
    highlights: {
      en: '1,400+ acres of redwood & oak groves: easy 0.5-mi walk to the stone ruins of Wolf House, Beauty Ranch (historic Pig Palace & orchards kids love), and House of Happy Walls Museum (ADA restrooms, Cottage & lift; call ext. 1 for weekday senior drop-off).',
      'zh-TW': '超過 1,400 英畝紅木與橡樹園區：平緩 0.5 英里步道通往 Wolf House 石造遺址、孩子最愛的 Beauty Ranch（Pig Palace 與果園）以及 House of Happy Walls Museum（設 ADA 洗手間與升降梯；平日長輩接送可電洽轉分機 1）。',
    },
  },
  {
    id: 'guide-sonoma-muir-woods',
    sectionId: 'sonomaActivitiesWineries',
    placeId: 'muir-woods-national-monument',
    categoryLabel: {
      en: '✓ Booked: Fri, Jan 1 • 1:00–1:30 PM · Old-Growth Redwood Walk',
      'zh-TW': '✓ 已預約：1/1（五）13:00–13:30 · 海岸紅木森林漫步',
    },
    bestForLabel: {
      en: 'Fri Jan 1 Return Stop · Flat Boardwalk (All 7)',
      'zh-TW': '1/1 返程停靠站 · 平坦木棧道（全家 7 位）',
    },
    distanceOrHoursLabel: {
      en: '~1 hr S of Sonoma; ~25–30 min to Sausalito · Open Jan 1 8 AM–5 PM',
      'zh-TW': '距 Sonoma 向南約 1 小時；往 Sausalito 約 25–30 分鐘 · 1/1 08:00–17:00 開放',
    },
    highlights: {
      en: 'Confirmed 2 standard parking spots (<=17 ft; winter shuttle Route 66 not running). Flat paved/boardwalk redwood loops (0.5–2 mi) are stroller- & senior-friendly (winter coho salmon run). ZERO cell service: download/print 2 offline copies of the 1D barcode voucher; entry covered by America the Beautiful park passes + photo ID (each pass covers passholder + 3 adults; ages <=15 free).',
      'zh-TW': '已確認 2 個標準車位（≤17 ft；冬季 Route 66 接駁車停駛）。0.5–2 英里平坦柏油與木棧道環線嬰兒推車友善且長輩友善（冬季可賞鮭魚洄游）。園區完全無訊號：務必預先下載／列印 2 份離線 1D 條碼憑證；入園門票已由 America the Beautiful 國家公園年票＋證件涵蓋（每張涵蓋持卡人＋3 名成人，15 歲以下免費）。',
    },
    dateSuitabilityNote: {
      en: '72-hr 100% refund cutoff Tue Dec 29 at 1:00 PM; arrive back-to-back or call Ace Parking (1-800-410-2419) to add 2nd driver as Backup Holder.',
      'zh-TW': '72 小時全額免費取消期限為 12/29 13:00；兩車共用單一條碼且 Backup Holder 空白，請連號入場或電洽 Ace Parking (1-800-410-2419) 補登第 2 位駕駛人。',
    },
  },

  // Section 5.2: Sonoma Dining, New Year's Day Brunch & Sausalito Dinner Guide (7 entries: 3 booked + 4 backup/brunch)
  {
    id: 'guide-sonoma-wit-and-wisdom',
    sectionId: 'sonomaBackupDining',
    placeId: 'wit-and-wisdom-sonoma',
    categoryLabel: {
      en: '✓ Booked: Wed, Dec 30 • 6:00 PM · Wine-Country Tavern',
      'zh-TW': '✓ 已訂位：12/30（三）18:00 · 飯店內柴火餐酒館',
    },
    bestForLabel: {
      en: 'On-Site at The Lodge at Sonoma · 7 Guests',
      'zh-TW': '下榻飯店內步行即達 · 7 位',
    },
    distanceOrHoursLabel: {
      en: 'The Lodge at Sonoma Resort · Open Dec 30–31 (Closed Jan 1)',
      'zh-TW': 'The Lodge at Sonoma Resort 內 · 12/30–31 營業（1/1 元旦公休）',
    },
    priceTier: '$$$',
    highlights: {
      en: "Chef Michael Mina's wine-country hearth tavern right inside our Sonoma resort for arrival night — wood-fired dishes & comfort classics with zero driving (unlock BookingVault for Resy booking details).",
      'zh-TW':
        '名廚 Michael Mina 主理之酒鄉柴火餐酒館，就在下榻的 The Lodge at Sonoma Resort 內免再開車外出，享用爐烤佳餚與經典美食（訂位明細請解鎖預訂保險箱）。',
    },
    dateSuitabilityNote: {
      en: "24-hr cancel cutoff Tue Dec 29 at 6:00 PM; CLOSED New Year's Day (Fri Jan 1 — book Layla for brunch).",
      'zh-TW': '免費取消期限為 12/29 18:00；1/1（週五）元旦公休，元旦早午餐請改訂鄰近 Layla at MacArthur Place。',
    },
  },
  {
    id: 'guide-sonoma-el-dorado',
    sectionId: 'sonomaBackupDining',
    placeId: 'el-dorado-kitchen',
    categoryLabel: {
      en: '✓ Booked: Thu, Dec 31 • 5:45 PM · NYE 4-Course Prix-Fixe',
      'zh-TW': '✓ 已訂位：12/31（四）17:45 · 跨年四道式精選套餐',
    },
    bestForLabel: {
      en: 'Historic Sonoma Plaza (4 Min N) · Full Family (7)',
      'zh-TW': 'Historic Sonoma Plaza 燈海旁 · 全家 7 人跨年晚餐',
    },
    distanceOrHoursLabel: {
      en: '405 First St W, Sonoma · 48-Hr Cancel Cutoff Tue Dec 29 5:45 PM',
      'zh-TW': '距飯店向北 4 分鐘車程 · 免費取消期限 12/29 17:45',
    },
    priceTier: '$$$',
    highlights: {
      en: "Confirmed New Year's Eve 4-course prix-fixe celebration dinner for 7 right on the holiday-lit Sonoma Plaza (unlock BookingVault for confirmation code & per-person pricing).",
      'zh-TW':
        '已確認 7 人跨年夜四道式精選套餐訂位，緊鄰點亮節慶燈海的 Historic Sonoma Plaza（訂位代號與每位定價請解鎖預訂保險箱）。',
    },
    dateSuitabilityNote: {
      en: '48-hr free cancellation cutoff: Tue, Dec 29 at 5:45 PM PT.',
      'zh-TW': '48 小時免費取消期限：12/29（週二）17:45 前。',
    },
  },
  {
    id: 'guide-sonoma-le-garage',
    sectionId: 'sonomaBackupDining',
    placeId: 'le-garage-sausalito',
    secondaryPlaceIds: ['scomas-of-sausalito', 'poggio-trattoria', 'barrel-house-tavern'],
    categoryLabel: {
      en: '✓ Booked: Fri, Jan 1 • 4:30 PM · Sausalito Waterfront French Bistro',
      'zh-TW': '✓ 已訂位：1/1（五）16:30 · Sausalito 水岸法式餐館',
    },
    bestForLabel: {
      en: "New Year's Day Dinner After Muir Woods · Full Family (7)",
      'zh-TW': 'Muir Woods 返程元旦晚餐 · 全家 7 位',
    },
    distanceOrHoursLabel: {
      en: '85 Liberty Ship Way, Ste 109, Sausalito (~25–30 min from Muir Woods) · Free Marinship Parking',
      'zh-TW': '距 Muir Woods 約 25–30 分鐘車程 · 免費 Marinship 停車充裕',
    },
    priceTier: '$$$',
    highlights: {
      en: "Confirmed Yelp Reservations dinner for 7 on New Year's Day (100% smoke-free indoor & covered waterfront patio, ground-level wheelchair/stroller access). Email manager@legaragesausalito.com ahead for optional Raclette; Bridgeway backups: Scoma's of Sausalito, Poggio Trattoria & Barrel House Tavern.",
      'zh-TW':
        "已透過 Yelp 確認 1/1 元旦 7 人晚餐訂位（100% 禁菸水岸餐廳、一樓無階梯動線且免費停車充足）。若想點 Raclette 烤起司請先寄信至 manager@legaragesausalito.com；Bridgeway 備選：Scoma's of Sausalito、Poggio Trattoria 與 Barrel House Tavern。",
    },
    dateSuitabilityNote: {
      en: 'Early 4:30 PM seating keeps evening smooth ahead of Sat Jan 2 7:15 AM SFO flight (~5:00 AM departure).',
      'zh-TW': '16:30 早場晚餐可從容返家打包休息，銜接 1/2 清晨約 05:00 送機（07:15 UA 742）。',
    },
  },
  {
    id: 'guide-sonoma-layla-brunch',
    sectionId: 'sonomaBackupDining',
    placeId: 'layla-at-macarthur-place',
    secondaryPlaceIds: ['basque-boulangerie-cafe', 'wit-and-wisdom-sonoma'],
    categoryLabel: { en: "Top New Year's Day Brunch Pick", 'zh-TW': '1/1 元旦早午餐最推薦首選' },
    bestForLabel: { en: 'Fri Jan 1 Brunch (0.6 mi from Hotel)', 'zh-TW': '距飯店 3 分鐘車程（Wit & Wisdom 元旦公休替代）' },
    distanceOrHoursLabel: { en: 'MacArthur Place · Daily from 7:30 AM (OpenTable)', 'zh-TW': 'MacArthur Place · 每日 07:30 起供應（OpenTable 訂位）' },
    priceTier: '$$$',
    highlights: {
      en: 'Sunlit Mediterranean farmhouse kitchen (wood-roasted meats, handmade pastas, mezze) on the official Sonoma holiday dining roster — reserve ahead for Fri Jan 1 brunch since Wit & Wisdom is closed New Year\'s Day.',
      'zh-TW': '陽光充足的地中海莊園餐廳，列入 Sonoma 官方元旦營業名單；因下榻飯店 Wit & Wisdom 元旦公休，強烈建議預訂此處享用 1/1 早午餐（或至廣場 Basque Boulangerie Café 外帶烘焙咖啡）。',
    },
  },
  {
    id: 'guide-sonoma-della-santinas',
    sectionId: 'sonomaBackupDining',
    placeId: 'della-santinas-trattoria',
    secondaryPlaceIds: ['the-girl-and-the-fig'],
    categoryLabel: { en: 'Sonoma Plaza Tuscan & French Bistro Backups', 'zh-TW': 'Historic Sonoma Plaza 義式與法式鄉村餐館備選' },
    bestForLabel: { en: 'Kid-Friendly Plaza Lunch or Dinner', 'zh-TW': '廣場散步順路午晚餐 · 親子友善' },
    distanceOrHoursLabel: { en: 'Sonoma Plaza · Daily from 11:30 AM / 12:00 PM', 'zh-TW': 'Historic Sonoma Plaza · 每日午晚餐營業' },
    priceTier: '$$$',
    highlights: {
      en: "Della Santina's (family-owned Tuscan rotisserie meats & gnocchi) and the girl & the fig (French country bistro on the holiday roster).",
      'zh-TW': "Della Santina's Trattoria 主打義式串烤與手工麵疙瘩；轉角 the girl & the fig 則為廣場超人氣法式鄉村餐館。",
    },
  },
  {
    id: 'guide-sonoma-stella-glen-ellen',
    sectionId: 'sonomaBackupDining',
    placeId: 'stella-kenwood',
    secondaryPlaceIds: ['glen-ellen-star'],
    categoryLabel: { en: 'Kenwood & Glen Ellen Wood-Fired Dining', 'zh-TW': 'Kenwood & Glen Ellen 柴火料理備選' },
    bestForLabel: { en: '15 Min N of Hotel · Cozy Hearth Rooms', 'zh-TW': '距飯店北上 15 分鐘 · 溫暖壁爐餐廳' },
    distanceOrHoursLabel: { en: 'Nightly Dinner from 4:30 / 5:00 PM', 'zh-TW': '每晚 16:30／17:00 起營業' },
    priceTier: '$$$',
    highlights: {
      en: 'Stella in Kenwood (fireplace handmade pasta & wood-fired meats via SevenRooms) and Glen Ellen Star (Resy; call (707) 343-1384 for party of 7).',
      'zh-TW': 'Kenwood 的 Stella 柴火義大利麵，以及 Glen Ellen 名店 Glen Ellen Star（7 人請致電 (707) 343-1384 訂位）。',
    },
  },
  {
    id: 'guide-sonoma-starks',
    sectionId: 'sonomaBackupDining',
    placeId: 'starks-steak-and-seafood',
    categoryLabel: { en: 'Santa Rosa Steakhouse (Near Schulz Museum)', 'zh-TW': 'Santa Rosa 牛排海鮮名店（近 Charles M. Schulz Museum）' },
    bestForLabel: { en: "Shengfu's Repeat Favorite · Call for >4 Guests", 'zh-TW': 'Shengfu 私房愛店 · 超過 4 人請電洽' },
    distanceOrHoursLabel: {
      en: 'Railroad Square (~8 min S of Schulz Museum) · Lunch Mon–Fri / Dinner Daily',
      'zh-TW': 'Railroad Square（距 Charles M. Schulz Museum 僅 8 分鐘車程）',
    },
    priceTier: '$$$',
    highlights: {
      en: 'Prime dry-aged steaks, fresh seafood & roomy leather booths; online SevenRooms widget caps at 4 guests — call (707) 546-5100 directly for 7.',
      'zh-TW': '頂級熟成牛排與海鮮、皮質大卡座舒適；線上系統上限 4 人，7 人請直接致電 (707) 546-5100 預約。',
    },
  },
];

export const unresolvedComments: readonly UnresolvedDocComment[] = [];

export const actionAlerts: readonly ActionAlert[] = [
  {
    id: 'alert-02-second-vehicle-flights-nua-id',
    sortDeadlineIso: '2026-12-18T09:00:00-08:00',
    deadlineLabel: {
      en: 'Before Departure · Fri, Dec 18, 2026',
      'zh-TW': '出發前（2026/12/18 週五前）',
    },
    category: 'logistics',
    priority: 'critical',
    status: 'open',
    title: {
      en: 'Pack Physical Licenses/Cards, Partner Check-In ID, National Park Passes & Assign UA Seats',
      'zh-TW': '備妥實體駕照信用卡、飯店專案證件、國家公園年票與 UA 選位',
    },
    summary: {
      en: "Pack physical driver's licenses + physical credit cards for both Shengfu Wang & Polin Wang (required at the Avis LAS counter to avoid rental denial); pack partner-rate check-in ID for Red Cliffs Lodge Zion & The Lodge at Sonoma Resort (required at check-in to keep the partner rate; details in BookingVault); pack everyone's National Park Passes (America the Beautiful) + photo IDs for Zion (Dec 24–26) & Muir Woods (Jan 1) — waives entry & 2026 non-US resident surcharges; assign seats on United Airlines UA 1924 & UA 742 so the family isn't split up.",
      'zh-TW':
        'Shengfu Wang 與 Polin Wang 皆須隨身攜帶實體駕照與實體信用卡（於 Avis LAS 租車櫃檯取車必備，避免遭拒取車）；隨身備妥 Red Cliffs Lodge Zion 與 The Lodge at Sonoma Resort 企業專案入住證件（辦理入住時須出示以維持專案房價，詳見預訂保險箱）；全員務必攜帶 National Park Passes（America the Beautiful 國家公園年票）＋含照片證件，供 12/24–26 Zion National Park 與 1/1 Muir Woods National Monument 入園折抵並免除 2026 年非美國居民附加費；提前為 United Airlines UA 1924 與 UA 742 選位，避免家人在機上座位分散。',
    },
    placeIds: [],
    travelerGroups: ['all', 'couples-dec19-21'],
    vaultItemIds: [
      'vault-car-avis-las',
      'vault-car-avis-las-2',
      'vault-flight-ua1924',
      'vault-flight-ua742',
      'vault-hotel-zion-1',
      'vault-hotel-zion-2',
      'vault-hotel-sonoma-3',
    ],
  },
  {
    id: 'alert-03-kabuto-allergy-and-wynn-credits',
    sortDeadlineIso: '2026-12-19T17:30:00-08:00',
    deadlineLabel: {
      en: 'Before Sat, Dec 19 at 5:30 PM PT',
      'zh-TW': '免費取消期限：12/19（週六）17:30 前',
    },
    category: 'cutoff',
    priority: 'high',
    status: 'open',
    title: {
      en: 'KABUTO EDOMAE SUSHI Allergy Notice & 24-Hr Cancel Cutoff',
      'zh-TW': 'KABUTO EDOMAE SUSHI 過敏食材通報與 24 小時免費取消期限',
    },
    summary: {
      en: "Report any food allergies to KABUTO EDOMAE SUSHI at least 24 hours before Sunday's 5:30 PM omakase (late cancellations after Sat, Dec 19 at 5:30 PM PT incur a cancellation fee).",
      'zh-TW':
        '請於週日 17:30 無菜單料理用餐前至少 24 小時向 KABUTO EDOMAE SUSHI 通報任何過敏食材（超過 12/19（週六）17:30 PT 免費取消期限後取消將收取取消費用）。',
    },
    placeIds: ['kabuto-edomae-sushi'],
    travelerGroups: ['all', 'couples-dec19-21'],
    vaultItemIds: ['vault-meal-kabuto'],
  },
  {
    id: 'alert-04-antelope-waivers-and-navigation',
    sortDeadlineIso: '2026-12-23T11:40:00-07:00',
    deadlineLabel: {
      en: 'Before Wed, Dec 23 at 11:40 AM MT',
      'zh-TW': '免費取消期限：12/23（週三）11:40 山區時間前',
    },
    category: 'waiver',
    priority: 'critical',
    status: 'open',
    title: {
      en: 'Antelope Canyon X FareHarbor Digital Waivers & Apple Maps Hazard',
      'zh-TW': 'Antelope Canyon X 數位切結書簽署 & 嚴禁使用 Apple Maps 警示',
    },
    summary: {
      en: 'Shengfu & Wanning must sign FareHarbor digital waivers (private link inside BookingVault; 100% refund cutoff Wed Dec 23 at 11:40 AM MT). On Sat Dec 26, NEVER use Apple Maps — navigate exclusively via Google Maps Plus Code "RM9R+XH Page, Arizona" and check in by 11:20 AM.',
      'zh-TW': '請 Shengfu 與 Wanning 解鎖預訂保險箱點擊專屬連結簽署 FareHarbor 數位切結書（100% 全額免費取消期限為 12/23 11:40 MT）。12/26 當日嚴禁使用 Apple Maps，請務必點擊本應用程式 Google Maps 導航至「RM9R+XH Page, Arizona」並於 11:20 前報到。',
    },
    placeIds: ['antelope-canyon-x-taadidiin-tours'],
    travelerGroups: ['all', 'dec26-antelope'],
    vaultItemIds: ['vault-tour-antelope-x'],
  },
  {
    id: 'alert-08-muir-woods-voucher-and-driver',
    sortDeadlineIso: '2026-12-29T13:00:00-08:00',
    deadlineLabel: {
      en: 'Before Tue, Dec 29 at 1:00 PM PT',
      'zh-TW': '免費取消期限：12/29（週二）13:00 PT 前',
    },
    category: 'logistics',
    priority: 'critical',
    status: 'open',
    title: {
      en: 'Muir Woods Offline 2-Copy Barcode Voucher, 2nd Driver & 72-Hr Cutoff',
      'zh-TW': 'Muir Woods 離線雙份條碼憑證、第 2 駕駛補登與 72 小時免費取消期限',
    },
    summary: {
      en: 'Download or print 2 offline copies of the Muir Woods 1D barcode parking voucher before leaving Sonoma (zero cell service or Wi-Fi at park — entry is denied without an offline barcode; PDF & Wallet links inside BookingVault). Because 2 cars share 1 barcode with a blank Backup Holder, arrive back-to-back or call Ace Parking (1-800-410-2419) to add the 2nd driver, verify both vehicles are <=17 ft, and note the 72-hr 100% refund cutoff (Tue, Dec 29 at 1:00 PM PT).',
      'zh-TW':
        '離開 Sonoma 前務必預先下載或列印 2 份 Muir Woods 1D 條碼離線憑證（園區完全無訊號與 Wi-Fi，無離線條碼將無法入場；PDF 與 Wallet 連結請見預訂保險箱）。因 2 輛車共用單一條碼且 Backup Holder（備用駕駛人）目前空白，請兩車緊接連號入場或致電 Ace Parking (1-800-410-2419) 補登第 2 位駕駛人，確認兩車車長皆 ≤17 ft，並留意 72 小時全額免費取消期限（12/29 週二 13:00 PT）。',
    },
    placeIds: ['muir-woods-national-monument'],
    travelerGroups: ['all'],
    vaultItemIds: ['vault-tour-muir-woods-parking'],
  },
];

export const chronologicalCutoffs: readonly ChronologicalCutoff[] = [
  {
    id: 'cutoff-01-wynn',
    sortDateIso: '2026-12-16T23:59:00-08:00',
    cutoffLabel: { en: 'Wed, Dec 16, 2026', 'zh-TW': '2026/12/16（週三）' },
    summary: {
      en: 'Wynn Las Vegas (Dec 19–21) free cancellation deadline',
      'zh-TW': 'Wynn Las Vegas 飯店（12/19–21）免費取消期限',
    },
    placeId: 'wynn-encore-las-vegas',
    vaultItemIds: ['vault-hotel-wynn-1'],
  },
  {
    id: 'cutoff-02-park-mgm-stay1',
    sortDateIso: '2026-12-17T23:59:00-08:00',
    cutoffLabel: { en: 'Thu, Dec 17 at 11:59 PM PT', 'zh-TW': '12/17（週四）23:59' },
    summary: {
      en: 'Park MGM Dec 21–23 stay (3 rooms) free cancellation deadline',
      'zh-TW': 'The Reserve at Park MGM 第一段住宿（12/21–23 三間房）免費取消期限',
    },
    placeId: 'the-reserve-at-park-mgm',
    vaultItemIds: [
      'vault-hotel-parkmgm-1',
      'vault-hotel-parkmgm-2',
      'vault-hotel-parkmgm-3',
    ],
  },
  {
    id: 'cutoff-04-kabuto',
    sortDateIso: '2026-12-19T17:30:00-08:00',
    cutoffLabel: { en: 'Sat, Dec 19 at 5:30 PM PT', 'zh-TW': '12/19（週六）17:30' },
    summary: {
      en: 'Kabuto Edomae Sushi 24-hr free cancel & allergy notification cutoff',
      'zh-TW': 'KABUTO EDOMAE SUSHI 24 小時前免費取消期限與過敏食材通報',
    },
    placeId: 'kabuto-edomae-sushi',
    vaultItemIds: ['vault-meal-kabuto'],
  },
  {
    id: 'cutoff-04b-avis-cadillac-24h',
    sortDateIso: '2026-12-20T17:00:00-08:00',
    cutoffLabel: { en: 'Sun, Dec 20 at 5:00 PM PT', 'zh-TW': '12/20（週日）17:00' },
    summary: {
      en: "Polin Wang's prepaid Avis Cadillac CT5 (2nd family vehicle) switches to higher <24-hr cancellation fee tier (unlock BookingVault for exact fee schedule)",
      'zh-TW': 'Polin Wang 的預付 Avis Cadillac CT5（第 2 輛家庭租車）於取車前 24 小時起改採較高取消手續費級距（詳細費率請解鎖預訂保險箱）',
    },
    placeId: 'mccarran-rent-a-car-center-avis',
    vaultItemIds: ['vault-car-avis-las-2'],
  },
  {
    id: 'cutoff-05-momofuku',
    sortDateIso: '2026-12-20T18:30:00-08:00',
    cutoffLabel: { en: 'Sun, Dec 20 at 6:30 PM PT', 'zh-TW': '12/20（週日）18:30' },
    summary: {
      en: 'Momofuku Las Vegas 24-hr free cancellation deadline',
      'zh-TW': 'Momofuku Las Vegas 迎賓晚餐 24 小時前免費取消期限',
    },
    placeId: 'momofuku-las-vegas',
    vaultItemIds: ['vault-meal-momofuku'],
  },
  {
    id: 'cutoff-06-red-cliffs-zion',
    sortDateIso: '2026-12-20T23:59:00-07:00',
    cutoffLabel: { en: 'Sun, Dec 20 at 11:59 PM MT', 'zh-TW': '12/20（週日）23:59' },
    summary: {
      en: 'Red Cliffs Lodge Zion (3 rooms, Dec 23–27) free cancellation deadline',
      'zh-TW': 'Red Cliffs Lodge Zion 飯店（12/23–27 三間房）免費取消期限',
    },
    placeId: 'red-cliffs-lodge-zion',
    vaultItemIds: ['vault-hotel-zion-1', 'vault-hotel-zion-2', 'vault-hotel-zion-3'],
  },
  {
    id: 'cutoff-07-1228-main',
    sortDateIso: '2026-12-21T09:00:00-08:00',
    cutoffLabel: { en: 'Mon, Dec 21 at 9:00 AM PT', 'zh-TW': '12/21（週一）09:00' },
    summary: {
      en: '1228 Main breakfast 24-hr change notice',
      'zh-TW': '1228 Main 早餐訂位 24 小時前異動通知期限',
    },
    placeId: '1228-main',
    vaultItemIds: ['vault-meal-1228-main'],
  },
  {
    id: 'cutoff-08-antelope-canyon-x',
    sortDateIso: '2026-12-23T11:40:00-07:00',
    cutoffLabel: { en: 'Wed, Dec 23 at 11:40 AM MT', 'zh-TW': '12/23（週三）11:40 山區時間' },
    summary: {
      en: 'Antelope Canyon X 100% refund cutoff & FareHarbor digital waivers',
      'zh-TW': 'Antelope Canyon X 全額免費取消期限與數位切結書簽署',
    },
    placeId: 'antelope-canyon-x-taadidiin-tours',
    vaultItemIds: ['vault-tour-antelope-x'],
  },
  {
    id: 'cutoff-09-park-mgm-stay2',
    sortDateIso: '2026-12-23T23:59:00-08:00',
    cutoffLabel: { en: 'Wed, Dec 23 at 11:59 PM PT', 'zh-TW': '12/23（週三）23:59' },
    summary: {
      en: 'Park MGM Dec 27–28 stay (3 rooms) free cancellation deadline',
      'zh-TW': 'The Reserve at Park MGM 回程住宿（12/27–28 三間房）免費取消期限',
    },
    placeId: 'the-reserve-at-park-mgm',
    vaultItemIds: [
      'vault-hotel-parkmgm-4',
      'vault-hotel-parkmgm-5',
      'vault-hotel-parkmgm-6',
    ],
  },
  {
    id: 'cutoff-10-lodge-at-sonoma',
    sortDateIso: '2026-12-25T23:59:00-08:00',
    cutoffLabel: { en: 'Fri, Dec 25 at 11:59 PM PT', 'zh-TW': '12/25（週五）23:59' },
    summary: {
      en: 'The Lodge at Sonoma Resort (3 rooms, Dec 30–Jan 1) free cancellation deadline',
      'zh-TW': 'The Lodge at Sonoma Resort 飯店（12/30–1/1 三間房）免費取消期限',
    },
    placeId: 'the-lodge-at-sonoma-resort',
    vaultItemIds: [
      'vault-hotel-sonoma-1',
      'vault-hotel-sonoma-2',
      'vault-hotel-sonoma-3',
    ],
  },
  {
    id: 'cutoff-11-muir-woods-parking',
    sortDateIso: '2026-12-29T13:00:00-08:00',
    cutoffLabel: { en: 'Tue, Dec 29 at 1:00 PM PT', 'zh-TW': '12/29（週二）13:00' },
    summary: {
      en: 'Muir Woods National Monument 2-vehicle parking reservation 72-hr 100% refund cutoff',
      'zh-TW': 'Muir Woods National Monument 2 輛車停車預約 72 小時全額免費取消期限',
    },
    placeId: 'muir-woods-national-monument',
    vaultItemIds: ['vault-tour-muir-woods-parking'],
  },
  {
    id: 'cutoff-12-el-dorado-nye',
    sortDateIso: '2026-12-29T17:45:00-08:00',
    cutoffLabel: { en: 'Tue, Dec 29 at 5:45 PM PT', 'zh-TW': '12/29（週二）17:45' },
    summary: {
      en: 'El Dorado Kitchen NYE 4-Course Prix-Fixe 48-hr free cancellation cutoff',
      'zh-TW': 'Sonoma El Dorado Kitchen 跨年套餐 48 小時免費取消期限',
    },
    placeId: 'el-dorado-kitchen',
    vaultItemIds: ['vault-meal-el-dorado-kitchen'],
  },
  {
    id: 'cutoff-13-wit-and-wisdom',
    sortDateIso: '2026-12-29T18:00:00-08:00',
    cutoffLabel: { en: 'Tue, Dec 29 at 6:00 PM PT', 'zh-TW': '12/29（週二）18:00' },
    summary: {
      en: 'Wit & Wisdom (Wed Dec 30 dinner) 24-hr free cancellation cutoff',
      'zh-TW': 'Sonoma Wit & Wisdom（12/30 晚餐）24 小時免費取消期限',
    },
    placeId: 'wit-and-wisdom-sonoma',
    vaultItemIds: ['vault-meal-wit-and-wisdom'],
  },
];
