import type {
  ActionAlert,
  DayPlan,
  DiningReservation,
  FlightSegment,
  HotelStay,
  Leg,
  TicketedAttraction,
  TravelerGroup,
  TravelerGroupId,
  TripDataset,
} from '../types/index.ts';

export function isValidTravelerGroupId(value: unknown): value is TravelerGroupId {
  return (
    value === 'all' ||
    value === 'dec26-zion' ||
    value === 'dec26-antelope' ||
    value === 'couples-dec19-21'
  );
}

export function normalizeTravelerGroupId(groupInput: unknown): TravelerGroupId {
  if (isValidTravelerGroupId(groupInput)) {
    return groupInput;
  }
  return 'all';
}

export interface FilteredItineraryView {
  readonly groupId: TravelerGroupId;
  readonly group: TravelerGroup;
  readonly legs: readonly Leg[];
  readonly dayPlans: readonly DayPlan[];
  readonly flights: readonly FlightSegment[];
  readonly hotelStays: readonly HotelStay[];
  readonly diningPlan: readonly DiningReservation[];
  readonly ticketedAttractions: readonly TicketedAttraction[];
  readonly actionAlerts: readonly ActionAlert[];
}

function matchesGroup(
  itemGroups: readonly TravelerGroupId[],
  targetGroup: TravelerGroupId,
): boolean {
  if (targetGroup === 'all') {
    return true;
  }
  return itemGroups.includes(targetGroup);
}

export function filterItineraryByGroup(
  dataset: TripDataset,
  groupInput: TravelerGroupId | string,
): FilteredItineraryView {
  const groupId = normalizeTravelerGroupId(groupInput);
  const group =
    dataset.travelerGroups.find((g) => g.id === groupId) ?? dataset.travelerGroups[0]!;

  if (groupId === 'all') {
    return {
      groupId,
      group,
      legs: dataset.legs,
      dayPlans: dataset.dayPlans,
      flights: dataset.flights,
      hotelStays: dataset.hotelStays,
      diningPlan: dataset.diningPlan,
      ticketedAttractions: dataset.ticketedAttractions,
      actionAlerts: sortActionAlertsChronologically(dataset.actionAlerts),
    };
  }

  const dedicatedDateSet = group.dedicatedDates ? new Set(group.dedicatedDates) : null;

  const dayPlans: DayPlan[] = [];
  for (const day of dataset.dayPlans) {
    if (dedicatedDateSet && !dedicatedDateSet.has(day.date)) {
      continue;
    }
    const matchingItems = day.items.filter((item) =>
      matchesGroup(item.travelerGroups, groupId),
    );
    if (matchingItems.length > 0 || matchesGroup(day.travelerGroups, groupId)) {
      dayPlans.push({
        ...day,
        items: matchingItems,
      });
    }
  }

  const activeLegIds = new Set(dayPlans.map((d) => d.legId));
  const legs = dataset.legs.filter((leg) => activeLegIds.has(leg.id));

  const flights = dataset.flights.filter((flight) => {
    if (dedicatedDateSet && !dedicatedDateSet.has(flight.date)) {
      return false;
    }
    return matchesGroup(flight.travelerGroups, groupId);
  });

  const hotelStays: HotelStay[] = [];
  for (const stay of dataset.hotelStays) {
    const matchingRooms = stay.rooms.filter((room) =>
      matchesGroup(room.travelerGroups, groupId),
    );
    if (matchingRooms.length > 0) {
      hotelStays.push({
        ...stay,
        rooms: matchingRooms,
      });
    }
  }

  const diningPlan = dataset.diningPlan.filter((reservation) => {
    if (dedicatedDateSet && !dedicatedDateSet.has(reservation.date)) {
      return false;
    }
    return matchesGroup(reservation.travelerGroups, groupId);
  });

  const ticketedAttractions = dataset.ticketedAttractions.filter((attr) => {
    if (dedicatedDateSet && !dedicatedDateSet.has(attr.date)) {
      return false;
    }
    return matchesGroup(attr.travelerGroups, groupId);
  });

  const actionAlerts = sortActionAlertsChronologically(
    dataset.actionAlerts.filter((alert) => matchesGroup(alert.travelerGroups, groupId)),
  );

  return {
    groupId,
    group,
    legs,
    dayPlans,
    flights,
    hotelStays,
    diningPlan,
    ticketedAttractions,
    actionAlerts,
  };
}

export function sortActionAlertsChronologically(
  alerts: readonly ActionAlert[],
): ActionAlert[] {
  return [...alerts].sort((a, b) => a.sortDeadlineIso.localeCompare(b.sortDeadlineIso));
}
