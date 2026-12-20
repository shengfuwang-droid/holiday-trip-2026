import type { LocalizedText } from './common.ts';

export type TravelerId =
  | 'shengfu'
  | 'wanning'
  | 'polin'
  | 'meiyin'
  | 'likuan'
  | 'enyu'
  | 'pj';

export type TravelerGroupId =
  | 'all'
  | 'dec26-zion'
  | 'dec26-antelope'
  | 'couples-dec19-21';

export interface TravelerMember {
  readonly id: TravelerId;
  readonly name: LocalizedText;
  readonly aliases: readonly string[];
  readonly ageGroup: 'adult' | 'senior' | 'child';
  readonly age: number | null;
  readonly activeDatesLabel: LocalizedText;
  readonly accessibilityNotes: LocalizedText;
}

export interface TravelerGroup {
  readonly id: TravelerGroupId;
  readonly label: LocalizedText;
  readonly shortLabel: LocalizedText;
  readonly description: LocalizedText;
  readonly memberIds: readonly TravelerId[];
  readonly dedicatedDates?: readonly string[];
  readonly includesPetContext?: boolean;
}

export interface Leg {
  readonly id: string;
  readonly legNumber: number;
  readonly title: LocalizedText;
  readonly dateRangeLabel: LocalizedText;
  readonly startDate: string;
  readonly endDate: string;
  readonly nights: number;
  readonly regionLabel: LocalizedText;
  readonly lodgingPlaceId: string | null;
  readonly lodgingSummary: LocalizedText;
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly highlights: LocalizedText;
}

export type TimelineItemKind =
  | 'flight'
  | 'hotel-checkin'
  | 'hotel-checkout'
  | 'rental-car'
  | 'dining'
  | 'show'
  | 'tour'
  | 'shuttle'
  | 'activity'
  | 'drive';

export type BookingStatus =
  | 'confirmed'
  | 'optional'
  | 'walk-in'
  | 'unbooked'
  | 'conflict';

export interface TimelineItem {
  readonly id: string;
  readonly date: string;
  readonly period: 'morning' | 'afternoon' | 'evening';
  readonly timeLabel: LocalizedText;
  readonly startTime24h?: string;
  readonly kind: TimelineItemKind;
  readonly title: LocalizedText;
  readonly subtitle?: LocalizedText;
  readonly summary: LocalizedText;
  readonly placeId?: string;
  readonly relatedPlaceIds?: readonly string[];
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly participantIds: readonly TravelerId[];
  readonly bookingStatus: BookingStatus;
  readonly conflictPartnerTimelineId?: string;
  readonly badges?: readonly LocalizedText[];
  readonly vaultItemIds?: readonly string[];
}

export interface DayPlan {
  readonly id: string;
  readonly dayNumber: number;
  readonly masterDocRowNumber: number;
  readonly date: string;
  readonly isExtendedReturn?: boolean;
  readonly legId: string;
  readonly dateLabel: LocalizedText;
  readonly shortChipLabel: LocalizedText;
  readonly holidayLabel?: LocalizedText;
  readonly regionLabel: LocalizedText;
  readonly timeZoneLabel: LocalizedText;
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly activeTravelerIds: readonly TravelerId[];
  readonly isSplitDay: boolean;
  readonly splitSummary?: LocalizedText;
  readonly lodgingPlaceId: string | null;
  readonly lodgingLabel: LocalizedText;
  readonly lodgingVaultItemIds: readonly string[];
  readonly callouts: readonly LocalizedText[];
  readonly items: readonly TimelineItem[];
}

export interface FlightPassengerSeat {
  readonly travelerId: TravelerId;
  readonly name: LocalizedText;
  readonly seat: string | null;
  readonly seatNote?: LocalizedText;
}

export interface FlightSegment {
  readonly id: string;
  readonly airline: LocalizedText;
  readonly flightNumber: string;
  readonly previousFlightNumber?: string;
  readonly date: string;
  readonly arrivalDate?: string;
  readonly dayOfWeekLabel: LocalizedText;
  readonly routeLabel: string;
  readonly originCode: 'SFO' | 'LAS' | 'TPA';
  readonly destinationCode: 'LAS' | 'SFO' | 'TPA' | 'TPE';
  readonly originPlaceId: string;
  readonly destinationPlaceId: string;
  readonly departureTimeLocal: string;
  readonly arrivalTimeLocal: string;
  readonly scheduleNote?: LocalizedText;
  readonly cabinLabel?: LocalizedText;
  readonly aircraft?: string;
  readonly passengers: readonly FlightPassengerSeat[];
  readonly seatActionNote?: LocalizedText;
  readonly logisticsNote: LocalizedText;
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly vaultItemId: string;
}

