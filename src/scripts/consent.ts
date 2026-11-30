/*
 * Analytics con consenso previo (SPEC.md · Analytics e cookie).
 * Consent Mode v2 tutto «denied» di default; gtm.js si carica solo dopo «Aceptar».
 */
const GTM_ID = 'GTM-NJD7NTRT';
const KEY = 'consent';

export {};

type Choice = 'granted' | 'denied';
type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: Gtag;
  }
}

window.dataLayer = window.dataLayer || [];
window.gtag = function () {
  // gtag vuole proprio l'oggetto arguments, non un array
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
};

function read(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

const stored = read();
window.gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: stored === 'granted' ? 'granted' : 'denied',
});

let loaded = false;
function loadGtm() {
  if (loaded) return;
  loaded = true;
  window.gtag('js', new Date());
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(s);
}

function clearGaCookies() {
  const host = location.hostname;
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim();
    if (!/^_ga/.test(name)) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
    }
  }
}

const banner = document.querySelector<HTMLElement>('#cookies')!;

function choose(v: Choice) {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* modalità privata: vale solo per questa visita */
  }
  window.gtag('consent', 'update', { analytics_storage: v });
  if (v === 'granted') loadGtm();
  else clearGaCookies();
  banner.hidden = true;
}

banner.querySelector('[data-consent="granted"]')!.addEventListener('click', () => choose('granted'));
banner.querySelector('[data-consent="denied"]')!.addEventListener('click', () => choose('denied'));
// «Cookies» (indice delle riforme, pagina /cookies/): riapre il banner
document.querySelectorAll('[data-cookie-prefs]').forEach((btn) =>
  btn.addEventListener('click', () => {
    btn.closest('dialog')?.close();
    banner.hidden = false;
    banner.querySelector('button')?.focus();
  }),
);

if (stored === 'granted') loadGtm();
else if (stored === null) banner.hidden = false;
