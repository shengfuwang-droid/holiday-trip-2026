import type { Locale, LocalizedText } from '../types/index.ts';

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export const UI_LABELS = {
  appTitle: {
    en: 'Wang Family Trip 2026',
    'zh-TW': 'Wang Family Trip 2026',
  },
  appKicker: {
    en: 'WANG · TSENG · CHEN FAMILY FIELD GUIDE',
    'zh-TW': 'WANG · TSENG · CHEN 三代七人同行隨身手冊',
  },
  headerMenuLabel: {
    en: 'Menu',
    'zh-TW': '選單',
  },
  headerMenuAria: {
    en: 'Menu — language, view mode, alerts & BookingVault',
    'zh-TW': '選單 — 語言、檢視模式、待辦提醒與預訂保險箱',
  },
  headerMenuPanelAria: {
    en: 'Header menu controls',
    'zh-TW': '頁首功能選單',
  },
  languageSwitch: {
    en: '繁體中文',
    'zh-TW': 'EN',
  },
  languageSwitchAria: {
    en: 'Switch language to Traditional Chinese (繁體中文)',
    'zh-TW': '切換語言為英文 (Switch to English)',
  },
  openGoogleMaps: {
    en: 'Google Maps',
    'zh-TW': 'Google 地圖導航',
  },
  navigateShort: {
    en: 'Directions',
    'zh-TW': '導航',
  },
  callVenue: {
    en: 'Call',
    'zh-TW': '撥打電話',
  },
  officialWebsite: {
    en: 'Website',
    'zh-TW': '官方網站',
  },
  copyText: {
    en: 'Copy',
    'zh-TW': '複製',
  },
  copiedText: {
    en: 'Copied ✓',
    'zh-TW': '已複製 ✓',
  },
  copyPlusCode: {
    en: 'Copy Plus Code',
    'zh-TW': '複製 Plus Code',
  },
  hotel: {
    en: 'Hotel',
    'zh-TW': '飯店',
  },
  bookingCode: {
    en: 'Confirmation Code',
    'zh-TW': '訂位代號',
  },
  hotelConfirmationCode: {
    en: 'Hotel Confirmation',
    'zh-TW': '訂房代號',
  },
  eTicket: {
    en: 'eTicket',
    'zh-TW': '電子機票',
  },
  carRental: {
    en: 'Car Rental',
    'zh-TW': '租車',
  },
  shuttle: {
    en: 'Shuttle',
    'zh-TW': '接駁車',
  },
  smokeFreeRoute: {
    en: 'Smoke-Free Route',
    'zh-TW': '無菸路線',
  },
  smokeFreeResort: {
    en: '100% Smoke-Free Resort',
    'zh-TW': '全館禁菸渡假飯店',
  },
  kidFriendly: {
    en: 'Kid-Friendly',
    'zh-TW': '親子友善',
  },
  petFriendly: {
    en: 'Pet-Friendly',
    'zh-TW': '寵物友善',
  },
  noPets: {
    en: 'No Pets',
    'zh-TW': '禁帶寵物',
  },
  biltEligible: {
    en: 'Bilt Credit Eligible',
    'zh-TW': '適用 Bilt 折抵禮遇',
  },
  biltExcluded: {
    en: 'Excluded from Bilt Credit',
    'zh-TW': '不適用 Bilt 折抵',
  },
  phoneBooking7: {
    en: 'Call Ahead for 7 Guests',
    'zh-TW': '7 人須致電訂位',
  },
  freeAdmission: {
    en: 'Free Admission',
    'zh-TW': '免費入場',
  },
  freeCancellationDeadline: {
    en: 'Free Cancellation Deadline',
    'zh-TW': '免費取消期限',
  },
  unlockBookingVault: {
    en: 'Unlock Booking Vault',
    'zh-TW': '解鎖預訂保險箱',
  },
  unlockVaultShort: {
    en: '🔒 Unlock',
    'zh-TW': '🔒 解鎖保險箱',
  },
  unlockedVaultShort: {
    en: '🔓 Unlocked',
    'zh-TW': '🔓 已解鎖',
  },
  lockBookingVault: {
    en: 'Lock Vault',
    'zh-TW': '鎖定保險箱',
  },
  actionAlerts: {
    en: 'Action Alerts & Cutoffs',
    'zh-TW': '待辦提醒與免費取消期限',
  },
  alertsShort: {
    en: 'Alerts',
    'zh-TW': '待辦提醒',
  },
  itineraryTab: {
    en: 'Itinerary',
    'zh-TW': '每日行程',
  },
  flightsAndLodgingTab: {
    en: 'Bookings & Transit',
    'zh-TW': '機票住宿與交通',
  },
  guidesTab: {
    en: 'Dining & Sights',
    'zh-TW': '美食與景點指南',
  },
  placesTab: {
    en: 'All 134 Places',
    'zh-TW': '全部 134 個地點',
  },
  primaryNavAria: {
    en: 'Primary companion views',
    'zh-TW': '主要瀏覽分頁',
  },
  uiModePhone: {
    en: 'Phone view',
    'zh-TW': '手機版',
  },
  uiModeFull: {
    en: 'Full view',
    'zh-TW': '完整版',
  },
  uiModeSwitchToPhoneAria: {
    en: 'Switch to Phone view',
    'zh-TW': '切換為手機版',
  },
  uiModeSwitchToFullAria: {
    en: 'Switch to Full view',
    'zh-TW': '切換為完整版',
  },
  itineraryTabShort: {
    en: 'Plan',
    'zh-TW': '行程',
  },
  flightsAndLodgingTabShort: {
    en: 'Booking',
    'zh-TW': '預訂',
  },
  guidesTabShort: {
    en: 'Explore',
    'zh-TW': '探索',
  },
  placesTabShort: {
    en: 'Places',
    'zh-TW': '地點',
  },
  jumpToLegLabel: {
    en: 'Jump to Trip Leg',
    'zh-TW': '快速跳轉行程分段',
  },
  jumpToStart: {
    en: 'Dec 19 Start',
    'zh-TW': '回到 12/19 首日',
  },
  jumpToSplitDay: {
    en: 'Dec 26 Split Day',
    'zh-TW': '12/26 分組日',
  },
  dayPickerAria: {
    en: 'Select trip date',
    'zh-TW': '選擇旅遊日期',
  },
  periodMorning: {
    en: 'Morning',
    'zh-TW': '上午行程',
  },
  periodAfternoon: {
    en: 'Afternoon',
    'zh-TW': '下午行程',
  },
  periodEvening: {
    en: 'Evening',
    'zh-TW': '晚間行程',
  },
  tonightLodging: {
    en: 'Tonight’s Lodging',
    'zh-TW': '當晚下榻飯店',
  },
  dayCalloutsTitle: {
    en: 'Key Cutoffs & Operational Notes',
    'zh-TW': '當日重要時限與注意事項',
  },
  sfAmberOnlyBadge: {
    en: 'SF & Amber only',
    'zh-TW': '僅 SF & Amber',
  },
  splitDayBadge: {
    en: 'Split-Group Day',
    'zh-TW': '分組行動日',
  },
  prevDay: {
    en: '← Previous Day',
    'zh-TW': '← 前一天',
  },
  nextDay: {
    en: 'Next Day →',
    'zh-TW': '後一天 →',
  },
  statusConfirmed: {
    en: 'Confirmed',
    'zh-TW': '已確認',
  },
  statusOptional: {
    en: 'Optional',
    'zh-TW': '彈性安排',
  },
  statusWalkIn: {
    en: 'Walk-In',
    'zh-TW': '現場候位',
  },
  statusUnbooked: {
    en: 'To Book',
    'zh-TW': '待預訂',
  },
  statusConflict: {
    en: '⚠ Time Overlap',
    'zh-TW': '⚠ 時段重疊待擇一',
  },
  venuePermClosed: {
    en: 'Permanently Closed',
    'zh-TW': '已永久歇業',
  },
  venueSeasonalClosed: {
    en: 'Closed for Winter',
    'zh-TW': '冬季期間歇業',
  },
  venueHolidayWarning: {
    en: 'Holiday Schedule Alert',
    'zh-TW': '節日營業時間提醒',
  },
  regionVegasWynn: {
    en: 'Las Vegas · Wynn',
    'zh-TW': 'Las Vegas · Wynn',
  },
  regionVegas: {
    en: 'Las Vegas Strip & Valley',
    'zh-TW': 'Las Vegas Strip & Valley',
  },
  regionZion: {
    en: 'Zion Red Rock',
    'zh-TW': 'Zion National Park',
  },
  regionPage: {
    en: 'Page Canyon, AZ',
    'zh-TW': 'Page, AZ',
  },
  regionSonoma: {
    en: 'Sonoma Wine Country',
    'zh-TW': 'Sonoma Wine Country',
  },
  regionBayAirports: {
    en: 'Bay Area & Airports',
    'zh-TW': 'Bay Area & 各機場',
  },
  antelopeHazardKicker: {
    en: 'CRITICAL NAVIGATION HAZARD · AVOID APPLE MAPS',
    'zh-TW': '重大導航安全警示 · 嚴禁使用 APPLE 地圖',
  },
  antelopeHazardBody: {
    en: 'Typing "MP 308 Hwy 98" into Apple Maps or in-car GPS misroutes drivers 9 miles away to MP 299 / downtown Page! Navigate ONLY via Google Maps to official Plus Code "RM9R+XH Page, Arizona" (36.819938, -111.308563). Check-in closes strictly at 11:20 AM.',
    'zh-TW': '切勿於 Apple 地圖或車機輸入「MP 308 Hwy 98」，否則會誤導至 9 英里外的 Page 市區或 Upper/Lower Antelope Canyon！請務必點擊下方 Google 地圖導航至官方 Plus Code「RM9R+XH Page, Arizona」（36.819938, -111.308563），並於 11:20 前完成報到。',
  },
  smokeFreeCardKicker: {
    en: 'SMOKE-FREE DINING ROUTE MAP · PARK MGM ↔ COSMOPOLITAN / ARIA / ARTS DISTRICT',
    'zh-TW': '無菸餐飲路線圖 · PARK MGM ↔ THE COSMOPOLITAN / ARIA / ARTS DISTRICT',
  },
  smokeFreeCriticalRule: {
    en: 'CRITICAL TRAM RULE (Daily 8:00 AM–12:00 AM): Board the free ARIA Express Tram inside 100% smoke-free Park MGM, DO NOT exit at the middle "ARIA" station (casino smoke floor) — ride straight to the "Bellagio / Vdara" terminus! Walk indoors through smoke-free Vdara (~1–2 min sidewalk to ARIA Main Lobby, hugging the right-hand walkway next to Lobby Bar for active Din Tai Fung & Blossom dinners; Vdara Level 2 Skybridge also connects to Cosmopolitan L2 / Momofuku for reference, cancelled Dec 20).',
    'zh-TW': '【關鍵搭車口訣（每日 08:00–00:00）】從全館禁菸的 Park MGM 搭免費 ARIA Express Tram，「千萬不要在中間 ARIA 站下車」（出口直通吸菸賭場樓層）——請一路坐到終點「Bellagio / Vdara 站」！走進全館禁菸無賭場的 Vdara（步行 1–2 分鐘由 ARIA Main Lobby 正門貼右側 Lobby Bar 走道無菸前往 Din Tai Fung 與 Blossom 訂位晚餐；館內 Level 2 Skybridge 亦可直達 The Cosmopolitan 二樓 Momofuku 供路線參考，原訂位已於 12/20 取消）！',
  },
  smokeFreeExpandSummary: {
    en: 'View Step-by-Step Smoke-Free Tram Directions & Arrival Tips',
    'zh-TW': '展開完整無菸路線步驟與候位如廁提醒',
  },
  shuttleCardKicker: {
    en: 'SAT DEC 26 · CAR-FREE ZION HOLIDAY SHUTTLE PLAN',
    'zh-TW': '12/26（週六）Zion National Park 免開車免費接駁車全攻略',
  },
  shuttleRulesTitle: {
    en: 'Essential Shuttle & Trail Rules',
    'zh-TW': '搭乘免費接駁車與入園必備須知',
  },
  shuttleStepsSummary: {
    en: '4-Step Route & Stop Maps',
    'zh-TW': '4 站路線與站點導航',
  },
  seatsSuffix: {
    en: 'Seats',
    'zh-TW': '人座',
  },
  dayNavigationAria: {
    en: 'Day navigation',
    'zh-TW': '日期導覽',
  },
  relatedPlacesLabel: {
    en: 'Nearby / Backup Venues & Stops',
    'zh-TW': '順遊站點與備選餐廳導航',
  },
  locationLogisticsLabel: {
    en: 'Location & Logistics',
    'zh-TW': '位置與停車資訊',
  },
  petNoteLabel: {
    en: 'Pet Policy',
    'zh-TW': '寵物同行規範',
  },
  unlockInlinePrompt: {
    en: '🔒 Unlock BookingVault for confirmation code & rate details',
    'zh-TW': '🔒 解鎖預訂保險箱以查看訂位／訂房代號與費用明細',
  },
  vaultUnlockedHeading: {
    en: 'Decrypted Booking Record (In-Memory Only)',
    'zh-TW': '已解鎖預訂明細（僅暫存於記憶體）',
  },
  vaultBookedUnder: {
    en: 'Booked Under',
    'zh-TW': '預訂人',
  },
  vaultGuests: {
    en: 'Assigned Guests',
    'zh-TW': '入住／同行成員',
  },
  vaultTotalCost: {
    en: 'Total / Estimate',
    'zh-TW': '預訂總額／費用',
  },
  vaultRateDetails: {
    en: 'Rate & Credits',
    'zh-TW': '房價方案與禮遇折抵',
  },
  vaultEligibilityBadge: {
    en: 'Check-In Eligibility ID Reminder',
    'zh-TW': '辦理入住專案證件提醒',
  },
  flightsSectionTitle: {
    en: 'Flights (6 Segments)',
    'zh-TW': '航班總覽（共 6 段航程）',
  },
  hotelsSectionTitle: {
    en: 'Hotel Stays & Room Assignments (4 Stays · 13 Rooms)',
    'zh-TW': '下榻飯店與分房明細（4 段住宿 · 共 13 間房）',
  },
  transitSectionTitle: {
    en: 'Rental Cars (2), Smoke-Free Tram & Zion Shuttle',
    'zh-TW': '租車資訊（2 輛）、Las Vegas 無菸路線與 Zion 接駁車',
  },
  rentalCarDriverLabel: {
    en: 'Driver',
    'zh-TW': '駕駛人',
  },
  diningAndTicketsSectionTitle: {
    en: 'Confirmed Dining Reservations (18) & Ticketed Attractions (5)',
    'zh-TW': '已排定餐廳訂位（18 筆）與門票活動（5 項）',
  },
  originAirportMaps: {
    en: 'Origin Airport Maps',
    'zh-TW': '出發機場導航',
  },
  destAirportMaps: {
    en: 'Arrival Airport Maps',
    'zh-TW': '抵達機場導航',
  },
  passengersAndSeats: {
    en: 'Passengers & Seats',
    'zh-TW': '搭乘成員與座位',
  },
  seatUnassigned: {
    en: 'Seat TBD',
    'zh-TW': '待選位',
  },
  checkInLabel: {
    en: 'Check-In',
    'zh-TW': '入住時間',
  },
  checkOutLabel: {
    en: 'Check-Out',
    'zh-TW': '退房時間',
  },
  parkingLabel: {
    en: 'Parking',
    'zh-TW': '停車資訊',
  },
  perksAndCreditsLabel: {
    en: 'Perks, Bilt Credits & Policies',
    'zh-TW': '住宿禮遇、Bilt 折抵與注意事項',
  },
  roomNumberPrefix: {
    en: 'Room',
    'zh-TW': '客房',
  },
  petTravelHeading: {
    en: 'Family Pet Travel Rules',
    'zh-TW': '家庭寵物隨行重要規範',
  },
  guidesHeroTitle: {
    en: 'Curated Dining, Sightseeing & Winery Field Guide',
    'zh-TW': '精選美食、親子景點與酒莊隨身指南',
  },
  guidesSearchPlaceholder: {
    en: 'Search restaurants, trails, wineries, Bilt breakfast, KBBQ...',
    'zh-TW': '搜尋餐廳、步道、酒莊、Bilt 早餐、韓式湯飯或燒肉...',
  },
  clearSearch: {
    en: 'Clear',
    'zh-TW': '清除',
  },
  allGuideSections: {
    en: 'All 9 Sections',
    'zh-TW': '全部 9 大主題',
  },
  guideRegionAll: {
    en: 'All Regions',
    'zh-TW': '全部地區',
  },
  guideRegionLasVegas: {
    en: 'Las Vegas',
    'zh-TW': 'Las Vegas',
  },
  guideRegionWynn: {
    en: 'Wynn Couples',
    'zh-TW': 'Wynn 雙人專區',
  },
  guideRegionZion: {
    en: 'Zion & Utah',
    'zh-TW': 'Zion & UT',
  },
  guideRegionSonoma: {
    en: 'Sonoma',
    'zh-TW': 'Sonoma',
  },
  guideCatAll: {
    en: 'All Categories',
    'zh-TW': '全部類別',
  },
  guideCatDining: {
    en: 'Dining',
    'zh-TW': '美食餐廳',
  },
  guideCatActivity: {
    en: 'Activity',
    'zh-TW': '景點活動',
  },
  guideCatWinery: {
    en: 'Winery',
    'zh-TW': '酒莊體驗',
  },
  guideCatShow: {
    en: 'Show',
    'zh-TW': '娛樂表演',
  },
  guideCatSpa: {
    en: 'Spa',
    'zh-TW': '水療溫泉',
  },
  guideRegionFilterAria: {
    en: 'Filter guides by region',
    'zh-TW': '依地區篩選指南',
  },
  guideCategoryFilterAria: {
    en: 'Filter guides by category',
    'zh-TW': '依類別篩選指南',
  },
  guideTagFilterAria: {
    en: 'Filter guides by smoke-free and holiday hours',
    'zh-TW': '依無菸與節慶營業條件篩選',
  },
  koreanAll: {
    en: 'All Korean Picks',
    'zh-TW': '全部韓式餐廳',
  },
  koreanSoupHouse: {
    en: 'Calm Soup & Hansang (Zero Grill Smoke)',
    'zh-TW': '清爽湯飯／韓定食（無油煙最舒適）',
  },
  koreanSmokelessBbq: {
    en: 'Smokeless Tableside KBBQ',
    'zh-TW': '下吸排煙／專人代烤韓式燒肉',
  },
  tagFilterAll: {
    en: 'All Venues',
    'zh-TW': '全部推薦',
  },
  tagFilterOpenOnHoliday: {
    en: 'Open on Holiday',
    'zh-TW': '節慶照常營業',
  },
  tagFilterClosures: {
    en: 'Closures & Holiday Alerts',
    'zh-TW': '歇業與節日營業提醒',
  },
  noMatchingGuides: {
    en: 'No guide entries match your current filter. Tap Clear to view all recommendations.',
    'zh-TW': '沒有符合目前篩選條件的指南項目，請點擊「清除」檢視全部推薦。',
  },
  placesHeroTitle: {
    en: '100% Verified Google Maps Venue Directory',
    'zh-TW': '全部 134 個已驗證地點一鍵導航名錄',
  },
  placesSearchPlaceholder: {
    en: 'Search all 134 hotels, restaurants, shuttle stops, trails, wineries...',
    'zh-TW': '搜尋全部 134 個飯店、餐廳、接駁車站、步道、酒莊或機場...',
  },
  allRegions: {
    en: 'All Regions (134)',
    'zh-TW': '全部地區 (134)',
  },
  allCategories: {
    en: 'All Categories',
    'zh-TW': '全部類別',
  },
  catHotel: {
    en: 'Hotels',
    'zh-TW': '飯店住宿',
  },
  catDining: {
    en: 'Dining',
    'zh-TW': '美食餐廳',
  },
  catActivity: {
    en: 'Activities & Trails',
    'zh-TW': '景點與步道',
  },
  catWinery: {
    en: 'Wineries',
    'zh-TW': '酒莊體驗',
  },
  catTransit: {
    en: 'Airports, Car & Shuttles',
    'zh-TW': '機場、租車與接駁車',
  },
  catShowTour: {
    en: 'Shows & Tours',
    'zh-TW': '表演與導覽',
  },
  catSpaGrocery: {
    en: 'Spa & Grocery',
    'zh-TW': '水療與超市補給',
  },
  placesCountSummary: {
    en: 'verified places ready for 1-tap Google Maps navigation',
    'zh-TW': '個已驗證地點（均支援一鍵開啟 Google 地圖導航）',
  },
  noMatchingPlaces: {
    en: 'No places match your search. Reset filters to browse all 134 verified places.',
    'zh-TW': '找不到符合條件的地點，請重設篩選以瀏覽全部 134 個地點。',
  },
  resetFilters: {
    en: 'Reset Filters',
    'zh-TW': '重設篩選條件',
  },
  closeDialog: {
    en: 'Close',
    'zh-TW': '關閉',
  },
  alertsDialogTitle: {
    en: 'Action Alerts, Cutoffs & 2026 Venue Status',
    'zh-TW': '待辦提醒、免費取消期限與 2026 營業異動總覽',
  },
  alertsOpenSection: {
    en: 'Open Family Decisions & Deadlines',
    'zh-TW': '待處理家庭決策與關鍵期限',
  },
  alertsCutoffsSection: {
    en: 'Chronological Free Cancellation & Waiver Timeline',
    'zh-TW': '免費取消期限與切結書時間軸（依日期排序）',
  },
  alertsClosuresSection: {
    en: '2026 Verified Closures & Holiday Hours Warnings',
    'zh-TW': '2026 已查核永久歇業、冬季休園與節日營業提醒',
  },
  openDocCommentLink: {
    en: 'View Comment in Master Google Doc (Read-Only)',
    'zh-TW': '於原始 Google 主文件檢視此留言（唯讀）',
  },
  priorityCritical: {
    en: 'Critical',
    'zh-TW': '最優先處理',
  },
  priorityHigh: {
    en: 'High Priority',
    'zh-TW': '重要提醒',
  },
  priorityMedium: {
    en: 'Family Check',
    'zh-TW': '家人確認',
  },
  vaultDialogTitleLocked: {
    en: 'Unlock Family BookingVault',
    'zh-TW': '解鎖家庭預訂保險箱 (BookingVault)',
  },
  vaultDialogTitleUnlocked: {
    en: 'BookingVault Unlocked (In-Memory)',
    'zh-TW': '預訂保險箱已解鎖（僅暫存於記憶體）',
  },
  vaultDialogIntro: {
    en: 'Enter the shared family PIN to decrypt confirmation codes, airline eTickets, room rates, check-in ID reminders, and waiver links locally on your device via Web Crypto AES-256-GCM. Works 100% offline in Zion & Page canyons.',
    'zh-TW': '請輸入家庭共用通行密碼，透過瀏覽器內建 Web Crypto AES-256-GCM 於本機記憶體即時解密訂位代號、訂房代號、電子機票、房價明細與切結書連結。於 Zion Canyon 與 Page 無訊號區亦可 100% 離線使用。',
  },
  vaultPinLabel: {
    en: 'Family Passcode / PIN',
    'zh-TW': '家庭通行密碼 (PIN)',
  },
  vaultPinPlaceholder: {
    en: 'Enter family PIN',
    'zh-TW': '請輸入家庭密碼',
  },
  vaultShowPin: {
    en: 'Show PIN',
    'zh-TW': '顯示密碼',
  },
  vaultHidePin: {
    en: 'Hide PIN',
    'zh-TW': '隱藏密碼',
  },
  vaultUnlockSubmit: {
    en: 'Unlock Vault',
    'zh-TW': '立即解鎖',
  },
  vaultUnlockingBusy: {
    en: 'Decrypting…',
    'zh-TW': '解密驗證中…',
  },
  vaultWrongPinError: {
    en: 'Incorrect passcode. Please check the family PIN and try again.',
    'zh-TW': '通行密碼不正確，請確認家庭密碼後重新輸入。',
  },
  vaultMemorySecurityNote: {
    en: 'Security guarantee: Decrypted records live exclusively in JavaScript memory and are never saved to localStorage, sessionStorage, or cookies. Tap "Lock Vault" anytime to wipe memory immediately.',
    'zh-TW': '安全保護機制：解密後的預訂資料僅暫存於執行階段記憶體，絕不寫入 localStorage、sessionStorage 或網址參數；點擊「鎖定保險箱」即可立即清除。',
  },
  vaultAllRecordsHeading: {
    en: 'All Decrypted Family Reservations',
    'zh-TW': '全部已解密家庭預訂紀錄',
  },
  syncFooterNote: {
    en: 'Verified against Master Google Doc (Read-Only rev 302 · Synced 2026-12-22) · 134/134 Google Maps Ready',
    'zh-TW': '依據唯讀主文件驗證（版本 rev 302 · 同步日 2026-12-22）· 全部 134 處地點皆附 Google 地圖導航',
  },
  pwaOfflineReady: {
    en: 'Offline Ready',
    'zh-TW': '可離線使用',
  },
  pwaOfflineMode: {
    en: 'Offline Mode',
    'zh-TW': '離線模式',
  },
  pwaOfflineReadyDetail: {
    en: 'Canyon Offline Bundle Cached (Zion & Page Zero-Signal Ready)',
    'zh-TW': 'Zion 與 Page 峽谷無訊號離線資料包已快取就緒',
  },
  pwaOfflineModeDetail: {
    en: 'Zero-Signal / Airplane Mode — Serving Cached Schedule & Local Vault',
    'zh-TW': '無訊號離線模式啟動中 — 正讀取本機快取行程與離線保險箱',
  },
  threeDayView: {
    en: '3-Day',
    'zh-TW': '3 日檢視',
  },
  weekSummaryView: {
    en: 'Week',
    'zh-TW': '週檢視',
  },
  dayDetailsView: {
    en: 'Day',
    'zh-TW': '每日詳情',
  },
  backToCalendar: {
    en: '← Week Summary',
    'zh-TW': '← 週檢視',
  },
  backToThreeDay: {
    en: '← 3-Day Calendar',
    'zh-TW': '← 3 日行事曆',
  },
  itineraryViewSwitcherAria: {
    en: 'Itinerary view mode',
    'zh-TW': '切換 3 日檢視、週檢視或每日詳情',
  },
  threeDaySectionAria: {
    en: '3-Day Calendar time-grid view',
    'zh-TW': '3 日時間軸行事曆檢視',
  },
  threeDayNavAria: {
    en: '3-Day Calendar navigation',
    'zh-TW': '3 日行事曆日期切換',
  },
  threeDayPrev: {
    en: '← Prev',
    'zh-TW': '← 前 3 天',
  },
  threeDayNext: {
    en: 'Next →',
    'zh-TW': '後 3 天 →',
  },
  threeDayToday: {
    en: 'Today',
    'zh-TW': '今天',
  },
  threeDayExtendedReturn: {
    en: '✈ Feb 22 Return',
    'zh-TW': '✈ 2/22 返程',
  },
  threeDayAllDayAxis: {
    en: 'Stay',
    'zh-TW': '住宿',
  },
  threeDayMapsMini: {
    en: 'Map',
    'zh-TW': '導航',
  },
  threeDayCouplesMini: {
    en: 'SF & Amber',
    'zh-TW': '僅 SF & Amber',
  },
  threeDaySplitMini: {
    en: 'Split',
    'zh-TW': '分組',
  },
  threeDayNowLabel: {
    en: 'Current time (Pacific)',
    'zh-TW': '目前時間（太平洋時間）',
  },
  calendarSectionAria: {
    en: 'Trip calendar summary by week',
    'zh-TW': '依週次排列之行事曆總覽',
  },
  openDayDetailsBtn: {
    en: 'Day Details →',
    'zh-TW': '每日詳情 →',
  },
  calendarMapsShort: {
    en: 'Google Maps',
    'zh-TW': '導航',
  },
  calendarHotelPrefix: {
    en: 'Hotel',
    'zh-TW': '飯店',
  },
  calendarStayPrefix: {
    en: 'Stay',
    'zh-TW': '住宿',
  },
  calendarSplitBadge: {
    en: 'Split Schedule',
    'zh-TW': '分組行程',
  },
  calendarExtendedHeading: {
    en: 'Extended Return · Feb 2027',
    'zh-TW': '延伸返程航班 · 2027 年 2 月',
  },
  calendarRouteDec26Zion: {
    en: 'Zion National Park, UT · Car-Free Shuttle',
    'zh-TW': 'Zion National Park, UT · 免開車免費接駁車',
  },
  calendarRouteDec26Antelope: {
    en: 'Springdale, UT ↔ Page, AZ (Antelope Canyon X)',
    'zh-TW': 'Springdale, UT ↔ Page, AZ (Antelope Canyon X)',
  },
  calendarRouteDec26All: {
    en: 'Page, AZ & Zion National Park, UT',
    'zh-TW': 'Page, AZ & Zion National Park, UT（分組行程 · 免費接駁車）',
  },
  weekdaySun: {
    en: 'Sun',
    'zh-TW': '日',
  },
  weekdayMon: {
    en: 'Mon',
    'zh-TW': '一',
  },
  weekdayTue: {
    en: 'Tue',
    'zh-TW': '二',
  },
  weekdayWed: {
    en: 'Wed',
    'zh-TW': '三',
  },
  weekdayThu: {
    en: 'Thu',
    'zh-TW': '四',
  },
  weekdayFri: {
    en: 'Fri',
    'zh-TW': '五',
  },
  weekdaySat: {
    en: 'Sat',
    'zh-TW': '六',
  },
  guidesSubViewAria: {
    en: 'Dining & Sights sub-pages',
    'zh-TW': '美食與景點子頁面切換',
  },
  guidesSubViewDirectory: {
    en: '🧭 Dining & Sights',
    'zh-TW': '🧭 美食與景點',
  },
  guidesSubViewZionMap: {
    en: '🗺️ Zion Trail Map',
    'zh-TW': '🗺️ Zion 步道地圖',
  },
  zionMapOpenCompact: {
    en: '🗺️ Zion Trail Map',
    'zh-TW': '🗺️ Zion 步道地圖',
  },
  zionMapOpenFull: {
    en: '🗺️ Open Interactive Zion Trail & Shuttle Map',
    'zh-TW': '🗺️ 開啟 Zion 互動步道與接駁地圖',
  },
  zionMapBackBtn: {
    en: '← Back',
    'zh-TW': '← 返回',
  },
  zionMapBannerKicker: {
    en: 'NEW · OFFLINE INTERACTIVE CARTOGRAPHY · NPS BROCHURE + 5 REGIONS',
    'zh-TW': '全新離線互動地圖 · 官方導覽摺頁＋全園 5 大區域完整收錄',
  },
  zionMapBannerTitle: {
    en: 'Zion National Park Interactive Trail & Shuttle Map',
    'zh-TW': 'Zion National Park 互動步道與免費接駁車地圖',
  },
  zionMapBannerBody: {
    en: 'Tap any trail on the printed NPS Zion Information Guide, inspect all 9 Canyon Shuttle stops & 9 Springdale stops (including S4/S5 beside Red Cliffs Lodge), check Dec 2026 closures & permits, and launch 1-tap Google Maps offline-ready.',
    'zh-TW': '點選官方導覽摺頁任一條步道或峽谷第 1–9 站／Springdale S1–S9 接駁車站（含飯店旁 S4/S5），即時查看里程、爬升、2026 年 12 月最新路況與一鍵 Google 地圖導航。',
  },
  zionMapHeroKicker: {
    en: 'NATIONAL PARK SERVICE FIELD REFERENCE · 100% OFFLINE VECTOR MAP',
    'zh-TW': 'NPS 官方摺頁與全區路網整合 · 100% 離線向量互動地圖',
  },
  zionMapHeroTitle: {
    en: 'Zion National Park Interactive Trail & Shuttle Map',
    'zh-TW': 'Zion National Park 互動步道與接駁地圖',
  },
  zionMapHeroSubtitle: {
    en: 'Select any trail from the NPS Zion Information Guide or tap paths and shuttle stops directly on the map. Works 100% offline inside Zion Canyon.',
    'zh-TW': '可直接由下方選單點選官方導覽摺頁上任一條步道，或直接點擊地圖路線與接駁車站；於峽谷無訊號區亦可 100% 離線操作。',
  },
  zionMapStatusPillCars: {
    en: '🚗 Dec 23–25: Private Cars on Scenic Dr',
    'zh-TW': '🚗 12/23–25：開放自駕進峽谷',
  },
  zionMapStatusPillShuttle: {
    en: '🚌 Dec 26–Jan 2: Free Shuttle 8 AM–5:45 PM',
    'zh-TW': '🚌 12/26–1/2：免費接駁車 08:00–17:45',
  },
  zionMapStatusPillBridge: {
    en: '✓ Stop 5 Emerald Bridge Open',
    'zh-TW': '✓ Stop 5 行人吊橋已開放',
  },
  zionMapStatusPillWatchman: {
    en: '⛔ Watchman & Hidden Canyon Closed',
    'zh-TW': '⛔ Watchman 與 Hidden Canyon 封閉',
  },
  zionMapTrailSelectLabel: {
    en: 'Select Any Trail (All 16 Brochure Hikes + 12 Regional Trails)',
    'zh-TW': '快速選擇步道（完整收錄官方摺頁 16 條＋全區共 28 條步道）',
  },
  zionMapBrochureQuickLabel: {
    en: 'Printed NPS Guide Quick-Pick (1-Tap)',
    'zh-TW': '官方導覽摺頁步道一鍵快選',
  },
  zionMapZoneSwitcherAria: {
    en: 'Zion map view zones',
    'zh-TW': '切換 Zion 地圖檢視區域',
  },
  zionMapZoomInAria: {
    en: 'Zoom in map',
    'zh-TW': '放大地圖',
  },
  zionMapZoomOutAria: {
    en: 'Zoom out map',
    'zh-TW': '縮小地圖',
  },
  zionMapZoomResetAria: {
    en: 'Reset map zoom to 100%',
    'zh-TW': '重設地圖縮放至 100%',
  },
  zionMapLayersAria: {
    en: 'Toggle map layers',
    'zh-TW': '地圖圖層開關',
  },
  zionLayerShuttle: {
    en: '🚌 Canyon Shuttle',
    'zh-TW': '🚌 峽谷接駁車',
  },
  zionLayerSpringdale: {
    en: '🏘️ Springdale Stops',
    'zh-TW': '🏘️ Springdale 站點',
  },
  zionLayerClosed: {
    en: '⚠ Closed Routes',
    'zh-TW': '⚠ 封閉路線',
  },
  zionLayerScale: {
    en: '📏 Distance Scale',
    'zh-TW': '📏 里程標尺',
  },
  zionMapPanHint: {
    en: 'Tip: Tap any trail path or numbered shuttle stop to inspect. Zoom in (+) and drag to pan.',
    'zh-TW': '操作提示：點擊地圖上任一步道線段或接駁車站號即可查看詳情；放大 (+) 後可拖曳平移地圖。',
  },
  zionLegendTitle: {
    en: 'Map Legend',
    'zh-TW': '地圖圖例',
  },
  zionLegendCanyonShuttle: {
    en: 'Canyon Shuttle (1–9)',
    'zh-TW': '峽谷接駁車 (1–9)',
  },
  zionLegendSpringdaleShuttle: {
    en: 'Springdale Line (S1–S9)',
    'zh-TW': '鎮內接駁車 (S1–S9)',
  },
  zionLegendEasy: {
    en: 'Easy Trail',
    'zh-TW': '輕鬆步道 (Easy)',
  },
  zionLegendModerate: {
    en: 'Moderate Trail',
    'zh-TW': '中等步道 (Moderate)',
  },
  zionLegendStrenuous: {
    en: 'Strenuous Trail',
    'zh-TW': '高難度步道 (Strenuous)',
  },
  zionLegendClosed: {
    en: 'Closed / Winter Gate',
    'zh-TW': '封閉／冬季管制',
  },
  zionLegendTripPick: {
    en: '★ Our Trip Pick',
    'zh-TW': '★ 本趟行程精選',
  },
  zionLegendPets: {
    en: '🐾 Pets OK (Pa’rus Only)',
    'zh-TW': '🐾 可帶寵物（僅 Pa’rus）',
  },
  zionLegendTunnel: {
    en: 'Tunnel / Scenic Hwy',
    'zh-TW': '隧道／景觀公路',
  },
  zionInspectorTrailKicker: {
    en: 'SELECTED TRAIL INSPECTOR',
    'zh-TW': '目前選取步道詳情',
  },
  zionInspectorStopKicker: {
    en: 'SELECTED SHUTTLE STOP INSPECTOR',
    'zh-TW': '目前選取接駁車站詳情',
  },
  zionInspectorHotelKicker: {
    en: 'FAMILY LODGING ANCHOR',
    'zh-TW': '本趟家庭下榻飯店定位',
  },
  zionDifficultyEasy: {
    en: 'Easy',
    'zh-TW': '輕鬆 Easy',
  },
  zionDifficultyModerate: {
    en: 'Moderate',
    'zh-TW': '中等 Moderate',
  },
  zionDifficultyStrenuous: {
    en: 'Strenuous',
    'zh-TW': '高難度 Strenuous',
  },
  zionStatusOpen: {
    en: '✓ Open',
    'zh-TW': '✓ 正常開放',
  },
  zionStatusCaution: {
    en: '❄ Winter Caution',
    'zh-TW': '❄ 冬季路況提醒',
  },
  zionStatusClosed: {
    en: '⛔ Closed',
    'zh-TW': '⛔ 目前封閉',
  },
  zionPermitRequiredBadge: {
    en: '🎫 Permit + ID Required',
    'zh-TW': '🎫 須抽籤／荒野許可證＋證件',
  },
  zionPrintedGuideBadge: {
    en: '📖 NPS Info Guide',
    'zh-TW': '📖 官方導覽摺頁收錄',
  },
  zionBikesOkBadge: {
    en: '🚲 Bikes OK',
    'zh-TW': '🚲 可騎自行車',
  },
  zionDownCanyonOnlyBadge: {
    en: '↓ Down-Canyon Shuttle ONLY',
    'zh-TW': '↓ 僅下山南向接駁車停靠',
  },
  zionFlagStopBadge: {
    en: '👋 Flag-Stop (Wave to Board)',
    'zh-TW': '👋 招呼站（揮手上車）',
  },
  zionStatTrailhead: {
    en: 'Shuttle Stop / Trailhead',
    'zh-TW': '接駁車站／登山口',
  },
  zionStatDistance: {
    en: 'Round-Trip Distance',
    'zh-TW': '來回總里程',
  },
  zionStatTime: {
    en: 'Average Time',
    'zh-TW': '預估往返時間',
  },
  zionStatElevation: {
    en: 'Elevation Change',
    'zh-TW': '海拔落差',
  },
  zionWinterSafetyHeading: {
    en: 'Dec 2026 Conditions & Safety',
    'zh-TW': '2026 年 12 月冬季路況與安全須知',
  },
  zionStopDistanceLabel: {
    en: 'Distance from Visitor Center',
    'zh-TW': '距 Visitor Center 里程',
  },
  zionStopTrailsHeading: {
    en: 'Trails Served by This Stop (Tap to Inspect)',
    'zh-TW': '本站可前往之步道（點擊切換詳情）',
  },
  zionStopNoTrails: {
    en: 'Scenic viewpoint / town transit stop (no park trailhead directly at this stop).',
    'zh-TW': '景觀觀景點／鎮內交通站（本站無直接連通之園區登山口）。',
  },
  zionTrailStopsHeading: {
    en: 'Connected Shuttle Stops (Tap to Inspect)',
    'zh-TW': '連通之接駁車站（點擊查看站點）',
  },
  zionDirectoryKicker: {
    en: 'COMPLETE NPS ZION HIKING DIRECTORY · ALL 5 REGIONS',
    'zh-TW': 'Zion National Park 全園步道完整名錄 · 涵蓋 5 大區域',
  },
  zionDirectoryTitle: {
    en: 'Explore & Filter All 28 Official Zion Trails',
    'zh-TW': '搜尋與篩選全園 28 條官方步道',
  },
  zionSearchPlaceholder: {
    en: 'Search Pa’rus, Emerald Pools, Canyon Overlook, Narrows, Taylor Creek, Kolob Arch...',
    'zh-TW': '搜尋 Pa’rus、Emerald Pools、Canyon Overlook、Narrows、Taylor Creek、Kolob Arch...',
  },
  zionFilterRegionAll: {
    en: 'All 5 Regions',
    'zh-TW': '全部 5 大區域',
  },
  zionFilterDiffAll: {
    en: 'All Difficulties',
    'zh-TW': '全部難度',
  },
  zionFilterQuickAll: {
    en: 'All Trails (28)',
    'zh-TW': '全部步道 (28)',
  },
  zionFilterQuickBrochure: {
    en: '📖 Printed NPS Guide (18)',
    'zh-TW': '📖 官方導覽摺頁步道 (18)',
  },
  zionFilterQuickTrip: {
    en: '★ Our Trip Picks (5)',
    'zh-TW': '★ 本趟行程精選 (5)',
  },
  zionFilterQuickOpen: {
    en: '✓ Open / Hikeable Now',
    'zh-TW': '✓ 目前開放可走',
  },
  zionFilterQuickPets: {
    en: '🐾 Pet-Friendly (1)',
    'zh-TW': '🐾 寵物友善 (1)',
  },
  zionFilterQuickAlerts: {
    en: '⚠ Closures & Permits',
    'zh-TW': '⚠ 封閉與須許可證',
  },
  zionShowOnMapBtn: {
    en: '🗺️ Show on Map',
    'zh-TW': '🗺️ 在地圖顯示',
  },
  zionSelectedOnMapBtn: {
    en: '✓ Selected on Map',
    'zh-TW': '✓ 已於地圖標示',
  },
  zionNoMatchingTrails: {
    en: 'No Zion trails match your current filter. Tap Clear to view all 28 trails.',
    'zh-TW': '找不到符合目前篩選條件的步道，請點擊「清除」檢視全部 28 條步道。',
  },
  zionShuttleRefKicker: {
    en: 'DEC 2026 – JAN 2027 ZION SHUTTLE SCHEDULE & RULES',
    'zh-TW': '2026 年 12 月 – 2027 年 1 月接駁車時刻與行車管制',
  },
  zionShuttleRefTitle: {
    en: 'Zion Canyon & Springdale Shuttle Operations',
    'zh-TW': 'Zion Canyon 峽谷線與 Springdale 鎮內線營運須知',
  },
  zionEmergencyKicker: {
    en: 'PERMITS, FLASH-FLOOD SAFETY & 24-HOUR EMERGENCY RESPONSE',
    'zh-TW': '許可證規範、暴洪涉水安全與 24 小時緊急醫療救援',
  },
  zionEmergencyTitle: {
    en: 'Permits & 24-Hour Emergency Contacts (Call 911)',
    'zh-TW': '抽籤／荒野許可證與 24 小時緊急醫療聯絡資訊',
  },
  zionEmergencyCalloutKicker: {
    en: '🚨 24-HOUR EMERGENCY RESPONSE: CALL 911',
    'zh-TW': '🚨 24 小時緊急醫療與搜救專線：立即撥打 911',
  },
  zionStay3HotelBadge: {
    en: '★ Stay 3 Hotel',
    'zh-TW': '★ 第 3 段下榻飯店',
  },
  zionSelectTrailFromStopPrompt: {
    en: 'Select any trail to inspect…',
    'zh-TW': '點選任一步道以切換詳情…',
  },
  zionMapZoomControlsAria: {
    en: 'Map zoom controls',
    'zh-TW': '地圖縮放控制',
  },
  zionFilterRegionAria: {
    en: 'Filter trails by region',
    'zh-TW': '依區域篩選步道',
  },
  zionFilterDiffAria: {
    en: 'Filter trails by difficulty',
    'zh-TW': '依難度篩選步道',
  },
  zionFilterQuickAria: {
    en: 'Quick trail filters',
    'zh-TW': '步道快速篩選條件',
  },
} as const satisfies Record<string, LocalizedText>;

