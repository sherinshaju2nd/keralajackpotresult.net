/**
 * Google tag (Google Tag Manager container) and the AdSense script, on every page.
 *
 * Both are heavy and used to compete with the page itself for a phone's connection, which delayed
 * the first paint by about two seconds. They now load on the visitor's first touch, scroll, mouse
 * move or key press, or FALLBACK_MS after the page has loaded if there is none.
 *
 * The container id can be changed with GOOGLE_TAG_ID; the privacy policy names both tools, so
 * update it too if either is ever removed or replaced.
 */
const GOOGLE_TAG_ID = process.env.GOOGLE_TAG_ID ?? "GTM-WVDMQKXJ";

/** AdSense publisher id: the account meta tag, the ad script and public/ads.txt must all match it. */
export const ADSENSE_CLIENT = "ca-pub-8501431466609066";

/** How long after the load event the scripts start for a visitor who does not touch the page. */
const FALLBACK_MS = 6000;

/** Only letters, digits and dashes are allowed in the id, so it can never break out of the script. */
const SAFE_ID = /^[A-Z0-9-]+$/i.test(GOOGLE_TAG_ID) ? GOOGLE_TAG_ID : "";

const SOURCES = [
  ...(SAFE_ID ? [{ src: `https://www.googletagmanager.com/gtm.js?id=${SAFE_ID}` }] : []),
  {
    src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`,
    crossOrigin: "anonymous",
  },
];

const INIT = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
(() => {
  const events = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'];
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    events.forEach((name) => window.removeEventListener(name, start));
    ${JSON.stringify(SOURCES)}.forEach((source) => {
      document.head.appendChild(Object.assign(document.createElement('script'), { async: true, ...source }));
    });
  };
  events.forEach((name) => window.addEventListener(name, start, { passive: true }));
  window.addEventListener('load', () => setTimeout(start, ${FALLBACK_MS}));
})();`;

const GoogleTag = () => (
  // The scripts it adds sit in <head> before hydration, and React compares them with this one.
  <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: INIT }} />
);

export default GoogleTag;
