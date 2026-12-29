/* Installable app: registers the service worker, looks for new versions and points them out. */
import { $ } from './view.ts';

/* How often an open page checks, in milliseconds */
const INTERVAL = 5 * 60 * 1000;

/* Empty during development, the build fills it in (vite.config.ts) */
export const version = document.querySelector<HTMLMetaElement>('meta[name=version]')?.content ?? '';

export function startServiceWorker() {
  $('reload').onclick = () => location.reload();
  if (!('serviceWorker' in navigator) || !version) return;
  const worker = navigator.serviceWorker;
  /* Browsers do not reliably look for a new offline copy by themselves */
  const update = async () => {
    try {
      await (await worker.register('./service-worker.js', { updateViaCache: 'none' })).update();
    } catch {}
  };
  void update();
  const updateIfVisible = () => {
    if (!document.hidden) void update();
  };
  setInterval(updateIfVisible, INTERVAL);
  document.addEventListener('visibilitychange', updateIfVisible);

  /* The service worker also changes on the first visit or if the page already came fresh from the network.
     The page is only outdated if the service worker has deleted the files of its own version.
     src/style.css hides the notice during a round. */
  const compare = async () => {
    $('update').hidden = await caches.has('browser-game-template-files-' + version);
  };
  worker.addEventListener('controllerchange', () => {
    /* The browser reports the change before the old files are deleted */
    const { controller } = worker;
    if (!controller) return;
    if (controller.state === 'activated') void compare();
    else
      controller.addEventListener('statechange', () => {
        if (controller.state === 'activated') void compare();
      });
  });
}
