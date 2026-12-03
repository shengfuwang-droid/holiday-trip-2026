import { describe, expect, it } from 'vitest';
import type { Place, TripDataset } from '../src/types/index.ts';
import { validateDataset } from '../src/validation/dataset-validator.ts';

function makeValidPlace(overrides?: Partial<Place>): Place {
  return {
    id: 'sample-hotel',
    name: { en: 'Sample Hotel', 'zh-TW': 'Sample Hotel' },
    category: 'hotel',
    region: 'las-vegas',
    subArea: { en: 'Central Strip', 'zh-TW': 'Central Strip' },
    address: '3772 S Las Vegas Blvd, Las Vegas, NV 89109',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sample+Hotel+Las+Vegas',
    smokeFreeRouteNote: {
      en: 'Indoor smoke-free route available.',
      'zh-TW': '全館禁菸並提供室內無菸路線，可搭配接駁車與 Google 地圖導航。',
    },
    accessAndStrollerNote: {
      en: 'Step-free and stroller-friendly.',
      'zh-TW': '無障礙平面動線，嬰兒推車友善且長輩友善。',
    },
    operationalStatus: 'open',
    statusSummary: {
      en: 'Verified open daily.',
      'zh-TW': '已確認每日正常營業；飯店租車與訂房代號、訂位代號、電子機票、免費取消期限請見保險箱。',
    },
    websiteUrl: 'https://example.com',
    phone: '(702) 555-0100',
    sourceTabs: ['t.0'],
    tags: ['smoke-free', 'stroller-friendly', 'senior-friendly'],
    vaultRefIds: ['vault-sample-1'],
    ...overrides,
  };
}

