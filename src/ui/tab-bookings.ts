import type {
  DiningReservation,
  FlightSegment,
  HotelStay,
  Locale,
  Place,
  RentalCarSummary,
  TicketedAttraction,
  TravelerGroup,
  TravelerMember,
  TripDataset,
} from '../types/index.ts';
import {
  type FilteredItineraryView,
  UI_LABELS,
  formatSeatsLabel,
  isCouplesOnlyBooking,
  t,
} from '../utils/index.ts';
import { createCopyButton, el } from './dom.ts';
import {
  renderCouplesOnlyBadge,
  renderGoogleMapsButton,
  renderOperationalStatusBadge,
  renderPhoneButton,
  renderRegionBadge,
} from './place-badges.ts';
import { renderSmokeFreeRouteCard, renderZionShuttleCard } from './shared-guides.ts';
import { type VaultReadContext, renderInlineVaultSection } from './vault-panel.ts';

export interface BookingsTabProps {
  readonly dataset: TripDataset;
  readonly filtered: FilteredItineraryView;
  readonly placesById: ReadonlyMap<string, Place>;
  readonly locale: Locale;
  readonly vaultCtx: VaultReadContext;
  readonly onOpenZionMap?: () => void;
}

function renderFlightCard(
  flight: FlightSegment,
  travelerGroups: readonly TravelerGroup[],
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const originPlace = placesById.get(flight.originPlaceId);
  const destPlace = placesById.get(flight.destinationPlaceId);
  const couplesOnly = isCouplesOnlyBooking(
    travelerGroups,
    flight.travelerGroups,
    flight.passengers.map((p) => p.travelerId),
  );

  const passengerChips = flight.passengers.map((p) => {
    const seatStr = p.seat ?? t(UI_LABELS.seatUnassigned, locale);
    const noteStr = p.seatNote ? ` (${t(p.seatNote, locale)})` : '';
    return el('span', {
      className: p.seat ? 'badge tabular-nums' : 'badge badge-warning tabular-nums',
      text: `${t(p.name, locale)} · ${seatStr}${noteStr}`,
    });
  });

  const actions: HTMLElement[] = [];
  if (originPlace) {
    actions.push(
      renderGoogleMapsButton(
        originPlace,
        locale,
        `📍 ${t(UI_LABELS.originAirportMaps, locale)} (${flight.originCode})`,
      ),
    );
  }
  if (destPlace) {
    actions.push(
      renderGoogleMapsButton(
        destPlace,
        locale,
        `📍 ${t(UI_LABELS.destAirportMaps, locale)} (${flight.destinationCode})`,
      ),
    );
  }

  return el(
    'article',
    {
      className: 'editorial-card',
      attrs: { 'data-flight-card': flight.id },
    },
    [
      el('div', { className: 'badge-row' }, [
        el('span', {
          className: 'badge badge-time tabular-nums',
          text: `${t(flight.dayOfWeekLabel, locale)} · ${flight.departureTimeLocal} → ${flight.arrivalTimeLocal}`,
        }),
        el('span', { className: 'badge tabular-nums', text: flight.routeLabel }),
        couplesOnly ? renderCouplesOnlyBadge(locale) : null,
        flight.cabinLabel
          ? el('span', { className: 'badge badge-sage', text: t(flight.cabinLabel, locale) })
          : null,
      ]),
      el('h3', {
        className: 'card-title tabular-nums',
        text: `✈️ ${flight.flightNumber} · ${t(flight.airline, locale)}`,
      }),
      flight.scheduleNote
        ? el('p', {
            className: 'meta-line tabular-nums',
            text: t(flight.scheduleNote, locale),
          })
        : null,
      el('div', { className: 'badge-row' }, passengerChips),
      flight.seatActionNote
        ? el('p', {
            className: 'badge badge-warning',
            text: `⚠ ${t(flight.seatActionNote, locale)}`,
          })
        : null,
      el('p', { className: 'body-copy', text: t(flight.logisticsNote, locale) }),
      actions.length > 0 ? el('div', { className: 'card-actions' }, actions) : null,
      renderInlineVaultSection([flight.vaultItemId], locale, vaultCtx),
    ],
  );
}

