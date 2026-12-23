import type { Place } from '../types/index.ts';

const SUB_SFO = { en: 'San Francisco, CA', 'zh-TW': 'San Francisco, CA' } as const;
const SUB_SUNNYVALE = { en: 'Sunnyvale, CA (Bay Area)', 'zh-TW': 'Sunnyvale, CA (Bay Area)' } as const;
const SUB_TPA = { en: 'Tampa, FL', 'zh-TW': 'Tampa, FL' } as const;
const SUB_TPE = { en: 'Dayuan, Taoyuan, Taiwan', 'zh-TW': 'Dayuan, Taoyuan, Taiwan' } as const;
const SUB_PAGE = { en: 'Page, AZ (Navajo Nation)', 'zh-TW': 'Page, AZ (Navajo Nation)' } as const;
const SUB_SPRINGDALE = { en: 'Springdale, UT', 'zh-TW': 'Springdale, UT' } as const;
const SUB_ZION_NP = { en: 'Zion National Park, UT', 'zh-TW': 'Zion National Park, UT' } as const;
const SUB_ROCKVILLE = { en: 'Rockville, UT', 'zh-TW': 'Rockville, UT' } as const;
const SUB_ZION_EAST = {
  en: 'Zion National Park (East Side), UT',
  'zh-TW': 'Zion National Park（東側景觀公路）, UT',
} as const;
const SUB_LAVERKIN = { en: 'La Verkin, UT', 'zh-TW': 'La Verkin, UT' } as const;
const SUB_ST_GEORGE = { en: 'St. George, UT', 'zh-TW': 'St. George, UT' } as const;
const SUB_SONOMA = { en: 'Sonoma, CA', 'zh-TW': 'Sonoma, CA' } as const;
const SUB_SANTA_ROSA = { en: 'Santa Rosa, CA', 'zh-TW': 'Santa Rosa, CA' } as const;
const SUB_GLEN_ELLEN = { en: 'Glen Ellen, CA', 'zh-TW': 'Glen Ellen, CA' } as const;
const SUB_CARNEROS = { en: 'Sonoma / Carneros, CA', 'zh-TW': 'Sonoma / Carneros, CA' } as const;
const SUB_KENWOOD = { en: 'Kenwood, CA', 'zh-TW': 'Kenwood, CA' } as const;
const SUB_MILL_VALLEY = {
  en: 'Mill Valley, CA (Marin / Bay Area)',
  'zh-TW': 'Mill Valley, CA (Marin / Bay Area)',
} as const;
const SUB_SAUSALITO = {
  en: 'Sausalito, CA (Marin / Bay Area)',
  'zh-TW': 'Sausalito, CA (Marin / Bay Area)',
} as const;