export const CALENDAR_WEEKDAY_LABELS: readonly LocalizedText[] = [
  UI_LABELS.weekdaySun,
  UI_LABELS.weekdayMon,
  UI_LABELS.weekdayTue,
  UI_LABELS.weekdayWed,
  UI_LABELS.weekdayThu,
  UI_LABELS.weekdayFri,
  UI_LABELS.weekdaySat,
];

const ZH_TAB_NUMERALS: Readonly<Record<string, string>> = {
  '1': '一',
  '2': '二',
  '3': '三',
  '4': '四',
  '5': '五',
};

export function formatLegBadge(legNumber: number, locale: Locale): string {
  return locale === 'zh-TW' ? `第 ${legNumber} 段` : `Leg ${legNumber}`;
}

export function formatDayBadge(dayNumber: number, locale: Locale): string {
  return locale === 'zh-TW' ? `第 ${dayNumber} 天` : `Day ${dayNumber}`;
}

export function formatWeekHeading(weekNumber: number, rangeText: string, locale: Locale): string {
  return locale === 'zh-TW' ? `第 ${weekNumber} 週：${rangeText}` : `Week ${weekNumber}: ${rangeText}`;
}

export function formatSeatsLabel(seats: number, locale: Locale): string {
  return `${seats} ${t(UI_LABELS.seatsSuffix, locale)}`;
}

export function formatGuideTabSectionCode(code: string, locale: Locale): string {
  if (locale === 'en') {
    return code;
  }
  const match = /^Tab\s+(\d+)\s*·\s*Sec\s+([\d.]+)$/i.exec(code.trim());
  if (!match || !match[1] || !match[2]) {
    return code;
  }
  const tabZh = ZH_TAB_NUMERALS[match[1]] ?? match[1];
  return `分頁${tabZh} · 第 ${match[2]} 節`;
}

