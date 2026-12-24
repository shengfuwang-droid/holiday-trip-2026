import './styles/tokens.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/zion-trail-map.css';
import './styles/phone-view.css';
import { encryptedVaultEnvelope, places, tripDataset } from './data/index.ts';
import { createPwaStatusStore, registerCanyonServiceWorker } from './pwa/index.ts';
import { mountHolidayTripApp } from './ui/index.ts';
import { getPacificNow } from './utils/index.ts';

const pwaStatusStore = createPwaStatusStore();

const appRoot = document.querySelector<HTMLElement>('#app');
if (appRoot) {
  const pacificNow = getPacificNow();
  mountHolidayTripApp(appRoot, {
    dataset: tripDataset,
    places,
    vaultEnvelope: encryptedVaultEnvelope,
    pwaStatusStore,
    initialTodayDate: pacificNow.dateIso,
    initialNowMinutes: pacificNow.minutesFromMidnight,
  });
}

void registerCanyonServiceWorker(pwaStatusStore);