function renderHotelStayCard(
  stay: HotelStay,
  travelerGroups: readonly TravelerGroup[],
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const hotelPlace = placesById.get(stay.placeId);
  const jardinPlace = stay.id === 'stay-1-wynn' ? placesById.get('jardin-encore') : undefined;
  const couplesOnlyStay =
    stay.rooms.length > 0 &&
    stay.rooms.every((room) =>
      isCouplesOnlyBooking(travelerGroups, room.travelerGroups, room.assignedTravelerIds),
    );

  const roomRows = stay.rooms.map((room) =>
    el(
      'div',
      {
        className: 'divider-item',
        attrs: { 'data-hotel-room': `${stay.id}-room-${room.roomIndex}` },
      },
      [
        el('div', { className: 'badge-row' }, [
          el('span', {
            className: 'badge badge-time tabular-nums',
            text: `${t(UI_LABELS.roomNumberPrefix, locale)} ${room.roomIndex} · ${t(room.datesLabel, locale)}`,
          }),
          el('span', { className: 'badge', text: t(room.capacityLabel, locale) }),
          el('span', {
            className: 'badge tabular-nums',
            text: `${t(UI_LABELS.freeCancellationDeadline, locale)}: ${t(room.freeCancelCutoffLabel, locale)}`,
          }),
        ]),
        el('h4', { className: 'card-title', text: t(room.roomType, locale) }),
        el('p', {
          className: 'secondary-copy',
          text: `👥 ${t(room.assignedGuestsLabel, locale)}`,
        }),
        room.capacityWarning
          ? el('p', {
              className: 'badge badge-closed',
              text: `⚠ ${t(room.capacityWarning, locale)}`,
            })
          : null,
        room.petPolicyWarning
          ? el('p', {
              className: 'badge badge-warning',
              text: `🐾 ${t(room.petPolicyWarning, locale)}`,
            })
          : null,
        room.rateEligibilityReminder
          ? el('p', {
              className: 'badge badge-warning',
              text: `🪪 ${t(room.rateEligibilityReminder, locale)}`,
            })
          : null,
        renderInlineVaultSection([room.vaultItemId], locale, vaultCtx),
      ],
    ),
  );

  return el(
    'article',
    {
      className: 'editorial-card',
      attrs: { 'data-hotel-stay': stay.id },
    },
    [
      el('div', { className: 'badge-row' }, [
        hotelPlace ? renderRegionBadge(hotelPlace, locale) : null,
        couplesOnlyStay ? renderCouplesOnlyBadge(locale) : null,
        stay.isSmokeFree
          ? el('span', {
              className: 'badge badge-sage',
              text: `🌿 ${t(UI_LABELS.smokeFreeResort, locale)}`,
            })
          : null,
        jardinPlace ? renderOperationalStatusBadge(jardinPlace, locale) : null,
      ]),
      el('h3', { className: 'card-title', text: `🏨 ${t(stay.title, locale)}` }),
      el('p', { className: 'meta-line', text: stay.address }),
      el('p', {
        className: 'secondary-copy tabular-nums',
        text: `${t(UI_LABELS.checkInLabel, locale)}: ${t(stay.checkInLabel, locale)} · ${t(UI_LABELS.checkOutLabel, locale)}: ${t(stay.checkOutLabel, locale)}`,
      }),
      stay.smokeFreeNote
        ? el('p', {
            className: 'secondary-copy',
            text: `🌿 ${t(stay.smokeFreeNote, locale)}`,
          })
        : null,
      el('p', {
        className: 'secondary-copy',
        text: `🅿️ ${t(UI_LABELS.parkingLabel, locale)}: ${t(stay.parkingSummary, locale)}`,
      }),
      el('p', {
        className: 'body-copy',
        text: `✦ ${t(UI_LABELS.perksAndCreditsLabel, locale)}: ${t(stay.perksAndPoliciesSummary, locale)}`,
      }),
      el('p', {
        className: 'meta-line tabular-nums',
        text: `⏰ ${t(stay.freeCancelSummary, locale)}`,
      }),
      el('div', { className: 'card-actions' }, [
        hotelPlace ? renderGoogleMapsButton(hotelPlace, locale) : null,
        renderPhoneButton(stay.phone, locale),
      ]),
      el('div', { className: 'divider-list' }, roomRows),
    ],
  );
}