function makeMinimalDataset(placeId = 'sample-hotel'): TripDataset {
  return {
    schemaVersion: '1.0.0',
    title: { en: 'Sample Trip', 'zh-TW': '範例家庭旅遊行程' },
    subtitle: { en: 'Bilingual Companion', 'zh-TW': '雙語隨身指南' },
    verifiedBaselineDate: '2026-11-28',
    coreStartDate: '2026-12-19',
    coreEndDate: '2027-01-02',
    extendedReturnDate: '2027-02-22',
    travelers: [],
    petTravelNotes: [],
    travelerGroups: [
      {
        id: 'all',
        label: { en: 'All Travelers', 'zh-TW': '全體成員' },
        shortLabel: { en: 'All', 'zh-TW': '全部' },
        description: { en: 'Full party', 'zh-TW': '全體同行行程' },
        memberIds: ['shengfu'],
      },
    ],
    legs: [
      {
        id: 'leg-1',
        legNumber: 1,
        title: { en: 'Leg 1', 'zh-TW': '第一段行程' },
        dateRangeLabel: { en: 'Dec 19–21', 'zh-TW': '12月19日–21日' },
        startDate: '2026-12-19',
        endDate: '2026-12-21',
        nights: 2,
        regionLabel: { en: 'Las Vegas', 'zh-TW': 'Las Vegas' },
        lodgingPlaceId: placeId,
        lodgingSummary: { en: 'Sample Hotel', 'zh-TW': 'Sample Hotel 渡假飯店' },
        travelerGroups: ['all'],
        highlights: { en: 'Arrival', 'zh-TW': '抵達入住飯店' },
      },
    ],
    dayPlans: [
      {
        id: 'day-2026-12-19',
        dayNumber: 1,
        masterDocRowNumber: 1,
        date: '2026-12-19',
        legId: 'leg-1',
        dateLabel: { en: 'Sat, Dec 19, 2026', 'zh-TW': '2026年12月19日（週六）' },
        shortChipLabel: { en: 'Dec 19', 'zh-TW': '12/19 (六)' },
        regionLabel: { en: 'Las Vegas', 'zh-TW': 'Las Vegas' },
        timeZoneLabel: { en: 'PT (UTC-8)', 'zh-TW': '太平洋時間 PT' },
        travelerGroups: ['all'],
        activeTravelerIds: ['shengfu'],
        isSplitDay: false,
        lodgingPlaceId: placeId,
        lodgingLabel: { en: 'Sample Hotel', 'zh-TW': 'Sample Hotel' },
        lodgingVaultItemIds: ['vault-sample-1'],
        callouts: [],
        items: [
          {
            id: 'item-1',
            date: '2026-12-19',
            period: 'afternoon',
            timeLabel: { en: '3:00 PM', 'zh-TW': '下午 3:00' },
            startTime24h: '15:00',
            kind: 'hotel-checkin',
            title: { en: 'Check-In', 'zh-TW': '辦理飯店入住' },
            summary: { en: 'Arrive at hotel.', 'zh-TW': '抵達飯店辦理入住手續。' },
            placeId,
            travelerGroups: ['all'],
            participantIds: ['shengfu'],
            bookingStatus: 'confirmed',
            vaultItemIds: ['vault-sample-1'],
          },
        ],
      },
    ],
    flights: [],
    hotelStays: [],
    rentalCars: [
      {
        id: 'rental-avis',
        provider: 'Avis',
        placeId,
        driverId: 'shengfu',
        vehicleLabel: { en: 'Compact SUV', 'zh-TW': '中型休旅租車' },
        seats: 5,
        zionTunnelWidthNote: { en: 'Fits tunnel', 'zh-TW': '符合隧道寬度限制' },
        pickUpDate: '2026-12-19',
        pickUpTimeLabel: { en: '10:00 AM', 'zh-TW': '上午 10:00' },
        pickUpNote: { en: 'Airport center', 'zh-TW': '機場租車中心取車' },
        dropOffDate: '2026-12-28',
        dropOffTimeLabel: { en: '8:15 AM', 'zh-TW': '上午 8:15' },
        dropOffNote: { en: 'Early return', 'zh-TW': '提早還車搭乘接駁車' },
        requirements: [],
        secondVehicleShortfall: {
          required: false,
          windowLabel: { en: 'Dec 21–28', 'zh-TW': '12月21日–28日' },
          summary: { en: '2nd vehicle confirmed', 'zh-TW': '已確認第二輛家庭租車' },
        },
        vaultItemId: 'vault-sample-1',
      },
    ],
    dec26ZionShuttlePlan: {
      id: 'zion-shuttle',
      date: '2026-12-26',
      title: { en: 'Zion Shuttle Plan', 'zh-TW': 'Zion National Park 免開車接駁車計畫' },
      travelerGroupId: 'dec26-zion',
      participantIds: ['polin'],
      overview: { en: 'Car-free day', 'zh-TW': '搭乘免費接駁車遊園' },
      criticalLastBusWarning: { en: '5:45 PM last bus', 'zh-TW': '下午 5:45 末班接駁車' },
      rules: [],
      steps: [],
    },
    parkMgmAriaSmokeFreeRoute: {
      id: 'smoke-free-route',
      companionDocId: 'sha256:15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87',
      companionDocShared: false,
      title: { en: 'Smoke-Free Route', 'zh-TW': 'Park MGM 至 ARIA 無菸路線指南' },
      subtitle: { en: 'Indoor tram route', 'zh-TW': '全館禁菸室內轉乘動線' },
      originPlaceId: placeId,
      destinationPlaceIds: [placeId],
      tramStationPlaceIds: [placeId],
      originAdvantage: { en: '100% smoke-free', 'zh-TW': '全館禁菸' },
      cosmopolitanMomofukuNote: { en: 'Walk via Crystals', 'zh-TW': '經 Crystals 連通道前往' },
      routes: [],
      arrivalTips: [],
    },
    diningPlan: [],
    ticketedAttractions: [],
    guideSections: [],
    guideEntries: [],
    actionAlerts: [],
    chronologicalCutoffs: [],
    unresolvedComments: [],
  };
}