export interface HotelRoomAssignment {
  readonly roomIndex: number;
  readonly vaultItemId: string;
  readonly datesLabel: LocalizedText;
  readonly checkInDate: string;
  readonly checkOutDate: string;
  readonly nights: number;
  readonly roomType: LocalizedText;
  readonly assignedTravelerIds: readonly TravelerId[];
  readonly assignedGuestsLabel: LocalizedText;
  readonly capacityLabel: LocalizedText;
  readonly capacityWarning?: LocalizedText;
  readonly petPolicyWarning?: LocalizedText;
  readonly rateEligibilityReminder?: LocalizedText;
  readonly freeCancelCutoffLabel: LocalizedText;
  readonly travelerGroups: readonly TravelerGroupId[];
}

export interface HotelStay {
  readonly id: string;
  readonly stayNumber: number;
  readonly placeId: string;
  readonly title: LocalizedText;
  readonly propertyName: LocalizedText;
  readonly address: string;
  readonly phone: string;
  readonly isSmokeFree: boolean;
  readonly smokeFreeNote?: LocalizedText;
  readonly checkInLabel: LocalizedText;
  readonly checkOutLabel: LocalizedText;
  readonly parkingSummary: LocalizedText;
  readonly perksAndPoliciesSummary: LocalizedText;
  readonly freeCancelSummary: LocalizedText;
  readonly rooms: readonly HotelRoomAssignment[];
}

export interface RentalCarSummary {
  readonly id: string;
  readonly provider: string;
  readonly placeId: string;
  readonly driverId: TravelerId;
  readonly vehicleLabel: LocalizedText;
  readonly seats: number;
  readonly zionTunnelWidthNote?: LocalizedText;
  readonly pickUpDate: string;
  readonly pickUpTimeLabel: LocalizedText;
  readonly pickUpNote: LocalizedText;
  readonly dropOffDate: string;
  readonly dropOffTimeLabel: LocalizedText;
  readonly dropOffNote: LocalizedText;
  readonly requirements: readonly LocalizedText[];
  readonly secondVehicleShortfall?: {
    readonly required: boolean;
    readonly windowLabel: LocalizedText;
    readonly summary: LocalizedText;
  };
  readonly vaultItemId: string;
}

export interface ShuttleStep {
  readonly stepNumber: number;
  readonly timeWindow: LocalizedText;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly placeIds: readonly string[];
}

export interface CarFreeShuttlePlan {
  readonly id: string;
  readonly date: string;
  readonly title: LocalizedText;
  readonly travelerGroupId: 'dec26-zion';
  readonly participantIds: readonly TravelerId[];
  readonly overview: LocalizedText;
  readonly criticalLastBusWarning: LocalizedText;
  readonly rules: readonly LocalizedText[];
  readonly steps: readonly ShuttleStep[];
}

export interface SmokeFreeRouteOption {
  readonly id: string;
  readonly title: LocalizedText;
  readonly recommendedFor: LocalizedText;
  readonly summary: LocalizedText;
  readonly steps: readonly LocalizedText[];
}

export interface SmokeFreeRouteTip {
  readonly topic: LocalizedText;
  readonly guidance: LocalizedText;
}

export interface SmokeFreeRouteMapImage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: LocalizedText;
  readonly caption: LocalizedText;
}

export interface SmokeFreeRouteGuide {
  readonly id: string;
  readonly companionDocId: string;
  readonly companionDocShared: boolean;
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly originPlaceId: string;
  readonly destinationPlaceIds: readonly string[];
  readonly tramStationPlaceIds: readonly string[];
  readonly originAdvantage: LocalizedText;
  readonly cosmopolitanMomofukuNote: LocalizedText;
  readonly artsDistrict1228Note?: LocalizedText;
  readonly routeMapImage?: SmokeFreeRouteMapImage;
  readonly routes: readonly SmokeFreeRouteOption[];
  readonly arrivalTips: readonly SmokeFreeRouteTip[];
}

export interface DiningReservation {
  readonly id: string;
  readonly chronologicalOrder: number;
  readonly date: string;
  readonly dayOfWeekLabel: LocalizedText;
  readonly holidayLabel?: LocalizedText;
  readonly mealType: 'Breakfast' | 'Lunch' | 'Dinner';
  readonly mealTypeLabel: LocalizedText;
  readonly timeLabel: string;
  readonly placeId: string;
  readonly backupPlaceIds: readonly string[];
  readonly partySize: number;
  readonly partyLabel: LocalizedText;
  readonly participantIds: readonly TravelerId[];
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly status: BookingStatus;
  readonly statusBadge: LocalizedText;
  readonly platform: string;
  readonly bookedUnderLabel?: LocalizedText;
  readonly conflictPartnerId?: string;
  readonly cancelCutoffLabel?: LocalizedText;
  readonly publicNotes: LocalizedText;
  readonly usesSmokeFreeRoute?: boolean;
  readonly vaultItemId?: string;
}

