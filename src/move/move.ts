/* The page at the old address (GitHub Pages). Browsers go straight on to the new one, with the progress.
   The installed app belongs to the old address for good, so it explains how to install the new one. */
import { ADDRESS } from '../address.ts';
import { chosenLanguage, useLanguage } from '../i18n.ts';
import { addressWith } from '../transfer.ts';
import { $ } from '../view.ts';

/* Replaces the offline copy of the game, which would otherwise still start without a network */
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }).catch(() => {
    /* No network, or not allowed here */
  });

const target = addressWith(location.hash.slice(1));
if (matchMedia('(display-mode: standalone)').matches) {
  useLanguage(chosenLanguage());
  const go = $('go', HTMLAnchorElement);
  go.textContent = new URL(ADDRESS).host;
  go.href = target;
  $('move').hidden = false;
} else location.replace(target);
