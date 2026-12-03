import type { TripDataset } from '../types/index.ts';
import {
  dec26ZionShuttlePlan,
  diningPlan,
  flights,
  hotelStays,
  parkMgmAriaSmokeFreeRoute,
  rentalCars,
  ticketedAttractions,
} from './bookings-public.ts';
import { dayPlans } from './day-plans.ts';
import {
  actionAlerts,
  chronologicalCutoffs,
  guideEntries,
  guideSections,
  unresolvedComments,
} from './guides-and-alerts.ts';
import {
  legs,
  petTravelNotes,
  travelerGroups,
  travelers,
} from './travelers-and-legs.ts';

export const tripDataset: TripDataset = {
  schemaVersion: '1.0.0',
  title: {
    en: 'Holiday Itinerary: Las Vegas, Zion National Park & Sonoma',
    'zh-TW': '年末家庭旅遊總覽：Las Vegas, Zion National Park & Sonoma',
  },
  subtitle: {
    en: 'Dec 19, 2026 – Jan 2, 2027 (+ Feb 22 Return) · 7 Family Travelers Across 3 Generations',
    'zh-TW': '2026年12月19日 – 2027年1月2日（含 2/22 Likuan Chen 返程）· 三代七人同行雙語隨身指南',
  },
  verifiedBaselineDate: '2026-11-28',
  coreStartDate: '2026-12-19',
  coreEndDate: '2027-01-02',
  extendedReturnDate: '2027-02-22',
  travelers,
  petTravelNotes,
  travelerGroups,
  legs,
  dayPlans,
  flights,
  hotelStays,
  rentalCars,
  dec26ZionShuttlePlan,
  parkMgmAriaSmokeFreeRoute,
  diningPlan,
  ticketedAttractions,
  guideSections,
  guideEntries,
  actionAlerts,
  chronologicalCutoffs,
  unresolvedComments,
};
