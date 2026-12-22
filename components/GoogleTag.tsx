/**
 * Google tag (Google Tag Manager container), placed at the top of <head> on every page as Google's
 * setup screen asks. The container id can be changed with GOOGLE_TAG_ID; the privacy policy names
 * the tool, so update it too if the tag is ever removed or replaced.
 */
const GOOGLE_TAG_ID = process.env.GOOGLE_TAG_ID ?? "GTM-WVDMQKXJ";

/** Only letters, digits and dashes are allowed in the id, so it can never break out of the script. */
const SAFE_ID = /^[A-Z0-9-]+$/i.test(GOOGLE_TAG_ID) ? GOOGLE_TAG_ID : "";

const INIT = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`;

const GoogleTag = () =>
  SAFE_ID ? (
    <>
      <script async src={`https://www.googletagmanager.com/gtm.js?id=${SAFE_ID}`} />
      {/* AdSense adds its own <script> to the top of <head> before hydration, and React compares it with this one. */}
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: INIT }} />
    </>
  ) : null;

export default GoogleTag;
