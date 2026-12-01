import type {
  DiningReservation,
  FlightSegment,
  HotelStay,
  Locale,
  Place,
  TicketedAttraction,
  TravelerGroupId,
  TripDataset,
} from '../types/index.ts';
import { UI_LABELS, type FilteredItineraryView, formatSeatsLabel, t } from '../utils/index.ts';
import { createCopyButton, el } from './dom.ts';
import {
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
  readonly onSelectGroup: (groupId: TravelerGroupId) => void;
}

function renderFlightCard(
  flight: FlightSegment,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const originPlace = placesById.get(flight.originPlaceId);
  const destPlace = placesById.get(flight.destinationPlaceId);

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
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const hotelPlace = placesById.get(stay.placeId);
  const jardinPlace = stay.id === 'stay-1-wynn' ? placesById.get('jardin-encore') : undefined;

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
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const venue = placesById.get(reservation.placeId);
  return el('div', { className: 'divider-item' }, [
    el('div', { className: 'badge-row' }, [
      el('span', {
        className: 'badge badge-time tabular-nums',
        text: `${t(reservation.dayOfWeekLabel, locale)} · ${reservation.timeLabel}`,
      }),
      el('span', {
        className: reservation.status === 'conflict' ? 'badge badge-closed' : 'badge badge-sage',
        text: t(reservation.statusBadge, locale),
      }),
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
  ]);
}

function renderTicketedAttractionCard(
  attr: TicketedAttraction,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const venue = placesById.get(attr.placeId);
  const plusCode = venue?.plusCode;

  return el('article', { className: 'editorial-card' }, [
    el('div', { className: 'badge-row' }, [
      venue ? renderRegionBadge(venue, locale) : null,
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

export function renderBookingsTab(props: BookingsTabProps): HTMLElement {
  const { dataset, filtered, placesById, locale, vaultCtx, onSelectGroup } = props;

  // Group Filter Bar (allows viewing all 6 flights + 13 rooms or household slice)
  const groupChips = dataset.travelerGroups.map((group) => {
    const active = group.id === filtered.groupId;
    const chip = el('button', {
      id: `bookings-group-${group.id}`,
      className: 'chip',
      text: t(group.shortLabel, locale),
      attrs: {
        type: 'button',
        'aria-pressed': String(active),
      },
    });
    chip.addEventListener('click', () => onSelectGroup(group.id));
    return chip;
  });

  const scopeBanner = el(
    'section',
    {
      className: 'editorial-card sandstone group-filter-panel',
      attrs: { 'data-active-group': filtered.groupId },
    },
    [
      el('p', {
        className: 'section-kicker',
        text: t(UI_LABELS.travelerGroupFilterLabel, locale),
      }),
      el('div', { className: 'wrap-rail group-chip-rail' }, groupChips),
      filtered.groupId === 'all'
        ? el('p', {
            className: 'secondary-copy group-filter-desc',
            text: t(UI_LABELS.bookingsScopeAll, locale),
          })
        : el('div', { className: 'card-actions' }, [
            el('p', {
              className: 'secondary-copy',
              text: `${t(filtered.group.label, locale)}`,
            }),
            (() => {
              const resetBtn = el('button', {
                className: 'btn',
                text: t(UI_LABELS.bookingsShowAllBtn, locale),
                attrs: { type: 'button' },
              });
              resetBtn.addEventListener('click', () => onSelectGroup('all'));
              return resetBtn;
            })(),
          ]),
    ],
  );

  // Section 1: Flights
  const flightsSection = el('section', { className: 'card-stack', id: 'sec-flights' }, [
    el('h2', { className: 'section-heading', text: t(UI_LABELS.flightsSectionTitle, locale) }),
    ...filtered.flights.map((flight) => renderFlightCard(flight, placesById, locale, vaultCtx)),
  ]);

  // Section 2: Hotels & Room Assignments
  const hotelsSection = el('section', { className: 'card-stack', id: 'sec-hotels' }, [
    el('h2', { className: 'section-heading', text: t(UI_LABELS.hotelsSectionTitle, locale) }),
    ...filtered.hotelStays.map((stay) => renderHotelStayCard(stay, placesById, locale, vaultCtx)),
  ]);

  // Section 3: Rental Car, 2nd Vehicle Shortfall, Smoke-Free Tram & Zion Shuttle
  const car = dataset.rentalCar;
  const avisPlace = placesById.get(car.placeId);

  const carCard = el('article', { className: 'editorial-card' }, [
    el('div', { className: 'badge-row' }, [
      avisPlace ? renderRegionBadge(avisPlace, locale) : null,
      el('span', {
        className: 'badge tabular-nums',
        text: `${car.provider} · ${formatSeatsLabel(car.seats, locale)}`,
      }),
    ]),
    el('h3', {
      className: 'card-title',
      text: `🚙 ${t(UI_LABELS.carRental, locale)}: ${t(car.vehicleLabel, locale)}`,
    }),
    el('div', { className: 'callout-banner hazard' }, [
      el('p', {
        className: 'callout-kicker tabular-nums',
        text: `⚠ ${t(car.secondVehicleShortfall.windowLabel, locale)}`,
      }),
      el('p', {
        className: 'body-copy',
        text: t(car.secondVehicleShortfall.summary, locale),
      }),
    ]),
    el('p', {
      className: 'secondary-copy tabular-nums',
      text: `🔑 ${t(car.pickUpTimeLabel, locale)} — ${t(car.pickUpNote, locale)}`,
    }),
    el('p', {
      className: 'secondary-copy tabular-nums',
      text: `🏁 ${t(car.dropOffTimeLabel, locale)} — ${t(car.dropOffNote, locale)}`,
    }),
    el('p', {
      className: 'secondary-copy',
      text: `⛰ ${t(car.zionTunnelWidthNote, locale)}`,
    }),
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
  ]);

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
    carCard,
    renderSmokeFreeRouteCard(dataset.parkMgmAriaSmokeFreeRoute, placesById, locale, false),
    renderZionShuttleCard(dataset.dec26ZionShuttlePlan, placesById, locale, false),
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
        renderTicketedAttractionCard(attr, placesById, locale, vaultCtx),
      ),
      el('article', { className: 'editorial-card' }, [
        el(
          'div',
          { className: 'divider-list' },
          filtered.diningPlan.map((reservation) =>
            renderDiningReservationRow(reservation, placesById, locale, vaultCtx),
          ),
        ),
      ]),
    ],
  );

  return el('div', { className: 'view-stack', id: 'panel-bookings' }, [
    scopeBanner,
    flightsSection,
    hotelsSection,
    transitSection,
    diningAndTicketsSection,
  ]);
}