export const placesZionSonoma: readonly Place[] = [
  {
    id: 'sfo-airport',
    name: {
      en: 'San Francisco International Airport (SFO)',
      'zh-TW': 'San Francisco International Airport (SFO)',
    },
    category: 'transit',
    region: 'airports',
    subArea: SUB_SFO,
    address: 'San Francisco International Airport, San Francisco, CA 94128',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=San+Francisco+International+Airport%2C+San+Francisco%2C+CA+94128',
    locationAndLogisticsNote: {
      en: 'Harvey Milk Terminal 1 serves Alaska Airlines (AS 718 Dec 19, AS 613 Dec 28); Terminal 3 / Terminal 2 serves United Airlines (UA 1924 Dec 28, UA 742 Jan 2); International Terminal A serves STARLUX Airlines (JX 011 Feb 22, 2027). Free AirTrain connects all terminals.',
      'zh-TW': 'Harvey Milk Terminal 1 服務 Alaska Airlines（12/19 AS 718、12/28 AS 613）；Terminal 3／Terminal 2 服務 United Airlines（12/28 UA 1924、1/2 UA 742）；International Terminal A 服務 STARLUX Airlines（2027/2/22 JX 011）。航廈間有免費 AirTrain 輕軌連通。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open 24/7. Note early ~5:00 AM Bay Area departure on Sat Jan 2 for 7:15 AM UA 742 to Tampa. Unlock BookingVault for confirmation codes and eTickets.',
      'zh-TW': '24 小時全天候開放。請留意 1/2（週六）上午 07:15 飛往 Tampa 的 UA 742 班機，建議清晨 05:00 自 Bay Area 出發前往機場。訂位代號與電子機票請解鎖預訂保險箱。',
    },
    websiteUrl: 'https://www.flysfo.com/',
    phone: '(800) 435-9736',
    sourceTabs: ['t.0'],
    tags: ['indoor'],
    vaultRefIds: [
      'vault-flight-as718',
      'vault-flight-as613',
      'vault-flight-ua1924',
      'vault-flight-ua742',
      'vault-flight-jx011',
    ],
  },
  {
    id: 'tpa-airport',
    name: {
      en: 'Tampa International Airport (TPA)',
      'zh-TW': 'Tampa International Airport (TPA)',
    },
    category: 'transit',
    region: 'airports',
    subArea: SUB_TPA,
    address: '4100 George J. Bean Pkwy, Tampa, FL 33607',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Tampa+International+Airport%2C+4100+George+J.+Bean+Pkwy%2C+Tampa%2C+FL+33607',
    locationAndLogisticsNote: {
      en: 'Main Terminal Transfer Level 3 automated people-mover shuttle to Airside C (Southwest WN #4257 on Mon Dec 21) and Airside A (United UA 742 arrival on Sat Jan 2).',
      'zh-TW': '由主航廈 3 樓搭乘自動電車前往 Airside C（12/21 Southwest Airlines WN #4257）及 Airside A（1/2 United Airlines UA 742 抵達）。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open 24/7. Serves Mon Dec 21 departure to Las Vegas (5 travelers) and Sat Jan 2 return from SFO (4 travelers).',
      'zh-TW': '24 小時開放。服務 12/21（週一）飛往 Las Vegas（5 位家人）及 1/2（週六）由 SFO 返程航班（4 位家人）。訂位代號請見保險箱。',
    },
    websiteUrl: 'https://www.tampaairport.com/',
    phone: '(813) 870-8700',
    sourceTabs: ['t.0'],
    tags: ['indoor'],
    vaultRefIds: ['vault-flight-wn4257', 'vault-flight-ua742'],
  },
  {
    id: 'tpe-airport',
    name: {
      en: 'Taiwan Taoyuan International Airport (TPE)',
      'zh-TW': 'Taiwan Taoyuan International Airport (TPE)',
    },
    category: 'transit',
    region: 'airports',
    subArea: SUB_TPE,
    address: 'No. 9, Hangzhan S. Rd., Dayuan Dist., Taoyuan City 337041, Taiwan',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Taiwan+Taoyuan+International+Airport%2C+No.+9%2C+Hangzhan+S.+Rd.%2C+Dayuan+Dist.%2C+Taoyuan+City+337041%2C+Taiwan',
    locationAndLogisticsNote: {
      en: 'Terminal 2 (STARLUX Airlines JX 011 from SFO arrives Wed Feb 24, 2027 at 5:15 AM local time; connected directly to Taoyuan Airport MRT Station A13).',
      'zh-TW': 'Terminal 2（STARLUX Airlines JX 011 自 SFO 起飛，於當地時間 2027/2/24 週三清晨 05:15 抵達；直通 Airport MRT A13 站）。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open 24/7. Destination for Likuan Chen extended return flight on STARLUX JX 011 Business Class (A350-900). Unlock BookingVault for confirmation code and eTicket.',
      'zh-TW': '24 小時開放。Likuan Chen 於 2027/2/22 搭乘 STARLUX Airlines JX 011 商務艙（Airbus A350-900）返程目的地。訂位代號與電子機票請解鎖預訂保險箱。',
    },
    websiteUrl: 'https://www.taoyuan-airport.com/?lang=en',
    phone: '+886-3-306-2000',
    sourceTabs: ['t.0'],
    tags: ['indoor'],
    vaultRefIds: ['vault-flight-jx011'],
  },
  {
    id: 'enka-japanese-izakaya',
    name: {
      en: 'Enka Japanese Izakaya',
      'zh-TW': 'Enka Japanese Izakaya',
    },
    category: 'dining',
    region: 'airports',
    subArea: SUB_SUNNYVALE,
    address: '500 Lawrence Expy Ste 100a, Sunnyvale, CA 94085',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Enka+Japanese+Izakaya+500+Lawrence+Expy+Ste+100a+Sunnyvale+CA+94085',
    locationAndLogisticsNote: {
      en: '100% smoke-free ground-level strip-mall restaurant with free on-site surface parking lot; cozy dim interior lighting and dark menus.',
      'zh-TW': '位於一樓商場內、附設免費平面停車場，100% 室內禁菸；室內燈光較柔和昏暗，菜單為深色設計。',
    },
    operationalStatus: 'open',
    statusBadge: {
      en: 'Confirmed Dinner (Mon Dec 28 · 6:00 PM)',
      'zh-TW': '已確認訂位（12/28 週一 18:00）',
    },
    statusSummary: {
      en: 'Verified open Mon & Wed–Thu 11:00 AM–2:30 PM & 5:30–9:30 PM, Tue Closed, Fri–Sat 5:30–10:30 PM, Sun 5:30–8:30 PM. Confirmed Mon Dec 28 6:00 PM dinner for 7 guests via Reserve with Google (strict 5-min reservation grace period — call (669) 249-7021 if delayed). Unlock BookingVault for confirmation link.',
      'zh-TW': '營業時間：週一及週三至週四 11:00–14:30、17:30–21:30；週二公休；週五至週六 17:30–22:30；週日 17:30–20:30。已透過 Reserve with Google 確認 12/28（週一）18:00 全家 7 人晚餐訂位（訂位僅保留 5 分鐘，延誤請致電 (669) 249-7021）。詳情請見預訂保險箱。',
    },
    websiteUrl: 'https://www.enkajapaneseizakayasunnyvale.com/',
    phone: '(669) 249-7021',
    sourceTabs: ['t.0'],
    tags: [
      'smoke-free',
      'kid-friendly',
      'indoor',
      'reservation-required',
    ],
    vaultRefIds: ['vault-meal-enka-izakaya'],
  },
  {
    id: 'antelope-canyon-x-taadidiin-tours',
    name: {
      en: 'Antelope Canyon X by Taadidiin Tours',
      'zh-TW': 'Antelope Canyon X by Taadidiin Tours',
    },
    category: 'tour',
    region: 'page-az',
    subArea: SUB_PAGE,
    address: 'MP 308, AZ-98, Page, AZ 86040 (Plus Code: RM9R+XH Page, Arizona)',
    plusCode: 'RM9R+XH Page, Arizona',
    coordinates: { lat: 36.819938, lng: -111.308563 },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Antelope+Canyon+X+by+Taadidiin+Tours%2C+RM9R%2BXH+Page%2C+AZ+86040',
    appleMapsHazardWarning: {
      en: 'NAVIGATION HAZARD: NEVER type "MP 308 Hwy 98" into Apple Maps or in-car GPS — it misroutes drivers ~9 miles away to downtown Page or Upper/Lower Antelope Canyon (MP 299). Tap Google Maps exclusively to navigate to Plus Code "RM9R+XH Page, Arizona" (36.819938, -111.308563).',
      'zh-TW': '【重大導航警示】切勿在 Apple Maps 或車機輸入「MP 308 Hwy 98」，會被誤導至 9 英里外的 Page 市區或 Upper/Lower Antelope Canyon（MP 299）導致遲到作廢！請務必點擊本頁 Google Maps 導航按鈕，定位官方 Plus Code「RM9R+XH Page, Arizona」（36.819938, -111.308563）。',
    },
    locationAndLogisticsNote: {
      en: 'Check-in booth & gravel lot ~12 mi SE of Page off AZ-98. Restrooms at check-in only (none inside canyon); NO lockers and NO bags/purses/tripods/selfie sticks/GoPros/video allowed — lock bags and IDs in car. Canyon entry descends a 200-ft railroad-tie staircase.',
      'zh-TW': '報到亭與碎石停車場位於 Page 東南約 12 英里 AZ-98 公路旁。僅報到處設有洗手間（峽谷內無廁所及寄物櫃）；嚴禁攜帶任何背包、皮包、腳架、自拍棒或錄影器材，證件與隨身包請鎖於車內。入谷需走 200 英尺枕木階梯。',
    },
    petPolicyNote: {
      en: 'Strictly NO pets allowed at check-in or inside the canyon.',
      'zh-TW': '嚴禁攜帶任何寵物進入報到區與峽谷。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Confirmed Sat Dec 26 · Check-In 11:20 AM', 'zh-TW': '12/26（週六）11:20 報到截止' },
    statusSummary: {
      en: 'Confirmed Sat Dec 26, 2026 at 11:40 AM AZ/MST for 2 adults (Shengfu & Wanning). Check in by 11:20 AM (strict no-show at 11:35 AM; AZ MST = UT MT in Dec). Aim to depart Red Cliffs Lodge at 8:00 AM (15-min gate/frost buffer), fuel up beforehand in St. George or Hurricane/La Verkin, and download offline Google Maps for UT-9 / US-89. Sign FareHarbor waivers before Wed Dec 23 11:40 AM MT refund cutoff (unlock BookingVault).',
      'zh-TW': '已確認 2026/12/26（週六）11:40 雙人徒步導覽（Shengfu & Wanning），須於 11:20 前報到（11:35 逾時視同放棄；12 月 Arizona 與 Utah 無時差）。建議 08:00 自飯店出發預留南口排隊與山路結霜緩衝，提前於 St. George 或 Hurricane／La Verkin 加滿油並下載 UT-9／US-89 離線 Google 地圖。請於 12/23 11:40 免費取消期限前簽署 FareHarbor 數位切結書（見保險箱）。',
    },
    websiteUrl: 'https://www.antelopecanyon-x.com/',
    phone: '(928) 660-8890',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['no-pets', 'outdoor', 'reservation-required'],
    vaultRefIds: ['vault-tour-antelope-x'],
  },
  {
    id: 'red-cliffs-lodge-zion',
    name: {
      en: 'Red Cliffs Lodge Zion, a Tribute Portfolio Hotel',
      'zh-TW': 'Red Cliffs Lodge Zion, a Tribute Portfolio Hotel',
    },
    category: 'hotel',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '792 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Red+Cliffs+Lodge+Zion%2C+a+Tribute+Portfolio+Hotel%2C+792+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: '1.3 mi south of Zion National Park South Entrance; ~3–5 min walk to Springdale Shuttle Stop 4 (Desert Pearl Inn) or Stop 5 (Bumbleberry Inn), plus walkable access to Bonrue Bakery (1 min), Deep Creek Coffee Co. (3 min), Oscar\'s Cafe (6 min) & Spotted Dog Cafe (10 min). Paid self-parking on-site.',
      'zh-TW': '距離 Zion National Park 南口僅 1.3 英里；步行約 3–5 分鐘即達免費接駁車 Springdale Shuttle Stop 4 或 Stop 5，且可步行前往 Bonrue Bakery（1 分鐘）、Deep Creek Coffee Co.（3 分鐘）、Oscar\'s Cafe（6 分鐘）與 Spotted Dog Cafe（10 分鐘）；附設付費停車場。',
    },
    petPolicyNote: {
      en: 'Dog-friendly rooms available (no pet fees attached to any family hotel reservation; contact the hotel directly if adding a pet before check-in).',
      'zh-TW':
        '提供寵物友善房型（全家所有飯店訂房皆未附帶寵物清潔費；若需攜帶寵物入住請提前聯繫飯店登記）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Confirmed Stay 3 (Dec 23–27)', 'zh-TW': '第三段住宿（12/23–27 聖誕 4 晚）' },
    statusSummary: {
      en: 'Confirmed 3 rooms for 4 nights (Wed Dec 23 – Sun Dec 27, 2026; check-in 4:00 PM MT, check-out 12:00 PM MT; free cancel until Sun Dec 20 at 11:59 PM). Room 2 upgrade confirmed Dec 18 to 1 Bedroom Suite (1 King, Sofa bed, Patio) using all 4 Nightly Upgrade Awards. Park Passes: All travelers have America the Beautiful National Park Passes (carry passes + photo ID in both cars & at Pedestrian Entrance). Unlock BookingVault for confirmation numbers, upgrade confirmation email & partner-rate ID reminder.',
      'zh-TW': '已確認 12/23（週三）至 12/27（週日）共 4 晚 3 間客房（16:00 入住、12:00 退房；免費取消期限為 12/20 週日 23:59）。第 2 間房已於 12/18 確認使用全部 4 晚套房升等券升等為 1 Bedroom Suite (1 King, Sofa bed, Patio)（單臥室露台套房）。國家公園年票：全體成員皆持有 America the Beautiful 國家公園年票（兩車自駕與行人入口皆請隨身攜帶年票＋附照片證件）。訂房代號、升等確認信與專案證件提醒請解鎖預訂保險箱。',
    },
    websiteUrl:
      'https://www.marriott.com/en-us/hotels/sguzb-red-cliffs-lodge-zion-a-tribute-portfolio-hotel/overview/',
    phone: '(435) 627-5280',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'pet-friendly', 'indoor'],
    vaultRefIds: ['vault-hotel-zion-1', 'vault-hotel-zion-2', 'vault-hotel-zion-3'],
  },
  {
    id: 'springdale-shuttle-stop-4',
    name: {
      en: 'Springdale Shuttle Stop 4 (Desert Pearl Inn / Canyon Ranch Motel)',
      'zh-TW': 'Springdale Shuttle Stop 4 (Desert Pearl Inn / Canyon Ranch Motel)',
    },
    category: 'transit',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '707 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Springdale+Shuttle+Stop+4%2C+707+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Roadside town shuttle flag-stop shelter in front of Desert Pearl Inn (~0.2 mi / 3–4 min walk north of Red Cliffs Lodge; wave to board and tell driver your return stop). Ride northbound to Stop 1 (Zion Canyon Village pedestrian gate).',
      'zh-TW': '位於 Red Cliffs Lodge Zion 往北步行約 3–4 分鐘處（Desert Pearl Inn 門前；屬招呼站，上車揮手示意、回程告知司機下車站名）。搭北上免費鎮內接駁車直達 Stop 1 園區行人入口。',
    },
    petPolicyNote: {
      en: 'NO pets allowed on Springdale or Zion Canyon shuttles (service animals only).',
      'zh-TW': '接駁車嚴禁攜帶寵物搭乘（僅限服務犬）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Resumes Sat Dec 26 (Free)', 'zh-TW': '12/26（週六）起恢復免費行駛' },
    statusSummary: {
      en: '2026–27 Holiday Shuttle Schedule: paused through Dec 25, then resumes Sat Dec 26 – Sat Jan 2 (~8:00 AM–6:00 PM every 10–15 min, free, no ticket needed). Primary starting point (alongside Stop 5 Bumbleberry Inn) for the 5-person Dec 26 car-free shuttle day.',
      'zh-TW': '2026–27 年末連假接駁車時刻：12/25 前停駛，【12/26（週六）至 1/2】恢復免費行駛（約 08:00–18:00，每 10–15 分鐘一班，免購票預約），與南側 Stop 5 (Bumbleberry Inn) 同為 12/26 五人免開車遊園起點站。',
    },
    websiteUrl: 'https://www.nps.gov/zion/planyourvisit/zion-canyon-shuttle-system.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['no-pets', 'free-admission'],
  },
  {
    id: 'springdale-shuttle-stop-5',
    name: {
      en: 'Springdale Shuttle Stop 5 (Bumbleberry Inn)',
      'zh-TW': 'Springdale Shuttle Stop 5 (Bumbleberry Inn)',
    },
    category: 'transit',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '897 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bumbleberry+Inn+897+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: 'Roadside Springdale Line flag-stop in front of Bumbleberry Inn (~3–5 min walk south of Red Cliffs Lodge Zion near Bonrue Bakery, Deep Creek Coffee Co., Oscar\'s Cafe & MeMe\'s Café). Wave to board and tell driver your return stop.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 往南步行約 3–5 分鐘處（Bumbleberry Inn 門前，緊鄰 Bonrue Bakery、Deep Creek Coffee Co.、Oscar\'s Cafe 與 MeMe\'s Café）。屬招呼站，上車揮手示意、回程告知司機下車站名。',
    },
    petPolicyNote: {
      en: 'NO pets allowed on Springdale or Zion Canyon shuttles (service animals only).',
      'zh-TW': '接駁車嚴禁攜帶寵物搭乘（僅限服務犬）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Resumes Sat Dec 26 (Free Flag-Stop)', 'zh-TW': '12/26（週六）起恢復免費招呼站' },
    statusSummary: {
      en: 'Resumes Sat Dec 26 – Sat Jan 2 (8:00 AM–6:00 PM, free). Alternate walkable boarding/return flag-stop ~3–5 min south of Red Cliffs Lodge when pairing the Sat Dec 26 shuttle day with downtown Springdale bakeries or cafés.',
      'zh-TW': '【12/26（週六）至 1/2】恢復免費行駛（08:00–18:00）。位於飯店南側步行約 3–5 分鐘處，若 12/26 早晨先至鎮上烘焙咖啡館買早餐，可直接由此招呼站搭免費接駁車前往園區南口。',
    },
    websiteUrl: 'https://www.nps.gov/zion/planyourvisit/zion-canyon-shuttle-system.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['no-pets', 'free-admission'],
  },
  {
    id: 'zion-visitor-center-shuttle-hub',
    name: {
      en: 'Zion Visitor Center Shuttle Hub (Stop 1)',
      'zh-TW': 'Zion Visitor Center Shuttle Hub (Stop 1)',
    },
    category: 'transit',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: '1 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Visitor+Center+Shuttle+Stop%2C+1+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Inside Zion NP South Pedestrian Entrance (walk across Virgin River bridge from Springdale Stop 1 and show America the Beautiful / park pass).',
      'zh-TW': '位於 Zion National Park 南口行人驗票閘門內（自 Springdale Stop 1 跨越 Virgin River 行人橋出示國家公園年票入園）。',
    },
    petPolicyNote: {
      en: 'NO pets allowed on Zion Canyon shuttles.',
      'zh-TW': '園區接駁車禁止攜帶寵物上車。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Shuttle-Only Dec 26 – Jan 2', 'zh-TW': '12/26 起峽谷全面改搭接駁車' },
    statusSummary: {
      en: 'Holiday Canyon Shuttle (Sat Dec 26 – Sat Jan 2): first bus up canyon 8:00 AM (every 5–10 min), last bus up canyon 4:30 PM, strict last bus down from Stop 9 at 5:45 PM. Private vehicles may drive Scenic Drive Dec 23–25 only.',
      'zh-TW': '12/23–25 可自行開車進入 Zion Canyon Scenic Drive；【12/26（週六）至 1/2】全面實施免費接駁車管制：首班上山 08:00（每 5–10 分鐘一班）、末班上山 16:30、Stop 9 末班下山 17:45。',
    },
    websiteUrl: 'https://www.nps.gov/zion/planyourvisit/zion-canyon-shuttle-system.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0'],
    tags: ['no-pets', 'free-admission'],
  },
  {
    id: 'zion-lodge-shuttle-stop-5',
    name: {
      en: 'Zion Lodge Shuttle Stop (Stop 5)',
      'zh-TW': 'Zion Lodge Shuttle Stop (Stop 5)',
    },
    category: 'transit',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: '1 Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+National+Park+Lodge%2C+1+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Directly in front of Zion National Park Lodge lawn, Red Rock Grill, restrooms, water refill station, and the reopened pedestrian footbridge to Lower Emerald Pool.',
      'zh-TW': '正對 Zion National Park Lodge 大草坪、Red Rock Grill 餐廳、洗手間、飲水補給站，以及重新開放通往 Lower Emerald Pool 的行人吊橋。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Active Sat Dec 26 – Jan 2 on Holiday Zion Canyon Line (8:00 AM–5:45 PM); reachable by private car Dec 23–25.',
      'zh-TW': '12/23–25 可自駕停靠山莊停車場；12/26–1/2 為峽谷接駁車 Stop 5（08:00–17:45），為 12/26 午間用餐與步道樞紐站。',
    },
    websiteUrl: 'https://www.nps.gov/zion/planyourvisit/zion-canyon-shuttle-system.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0'],
    tags: ['no-pets', 'free-admission'],
  },
  {
    id: 'grotto-shuttle-stop-6',
    name: {
      en: 'Grotto Shuttle Stop (Stop 6)',
      'zh-TW': 'Grotto Shuttle Stop (Stop 6)',
    },
    category: 'transit',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: 'The Grotto, Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Grotto%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Zion Canyon Line Stop 6 (~0.5 mi north of Zion Lodge; linked by 0.6-mi Grotto Trail) serving Grotto Picnic Area, restrooms, and water refill station.',
      'zh-TW': '位於 Zion Lodge 北側約 0.5 英里處（可經 0.6 英里 Grotto Trail 連通），緊鄰 Grotto Picnic Area、洗手間與飲水站。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Active Sat Dec 26 – Jan 2 on Holiday Zion Canyon Line; reachable by private car Dec 23–25.',
      'zh-TW': '12/23–25 可自駕抵達；12/26–1/2 由峽谷免費接駁車 Stop 6 停靠。',
    },
    websiteUrl: 'https://www.nps.gov/places/the-grotto-zion.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0'],
    tags: ['no-pets', 'free-admission'],
  },
  {
    id: 'temple-of-sinawava-shuttle-stop-9',
    name: {
      en: 'Temple of Sinawava Shuttle Stop (Stop 9)',
      'zh-TW': 'Temple of Sinawava Shuttle Stop (Stop 9)',
    },
    category: 'transit',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: 'Temple of Sinawava, Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Temple+of+Sinawava%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'End-of-the-line turnaround (Stop 9) ~8 mi up Zion Canyon Scenic Drive; seasonal restrooms, water refill, and direct access onto The Riverside Walk.',
      'zh-TW': 'Zion Canyon Scenic Drive 最深處約 8 英里終點迴轉站（Stop 9），設有洗手間並直通 The Riverside Walk 起點。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Last Bus Out: 5:45 PM Sharp', 'zh-TW': '末班下山接駁車：17:45 準時發車' },
    statusSummary: {
      en: 'CRITICAL CUTOFF on shuttle days (Dec 26 – Jan 2): the final shuttle bus departing Temple of Sinawava leaves at 5:45 PM sharp (missing it requires an 8-mile walk out in the dark). Reachable by private car Dec 23–25 (small lot fills early).',
      'zh-TW': '【重要末班接駁車提醒】12/26–1/2 接駁車期間，由 Temple of Sinawava 下山的最後一班接駁車於 17:45 準時駛離（錯過須在入夜寒風中步行 8 英里出谷）；12/23–25 可自駕前往但車位有限建議提早出發。',
    },
    websiteUrl: 'https://www.nps.gov/places/temple-of-sinawava.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['no-pets', 'free-admission'],
  },
  {
    id: 'zion-visitor-center-junior-ranger',
    name: {
      en: 'Zion Canyon Visitor Center & Junior Ranger',
      'zh-TW': 'Zion Canyon Visitor Center & Junior Ranger',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: '1 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Visitor+Center%2C+1+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: '1.3 mi north of Red Cliffs Lodge just inside South Entrance; main parking lot fills by ~9:00 AM even in winter. Heated restrooms, 3D relief map, bookstore, and ranger desk.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 往北 1.3 英里南口內（冬季停車場約 09:00 即滿）。設有暖氣洗手間、立體峽谷地形模型、書店與國家公園解說員服務台。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Closed Christmas Day (Dec 25)', 'zh-TW': '12/25 聖誕節當日休館' },
    statusSummary: {
      en: 'Winter hours 8:00 AM – 5:00 PM daily, EXCEPT typically CLOSED on Christmas Day (Fri Dec 25) — pick up free Junior Ranger booklets and complete badge swear-ins for Enyu (6) & PJ (4) on Thu Dec 24 or Sat Dec 26. (Nature Center, Human History Museum & Watchman Trail are closed for winter/repairs.)',
      'zh-TW': '冬季每日 08:00–17:00 開放，但【12/25（週五）聖誕節當日休館】——請務必於 12/24（週四）或 12/26（週六）帶 Enyu（6 歲）與 PJ（4 歲）領取免費 Junior Ranger 手冊並宣誓領取木質徽章。（Nature Center、Human History Museum 及 Watchman Trail 冬季封閉。）',
    },
    websiteUrl: 'https://www.nps.gov/zion/learn/kidsyouth/index.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'no-pets', 'indoor'],
  },
  {
    id: 'riverside-walk-temple-of-sinawava',
    name: {
      en: 'The Riverside Walk (Temple of Sinawava)',
      'zh-TW': 'The Riverside Walk (Temple of Sinawava)',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: 'Riverside Walk Trailhead, Temple of Sinawava, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Riverside+Walk+Trailhead%2C+Temple+of+Sinawava%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Starts at Shuttle Stop 9 (Temple of Sinawava). 2.2-mi RT paved path along the Virgin River beneath 1,000-ft canyon walls (watch for shaded winter ice or sand patches).',
      'zh-TW': '起點位於 Stop 9（Temple of Sinawava），來回 2.2 英里柏油步道，沿 Virgin River 仰望千呎赤壁峽谷（冬季背陰處偶有薄冰或積沙請留意腳步）。',
    },
    petPolicyNote: {
      en: 'NO pets allowed on The Riverside Walk.',
      'zh-TW': '本步道禁止攜帶寵物進入。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open 24/7 year-round (drive-in access Dec 23–25; shuttle-only starting Sat Dec 26). Kids can spot mule deer and wild turkeys along shallow riverbanks.',
      'zh-TW': '全年全天候開放（12/23–25 可自駕前往；12/26 起須搭園區接駁車）。沿途常可見野生鹿群與火雞，適合孩童在淺水岸邊觀察自然。',
    },
    websiteUrl: 'https://www.nps.gov/zion/planyourvisit/zion-canyon-trail-descriptions.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'no-pets', 'outdoor'],
  },
  {
    id: 'lower-emerald-pool-trailhead',
    name: {
      en: 'Lower Emerald Pool Trailhead',
      'zh-TW': 'Lower Emerald Pool Trailhead',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: 'Emerald Pools Trailhead, 1 Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Emerald+Pools+Trailhead%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'BRIDGE REOPENED: The Zion Lodge Virgin River pedestrian footbridge reopened June 10, 2025 — cross directly from Shuttle Stop 5 (1.2 mi RT, 131 ft gain; no Stop 6 Kayenta detour needed). Rough concrete with up to 25.3% steep grade & narrow 30-in section; watch for winter ice under the waterfall alcove.',
      'zh-TW': '【行人橋已重新開放】Zion Lodge 跨越 Virgin River 的行人吊橋已於 2025/6/10 重建重新開放，可由 Stop 5 直接過橋右轉進入（來回 1.2 英里、爬升 131 英尺，免繞道 Stop 6）。步道局部坡度達 25.3% 且最窄處僅 30 英吋，12 月瀑布岩壁下方易結薄冰請穿防滑鞋。',
    },
    petPolicyNote: {
      en: 'NO pets allowed on Emerald Pools trails.',
      'zh-TW': 'Emerald Pools 步道禁止攜帶寵物。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Stop 5 Bridge Reopened · Steep/Icy', 'zh-TW': 'Stop 5 行人橋已開放 · 留意結冰坡道' },
    statusSummary: {
      en: 'Open year-round with direct Stop 5 Zion Lodge bridge access restored. Optional midday hike after lunch at Zion Lodge on Sat Dec 26.',
      'zh-TW': '全年開放，Stop 5 行人橋已恢復直通，可作為 12/26 Zion Lodge 午餐後的彈性選走步道。',
    },
    websiteUrl: 'https://www.nps.gov/thingstodo/hike-lower-emerald-pool-trail.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0'],
    tags: ['no-pets', 'outdoor'],
  },
  {
    id: 'parus-trail-south-entrance',
    name: {
      en: "Pa'rus Trail (South Entrance)",
      'zh-TW': "Pa'rus Trail (South Entrance)",
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: "Pa'rus Trailhead, 1 Zion Park Blvd, Springdale, UT 84767",
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Pa%27rus+Trail%2C+1+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Starts just north of Zion Canyon Visitor Center across the South Campground bridge (1.75 mi one-way / 3.5 mi RT to Canyon Junction). Wide sunny paved multi-use trail; no shuttle needed.',
      'zh-TW': '起點緊鄰 Zion Canyon Visitor Center 北側營地橋畔（單程 1.75 英里／來回 3.5 英里至 Canyon Junction），寬敞向陽的柏油步道，免搭接駁車即可隨時前往。',
    },
    petPolicyNote: {
      en: 'ONLY trail in Zion National Park open to leashed pets!',
      'zh-TW': '【Zion National Park 唯一寵物友善步道】可繫繩攜帶寵物同行散步！',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Sunny Paved Trail', 'zh-TW': '向陽柏油步道' },
    statusSummary: {
      en: 'Open 24/7 year-round including Christmas Day and shuttle days, with open views of The Watchman and Virgin River bridges.',
      'zh-TW': '全年全天候開放（聖誕節與接駁車管制日皆可步行進入），沿途飽覽 The Watchman 赤色岩峰與 Virgin River 溪流橋景。',
    },
    websiteUrl: 'https://www.nps.gov/thingstodo/walk-or-bike-the-parus-trail.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'pet-friendly', 'outdoor'],
  },
  {
    id: 'grotto-picnic-area',
    name: {
      en: 'Grotto Picnic Area',
      'zh-TW': 'Grotto Picnic Area',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: 'The Grotto, Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Grotto+Picnic+Area%2C+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'At Shuttle Stop 6 (~4.5 mi north of Visitor Center); meadow under red cliffs with picnic tables, restrooms, and water refill station (shaded and cooler in December than sunny Springdale Town Park).',
      'zh-TW': '位於峽谷 Stop 6 赤色峭壁下的草地，設有野餐桌、洗手間與飲水機（12 月正午受峽谷岩壁遮蔭較涼，若想曬冬陽野餐更推薦 Springdale Town Park）。',
    },
    petPolicyNote: {
      en: 'NO pets on surrounding canyon trails or shuttles.',
      'zh-TW': '周邊峽谷步道與接駁車均禁止攜帶寵物。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open year-round (drive-in Dec 23–25; Shuttle Stop 6 Dec 26–Jan 2).',
      'zh-TW': '全年開放（12/23–25 可開車停靠；12/26–1/2 搭接駁車於 Stop 6 下車）。',
    },
    websiteUrl: 'https://www.nps.gov/places/the-grotto-zion.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.0'],
    tags: ['kid-friendly', 'no-pets', 'outdoor'],
  },
  {
    id: 'springdale-town-park',
    name: {
      en: 'Springdale Town Park',
      'zh-TW': 'Springdale Town Park',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '126 Lion Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Springdale+Town+Park%2C+126+Lion+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Just off Zion Park Blvd (~0.5 mi south of Red Cliffs Lodge) in sunny open valley; free parking, gazebo picnic tables, first-come charcoal BBQ grills, heated public restrooms & kids playground.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 南方約 0.5 英里處，開闊山谷日照溫暖，附免費停車、涼亭野餐桌、免預約炭烤爐、暖氣公廁與兒童遊戲場。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open daily year-round (no reservation required for individual tables/grills). Planned optional Christmas Eve BBQ lunch spot (Thu Dec 24, 11:30 AM–1:30 PM).',
      'zh-TW': '全年每日免費開放。規劃為 12/24（週四）平安夜午間 11:30–13:30 戶外彈性烤肉野餐首選地點（比峽谷內 Grotto Picnic Area 更溫暖向陽）。',
    },
    websiteUrl: 'https://www.springdale.utah.gov/facilities/facility/details/Town-Park-1',
    phone: '(435) 772-3434',
    sourceTabs: ['t.0'],
    tags: ['kid-friendly', 'outdoor', 'free-admission'],
  },
  {
    id: 'grafton-ghost-town',
    name: {
      en: 'Grafton Ghost Town',
      'zh-TW': 'Grafton Ghost Town',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ROCKVILLE,
    address: 'Grafton Rd, Rockville, UT 84763',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Grafton+Ghost+Town%2C+Grafton+Rd%2C+Rockville%2C+UT+84763',
    locationAndLogisticsNote: {
      en: '7.1 mi SW (~18 min drive via UT-9 W to Rockville, across 1924 bridge + 2.5 mi graded clay/gravel road — fine for SUV when dry, avoid after heavy rain/snow). Historic grounds; NO restrooms on-site (use Rockville/hotel first).',
      'zh-TW': '距飯店西南 7.1 英里（經 Rockville 車程約 18 分鐘，最後 2.5 英里為碎石土路，晴天休旅車可輕鬆通行，雨雪泥濘時則不建議前往）。現場無洗手間，出發前請先於飯店如廁。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Open Free on Christmas Day', 'zh-TW': '聖誕節當日亦免費開放' },
    statusSummary: {
      en: 'Open free daily dawn to dusk year-round including Christmas Day (Fri Dec 25). Preserved 1859 pioneer settlement & 1886 adobe schoolhouse/church (Butch Cassidy filming site).',
      'zh-TW': '全年每日破曉至黃昏免費開放（12/25 聖誕節亦開放）。完整保存 1859 年拓荒木屋與 1886 年土坯教堂校舍，為經典西部片取景地，適合全家 7 人幽靜漫步。',
    },
    websiteUrl: 'https://graftonheritage.org/',
    phone: null,
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'outdoor', 'free-admission'],
  },
  {
    id: 'zion-mt-carmel-highway-checkerboard-mesa',
    name: {
      en: 'Zion–Mt. Carmel Highway Scenic Drive / Checkerboard Mesa',
      'zh-TW': 'Zion–Mt. Carmel Highway Scenic Drive / Checkerboard Mesa',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ZION_EAST,
    address: 'Checkerboard Mesa Viewpoint, UT-9, Zion National Park, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Checkerboard+Mesa%2C+Zion-Mount+Carmel+Hwy%2C+Zion+National+Park%2C+UT',
    locationAndLogisticsNote: {
      en: 'Enter South Entrance, turn east at Canyon Junction onto UT-9 switchbacks through the 1.1-mi 1930 tunnel (~30 min each way to Checkerboard Mesa paved pullout). Avis Equinox (74.9" wide) fits well under the 7\'10" tunnel limit with no escort needed; skip unfenced Canyon Overlook Trail with ages 4 & 6.',
      'zh-TW': '由南口入園於 Canyon Junction 右轉東向 UT-9 髮夾彎景觀公路，穿越 1.1 英里百年山洞直達 Checkerboard Mesa 觀景台（單程約 30 分鐘）。Chevrolet Equinox 休旅車寬度符合隧道標準免申請護送；下車即賞赤色砂岩奇景與大角羊（請避開無護欄懸崖之 Canyon Overlook Trail 以策幼童安全）。',
    },
    petPolicyNote: {
      en: 'Leashed pets may ride along in private cars and step onto paved parking pullouts (not permitted on trails).',
      'zh-TW': '寵物可隨車同行並於鋪設柏油之觀景停車區繫繩活動（不可進入越野步道）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Open to Cars Year-Round (incl. Dec 25)', 'zh-TW': '全年開放自駕通行（聖誕節首選）' },
    statusSummary: {
      en: 'Open 24/7 year-round to private vehicles even on Christmas Day and during shuttle week (barring active snowstorm plowing). Great sunny Christmas Day scenic drive.',
      'zh-TW': '全年 24 小時開放私家車通行（即使在 12/25 聖誕節遊客中心休館或接駁車管制期間皆可自駕遊覽），為聖誕節當日溫暖向陽的絕佳兜風路線。',
    },
    websiteUrl: 'https://www.nps.gov/zion/planyourvisit/the-zion-mount-carmel-tunnel.htm',
    phone: '(435) 772-3256',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly', 'pet-friendly', 'outdoor'],
  },
  {
    id: 'zion-canyon-hot-springs',
    name: {
      en: 'Zion Canyon Hot Springs',
      'zh-TW': 'Zion Canyon Hot Springs',
    },
    category: 'spa',
    region: 'zion-utah',
    subArea: SUB_LAVERKIN,
    address: '202 W 300 S, La Verkin, UT 84745',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Hot+Springs%2C+202+W+300+S%2C+La+Verkin%2C+UT+84745',
    locationAndLogisticsNote: {
      en: '20 mi west (~25 min drive via UT-9 W) of Red Cliffs Lodge in La Verkin. Free parking, RFID lockers, towels, hot showers & Little Canyon Café. Family Access (ages 3+) features 14 mineral pools + large warm freshwater family pool; Premier side is 21+ only.',
      'zh-TW': '距 Red Cliffs Lodge Zion 向西約 25 分鐘車程（La Verkin）。提供免費停車、RFID 電子置物櫃、毛巾、熱水淋浴與 Little Canyon Café；親子區（滿 3 歲以上皆可入場，適合 4 歲與 6 歲孩童）設有 14 座天然礦物溫泉池與大型溫水家庭池，另有 21 歲以上成人專屬靜謐區。',
    },
    petPolicyNote: {
      en: 'No pets allowed inside hot springs facility.',
      'zh-TW': '溫泉園區內禁止攜帶寵物。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Verify Dec 24–25 Holiday Hours', 'zh-TW': '請電洽確認聖誕連假時段' },
    statusSummary: {
      en: 'Regular hours daily 10:00 AM – 11:00 PM (call (435) 503-3575 to confirm Christmas Eve Dec 24 / Christmas Day Dec 25 session hours; passes also sold at Red Cliffs Lodge front desk).',
      'zh-TW': '常規每日 10:00–23:00 營業（12/24 平安夜與 12/25 聖誕節場次請先致電 (435) 503-3575 確認；Red Cliffs Lodge Zion 櫃檯亦可購票）。',
    },
    websiteUrl: 'https://www.zioncanyonhotsprings.com/',
    phone: '(435) 503-3575',
    vaultRefIds: ['vault-note-master-gdoc'],
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly', 'no-pets', 'outdoor'],
  },
  {
    id: 'st-george-dinosaur-discovery-site',
    name: {
      en: 'St. George Dinosaur Discovery Site at Johnson Farm',
      'zh-TW': 'St. George Dinosaur Discovery Site at Johnson Farm',
    },
    category: 'activity',
    region: 'zion-utah',
    subArea: SUB_ST_GEORGE,
    address: '2180 E Riverside Dr, St. George, UT 84790',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=St.+George+Dinosaur+Discovery+Site+at+Johnson+Farm%2C+2180+E+Riverside+Dr%2C+St.+George%2C+UT+84790',
    locationAndLogisticsNote: {
      en: '44 mi west (~50–55 min via UT-9 W & I-15 Exit 10) right on the Las Vegas <-> Zion corridor across from Smith\'s Marketplace. 100% indoor heated museum over real Early Jurassic fossilized footprints with free parking.',
      'zh-TW': "位於 Las Vegas 往返 Zion National Park 必經的 I-15 公路 Exit 10 旁（Smith's Marketplace 對面，距 Springdale 約 50 分鐘車程）。100% 室內暖氣博物館，直接建於侏羅紀真實恐龍腳印化石層上方，附免費停車場。",
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Closed Dec 25 & Jan 1', 'zh-TW': '12/25 聖誕節及 1/1 元旦休館' },
    statusSummary: {
      en: 'Winter hours daily 10:00 AM – 5:00 PM (last entry 4:30 PM); CLOSED Christmas Day (Fri Dec 25) and New Year\'s Day (great stop on Wed Dec 23 drive up or Sun Dec 27 drive back to Vegas).',
      'zh-TW': '冬季每日 10:00–17:00 開放（最後入場 16:30）；【12/25 聖誕節與 1/1 元旦休館】，非常適合安排於 12/23（週三）北上或 12/27（週日）返回 Las Vegas 途中順遊。',
    },
    websiteUrl: 'https://utahdinosaurs.org/',
    phone: '(435) 574-3466',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'st-george-costco',
    name: {
      en: 'Costco Wholesale (St. George)',
      'zh-TW': 'Costco Wholesale (St. George)',
    },
    category: 'grocery',
    region: 'zion-utah',
    subArea: SUB_ST_GEORGE,
    address: '835 N 3050 E, St. George, UT 84790',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Costco+Wholesale%2C+835+N+3050+E%2C+St.+George%2C+UT+84790',
    locationAndLogisticsNote: {
      en: 'Warehouse #672 right off I-15 Exit 10 / Exit 13 directly on the Las Vegas -> UT-9 Zion route (fuel station opens 6:00 AM). Spacious warehouse with shopping carts for kids.',
      'zh-TW': '緊鄰 I-15 公路 Exit 10／Exit 13，正好位於 Las Vegas 前往 Zion National Park 的順路動線上（附設加油站清晨 06:00 開放），採買水果、飲水與零食最方便。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 23 · Closed Dec 25', 'zh-TW': '12/23 去程營業 · 12/25 聖誕節公休' },
    statusSummary: {
      en: 'Verified OPEN Wed Dec 23 drive day (10:00 AM – 8:30 PM); Christmas Eve Dec 24 10:00 AM – 5:00 PM; CLOSED Christmas Day Dec 25.',
      'zh-TW': '12/23（週三）北上移動日正常營業（10:00–20:30）；12/24 平安夜營業至 17:00；12/25 聖誕節公休。',
    },
    websiteUrl: 'https://www.costco.com/warehouse-locations/st-george-saint-george-ut-672.html',
    phone: '(435) 256-0003',
    sourceTabs: ['t.0'],
    tags: ['smoke-free', 'indoor'],
  },
  {
    id: 'st-george-smiths-marketplace',
    name: {
      en: "Smith's Marketplace (St. George Dinosaur Crossing)",
      'zh-TW': "Smith's Marketplace (St. George Dinosaur Crossing)",
    },
    category: 'grocery',
    region: 'zion-utah',
    subArea: SUB_ST_GEORGE,
    address: '565 S Mall Dr, St. George, UT 84790',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Smith%27s+Marketplace%2C+565+S+Mall+Dr%2C+St.+George%2C+UT+84790',
    locationAndLogisticsNote: {
      en: 'Full supermarket, deli, bakery, pharmacy & fuel center at Dinosaur Crossing right across from St. George Dinosaur Discovery Site (~5 min off I-15 Exit 8/10).',
      'zh-TW': '位於 St. George Dinosaur Discovery Site 對面（I-15 公路 Exit 8／Exit 10 約 5 分鐘），生鮮熟食、烘焙坊、藥局與加油站一應俱全，免會員卡即可採買 12/24 烤肉食材。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 23 · Closed Dec 25', 'zh-TW': '12/23 正常營業 · 12/25 聖誕節公休' },
    statusSummary: {
      en: 'Open daily 6:00 AM – 12:00 AM (OPEN Wed Dec 23 drive day; early close ~6:00 PM Christmas Eve Dec 24; CLOSED Christmas Day Dec 25).',
      'zh-TW': '常規每日 06:00–00:00 營業（12/23 去程正常營業；12/24 平安夜提早約 18:00 打烊；12/25 聖誕節公休）。',
    },
    websiteUrl:
      'https://www.smithsfoodanddrug.com/stores/grocery/ut/saint-george/dinosaur-crossing/706/00278',
    phone: '(435) 705-7410',
    sourceTabs: ['t.0'],
    tags: ['smoke-free', 'indoor'],
  },
  {
    id: 'sol-foods-supermarket',
    name: {
      en: 'Sol Foods Supermarket',
      'zh-TW': 'Sol Foods Supermarket',
    },
    category: 'grocery',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '995 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sol+Foods+Supermarket%2C+995+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'In central Springdale ~0.4 mi south (8-min walk / 2-min drive) of Red Cliffs Lodge; full grocery, fresh deli sandwiches, charcoal & trail snacks.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 往南約 0.4 英里（步行 8 分鐘／開車 2 分鐘），提供生鮮蔬果、現做三明治熟食、木炭與登山行動糧。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Regular hours daily 7:00 AM – 11:00 PM (holiday hours may shorten on Dec 24–25; handy local stop for picnic sandwiches before canyon hikes).',
      'zh-TW': '常規每日 07:00–23:00 營業（聖誕假期可能縮短時段，適合就近補給野餐三明治與熱食）。',
    },
    websiteUrl: 'https://www.solfoods.com/',
    phone: '(435) 772-3100',
    sourceTabs: ['t.0'],
    tags: ['smoke-free', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'scout-bar-and-grill',
    name: {
      en: 'Scout Bar and Grill',
      'zh-TW': 'Scout Bar and Grill',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '792 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Scout+Bar+and+Grill%2C+792+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Lobby level right inside Red Cliffs Lodge Zion; zero driving needed after the Las Vegas -> Springdale road trip or on Christmas morning, with indoor & patio seating.',
      'zh-TW': '就位於下榻的 Red Cliffs Lodge Zion 一樓大廳旁，從 Las Vegas 長途開車抵達後與聖誕節早晨皆免再開車外出，設有室內與露台座位。',
    },
    operationalStatus: 'open',
    statusBadge: {
      en: 'Booked Dec 23 Dinner & Dec 25 Breakfast',
      'zh-TW': '12/23 晚餐 & 12/25 聖誕早餐已訂位',
    },
    statusSummary: {
      en: 'Confirmed OpenTable reservations for 7 guests on Wed Dec 23 at 6:00 PM (arrival dinner; verified with front desk) AND Fri Dec 25 at 7:30 AM (Christmas Day breakfast; updated Dec 17 from 7:30 PM to 7:30 AM). Confirmed open Christmas Day; serves daily breakfast 7:00–11:00 AM & dinner (no lunch). Unlock BookingVault for confirmation numbers.',
      'zh-TW': '已確認兩筆 OpenTable 全家 7 人訂位：12/23（週三）18:00 抵達首晚晚餐（已與飯店櫃檯核實）及 12/25（週五）07:30 聖誕節早餐（12/17 由 19:30 調整至 07:30）。已確認聖誕節當日營業；每日 07:00–11:00 供應早餐及晚間供應晚餐（無午餐）。訂位代號請見預訂保險箱。',
    },
    websiteUrl: 'https://www.scoutzion.com/',
    phone: '(435) 627-5280',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
    vaultRefIds: ['vault-meal-scout', 'vault-meal-scout-dec25-breakfast'],
  },
  {
    id: 'spotted-dog-cafe',
    name: {
      en: 'Spotted Dog Cafe',
      'zh-TW': 'Spotted Dog Cafe',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '428 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Spotted+Dog+Cafe%2C+428+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: "At Flanigan's Resort & Spa (~0.5 mi / ~10-min walk north of Red Cliffs Lodge at Springdale Shuttle Stop 3, or quick 2-min drive if cold); dedicated guest parking lot off Zion Park Blvd.",
      'zh-TW': "位於 Red Cliffs Lodge Zion 往北約 0.5 英里（步行約 10 分鐘，天冷時亦可開車 2 分鐘抵達）之 Flanigan's Resort & Spa 內（Springdale Shuttle Stop 3 旁），附設專屬平面停車場。",
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Confirmed Christmas Eve · 5:30 PM', 'zh-TW': '12/24 平安夜 17:30 已訂位' },
    statusSummary: {
      en: 'Confirmed OpenTable reservation for Thu Dec 24, 2026 (Christmas Eve) at 5:30 PM for 7 guests; also confirmed open on Christmas Day Fri Dec 25 (12:00–8:00 PM). Warm contemporary American bistro in Springdale. Unlock BookingVault for reservation link.',
      'zh-TW': '已確認 12/24（週四）平安夜 17:30 全家 7 人溫馨美式餐酒館晚餐；亦已確認 12/25（週五）聖誕節當日 12:00–20:00 營業。訂位連結與詳情請解鎖預訂保險箱。',
    },
    websiteUrl: 'https://flanigans.com/dine/',
    phone: '(435) 772-3244',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
    vaultRefIds: ['vault-meal-spotted-dog'],
  },
  {
    id: 'red-rock-grill-zion-lodge',
    name: {
      en: 'Red Rock Grill (Zion National Park Lodge)',
      'zh-TW': 'Red Rock Grill (Zion National Park Lodge)',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: '1 Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Red+Rock+Grill%2C+1+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: '2nd floor above gift shop inside Zion National Park Lodge (Shuttle Stop 5). Fri Dec 25: arrive early (~5:00–5:15 PM) to secure parking for both cars in the limited Zion Lodge lot (no shuttles Dec 25; dining reservation does NOT grant vehicle gate access if Scenic Drive closes). Sat Dec 26+: shuttle access ONLY.',
      'zh-TW': '位於 Zion National Park Lodge 二樓（禮品店樓上，Stop 5）。12/25（週五）聖誕節無接駁車且山莊車位有限，請提早於約 17:00–17:15 抵達停妥兩輛車（若 Scenic Drive 滿位暫時封閉，餐廳訂位無法換取私家車通行）；12/26 起全面改搭免費接駁車。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Sole Open Winter Zion NP Restaurant', 'zh-TW': '冬季園內唯一營業餐廳 · 12/25 已訂位' },
    statusSummary: {
      en: 'Confirmed OpenTable Christmas Day dinner Fri Dec 25 at 6:00 PM (7 guests; arrive ~5:00–5:15 PM for 2-car parking; 10-min grace period — call (435) 772-7760 if delayed; open Dec 25 7:30 AM–9:00 PM). SOLE operating restaurant inside Zion NP in December (daily lunch 11:30 AM–4:00 PM; Castle Dome Café closed for winter).',
      'zh-TW': '已確認 12/25（週五）聖誕節 18:00 全家 7 人晚餐（當日 07:30–21:00 營業；請提早於約 17:00–17:15 抵達停放兩輛車；保留 10 分鐘，延誤請致電 (435) 772-7760）。因 Castle Dome Café 冬季歇業，本餐廳為 12 月園內唯一營業餐廳（每日 11:30–16:00 供應午餐，亦為 12/26 接駁車日午餐首選）。訂位代號請見保險箱。',
    },
    websiteUrl: 'https://www.zionlodge.com/dining-shopping/red-rock-grill/',
    phone: '(435) 772-7760',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
    vaultRefIds: ['vault-meal-red-rock-grill'],
  },
  {
    id: 'castle-dome-cafe-zion-lodge',
    name: {
      en: 'Castle Dome Café (Zion National Park Lodge)',
      'zh-TW': 'Castle Dome Café (Zion National Park Lodge)',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_ZION_NP,
    address: '1 Zion Canyon Scenic Dr, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Castle+Dome+Cafe%2C+1+Zion+Canyon+Scenic+Dr%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Ground-level seasonal counter-service patio snack bar adjacent to Zion National Park Lodge (Shuttle Stop 5).',
      'zh-TW': '位於 Zion National Park Lodge 一樓戶外露台旁之季節性外帶簡餐吧（Stop 5）。',
    },
    operationalStatus: 'seasonal-closed',
    statusBadge: { en: 'Closed for Winter Season', 'zh-TW': '冬季季節性歇業（請改至樓上 Red Rock Grill）' },
    statusSummary: {
      en: 'WINTER CLOSURE (verified 2026-11-28): Seasonally closed during winter months (operates spring–fall only). On Sat Dec 26, dine upstairs at Red Rock Grill inside Zion Lodge or pack picnic lunches instead.',
      'zh-TW': '【冬季歇業提醒】（2026-11-28 查證確認）僅於春秋季營業，12 月冬季期間暫停開放。12/26（週六）五人接駁車遊園午餐請改至山莊二樓 Red Rock Grill 內用或自備野餐輕食。',
    },
    websiteUrl: 'https://www.zionlodge.com/dining-shopping/dining-shopping-overview/',
    phone: '(435) 772-7700',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['outdoor'],
  },
  {
    id: 'oscars-cafe',
    name: {
      en: "Oscar's Cafe",
      'zh-TW': "Oscar's Cafe",
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '948 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Oscar%27s+Cafe%2C+948+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: '0.3 mi south (~3–6 min walk) from Red Cliffs Lodge Zion — walk from hotel to skip paid town street parking; indoor dining room & covered heated canyon-view patio.',
      'zh-TW': '由 Red Cliffs Lodge Zion 向南步行約 3–6 分鐘（0.3 英里），從飯店散步前往可免找路邊付費車位；設室內座位與暖氣遮棚峽谷景觀露台。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Planned Walk-In Sat Dec 26 · ~6 PM', 'zh-TW': '12/26（週六）18:00 團聚現場候位首選' },
    statusSummary: {
      en: 'Open daily 8:00 AM – 8:00 PM year-round (walk-in only; takeout via (435) 772-3232) for hearty breakfast pancakes/omelets, lunch, and our primary reunited 7-person dinner on Sat Dec 26 around 6:00 PM.',
      'zh-TW': '全年每日 08:00–20:00 營業（免訂位現場入座；亦提供電話外帶 (435) 772-3232），供應豐盛美式早餐鬆餅歐姆蛋、午餐，並規劃為 12/26（週六）傍晚 18:00 全家 7 人步行團聚晚餐首選。',
    },
    websiteUrl: 'https://www.oscarscafe.com/',
    phone: '(435) 772-3232',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'wild-thyme-bistro',
    name: {
      en: 'Wild Thyme Bistro at Trees Ranch',
      'zh-TW': 'Wild Thyme Bistro at Trees Ranch',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '2501 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Wild+Thyme+Bistro+at+Trees+Ranch%2C+2501+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'South entrance of Springdale (~2.6 mi / 5-min drive south of Red Cliffs Lodge) with spacious on-site surface lot.',
      'zh-TW': '位於 Springdale 南端（距 Red Cliffs Lodge Zion 車程約 5 分鐘），附設寬敞平面停車場。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open daily 11:00 AM – 8:00 PM in winter with convenient online waitlist; top Sat Dec 26 dinner backup.',
      'zh-TW': '冬季每日 11:00–20:00 營業，支援官網線上抽號碼牌候位，為 12/26（週六）晚餐優質備選餐廳。',
    },
    websiteUrl: 'https://wildthymespringdale.com/',
    phone: '(435) 772-9311',
    sourceTabs: ['t.0'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'zion-canyon-brew-pub',
    name: {
      en: 'Zion Canyon Brew Pub',
      'zh-TW': 'Zion Canyon Brew Pub',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '95 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zion+Canyon+Brew+Pub%2C+95+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Immediately outside Zion NP South Pedestrian Entrance at Springdale Shuttle Stop 1; family dining room section welcomes children of all ages.',
      'zh-TW': '緊鄰 Zion National Park 南口行人閘門外（Springdale Shuttle Stop 1 旁），家庭餐廳區歡迎各年齡層孩童用餐。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open daily 11:30 AM – 9:00 PM; convenient post-shuttle Sat Dec 26 dinner backup.',
      'zh-TW': '每日 11:30–21:00 營業，下園區接駁車出站即達，為 12/26（週六）晚餐便利備選。',
    },
    websiteUrl: 'https://zionbrewery.com/',
    phone: '(435) 772-0336',
    sourceTabs: ['t.0'],
    tags: ['kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'whiptail-grill',
    name: {
      en: 'Whiptail Grill',
      'zh-TW': 'Whiptail Grill',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '445 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Whiptail+Grill%2C+445+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: "Converted vintage service station across from Flanigan's Resort (~0.6 mi north of Red Cliffs Lodge at Shuttle Stop 3).",
      'zh-TW': "由復古加油站改建的特色餐廳，位於 Flanigan's Resort 對面（距 Red Cliffs Lodge Zion 向北約 0.6 英里，Springdale Shuttle Stop 3）。",
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Closed Mon–Tue · Open Sat Dec 26', 'zh-TW': '週一二公休 · 12/26（週六）營業' },
    statusSummary: {
      en: 'Winter schedule: closed Mon & Tue, open Wed–Sun 12:00 PM – 8:00 PM (open Sat Dec 26; call ahead to confirm winter holiday hours).',
      'zh-TW': '冬季每週一、二公休，週三至週日 12:00–20:00 營業（12/26 週六有營業，出發前可先致電確認連假時段）。',
    },
    websiteUrl: 'https://whiptailgrillzion.com/',
    phone: '(435) 772-0283',
    sourceTabs: ['t.0'],
    tags: ['kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'camp-outpost',
    name: {
      en: 'Camp Outpost Co.',
      'zh-TW': 'Camp Outpost Co.',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '709 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Camp+Outpost%2C+709+Zion+Park+Blvd%2C+Springdale%2C+UT+84767',
    locationAndLogisticsNote: {
      en: 'Adjacent to Desert Pearl Inn & Springdale Shuttle Stop 4 (~3-min walk north of Red Cliffs Lodge); cashless venue.',
      'zh-TW': '緊鄰 Red Cliffs Lodge Zion 北側步行 3 分鐘處（Springdale Shuttle Stop 4 旁），無現金支付餐廳。',
    },
    petPolicyNote: {
      en: 'Dog-friendly outdoor patio.',
      'zh-TW': '戶外露台座位為寵物友善空間。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open daily ~7:00 AM – 8:00 PM for breakfast, wood-fired rotisserie chicken, and burgers; close-by Sat Dec 26 backup.',
      'zh-TW': '每日約 07:00–20:00 供應早餐、柴火烤雞與美式漢堡，距飯店步行僅 3 分鐘，為 12/26 晚餐或平日早午餐好選擇。',
    },
    websiteUrl: 'https://www.zion.eatatcamp.com/',
    phone: '(435) 703-2269',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'pet-friendly', 'walk-in-friendly'],
  },
  {
    id: 'bonrue-bakery',
    name: {
      en: 'Bonrue Bakery',
      'zh-TW': 'Bonrue Bakery',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '828 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bonrue+Bakery+828+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: 'Just 1-min walk south of Red Cliffs Lodge Zion (828 Zion Park Blvd); artisan bakery counter with grab-and-go pastries, croissants & trail sandwiches.',
      'zh-TW': '由 Red Cliffs Lodge Zion 向南步行僅 1 分鐘即達（828 Zion Park Blvd），職人烘焙坊，方便外帶手工可頌與峽谷野餐三明治。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: '1-Min Walk · Closed Fri Dec 25', 'zh-TW': '步行 1 分鐘 · 12/25 聖誕節公休' },
    statusSummary: {
      en: 'Open daily 7:00 AM – 3:00 PM for artisan pastries, fresh bread & sandwiches — CLOSED Christmas Day (Fri Dec 25), making it a top walkable breakfast & canyon picnic pick on Thu Dec 24, Sat Dec 26 & Sun Dec 27.',
      'zh-TW': '常規每日 07:00–15:00 供應現烤歐式麵包、可頌與三明治；【12/25（週五）聖誕節當日公休】，非常適合於 12/24、12/26 與 12/27 早晨步行外帶早餐或野餐輕食。',
    },
    websiteUrl: 'https://locations.bonruebakery.com/ut/springdale/3/',
    phone: '(435) 233-6661',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'deep-creek-coffee-co',
    name: {
      en: 'Deep Creek Coffee Co.',
      'zh-TW': 'Deep Creek Coffee Co.',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '932 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Deep+Creek+Coffee+Company+932+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: '3-min walk south of Red Cliffs Lodge Zion (932 Zion Park Blvd); café counter, espresso bar & outdoor canyon-view seating.',
      'zh-TW': '由 Red Cliffs Lodge Zion 向南步行約 3 分鐘（932 Zion Park Blvd），一樓精品咖啡館與峽谷景觀戶外座位。',
    },
    operationalStatus: 'open',
    statusBadge: { en: '3-Min Walk · Opens 6:00 AM', 'zh-TW': '步行 3 分鐘 · 清晨 06:00 營業' },
    statusSummary: {
      en: 'Open daily 6:00 AM – 2:00 PM for house-roasted espresso, smoothies, breakfast burritos & grab-and-go trail bites (confirm Christmas Day Dec 25 hours locally on Dec 23/24).',
      'zh-TW': '每日 06:00–14:00 營業，供應自家烘焙義式咖啡、果昔、早餐捲餅與外帶輕食，適合早起出發前快速補給（12/25 聖誕節時段可於 12/23–24 就近確認）。',
    },
    websiteUrl: 'https://www.deepcreekcoffee.com/',
    phone: '(435) 669-8849',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'memes-cafe',
    name: {
      en: "MeMe's Café",
      'zh-TW': "MeMe's Café",
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '975 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=MeMe%27s+Cafe+975+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: '6-min walk south of Red Cliffs Lodge Zion near Springdale Shuttle Stop 5; walk-in counter ordering with indoor dining, covered patio, high chairs & kids menu.',
      'zh-TW': '由 Red Cliffs Lodge Zion 向南步行約 6 分鐘（鄰近 Springdale Shuttle Stop 5），採櫃檯點餐入座，設室內區、遮棚露台、兒童餐椅與兒童菜單。',
    },
    operationalStatus: 'open',
    statusBadge: { en: '6-Min Walk · Crepes & All-Day Café', 'zh-TW': '步行 6 分鐘 · 甜鹹可麗餅早午晚餐' },
    statusSummary: {
      en: 'Open daily 8:00 AM – 8:00 PM (walk-in only) for sweet & savory crepes, omelets, burgers & salads — kids love the sweet crepes (confirm Christmas Day Dec 25 hours locally on Dec 23/24).',
      'zh-TW': '每日 08:00–20:00 營業（免預約現場入座），主打深受孩童喜愛的甜鹹法式可麗餅、歐姆蛋、漢堡與沙拉（12/25 聖誕節時段建議於 12/23–24 確認）。',
    },
    websiteUrl: 'https://memescafezion.com/',
    phone: '(435) 772-0114',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'the-park-house',
    name: {
      en: 'The Park House',
      'zh-TW': 'The Park House',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '1880 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Park+House+1880+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: '~1.3 mi / 4-min drive south of Red Cliffs Lodge Zion with free on-site parking lot, indoor dining room & canyon-view patio.',
      'zh-TW': '距 Red Cliffs Lodge Zion 向南車程約 4 分鐘（1.3 英里），附設免費平面停車場、室內餐廳與峽谷景觀露台。',
    },
    operationalStatus: 'open',
    statusBadge: { en: '4-Min Drive · Breakfast & Lunch (8 AM–2 PM)', 'zh-TW': '車程 4 分鐘 · 美式早午餐 (08:00–14:00)' },
    statusSummary: {
      en: 'Open daily 8:00 AM – 2:00 PM for classic sit-down homemade breakfasts, omelets, breakfast tacos & burgers (confirm Christmas Day Dec 25 hours locally on Dec 23/24).',
      'zh-TW': '每日 08:00–14:00 營業，提供經典美式內用早餐、歐姆蛋、早餐塔可與手作漢堡（12/25 聖誕節時段建議提前確認）。',
    },
    websiteUrl: 'https://parkhousecafezion.com/',
    phone: '(435) 772-0100',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'bit-and-spur',
    name: {
      en: 'Bit & Spur Restaurant & Saloon',
      'zh-TW': 'Bit & Spur Restaurant & Saloon',
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '1212 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bit+and+Spur+Restaurant+and+Saloon+1212+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: '0.6 mi south of Red Cliffs Lodge Zion on Zion Park Blvd with on-site parking lot.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 向南約 0.6 英里處（1212 Zion Park Blvd），附設平面停車場。',
    },
    operationalStatus: 'seasonal-closed',
    statusBadge: { en: 'Closed Dec 15–27 (Winter Break)', 'zh-TW': '12/15–27 冬季休店（入住期間不營業）' },
    statusSummary: {
      en: 'WINTER BREAK CLOSURE: Closed Dec 15 – Dec 27, 2026 across the family\'s entire Dec 23–27 Zion stay — choose Oscar\'s Cafe, Wild Thyme Bistro, Zion Canyon Brew Pub, or Spotted Dog Cafe instead.',
      'zh-TW': '【冬季休店提醒】2026/12/15 至 12/27 期間暫停營業，涵蓋全家 12/23–27 停留時段——請改選擇 Oscar\'s Cafe、Wild Thyme Bistro、Zion Canyon Brew Pub 或 Spotted Dog Cafe。',
    },
    websiteUrl: 'https://www.bitandspur.com/',
    phone: '(435) 772-3498',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'kings-landing-bistro',
    name: {
      en: "King's Landing Bistro",
      'zh-TW': "King's Landing Bistro",
    },
    category: 'dining',
    region: 'zion-utah',
    subArea: SUB_SPRINGDALE,
    address: '1515 Zion Park Blvd, Springdale, UT 84767',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=King%27s+Landing+Bistro+1515+Zion+Park+Blvd+Springdale+UT+84767',
    locationAndLogisticsNote: {
      en: 'At Driftwood Lodge (~1.0 mi south of Red Cliffs Lodge Zion) with on-site parking.',
      'zh-TW': '位於 Red Cliffs Lodge Zion 向南約 1 英里之 Driftwood Lodge 內（1515 Zion Park Blvd）。',
    },
    operationalStatus: 'seasonal-closed',
    statusBadge: { en: 'Closed for Winter (Dec–Feb)', 'zh-TW': '12 月至 2 月冬季季節性歇業' },
    statusSummary: {
      en: 'SEASONAL WINTER CLOSURE: Closed Dec 1 through early March (Dec–Feb winter off-season) — unavailable during the family\'s December trip.',
      'zh-TW': '【冬季季節性歇業】每年 12 月初至隔年 3 月初冬季休店，本趟 12 月行程期間不開放，請勿排入晚餐備選。',
    },
    websiteUrl: 'https://www.driftwoodzion.com/kings-landing-bistro/',
    phone: '(435) 772-7422',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'indoor'],
  },
  {
    id: 'the-lodge-at-sonoma-resort',
    name: {
      en: 'The Lodge at Sonoma Resort, Autograph Collection',
      'zh-TW': 'The Lodge at Sonoma Resort, Autograph Collection',
    },
    category: 'hotel',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '1325 Broadway, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Lodge+at+Sonoma+Resort%2C+Autograph+Collection%2C+1325+Broadway%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: "1.0 mi south of Historic Sonoma Plaza on Broadway (CA-12). Ground-floor Cottage Jr Suites with patios & fireplaces plus Lodge room; free self-parking (paid valet with EV charging); on-site Benicia's Kitchen open daily 7:00 AM – 8:00 PM.",
      'zh-TW': "位於 Historic Sonoma Plaza 以南 1 英里（Broadway / CA-12），包含一樓庭園壁爐小木屋套房與主樓客房；提供免費自助停車（另設付費代客停車含電動車充電），館內 Benicia's Kitchen 每日 07:00–20:00 供應早餐咖啡。",
    },
    petPolicyNote: {
      en: 'Dog-friendly resort property (no pet fee attached to the three booked rooms; contact hotel directly if adding a pet prior to check-in).',
      'zh-TW': '寵物友善渡假飯店（目前三筆訂房皆未加註寵物清潔費；若需攜帶寵物入住請提前聯繫飯店登記）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Confirmed Stay 4 (Dec 30 – Jan 1)', 'zh-TW': '第六段跨年住宿（12/30–1/1 共 2 晚）' },
    statusSummary: {
      en: 'Confirmed 3 rooms for 2 New Year\'s Eve nights (Wed Dec 30, 2026 – Fri Jan 1, 2027; check-in 4:00 PM, check-out 11:00 AM; free cancellation deadline Fri Dec 25 at 11:59 PM). Unlock BookingVault for confirmation numbers and rate-eligibility ID reminder.',
      'zh-TW': '已確認 2026/12/30（週三）至 2027/1/1（週五）跨年 2 晚共 3 間客房（16:00 入住、11:00 退房；免費取消期限為 12/25 週五 23:59）。訂房代號、房價明細與入住專案證件提醒請解鎖預訂保險箱。',
    },
    websiteUrl: 'https://www.thelodgeatsonoma.com/',
    phone: '(707) 935-6600',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
    vaultRefIds: ['vault-hotel-sonoma-1', 'vault-hotel-sonoma-2', 'vault-hotel-sonoma-3'],
  },
  {
    id: 'wit-and-wisdom-sonoma',
    name: {
      en: 'Wit & Wisdom',
      'zh-TW': 'Wit & Wisdom',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '1325 Broadway, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Wit+%26+Wisdom%2C+1325+Broadway%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'Main building on-site right inside The Lodge at Sonoma Resort; indoor hearth dining room and heated outdoor patio.',
      'zh-TW': '位於下榻 The Lodge at Sonoma Resort 主樓內，免開車外出，設有溫暖壁爐餐廳與暖氣露台。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Confirmed Dec 30 · Closed Jan 1', 'zh-TW': '12/30 晚餐已訂位 · 1/1 元旦公休' },
    statusSummary: {
      en: 'Confirmed Resy dinner Wed Dec 30 at 6:00 PM (7 guests; 15-min hold; free cancel by Tue Dec 29 at 6:00 PM; Amex Resy Credit eligible). Open Dec 30 & Dec 31 NYE, but CLOSED on New Year\'s Day (Fri Jan 1) — choose Layla at MacArthur Place or Basque Boulangerie for Jan 1 brunch.',
      'zh-TW': '已確認 12/30（週三）18:00 全家 7 人晚餐（免費取消期限為 12/29 18:00；適用 Amex Resy 折抵）。12/30 與 12/31 跨年夜正常營業，但【2027/1/1（週五）元旦當日公休】——元旦早午餐請改選 Layla at MacArthur Place 或 Historic Sonoma Plaza 的 Basque Boulangerie Café。',
    },
    websiteUrl: 'https://www.witandwisdomsonoma.com/',
    phone: '(707) 931-3405',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
    vaultRefIds: ['vault-meal-wit-and-wisdom'],
  },
  {
    id: 'el-dorado-kitchen',
    name: {
      en: 'El Dorado Kitchen',
      'zh-TW': 'El Dorado Kitchen',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '405 1st St W, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=El+Dorado+Kitchen%2C+405+1st+St+W%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'Ground floor of El Dorado Hotel at NW corner of Historic Sonoma Plaza (4 min north of hotel) with free street & public plaza lot parking.',
      'zh-TW': '位於 Historic Sonoma Plaza 西北角 El Dorado Hotel 一樓（距飯店車程僅 4 分鐘），周邊享免費路邊與廣場公有停車場。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Confirmed NYE Thu Dec 31 · 5:45 PM', 'zh-TW': '12/31 跨年夜 17:45 已訂位' },
    statusSummary: {
      en: "Confirmed OpenTable New Year's Eve 4-Course Prix-Fixe dinner Thu Dec 31 at 5:45 PM for 7 guests (15-min hold; finishes comfortably before kids' bedtime; 48-hr free cancellation deadline Tue Dec 29 at 5:45 PM). Unlock BookingVault for confirmation code and menu pricing.",
      'zh-TW': '已確認 12/31（週四）跨年夜 17:45 全家 7 人四道式節慶套餐（早場時段可於孩童就寢前從容用完餐；48 小時免費取消期限為 12/29 週二 17:45）。訂位代號與套餐明細請見保險箱。',
    },
    websiteUrl: 'https://eldoradosonoma.com/el-dorado-kitchen/',
    phone: '(707) 996-3030',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
    vaultRefIds: ['vault-meal-el-dorado-kitchen'],
  },
  {
    id: 'charles-m-schulz-museum',
    name: {
      en: 'Charles M. Schulz Museum and Research Center',
      'zh-TW': 'Charles M. Schulz Museum and Research Center',
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_SANTA_ROSA,
    address: '2301 Hardies Ln, Santa Rosa, CA 95403',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Charles+M.+Schulz+Museum+and+Research+Center%2C+2301+Hardies+Ln%2C+Santa+Rosa%2C+CA+95403',
    locationAndLogisticsNote: {
      en: "~30–35 min north of Sonoma in Santa Rosa; free surface parking right out front, two indoor gallery floors, directly across Hardies Ln from Snoopy's Home Ice & Warm Puppy Café.",
      'zh-TW': "距 Sonoma 向北車程約 30–35 分鐘（Santa Rosa），館前附免費平面停車場、兩層室內展廳，正對面即是 Snoopy's Home Ice 與 The Warm Puppy Café。",
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'NYE Balloon Drops 12 PM & 3 PM · Closed Jan 1', 'zh-TW': '12/31 氣球雨 12:00 & 15:00 · 1/1 休館' },
    statusSummary: {
      en: 'Open Wed Dec 30 (11:00 AM – 5:00 PM) and special NYE Thu Dec 31 hours 10:00 AM – 4:00 PM for "Happy New Year, Charlie Brown!" featuring daytime balloon drops at 12:00 PM and 3:00 PM, Snoopy meet-and-greets & Peanuts crafts. CLOSED Tuesdays, Christmas Day, and New Year\'s Day (Fri Jan 1).',
      'zh-TW': '12/30（週三）11:00–17:00 開放；12/31（週四）跨年特別活動「Happy New Year, Charlie Brown!」開放時間為 10:00–16:00，於中午 12:00 與下午 3:00（15:00）舉辦兩場跨年氣球瀑布派對、Snoopy 見面會與 Peanuts 手作體驗！【1/1（週五）元旦當日休館】。',
    },
    websiteUrl: 'https://schulzmuseum.org/',
    phone: '(707) 579-4452',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'snoopys-home-ice',
    name: {
      en: "Snoopy's Home Ice (Redwood Empire Ice Arena)",
      'zh-TW': "Snoopy's Home Ice (Redwood Empire Ice Arena)",
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_SANTA_ROSA,
    address: '1667 W Steele Ln, Santa Rosa, CA 95403',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Snoopy%27s+Home+Ice%2C+1667+W+Steele+Ln%2C+Santa+Rosa%2C+CA+95403',
    locationAndLogisticsNote: {
      en: 'Storybook Swiss-chalet arena directly across from Charles M. Schulz Museum with Warm Puppy Café viewing tables and Snoopy\'s Gallery & Gift Shop next door; free parking.',
      'zh-TW': "位於 Charles M. Schulz Museum 正對面的童話瑞士木屋溜冰場，館內設有 The Warm Puppy Café 觀景座位，隔壁為 Snoopy's Gallery & Gift Shop，免費平面停車，可在壁爐旁喝熱可可觀賞孩童溜冰。",
    },
    operationalStatus: 'open',
    statusBadge: { en: 'NYE Public Skate 12:30–3:30 PM', 'zh-TW': '12/31 大眾溜冰場次 12:30–15:30' },
    statusSummary: {
      en: 'Verified Thu Dec 31 (NYE) public skating session runs 12:30 PM – 3:30 PM, fitting neatly between the 12:00 PM and 3:00 PM balloon drops across the street at the Schulz Museum.',
      'zh-TW': '已確認 12/31（週四）跨年大眾溜冰場次為 12:30–15:30，剛好完美銜接對面 Charles M. Schulz Museum 中午 12:00 與下午 15:00 的兩場氣球派對。',
    },
    websiteUrl: 'https://www.snoopyshomeice.com/',
    phone: '(707) 546-7147',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'warm-puppy-cafe',
    name: {
      en: 'The Warm Puppy Café',
      'zh-TW': 'The Warm Puppy Café',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SANTA_ROSA,
    address: '1667 W Steele Ln, Santa Rosa, CA 95403',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Warm+Puppy+Cafe%2C+1667+W+Steele+Ln%2C+Santa+Rosa%2C+CA+95403',
    locationAndLogisticsNote: {
      en: "Ground floor inside Snoopy's Home Ice with fireside and rink-view tables (no skate admission required to dine; Charles Schulz's reserved corner table on display).",
      'zh-TW': "位於 Snoopy's Home Ice 一樓，免購溜冰門票即可進入壁爐與冰場觀景座位區（現場保留漫畫家 Charles M. Schulz 生前專屬座位展示）。",
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open Wed & Thu from 10:30 AM (expect ~4:00 PM early close on NYE Dec 31); serves hot cocoa, soups, sandwiches & fries.',
      'zh-TW': '週三與週四 10:30 起供應熱可可、濃湯、三明治與薯條（12/31 跨年夜預計配合園區約 16:00 打烊）。',
    },
    websiteUrl: 'https://www.snoopyshomeice.com/the-warm-puppy-caf%C3%A9',
    phone: '(707) 546-7147',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'historic-sonoma-plaza',
    name: {
      en: 'Historic Sonoma Plaza',
      'zh-TW': 'Historic Sonoma Plaza',
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '453 1st St E, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sonoma+Plaza%2C+453+1st+St+E%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: '8-acre tree-lined town square 4 min north of hotel; free 3-hr perimeter street parking + free public lot behind Sonoma Barracks; paved walkways, duck pond, benches & two playgrounds.',
      'zh-TW': '距飯店往北僅 4 分鐘車程的 8 英畝綠蔭廣場，周邊享免費路邊停車及 Sonoma Barracks 後方大型免費公有停車場；設有林蔭步道、鴨子池、休憩長椅與兩座兒童遊戲場。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Holiday Lights Nightly Through Jan 1', 'zh-TW': '節慶燈海每晚點燈至元旦' },
    statusSummary: {
      en: 'Open free 24/7; festive Plaza holiday lights glow nightly at dusk through New Year\'s Day (ideal pre-dinner stroll before 5:45 PM NYE dinner at El Dorado Kitchen).',
      'zh-TW': '全天免費開放；廣場節慶燈飾每晚黃昏亮燈至 1/1 元旦，非常適合於 12/31 傍晚 17:45 El Dorado Kitchen 跨年晚餐前散步賞燈。',
    },
    websiteUrl: 'https://www.sonomavalley.com/',
    phone: '(707) 996-1090',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'outdoor', 'free-admission'],
  },
  {
    id: 'sonoma-state-historic-park',
    name: {
      en: 'Sonoma State Historic Park',
      'zh-TW': 'Sonoma State Historic Park',
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '36 E Spain St, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sonoma+State+Historic+Park%2C+36+E+Spain+St%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'Historic adobe buildings along the north edge of Sonoma Plaza (Sonoma Barracks at 36 E Spain St & Toscano Hotel at 24 E Spain St) with large free public parking lot directly behind.',
      'zh-TW': '沿 Historic Sonoma Plaza 北側分布的百年土坯古蹟建築群（Sonoma Barracks 與 Toscano Hotel），後方即有大型免費公有停車場。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 30–31 · Closed Jan 1', 'zh-TW': '12/30–31 開放 · 1/1 元旦休園' },
    statusSummary: {
      en: 'Open 10:00 AM – 5:00 PM on Wed Dec 30 & Thu Dec 31 (same-day pass covers Barracks & Mission); CLOSED New Year\'s Day (Fri Jan 1).',
      'zh-TW': '12/30（週三）與 12/31（週四）10:00–17:00 正常開放（當日門票通用 Sonoma Barracks 與 Mission San Francisco Solano）；【1/1（週五）元旦當日休園】。',
    },
    websiteUrl: 'https://www.parks.ca.gov/?page_id=479',
    phone: '(707) 938-9560',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly'],
  },
  {
    id: 'mission-san-francisco-solano',
    name: {
      en: 'Mission San Francisco Solano',
      'zh-TW': 'Mission San Francisco Solano',
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '114 E Spain St, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Mission+San+Francisco+Solano%2C+114+E+Spain+St%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'NE corner of Sonoma Plaza; historic 1823 adobe chapel, museum rooms, and sunny inner courtyard.',
      'zh-TW': '位於 Historic Sonoma Plaza 東北角，包含 1823 年歷史禮拜堂、博物館展間與向陽中庭。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 30–31 · Closed Jan 1', 'zh-TW': '12/30–31 開放 · 1/1 元旦休館' },
    statusSummary: {
      en: 'Northernmost California mission; open 10:00 AM – 5:00 PM on Wed Dec 30 & Thu Dec 31; CLOSED New Year\'s Day (Fri Jan 1).',
      'zh-TW': 'California 最北端歷史傳道院；12/30 與 12/31 10:00–17:00 開放，【1/1 元旦休館】。',
    },
    websiteUrl: 'https://www.parks.ca.gov/?page_id=479',
    phone: '(707) 938-9560',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly', 'indoor'],
  },
  {
    id: 'basque-boulangerie-cafe',
    name: {
      en: 'Basque Boulangerie Café',
      'zh-TW': 'Basque Boulangerie Café',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '460 1st St E, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Basque+Boulangerie+Cafe%2C+460+1st+St+E%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'East side of Historic Sonoma Plaza; artisan bakery counter with indoor café tables and outdoor sidewalk seating facing the Plaza.',
      'zh-TW': '位於 Historic Sonoma Plaza 東側一樓，職人烘焙咖啡館設有室內座位與面向廣場的戶外座位。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Casual Jan 1 Morning Coffee/Pastry Pick', 'zh-TW': '1/1 元旦早晨輕鬆烘焙咖啡選擇' },
    statusSummary: {
      en: 'Regular hours Mon–Thu 7:00 AM – 4:00 PM, Fri–Sun 7:00 AM – 5:00 PM. Great daytime pastry stop on Dec 30–31 and casual Fri Jan 1 morning option (confirm Jan 1 holiday hours while on the Plaza Dec 31).',
      'zh-TW': '常規週一至週四 07:00–16:00、週五至週日 07:00–17:00 營業。適合 12/30–31 散步買手作歐式糕點與咖啡，亦為 1/1 元旦早晨輕鬆外帶首選（12/31 逛廣場時可順道確認元旦開店時間）。',
    },
    websiteUrl: 'https://basqueboulangerie.com/',
    phone: '(707) 935-7687',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'sweet-scoops-homemade-ice-cream',
    name: {
      en: 'Sweet Scoops Homemade Ice Cream',
      'zh-TW': 'Sweet Scoops Homemade Ice Cream',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '408 1st St E, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sweet+Scoops+Homemade+Ice+Cream%2C+408+1st+St+E%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'NE side of Historic Sonoma Plaza, a few doors north of Basque Boulangerie; street-level storefront.',
      'zh-TW': '位於 Historic Sonoma Plaza 東北側（Basque Boulangerie Café 往北幾間店面），一樓街邊店面，逛廣場順路甜點站。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Winter schedule Wed–Mon ~11:30 AM – 6:00 PM (closed Tuesdays; open Wed Dec 30 & Thu Dec 31 — confirm early NYE close). Small-batch seasonal Sonoma ice cream.',
      'zh-TW': '冬季週三至週一約 11:30–18:00 營業（週二公休；12/30 與 12/31 營業，跨年夜可能提早打烊）。主打 Sonoma 在地小批次手作冰淇淋。',
    },
    websiteUrl: 'http://www.sweetscoopsicecream.com/',
    phone: '(707) 721-1187',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'walk-in-friendly', 'indoor'],
  },
  {
    id: 'benziger-family-winery',
    name: {
      en: 'Benziger Family Winery',
      'zh-TW': 'Benziger Family Winery',
    },
    category: 'winery',
    region: 'sonoma-ca',
    subArea: SUB_GLEN_ELLEN,
    address: '1883 London Ranch Rd, Glen Ellen, CA 95442',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Benziger+Family+Winery%2C+1883+London+Ranch+Rd%2C+Glen+Ellen%2C+CA+95442',
    locationAndLogisticsNote: {
      en: '~15 min north of hotel in Glen Ellen; free parking. Book the 45-min seated Biodynamic Tractor-Tram Tour through hillside vineyards & wine caves — exciting tram ride for ages 4 & 6.',
      'zh-TW': '距飯店向北約 15 分鐘車程（Glen Ellen），免費停車。推薦預約 45 分鐘 Biodynamic Tractor-Tram Tour 葡萄園觀光車導覽，入座遊覽山坡莊園與酒窖，4 歲與 6 歲孩童超愛！',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 30–31 · Closed Jan 1', 'zh-TW': '12/30–31 開放（請先預約觀光車）· 1/1 休莊' },
    statusSummary: {
      en: 'Open daily 10:00 AM – 5:00 PM on Wed Dec 30 & Thu Dec 31 (confirm early NYE closing time; tram runs weather-permitting or switches to cave tour if heavy rain; CLOSED Fri Jan 1).',
      'zh-TW': '12/30 與 12/31 10:00–17:00 開放（建議提前線上預約觀光車並留意 12/31 跨年提早閉莊時間；若遇大雨則改為室內酒窖導覽；【1/1 元旦休莊】）。',
    },
    websiteUrl: 'https://benziger.com/',
    phone: '(707) 935-3000',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'outdoor', 'reservation-required'],
  },
  {
    id: 'buena-vista-winery',
    name: {
      en: 'Buena Vista Winery',
      'zh-TW': 'Buena Vista Winery',
    },
    category: 'winery',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '18000 Old Winery Rd, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Buena+Vista+Winery%2C+18000+Old+Winery+Rd%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: '~8 min east (2.2 mi) of hotel down tree-lined Old Winery Rd; free surface parking, courtyard, historic 1857 stone cellars & animated Wine Tool Museum light-and-sound show.',
      'zh-TW': '距飯店向東僅 8 分鐘車程（2.2 英里），免費平面停車、莊園庭院與 1857 年古石砌酒窖，館內設有生動有趣的 Wine Tool Museum 百年釀酒工具聲光展。',
    },
    petPolicyNote: {
      en: 'Kid- and leashed-pet-friendly outdoor courtyard grounds.',
      'zh-TW': '戶外莊園庭院為親子與繫繩寵物友善空間。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 30–31 · Confirm NYE Close', 'zh-TW': '12/30–31 開放 · 1/1 元旦休莊' },
    statusSummary: {
      en: 'California\'s oldest commercial winery (1857); open 10:00 AM – 5:00 PM on Wed Dec 30 & Thu Dec 31 (confirm early NYE holiday closing time; closed major holidays).',
      'zh-TW': 'California 最古老商業酒莊（創立於 1857 年）；12/30 與 12/31 10:00–17:00 開放（12/31 跨年夜可能提早打烊；1/1 元旦休莊）。',
    },
    websiteUrl: 'https://buenavistawinery.com/',
    phone: '(800) 926-1266',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'pet-friendly'],
  },
  {
    id: 'cline-family-cellars',
    name: {
      en: 'Cline Family Cellars',
      'zh-TW': 'Cline Family Cellars',
    },
    category: 'winery',
    region: 'sonoma-ca',
    subArea: SUB_CARNEROS,
    address: '24737 Arnold Dr, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Cline+Family+Cellars%2C+24737+Arnold+Dr%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: '~8 min south of hotel on CA-121 (directly across from sister winery Jacuzzi); lawns, spring-fed ponds with fish & turtles, and California Missions miniature museum.',
      'zh-TW': '距飯店向南約 8 分鐘車程（與姊妹酒莊 Jacuzzi Family Vineyards 隔街相望），擁有大草坪、錦鯉烏龜生態池與 California Missions 精緻模型博物館。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 30–31 · Closed Jan 1', 'zh-TW': '12/30–31 開放 · 1/1 元旦休莊' },
    statusSummary: {
      en: 'Family-friendly Carneros estate open 11:00 AM – 5:00 PM on Wed Dec 30 & Thu Dec 31 (confirm early NYE close; CLOSED Fri Jan 1).',
      'zh-TW': '親子友善 Carneros 酒莊，12/30 與 12/31 11:00–17:00 開放（留意跨年夜提早閉莊時間；【1/1 元旦休莊】）。',
    },
    websiteUrl: 'https://clinecellars.com/',
    phone: '(707) 940-4044',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly', 'outdoor'],
  },
  {
    id: 'jacuzzi-family-vineyards',
    name: {
      en: 'Jacuzzi Family Vineyards',
      'zh-TW': 'Jacuzzi Family Vineyards',
    },
    category: 'winery',
    region: 'sonoma-ca',
    subArea: SUB_CARNEROS,
    address: '24724 Arnold Dr, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Jacuzzi+Family+Vineyards%2C+24724+Arnold+Dr%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: '~8 min south of hotel directly across from Cline Family Cellars; Italian stone villa courtyard & The Olive Press olive-oil tasting bar.',
      'zh-TW': '位於 Cline Family Cellars 正對面（距飯店向南 8 分鐘），義式石砌莊園中庭並附設 The Olive Press 新鮮初榨橄欖油品嚐吧。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Open Dec 30–31 · Closed Jan 1', 'zh-TW': '12/30–31 開放 · 1/1 元旦休莊' },
    statusSummary: {
      en: 'Open 11:00 AM – 5:00 PM on Wed Dec 30 & Thu Dec 31 (confirm early NYE close; CLOSED Fri Jan 1).',
      'zh-TW': '12/30 與 12/31 11:00–17:00 開放（留意跨年夜提早閉莊時間；【1/1 元旦休莊】）。',
    },
    websiteUrl: 'https://www.jacuzziwines.com/',
    phone: '(707) 931-7516',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly'],
  },
  {
    id: 'larson-family-winery',
    name: {
      en: 'Larson Family Winery',
      'zh-TW': 'Larson Family Winery',
    },
    category: 'winery',
    region: 'sonoma-ca',
    subArea: SUB_CARNEROS,
    address: '23355 Millerick Rd, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Larson+Family+Winery%2C+23355+Millerick+Rd%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: '~10 min south of hotel; country ranch patio, oyster-shell bocce courts, picnic tables, farm animals & friendly winery Labradors.',
      'zh-TW': '距飯店向南約 10 分鐘車程，鄉村牧場露台設有滾球場、野餐桌、農場動物與親人的酒莊拉布拉多犬。',
    },
    petPolicyNote: {
      en: 'Kid- and leashed-dog-friendly outdoor ranch grounds.',
      'zh-TW': '戶外牧場庭園歡迎孩童與繫繩寵物同行。',
    },
    operationalStatus: 'holiday-schedule-warning',
    statusBadge: { en: 'Closed Wed Dec 30 · Open Thu Dec 31', 'zh-TW': '週二三公休（12/30 休）· 12/31 開放' },
    statusSummary: {
      en: 'VERIFIED SCHEDULE (2026-11-28): Open Thu–Mon 11:00 AM – 5:00 PM — CLOSED Tuesdays & Wednesdays (CLOSED Wed Dec 30; OPEN Thu Dec 31 — reserve ahead for 7 guests and confirm early NYE close).',
      'zh-TW': '【營業時間提醒】（2026-11-28 查證確認）每週四至週一 11:00–17:00 營業，【每週二、週三公休】——即 12/30（週三）休莊不開放，請安排於 12/31（週四）前往並提前預約 7 人座位。',
    },
    websiteUrl: 'https://larsonfamilywinery.com/',
    phone: '(707) 938-3031',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['kid-friendly', 'pet-friendly', 'outdoor', 'reservation-required'],
  },
  {
    id: 'layla-at-macarthur-place',
    name: {
      en: 'Layla at MacArthur Place',
      'zh-TW': 'Layla at MacArthur Place',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '29 E MacArthur St, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Layla+at+MacArthur+Place%2C+29+E+MacArthur+St%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'Inside MacArthur Place Hotel & Spa just 0.6 mi / 3-min drive NE of The Lodge at Sonoma; complimentary parking, bright sunlit farmhouse room & heated garden patio.',
      'zh-TW': '位於距下榻飯店僅 3 分鐘車程的 MacArthur Place Hotel & Spa 內，提供免費停車與明亮陽光農莊餐廳。',
    },
    operationalStatus: 'open',
    statusBadge: { en: "Top New Year's Day Brunch Pick", 'zh-TW': '1/1 元旦早午餐推薦首選' },
    statusSummary: {
      en: 'Open daily from 7:30 AM for breakfast/brunch (OpenTable). TOP RECOMMENDED PICK for Fri Jan 1 New Year\'s Day brunch before driving back to the Bay Area (since Wit & Wisdom is closed Jan 1).',
      'zh-TW': '每日 07:30 起供應地中海莊園早午餐（可透過 OpenTable 預訂）。因下榻飯店內 Wit & Wisdom 於元旦公休，本餐廳為【2027/1/1（週五）元旦早午餐最推薦首選】。',
    },
    websiteUrl: 'https://www.macarthurplace.com/dining/layla/',
    phone: '(707) 938-2929',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
  },
  {
    id: 'stella-kenwood',
    name: {
      en: 'Stella (Kenwood)',
      'zh-TW': 'Stella (Kenwood)',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_KENWOOD,
    address: '9049 Sonoma Hwy, Kenwood, CA 95452',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Stella%2C+9049+Sonoma+Hwy%2C+Kenwood%2C+CA+95452',
    locationAndLogisticsNote: {
      en: '~15 min north of hotel along CA-12 in Kenwood; on-site parking lot, cozy fireplace dining room & garden patio.',
      'zh-TW': '沿 CA-12 公路往北約 15 分鐘車程（Kenwood），附設專屬停車場與溫暖壁爐用餐區。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Dinner nightly from 4:30 PM via SevenRooms; Sonoma Valley wood-fired meats & handmade pasta backup.',
      'zh-TW': '每日 16:30 起供應晚餐（SevenRooms 訂位），主打柴火直烤肉品與手工義大利麵，為 Sonoma Valley 優質晚餐備選。',
    },
    websiteUrl: 'https://www.stellakenwood.com/',
    phone: '(707) 801-8043',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor', 'reservation-required'],
  },
  {
    id: 'glen-ellen-star',
    name: {
      en: 'Glen Ellen Star',
      'zh-TW': 'Glen Ellen Star',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_GLEN_ELLEN,
    address: '13648 Arnold Dr, Glen Ellen, CA 95442',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Glen+Ellen+Star%2C+13648+Arnold+Dr%2C+Glen+Ellen%2C+CA+95442',
    locationAndLogisticsNote: {
      en: '~15 min north of hotel in Glen Ellen; intimate 40-seat dining room & covered heated patio.',
      'zh-TW': '位於飯店以北約 15 分鐘車程之 Glen Ellen 小鎮，溫馨精緻餐室與附暖爐遮棚露台。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Call for Party of 7', 'zh-TW': '7 人訂位建議致電預約' },
    statusSummary: {
      en: 'Dinner nightly from 5:00 PM (Resy; call (707) 343-1384 directly for party of 7). Wood-oven vegetables, pizzas & seasonal California plates.',
      'zh-TW': '每晚 17:00 起營業（7 人聚餐建議直接致電 (707) 343-1384 安排座位），以柴窯烤時蔬、手工披薩與當季在地料理聞名。',
    },
    websiteUrl: 'https://www.glenellenstar.com/',
    phone: '(707) 343-1384',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'phone-booking-7-guests', 'indoor', 'reservation-required'],
  },
  {
    id: 'della-santinas-trattoria',
    name: {
      en: "Della Santina's Trattoria",
      'zh-TW': "Della Santina's Trattoria",
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '133 E Napa St, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Della+Santina%27s+Trattoria%2C+133+E+Napa+St%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'Half-block east of SE corner of Historic Sonoma Plaza; classic dining room & brick courtyard patio.',
      'zh-TW': '緊鄰 Historic Sonoma Plaza 東南角半個街區，溫馨室內餐廳與紅磚庭園露台。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open daily 12:00 PM – 8:30 PM; beloved family-owned kid-friendly Tuscan rotisserie meats, gnocchi & handmade pastas.',
      'zh-TW': '每日 12:00–20:30 營業；深受親子喜愛的家族經營義式鄉村餐廳，招牌義式串烤肉品、馬鈴薯麵疙瘩與手工義大利麵。',
    },
    websiteUrl: 'https://dellasantinas.com/',
    phone: '(707) 935-0576',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'the-girl-and-the-fig',
    name: {
      en: 'the girl & the fig',
      'zh-TW': 'the girl & the fig',
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '110 W Spain St, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=the+girl+%26+the+fig%2C+110+W+Spain+St%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: 'NW corner of Historic Sonoma Plaza right around the corner from El Dorado Kitchen; indoor bistro & tented heated garden patio.',
      'zh-TW': '位於 Historic Sonoma Plaza 西北角（El Dorado Kitchen 轉角處），設有法式室內餐館與恆溫帳篷花園座位。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Open Mon–Fri 11:30 AM – 9:00 PM, Sat–Sun 10:00 AM – 9:00 PM; Sonoma Plaza icon on the official holiday dining roster.',
      'zh-TW': '週一至週五 11:30–21:00、週末 10:00–21:00 營業；Historic Sonoma Plaza 最具代表性的法式鄉村料理名店，列入當地節慶營業名單。',
    },
    websiteUrl: 'https://www.thegirlandthefig.com/',
    phone: '(707) 938-3634',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'starks-steak-and-seafood',
    name: {
      en: "Stark's Steak & Seafood",
      'zh-TW': "Stark's Steak & Seafood",
    },
    category: 'dining',
    region: 'sonoma-ca',
    subArea: SUB_SANTA_ROSA,
    address: '521 Adams St, Santa Rosa, CA 95401',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Stark%27s+Steak+%26+Seafood%2C+521+Adams+St%2C+Santa+Rosa%2C+CA+95401',
    locationAndLogisticsNote: {
      en: 'In Santa Rosa Historic Railroad Square (~8 min south of Charles M. Schulz Museum); adjacent public lot, roomy leather booths.',
      'zh-TW': '位於 Santa Rosa Historic Railroad Square（自 Charles M. Schulz Museum 往南車程僅約 8 分鐘），緊鄰公有停車場，皮質卡座寬敞舒適。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Call for >4 Guests', 'zh-TW': '超過 4 人需致電訂位' },
    statusSummary: {
      en: "Open Mon–Fri 11:30 AM – 9:00 PM, Sat–Sun 4:00 – 9:00 PM. Shengfu's repeat Sonoma County favorite; online SevenRooms widget caps at 4 guests — call (707) 546-5100 directly to reserve for 7.",
      'zh-TW': '週一至週五 11:30–21:00、週末 16:00–21:00 營業。Shengfu 私房推薦的 Sonoma County 牛排海鮮名店；線上訂位上限 4 人，全家 7 人請直接致電 (707) 546-5100 預約。',
    },
    websiteUrl: 'https://starkssteakhouse.com/',
    phone: '(707) 546-5100',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'phone-booking-7-guests', 'indoor'],
  },
  {
    id: 'sonoma-traintown-railroad',
    name: {
      en: 'Sonoma TrainTown Railroad',
      'zh-TW': 'Sonoma TrainTown Railroad',
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_SONOMA,
    address: '20264 Broadway, Sonoma, CA 95476',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sonoma+TrainTown+Railroad%2C+20264+Broadway%2C+Sonoma%2C+CA+95476',
    locationAndLogisticsNote: {
      en: '0.4 mi south of The Lodge at Sonoma Resort on Broadway (CA-12); free on-site parking lot.',
      'zh-TW': '位於 The Lodge at Sonoma Resort 往南 0.4 英里處（Broadway / CA-12），附設免費停車場。',
    },
    operationalStatus: 'seasonal-closed',
    statusBadge: { en: 'Closed Midweek in Winter (Dec 30 – Jan 1)', 'zh-TW': '冬季僅週末開放（12/30–1/1 休園）' },
    statusSummary: {
      en: 'WINTER SCHEDULE CLOSURE (verified 2026-11-28): Operates Sat & Sun ONLY (10:00 AM – 4:00 PM) from Aug 17, 2026 through Jun 12, 2027 — CLOSED Wed Dec 30, Thu Dec 31 & Fri Jan 1. Visit Charles M. Schulz Museum & Snoopy\'s Home Ice instead.',
      'zh-TW': "【冬季平日休園提醒】（2026-11-28 查證確認）秋冬春季僅於週六、週日營業，【12/30（週三）至 1/1（週五）入住期間全程休園】，親子活動請改安排 Charles M. Schulz Museum、Snoopy's Home Ice 與 Historic Sonoma Plaza。",
    },
    websiteUrl: 'https://www.traintown.com/',
    phone: '(707) 938-3912',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['kid-friendly', 'outdoor'],
  },
  {
    id: 'jack-london-state-historic-park',
    name: {
      en: 'Jack London State Historic Park',
      'zh-TW': 'Jack London State Historic Park',
    },
    category: 'activity',
    region: 'sonoma-ca',
    subArea: SUB_GLEN_ELLEN,
    address: '2400 London Ranch Road, Glen Ellen, CA 95442',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Jack+London+State+Historic+Park+2400+London+Ranch+Rd+Glen+Ellen+CA+95442',
    smokeFreeRouteNote: {
      en: '100% smoke- and vape-free California State Park grounds and historic buildings.',
      'zh-TW': '全園區與歷史建築均為 100% 全面禁菸及禁電子菸之戶外公園。',
    },
    locationAndLogisticsNote: {
      en: '~15 min north of The Lodge at Sonoma (5 min from Benziger Family Winery). 0.5-mi trail to the stone ruins of Wolf House; restrooms on-site, Beauty Ranch, Cottage & House of Happy Walls Museum; on-site day-use parking.',
      'zh-TW': '距飯店向北約 15 分鐘車程（距 Benziger Family Winery 僅 5 分鐘）。0.5 英里步道通往 Wolf House 石造遺址，園區設有洗手間、Beauty Ranch、Cottage 與 House of Happy Walls Museum，附設園區停車場。',
    },
    petPolicyNote: {
      en: 'Leashed dogs allowed in paved/historic ranch areas and parking lots; prohibited on backcountry dirt trails and inside historic buildings.',
      'zh-TW': '繫繩犬隻可於柏油路與歷史牧場區同行，但不可進入山林泥土步道與室內建築。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Open Dec 31 & Jan 1 · 5 Min to Benziger', 'zh-TW': '12/31 與 1/1 開放 · 距 Benziger 5 分鐘' },
    statusSummary: {
      en: 'Open daily 9:00 AM – 5:00 PM (House of Happy Walls Museum 10:00 AM – 5:00 PM; Cottage 12:00 PM – 4:00 PM; verified OPEN Thu Dec 31 & Fri Jan 1). 1,400+ acres of redwood & oak groves featuring Wolf House ruins, Beauty Ranch (Pig Palace & orchards), and museum; day-use parking fee per vehicle (up to 9 passengers).',
      'zh-TW': '每日 09:00–17:00 開放（House of Happy Walls Museum 10:00–17:00、Cottage 12:00–16:00；已查證 12/31 與 1/1 元旦照常開放）。佔地超過 1,400 英畝的紅木與橡樹園區，包含 Wolf House 石造遺跡、Beauty Ranch（Pig Palace 與果園）及博物館；每輛車收停車入園費（最多 9 人）。',
    },
    websiteUrl: 'https://jacklondonpark.com/',
    phone: '(707) 938-5216',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'outdoor'],
  },
  {
    id: 'muir-woods-national-monument',
    name: {
      en: 'Muir Woods National Monument',
      'zh-TW': 'Muir Woods National Monument',
    },
    category: 'tour',
    region: 'airports',
    subArea: SUB_MILL_VALLEY,
    address: '1 Muir Woods Rd, Mill Valley, CA 94941',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Muir+Woods+National+Monument+1+Muir+Woods+Rd+Mill+Valley+CA+94941',
    smokeFreeRouteNote: {
      en: '100% smoke-free old-growth coastal redwood sanctuary.',
      'zh-TW': '全園區 100% 全面禁菸之海岸紅木森林保護區。',
    },
    locationAndLogisticsNote: {
      en: '~1 hr south of Sonoma (~25–30 min to Sausalito). Paved and elevated boardwalk canyon loops (0.5–2 mi). ZERO cell service or Wi-Fi at park — download or print 2 offline copies of the 1D barcode parking voucher beforehand (winter shuttle Route 66 not running).',
      'zh-TW': '自 Sonoma 向南約 1 小時車程（前往 Sausalito 約 25–30 分鐘）。園內設有 0.5–2 英里柏油與木棧道環線。園區內完全無手機訊號與 Wi-Fi，出發前務必下載或列印 2 份離線 1D 條碼停車憑證（冬季 Route 66 接駁車停駛）。',
    },
    petPolicyNote: {
      en: 'Strictly NO pets permitted (ADA service animals only).',
      'zh-TW': '嚴禁攜帶寵物入園（僅限合格服務犬）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Booked Fri Jan 1 · 1:00–1:30 PM', 'zh-TW': '1/1 元旦已預約停車 · 13:00–13:30' },
    statusSummary: {
      en: "Open 365 days including Fri Jan 1 New Year's Day (8:00 AM – 5:00 PM). Confirmed 2-vehicle parking reservation (Standard <=17 ft; leave Sonoma ~11:45 AM; 72-hr cancel cutoff Tue Dec 29 1:00 PM). Entry covered by park passes: bring the family's America the Beautiful passes + photo ID (each pass covers passholder + 3 adults; ages <=15 free). Unlock BookingVault for barcode, fees & offline vouchers.",
      'zh-TW': '全年 365 天開放含 1/1 元旦（08:00–17:00）。已確認 2 輛標準車（≤17 ft）停車預約（建議約 11:45 自 Sonoma 出發；72 小時免費取消期限為 12/29 13:00）。入園門票已由全家的 America the Beautiful 國家公園年票涵蓋——請攜帶年票＋附照片證件（每張涵蓋持卡人＋3 名成人，15 歲以下免費）。條碼、費用與離線憑證連結請解鎖預訂保險箱。',
    },
    websiteUrl: 'https://www.nps.gov/muwo/planyourvisit/hours.htm',
    phone: '(415) 388-7368',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: [
      'smoke-free',
      'kid-friendly',
      'no-pets',
      'outdoor',
      'reservation-required',
    ],
    vaultRefIds: ['vault-tour-muir-woods-parking'],
  },
  {
    id: 'le-garage-sausalito',
    name: {
      en: 'Le Garage',
      'zh-TW': 'Le Garage',
    },
    category: 'dining',
    region: 'airports',
    subArea: SUB_SAUSALITO,
    address: '85 Liberty Ship Way, Suite 109, Sausalito, CA 94965',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Le+Garage+85+Liberty+Ship+Way+Suite+109+Sausalito+CA+94965',
    smokeFreeRouteNote: {
      en: '100% smoke-free indoor dining room and covered waterfront patio along Richardson Bay.',
      'zh-TW': '全室 100% 禁菸，附設海灣景觀室內餐室與遮棚水岸露台。',
    },
    locationAndLogisticsNote: {
      en: '~25–30 min from Muir Woods along Sausalito\'s Marinship waterfront. Ground-level entrance with ample free Marinship parking.',
      'zh-TW': '自 Muir Woods 開車約 25–30 分鐘抵達 Sausalito Marinship 碼頭區；一樓入口且周邊免費停車位充足。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Booked Fri Jan 1 · 4:30 PM (7 Guests)', 'zh-TW': '1/1 元旦已訂位 · 16:30（7 位）' },
    statusSummary: {
      en: 'Verified OPEN Fri Jan 1 New Year\'s Day (Lunch 11:30 AM – 4:00 PM; Dinner 4:00 – 8:30 PM). Confirmed Yelp Reservations dinner for 7 at 4:30 PM PT (early seating ahead of Sat Jan 2 7:15 AM SFO flight). Optional: email manager@legaragesausalito.com ahead for the Raclette experience.',
      'zh-TW': '已確認 1/1 元旦照常營業（午餐 11:30–16:00、晚餐 16:00–20:30），並透過 Yelp Reservations 完成 16:30 全家 7 人晚餐訂位（早場用餐以利隔日 1/2 清晨 07:15 SFO 航班）。如欲品嚐 Raclette 烤起司體驗，請提前寄信至 manager@legaragesausalito.com。',
    },
    websiteUrl: 'https://legaragesausalito.com/',
    phone: '(415) 332-5625',
    sourceTabs: ['t.0', 't.il0qhttz33gs'],
    tags: [
      'smoke-free',
      'kid-friendly',
      'indoor',
      'reservation-required',
    ],
    vaultRefIds: ['vault-meal-le-garage'],
  },
  {
    id: 'scomas-of-sausalito',
    name: {
      en: "Scoma's of Sausalito",
      'zh-TW': "Scoma's of Sausalito",
    },
    category: 'dining',
    region: 'airports',
    subArea: SUB_SAUSALITO,
    address: '588 Bridgeway, Sausalito, CA 94965',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Scoma%27s+of+Sausalito+588+Bridgeway+Sausalito+CA+94965',
    smokeFreeRouteNote: {
      en: '100% smoke-free historic indoor pier dining room over San Francisco Bay.',
      'zh-TW': '全室 100% 禁菸之海灣木棧碼頭室內海景餐廳。',
    },
    locationAndLogisticsNote: {
      en: 'Located right off Bridgeway on a waterfront pier in downtown Sausalito; public Bridgeway lots nearby (allow extra time on holiday evenings).',
      'zh-TW': '位於 Sausalito 市中心 Bridgeway 濱海木棧碼頭上，周邊有公有停車場（元旦晚間建議預留找車位時間）。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Sausalito Bridgeway Backup', 'zh-TW': 'Sausalito Bridgeway 晚餐備選' },
    statusSummary: {
      en: 'Classic Bay-view Italian-American seafood backup on Bridgeway in Sausalito (confirm Fri Jan 1 New Year\'s Day holiday hours before use).',
      'zh-TW': 'Sausalito Bridgeway 經典海景義式海鮮名店備選（若改訂此餐廳請先致電 (415) 332-9551 確認 1/1 元旦營業時間）。',
    },
    websiteUrl: 'https://www.scomassausalito.com/',
    phone: '(415) 332-9551',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'poggio-trattoria',
    name: {
      en: 'Poggio Trattoria',
      'zh-TW': 'Poggio Trattoria',
    },
    category: 'dining',
    region: 'airports',
    subArea: SUB_SAUSALITO,
    address: '777 Bridgeway, Sausalito, CA 94965',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Poggio+Trattoria+777+Bridgeway+Sausalito+CA+94965',
    smokeFreeRouteNote: {
      en: '100% smoke-free indoor Northern Italian dining room at Casa Madrona.',
      'zh-TW': '位於 Casa Madrona 一樓之 100% 室內禁菸北義餐酒館。',
    },
    locationAndLogisticsNote: {
      en: 'Street-level entrance right on Bridgeway beneath Casa Madrona Hotel & Spa; valet and municipal Bridgeway parking nearby.',
      'zh-TW': '位於 Bridgeway 街面一層（Casa Madrona Hotel & Spa 樓下），鄰近代客與公有停車場。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Sausalito Bridgeway Backup', 'zh-TW': 'Sausalito Bridgeway 晚餐備選' },
    statusSummary: {
      en: 'Northern Italian trattoria backup at Casa Madrona on Bridgeway serving handmade pastas & wood-fired dishes (confirm Fri Jan 1 holiday hours if used).',
      'zh-TW': 'Bridgeway 人氣北義餐廳備選，主打手工義大利麵與柴火料理（若改訂此餐廳請先確認 1/1 元旦營業時間）。',
    },
    websiteUrl: 'https://www.poggiotrattoria.com/',
    phone: '(415) 332-7771',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
  {
    id: 'barrel-house-tavern',
    name: {
      en: 'Barrel House Tavern',
      'zh-TW': 'Barrel House Tavern',
    },
    category: 'dining',
    region: 'airports',
    subArea: SUB_SAUSALITO,
    address: '660 Bridgeway, Sausalito, CA 94965',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Barrel+House+Tavern+660+Bridgeway+Sausalito+CA+94965',
    smokeFreeRouteNote: {
      en: '100% smoke-free indoor waterfront dining room in the historic Sausalito ferry terminal.',
      'zh-TW': '位於 Sausalito 歷史渡輪站內之 100% 室內禁菸海景餐廳。',
    },
    locationAndLogisticsNote: {
      en: 'Historic waterfront ferry terminal building directly on Bridgeway with expansive bay views and nearby municipal lots.',
      'zh-TW': '坐落於 Bridgeway 歷史水岸渡輪站建築內，擁有開闊海灣視野與鄰近公有停車場。',
    },
    operationalStatus: 'open',
    statusBadge: { en: 'Sausalito Bridgeway Backup', 'zh-TW': 'Sausalito Bridgeway 晚餐備選' },
    statusSummary: {
      en: 'Seasonal California waterfront tavern backup in Sausalito\'s historic ferry terminal on Bridgeway (confirm Fri Jan 1 holiday hours if used).',
      'zh-TW': 'Bridgeway 水岸當季 California 風味餐酒館備選（若改訂此餐廳請先致電 (415) 729-9593 確認 1/1 元旦營業時間）。',
    },
    websiteUrl: 'https://barrelhousetavern.com/',
    phone: '(415) 729-9593',
    sourceTabs: ['t.il0qhttz33gs'],
    tags: ['smoke-free', 'kid-friendly', 'indoor'],
  },
];