function renderDiningReservationRow(
  reservation: DiningReservation,
  travelerGroups: readonly TravelerGroup[],
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const venue = placesById.get(reservation.placeId);
  const couplesOnly = isCouplesOnlyBooking(
    travelerGroups,
    reservation.travelerGroups,
    reservation.participantIds,
  );
  return el(
    'div',
    {
      className: 'divider-item',
      attrs: { 'data-dining-reservation': reservation.id },
    },
    [
      el('div', { className: 'badge-row' }, [
        el('span', {
          className: 'badge badge-time tabular-nums',
          text: `${t(reservation.dayOfWeekLabel, locale)} · ${reservation.timeLabel}`,
        }),
        el('span', {
          className: reservation.status === 'conflict' ? 'badge badge-closed' : 'badge badge-sage',
          text: t(reservation.statusBadge, locale),
        }),
        couplesOnly ? renderCouplesOnlyBadge(locale) : null,
        reservation.usesSmokeFreeRoute
          ? el('span', {
              className: 'badge badge-sage',
              text: `🌿 ${t(UI_LABELS.smokeFreeRoute, locale)}`,
            })
          : null,
      ]),
      el('h4', {
        className: 'card-title',
        text: `${venue ? t(venue.name, locale) : reservation.placeId} · ${t(reservation.partyLabel, locale)}`,
      }),
      reservation.cancelCutoffLabel
        ? el('p', {
            className: 'meta-line tabular-nums',
            text: `⏰ ${t(reservation.cancelCutoffLabel, locale)}`,
          })
        : null,
      el('p', { className: 'secondary-copy', text: t(reservation.publicNotes, locale) }),
      venue
        ? el('div', { className: 'card-actions' }, [
            renderGoogleMapsButton(venue, locale),
            venue.phone ? renderPhoneButton(venue.phone, locale) : null,
          ])
        : null,
      reservation.vaultItemId
        ? renderInlineVaultSection([reservation.vaultItemId], locale, vaultCtx)
        : null,
    ],
  );
}

function renderTicketedAttractionCard(
  attr: TicketedAttraction,
  travelerGroups: readonly TravelerGroup[],
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const venue = placesById.get(attr.placeId);
  const plusCode = venue?.plusCode;
  const couplesOnly = isCouplesOnlyBooking(
    travelerGroups,
    attr.travelerGroups,
    attr.participantIds,
  );

  return el(
    'article',
    {
      className: 'editorial-card',
      attrs: { 'data-ticketed-attraction': attr.id },
    },
    [
      el('div', { className: 'badge-row' }, [
        venue ? renderRegionBadge(venue, locale) : null,
        couplesOnly ? renderCouplesOnlyBadge(locale) : null,
        el('span', { className: 'badge tabular-nums', text: t(attr.partyLabel, locale) }),
      ]),
    el('h4', { className: 'card-title', text: `🎟️ ${t(attr.eventTitle, locale)}` }),
    el('p', { className: 'secondary-copy tabular-nums', text: t(attr.timingSummary, locale) }),
    el('div', { className: 'callout-banner hazard' }, [
      el('strong', {
        className: 'body-copy tabular-nums',
        text: `⚠ ${t(attr.criticalCutoffWarning, locale)}`,
      }),
    ]),
    el(
      'ul',
      { className: 'secondary-copy' },
      attr.rulesAndTips.map((tip) => el('li', { text: t(tip, locale) })),
    ),
    attr.refundCutoffLabel
      ? el('p', {
          className: 'meta-line tabular-nums',
          text: `⏰ ${t(attr.refundCutoffLabel, locale)}`,
        })
      : null,
    venue
      ? el('div', { className: 'card-actions' }, [
          renderGoogleMapsButton(venue, locale),
          plusCode
            ? createCopyButton(
                plusCode,
                `📋 ${t(UI_LABELS.copyPlusCode, locale)}: ${plusCode}`,
                t(UI_LABELS.copiedText, locale),
              )
            : null,
          venue.phone ? renderPhoneButton(venue.phone, locale) : null,
        ])
      : null,
    renderInlineVaultSection([attr.vaultItemId], locale, vaultCtx),
  ]);
}