export interface TicketedAttraction {
  readonly id: string;
  readonly date: string;
  readonly placeId: string;
  readonly eventTitle: LocalizedText;
  readonly operatorLabel?: LocalizedText;
  readonly partySize: number;
  readonly partyLabel: LocalizedText;
  readonly participantIds: readonly TravelerId[];
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly timingSummary: LocalizedText;
  readonly criticalCutoffWarning: LocalizedText;
  readonly rulesAndTips: readonly LocalizedText[];
  readonly refundCutoffLabel?: LocalizedText;
  readonly vaultItemId: string;
}

export type GuideSectionId =
  | 'vegasActivities'
  | 'zionSights'
  | 'zionDining'
  | 'zionTransitStrategy'
  | 'vegasStripValleyDining'
  | 'vegasKoreanDining'
  | 'wynnGuide'
  | 'sonomaActivitiesWineries'
  | 'sonomaBackupDining';

export interface GuideSectionMeta {
  readonly id: GuideSectionId;
  readonly tabSectionCode: string;
  readonly title: LocalizedText;
  readonly intro: LocalizedText;
  readonly regionFilter: 'las-vegas' | 'wynn' | 'zion-utah' | 'sonoma-ca';
}

export interface GuideEntry {
  readonly id: string;
  readonly sectionId: GuideSectionId;
  readonly placeId: string;
  readonly secondaryPlaceIds?: readonly string[];
  readonly categoryLabel: LocalizedText;
  readonly koreanSubcategory?: 'smoke-free-soup' | 'smokeless-kbbq';
  readonly bestForLabel: LocalizedText;
  readonly distanceOrHoursLabel: LocalizedText;
  readonly ratingLabel?: string;
  readonly priceTier?: '$$' | '$$$' | '$$$$';
  readonly highlights: LocalizedText;
  readonly dateSuitabilityNote?: LocalizedText;
  readonly unresolvedCommentId?: string;
}

export type ActionAlertCategory =
  | 'cutoff'
  | 'conflict'
  | 'logistics'
  | 'mismatch'
  | 'waiver'
  | 'doc-comment'
  | 'open-meal';

export type ActionAlertPriority = 'critical' | 'high' | 'medium';

export interface UnresolvedDocComment {
  readonly id: string;
  readonly anchorId: string;
  readonly tabId: 't.0' | 't.il0qhttz33gs';
  readonly sectionTitle: LocalizedText;
  readonly quotedText: string;
  readonly placeId: string;
  readonly authorName: string;
  readonly createdTime: string;
  readonly resolved: boolean;
  readonly taggedMembersLabel: LocalizedText;
  readonly summary: LocalizedText;
  readonly vaultItemId: string;
}

export interface ActionAlert {
  readonly id: string;
  readonly sortDeadlineIso: string;
  readonly deadlineLabel: LocalizedText;
  readonly category: ActionAlertCategory;
  readonly priority: ActionAlertPriority;
  readonly status: 'open' | 'resolved';
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly placeIds: readonly string[];
  readonly travelerGroups: readonly TravelerGroupId[];
  readonly vaultItemIds?: readonly string[];
  readonly unresolvedCommentId?: string;
}

export interface ChronologicalCutoff {
  readonly id: string;
  readonly sortDateIso: string;
  readonly cutoffLabel: LocalizedText;
  readonly summary: LocalizedText;
  readonly placeId?: string;
  readonly vaultItemIds?: readonly string[];
}

export interface TripDataset {
  readonly schemaVersion: '1.0.0';
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly verifiedBaselineDate: '2026-11-28';
  readonly coreStartDate: '2026-12-19';
  readonly coreEndDate: '2027-01-02';
  readonly extendedReturnDate: '2027-02-22';
  readonly travelers: readonly TravelerMember[];
  readonly petTravelNotes: readonly LocalizedText[];
  readonly travelerGroups: readonly TravelerGroup[];
  readonly legs: readonly Leg[];
  readonly dayPlans: readonly DayPlan[];
  readonly flights: readonly FlightSegment[];
  readonly hotelStays: readonly HotelStay[];
  readonly rentalCars: readonly RentalCarSummary[];
  readonly dec26ZionShuttlePlan: CarFreeShuttlePlan;
  readonly parkMgmAriaSmokeFreeRoute: SmokeFreeRouteGuide;
  readonly diningPlan: readonly DiningReservation[];
  readonly ticketedAttractions: readonly TicketedAttraction[];
  readonly guideSections: readonly GuideSectionMeta[];
  readonly guideEntries: readonly GuideEntry[];
  readonly actionAlerts: readonly ActionAlert[];
  readonly chronologicalCutoffs: readonly ChronologicalCutoff[];
  readonly unresolvedComments: readonly UnresolvedDocComment[];
}