describe('validateDataset seam', () => {
  it('accepts a valid minimal fixture when full-trip count checks are disabled', () => {
    const place = makeValidPlace();
    const dataset = makeMinimalDataset();
    const result = validateDataset(dataset, [place], {
      expectedPlaceCount: 1,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: false,
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects missing Google Maps URLs, HTTP-only Maps URLs, and Apple Maps links', () => {
    const applePlace = makeValidPlace({
      id: 'bad-apple',
      googleMapsUrl: 'https://maps.apple.com/?q=Antelope+Canyon',
    });
    const httpPlace = makeValidPlace({
      id: 'bad-http',
      googleMapsUrl: 'http://www.google.com/maps/search/?api=1&query=Test',
    });
    const dataset = makeMinimalDataset('bad-apple');

    const result = validateDataset(dataset, [applePlace, httpPlace], {
      expectedPlaceCount: 2,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: false,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Apple Maps'))).toBe(true);
    expect(result.errors.some((e) => e.includes('bad-http'))).toBe(true);
  });

  it('rejects broken placeId and vaultItemId references and duplicate place IDs', () => {
    const place1 = makeValidPlace({ id: 'dup-place' });
    const place2 = makeValidPlace({ id: 'dup-place' });
    const dataset = makeMinimalDataset('non-existent-place');

    const result = validateDataset(dataset, [place1, place2], {
      expectedPlaceCount: 2,
      knownVaultItemIds: new Set(['other-vault-id']),
      enforceFullTripInvariants: false,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate place ID'))).toBe(true);
    expect(result.errors.some((e) => e.includes('non-existent-place'))).toBe(true);
    expect(result.errors.some((e) => e.includes('vault-sample-1'))).toBe(true);
  });

  it('rejects missing zh-TW copy, Simplified Chinese characters, and banned zh-CN vocabulary', () => {
    const badPlace = makeValidPlace({
      name: { en: 'Bad Zh', 'zh-TW': '拉斯维加斯宾馆' }, // Simplified + 宾馆 + mismatch
      smokeFreeRouteNote: { en: 'Smoke-free corridor', 'zh-TW': '請走無煙通道搭乘擺渡車並查確認號' },
      accessAndStrollerNote: { en: 'Friendly', 'zh-TW': '推車友好與老人友好' },
      statusSummary: { en: 'Open', 'zh-TW': '   ' }, // empty zh-TW
    });
    const dataset = makeMinimalDataset();

    const result = validateDataset(dataset, [badPlace], {
      expectedPlaceCount: 1,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: false,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Simplified Chinese'))).toBe(true);
    expect(result.errors.some((e) => e.includes('無煙通道'))).toBe(true);
    expect(result.errors.some((e) => e.includes('擺渡車'))).toBe(true);
    expect(result.errors.some((e) => e.includes('確認號'))).toBe(true);
    expect(result.errors.some((e) => e.includes('推車友好'))).toBe(true);
    expect(result.errors.some((e) => e.includes('statusSummary'))).toBe(true);
  });

  it('enforces CODING_STANDARDS.md §6 English-only proper names on Places, Travelers, Flights, Hotels, and banned zh-TW proper-name tokens', () => {
    const hangulPlace = makeValidPlace({
      id: 'garionban-test',
      name: { en: 'Garionban (가리온반)', 'zh-TW': 'Garionban (가리온반)' },
    });
    const translatedPlace = makeValidPlace({
      id: 'wynn-test',
      name: { en: 'Wynn Las Vegas', 'zh-TW': '永利渡假飯店' },
    });

    const bannedTokensSample = [
      '陳麗冠',
      '永利',
      '安可',
      '鼎泰豐',
      '百花廳',
      '羚羊峽谷',
      '錫安',
      '索諾瑪',
      '綠野仙蹤',
      '星宇航空',
      '阿拉斯加航空',
      '西南航空',
      '聯合航空',
      '百樂宮',
    ];

    const dataset: TripDataset = {
      ...makeMinimalDataset('wynn-test'),
      travelers: [
        {
          id: 'likuan',
          name: { en: 'Likuan Chen', 'zh-TW': 'Likuan Chen (陳麗冠)' },
          aliases: ['陳麗冠'],
          ageGroup: 'senior',
          age: null,
          activeDatesLabel: { en: 'Dec 21 – Feb 22', 'zh-TW': '12/21 – 2/22' },
          accessibilityNotes: {
            en: 'Sample note',
            'zh-TW': `包含禁用翻譯專有名詞：${bannedTokensSample.join('、')}`,
          },
        },
      ],
    };

    const result = validateDataset(dataset, [hangulPlace, translatedPlace], {
      expectedPlaceCount: 2,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: false,
      additionalLocalizedDictionaries: [
        {
          vaultLeak: {
            title: { en: 'Din Tai Fung ARIA', 'zh-TW': 'ARIA 鼎泰豐晚餐' },
          },
        },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('garionban-test') && e.includes('non-English'))).toBe(
      true,
    );
    expect(
      result.errors.some((e) => e.includes('wynn-test') && e.includes('must keep English proper name')),
    ).toBe(true);
    expect(result.errors.some((e) => e.includes('Traveler "likuan" must keep English name'))).toBe(
      true,
    );
    expect(result.errors.some((e) => e.includes('Traveler "likuan" alias'))).toBe(true);
    for (const token of bannedTokensSample) {
      expect(result.errors.some((e) => e.includes(`"${token}"`))).toBe(true);
    }
    expect(result.errors.some((e) => e.includes('uiDictionary[0].vaultLeak.title'))).toBe(true);
  });

  it('enforces the 4-group TravelerGroup invariant (rejecting extra groups, wrong order, or altered compact shortLabels)', () => {
    const place = makeValidPlace();
    const reorderedDataset: TripDataset = {
      ...makeMinimalDataset(),
      travelerGroups: [
        {
          id: 'all',
          label: { en: 'All (7)', 'zh-TW': '全部 (7)' },
          shortLabel: { en: 'All (7)', 'zh-TW': '全部 (7)' },
          description: { en: 'Full party', 'zh-TW': '全家行程' },
          memberIds: ['shengfu'],
        },
        {
          id: 'couples-dec19-21',
          label: { en: 'SF & Amber 12/19-21 (2)', 'zh-TW': 'SF & Amber 12/19-21 (2)' },
          shortLabel: { en: 'SF & Amber 12/19-21 (2)', 'zh-TW': 'SF & Amber 12/19-21 (2)' },
          description: { en: 'Couples', 'zh-TW': '雙人行程' },
          memberIds: ['shengfu', 'wanning'],
        },
        {
          id: 'dec26-zion',
          label: { en: 'Dec 26 Zion (5)', 'zh-TW': 'Dec 26 Zion (5)' },
          shortLabel: { en: 'Dec 26 Zion (5)', 'zh-TW': 'Dec 26 Zion (5)' },
          description: { en: 'Zion', 'zh-TW': 'Zion 接駁車' },
          memberIds: ['polin'],
        },
        {
          id: 'dec26-antelope',
          label: { en: 'Dec 26 Antelope (2)', 'zh-TW': 'Dec 26 Antelope (2)' },
          shortLabel: { en: 'Dec 26 Antelope (2)', 'zh-TW': 'Dec 26 Antelope (2)' },
          description: { en: 'Antelope', 'zh-TW': 'Antelope 導覽' },
          memberIds: ['shengfu', 'wanning'],
        },
      ],
    };

    const reorderedResult = validateDataset(reorderedDataset, [place], {
      expectedPlaceCount: 1,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: true,
    });
    expect(reorderedResult.valid).toBe(false);
    expect(
      reorderedResult.errors.some((e) =>
        e.includes(
          'Expected dataset.travelerGroups to contain exactly 4 groups [all, dec26-zion, dec26-antelope, couples-dec19-21]',
        ),
      ),
    ).toBe(true);

    const wrongLabelDataset: TripDataset = {
      ...makeMinimalDataset(),
      travelerGroups: [
        {
          id: 'all',
          label: { en: 'All (7)', 'zh-TW': '全部 (7)' },
          shortLabel: { en: 'All (7)', 'zh-TW': '全部 (7)' },
          description: { en: 'Full party', 'zh-TW': '全家行程' },
          memberIds: ['shengfu'],
        },
        {
          id: 'dec26-zion',
          label: { en: 'Dec 26 Zion (5)', 'zh-TW': 'Dec 26 Zion (5)' },
          shortLabel: { en: 'Dec 26 Zion (5)', 'zh-TW': 'Dec 26 Zion (5)' },
          description: { en: 'Zion', 'zh-TW': 'Zion 接駁車' },
          memberIds: ['polin'],
        },
        {
          id: 'dec26-antelope',
          label: { en: 'Dec 26 Antelope (2)', 'zh-TW': 'Dec 26 Antelope (2)' },
          shortLabel: { en: 'Dec 26 Antelope (2)', 'zh-TW': 'Dec 26 Antelope (2)' },
          description: { en: 'Antelope', 'zh-TW': 'Antelope 導覽' },
          memberIds: ['shengfu', 'wanning'],
        },
        {
          id: 'couples-dec19-21',
          label: { en: 'Couples Dec 19-21', 'zh-TW': 'Couples Dec 19-21' },
          shortLabel: { en: 'Couples Dec 19–21', 'zh-TW': 'Couples Dec 19–21' },
          description: { en: 'Couples', 'zh-TW': '雙人行程' },
          memberIds: ['shengfu', 'wanning'],
        },
      ],
    };

    const wrongLabelResult = validateDataset(wrongLabelDataset, [place], {
      expectedPlaceCount: 1,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: true,
    });
    expect(wrongLabelResult.valid).toBe(false);
    expect(
      wrongLabelResult.errors.some((e) =>
        e.includes('TravelerGroup("couples-dec19-21").shortLabel must be'),
      ),
    ).toBe(true);
  });

  it('permits empty unresolvedComments when all comments are resolved, while rejecting dangling unresolvedCommentId references', () => {
    const place = makeValidPlace();
    const cleanDataset: TripDataset = {
      ...makeMinimalDataset(),
      unresolvedComments: [],
    };
    const cleanRes = validateDataset(cleanDataset, [place], {
      expectedPlaceCount: 1,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: false,
    });
    expect(cleanRes.valid).toBe(true);

    const danglingDataset: TripDataset = {
      ...makeMinimalDataset(),
      unresolvedComments: [],
      guideEntries: [
        {
          id: 'guide-dangling-comment',
          sectionId: 'zionDining',
          placeId: 'sample-hotel',
          categoryLabel: { en: 'Dining', 'zh-TW': '餐廳' },
          bestForLabel: { en: 'All', 'zh-TW': '全家' },
          distanceOrHoursLabel: { en: 'Daily', 'zh-TW': '每日' },
          highlights: { en: 'Sample', 'zh-TW': '範例' },
          unresolvedCommentId: 'doco.RESOLVED_ID',
        },
      ],
    };
    const danglingRes = validateDataset(danglingDataset, [place], {
      expectedPlaceCount: 1,
      knownVaultItemIds: new Set(['vault-sample-1']),
      enforceFullTripInvariants: false,
    });
    expect(danglingRes.valid).toBe(false);
    expect(
      danglingRes.errors.some((e) =>
        e.includes('GuideEntry(guide-dangling-comment) references unknown unresolvedCommentId "doco.RESOLVED_ID"'),
      ),
    ).toBe(true);
  });

  it('rejects empty rentalCars arrays and duplicate rentalCar IDs', () => {
    const place = makeValidPlace();
    const emptyCarsRes = validateDataset(
      { ...makeMinimalDataset(), rentalCars: [] },
      [place],
      {
        expectedPlaceCount: 1,
        knownVaultItemIds: new Set(['vault-sample-1']),
        enforceFullTripInvariants: false,
      },
    );
    expect(emptyCarsRes.valid).toBe(false);
    expect(emptyCarsRes.errors.some((e) => e.includes('Expected at least 1 RentalCarSummary'))).toBe(
      true,
    );

    const base = makeMinimalDataset();
    const firstCar = base.rentalCars[0]!;
    const dupCarsRes = validateDataset(
      { ...base, rentalCars: [firstCar, { ...firstCar }] },
      [place],
      {
        expectedPlaceCount: 1,
        knownVaultItemIds: new Set(['vault-sample-1']),
        enforceFullTripInvariants: false,
      },
    );
    expect(dupCarsRes.valid).toBe(false);
    expect(dupCarsRes.errors.some((e) => e.includes('Duplicate RentalCarSummary ID'))).toBe(true);
  });
});
