/* The way from the old address (src/move) to the new one. Browsers keep saved data for each address, so the
   progress comes along in the link. It is behind the #, which browsers do not send to any server. */
import { ADDRESS } from './address.ts';
import { load, save, savedKeys } from './store.ts';

const MARK = '#moved=';
/* A link may be forged, so nothing else is taken from it. Whoever reads the values checks them anyway. */
const KEYS = /^(solved|stars|sound|music|background|language|seen-version)$/;
const LISTS = /^(solved|stars)/;

/* link: from a shared address such as #bait, without the # */
export function addressWith(link: string) {
  const all = Object.fromEntries(savedKeys().map((key) => [key, load(key)]));
  if (!Object.keys(all).length) return ADDRESS + (link && `#${link}`);
  return `${ADDRESS}${MARK}${encodeURIComponent(JSON.stringify(all))}&${link}`;
}

/* What is already at the new address stays, and what was solved at either counts. */
function merge(key: string, here: unknown, brought: unknown) {
  if (here === null) return brought;
  if (LISTS.test(key) && Array.isArray(here) && Array.isArray(brought))
    return [...new Set([...(here as unknown[]), ...(brought as unknown[])])];
  return here;
}

/* Takes over what is in the address and removes it there */
export function takeFromAddress() {
  const { hash, pathname, search } = location;
  if (!hash.startsWith(MARK)) return;
  const [packed = '', link] = hash.slice(MARK.length).split('&');
  history.replaceState(null, '', pathname + search + (link ? `#${link}` : ''));
  try {
    const all: unknown = JSON.parse(decodeURIComponent(packed));
    if (typeof all !== 'object' || !all) return;
    for (const [key, brought] of Object.entries(all))
      if (KEYS.test(key)) save(key, merge(key, load(key), brought));
  } catch {
    /* Cut off or changed: the game starts without it. */
  }
}