function renderRentalCarCard(
  car: RentalCarSummary,
  travelers: readonly TravelerMember[],
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const avisPlace = placesById.get(car.placeId);
  const driver = travelers.find((tr) => tr.id === car.driverId);
  const driverName = driver ? t(driver.name, locale) : car.driverId;

  const shortfall = car.secondVehicleShortfall;
  const shortfallBanner = shortfall
    ? el(
        'div',
        { className: shortfall.required ? 'callout-banner hazard' : 'callout-banner sage' },
        [
          el('p', {
            className: 'callout-kicker tabular-nums',
            text: `${shortfall.required ? '⚠' : '✓'} ${t(shortfall.windowLabel, locale)}`,
          }),
          el('p', {
            className: 'body-copy',
            text: t(shortfall.summary, locale),
          }),
        ],
      )
    : null;

  return el(
    'article',
    {
      className: 'editorial-card',
      attrs: { 'data-rental-car': car.id },
    },
    [
      el('div', { className: 'badge-row' }, [
        avisPlace ? renderRegionBadge(avisPlace, locale) : null,
        el('span', {
          className: 'badge tabular-nums',
          text: `${car.provider} · ${formatSeatsLabel(car.seats, locale)}`,
        }),
        el('span', {
          className: 'badge badge-sage',
          text: `👤 ${t(UI_LABELS.rentalCarDriverLabel, locale)}: ${driverName}`,
        }),
      ]),
      el('h3', {
        className: 'card-title',
        text: `🚙 ${t(UI_LABELS.carRental, locale)}: ${t(car.vehicleLabel, locale)}`,
      }),
      shortfallBanner,
      el('p', {
        className: 'secondary-copy tabular-nums',
        text: `🔑 ${t(car.pickUpTimeLabel, locale)} — ${t(car.pickUpNote, locale)}`,
      }),
      el('p', {
        className: 'secondary-copy tabular-nums',
        text: `🏁 ${t(car.dropOffTimeLabel, locale)} — ${t(car.dropOffNote, locale)}`,
      }),
      car.zionTunnelWidthNote
        ? el('p', {
            className: 'secondary-copy',
            text: `⛰ ${t(car.zionTunnelWidthNote, locale)}`,
          })
        : null,
      el(
        'ul',
        { className: 'secondary-copy' },
        car.requirements.map((req) => el('li', { text: t(req, locale) })),
      ),
      avisPlace
        ? el('div', { className: 'card-actions' }, [
            renderGoogleMapsButton(avisPlace, locale),
            avisPlace.phone ? renderPhoneButton(avisPlace.phone, locale) : null,
          ])
        : null,
      renderInlineVaultSection([car.vaultItemId], locale, vaultCtx),
    ],
  );
}

export function renderBookingsTab(props: BookingsTabProps): HTMLElement {
  const { dataset, filtered, placesById, locale, vaultCtx, onOpenZionMap } = props;

  // Section 1: Flights
  const flightsSection = el('section', { className: 'card-stack', id: 'sec-flights' }, [
    el('h2', { className: 'section-heading', text: t(UI_LABELS.flightsSectionTitle, locale) }),
    ...filtered.flights.map((flight) =>
      renderFlightCard(flight, dataset.travelerGroups, placesById, locale, vaultCtx),
    ),
  ]);

  // Section 2: Hotels & Room Assignments
  const hotelsSection = el('section', { className: 'card-stack', id: 'sec-hotels' }, [
    el('h2', { className: 'section-heading', text: t(UI_LABELS.hotelsSectionTitle, locale) }),
    ...filtered.hotelStays.map((stay) =>
      renderHotelStayCard(stay, dataset.travelerGroups, placesById, locale, vaultCtx),
    ),
  ]);

  // Section 3: Rental Cars, Smoke-Free Tram & Zion Shuttle
  const carCards = dataset.rentalCars.map((car) =>
    renderRentalCarCard(car, dataset.travelers, placesById, locale, vaultCtx),
  );

  const petCard = el('article', { className: 'editorial-card sandstone' }, [
    el('h3', { className: 'card-title', text: `🐾 ${t(UI_LABELS.petTravelHeading, locale)}` }),
    el(
      'ul',
      { className: 'body-copy' },
      dataset.petTravelNotes.map((note) => el('li', { text: t(note, locale) })),
    ),
  ]);

  const transitSection = el('section', { className: 'card-stack', id: 'sec-transit' }, [
    el('h2', { className: 'section-heading', text: t(UI_LABELS.transitSectionTitle, locale) }),
    ...carCards,
    renderSmokeFreeRouteCard(dataset.parkMgmAriaSmokeFreeRoute, placesById, locale, false),
    renderZionShuttleCard(dataset.dec26ZionShuttlePlan, placesById, locale, false, onOpenZionMap),
    petCard,
  ]);

  // Section 4: Dining Reservations & Ticketed Attractions
  const diningAndTicketsSection = el(
    'section',
    { className: 'card-stack', id: 'sec-dining-tickets' },
    [
      el('h2', {
        className: 'section-heading',
        text: t(UI_LABELS.diningAndTicketsSectionTitle, locale),
      }),
      ...filtered.ticketedAttractions.map((attr) =>
        renderTicketedAttractionCard(attr, dataset.travelerGroups, placesById, locale, vaultCtx),
      ),
      el('article', { className: 'editorial-card' }, [
        el(
          'div',
          { className: 'divider-list' },
          filtered.diningPlan.map((reservation) =>
            renderDiningReservationRow(
              reservation,
              dataset.travelerGroups,
              placesById,
              locale,
              vaultCtx,
            ),
          ),
        ),
      ]),
    ],
  );

  return el('div', { className: 'view-stack', id: 'panel-bookings' }, [
    flightsSection,
    hotelsSection,
    transitSection,
    diningAndTicketsSection,
  ]);
}
