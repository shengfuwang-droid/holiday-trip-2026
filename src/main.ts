import './styles/tokens.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/phone-view.css';
import { encryptedVaultEnvelope, places, tripDataset } from './data/index.ts';
import { createPwaStatusStore, registerCanyonServiceWorker } from './pwa/index.ts';
import { mountHolidayTripApp } from './ui/index.ts';

const pwaStatusStore = createPwaStatusStore();

const appRoot = document.querySelector<HTMLElement>('#app');
if (appRoot) {
  mountHolidayTripApp(appRoot, {
    dataset: tripDataset,
    places,
    vaultEnvelope: encryptedVaultEnvelope,
    pwaStatusStore,
  });
}

void registerCanyonServiceWorker(pwaStatusStore);
