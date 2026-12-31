import styleVersion from "./styleVersion.js";
// Site settings. `today` is computed at build time (UTC), so "Today / Yesterday" labels never go stale.
export default {
  name: "MaxCrit",
  wordA: "MAX",
  wordB: "CRIT",
  tagline: "Mobile gaming news and player hub",
  // Official social profiles: header and footer icons, Organization sameAs.
  social: { facebook: "https://www.facebook.com/maxcritdotcom/" },
  url: "https://maxcrit.com",
  // IndexNow key (public by design: it is served at /<key>.txt to prove we own the domain).
  indexnowKey: "f1070469cabd0dc624020d7003357fc9",
  description: "Mobile gaming news from official sources, plus patch trackers, tier lists and guides for the iOS and Android games people actually play.",
  lang: "en",
  locale: "en_US",
  // Top bar: the six games with app icons, in order.
  hot: ["pokemon-go", "pubg-mobile", "clash-of-clans", "brawl-stars", "marvel-snap", "clash-royale"],
  build: styleVersion,
  theme: process.env.MC_THEME || "",
  today: new Date().toISOString().slice(0, 10),
  publisher: "Dániel Csáki",
  editor: "Dániel Csáki",
  // Legal notice (Hungarian Ekertv. 4. §, GDPR Art. 13). Fill in before launch; lib/check.js warns while any "[...]" remains.
  legal: {
    // false while the site earns nothing (no ads, affiliate links or paid content): a simple operator box, no address.
    // Set to true when monetising: the full legal notice (Ekertv. 4. §) with address, registration and tax number appears.
    commercial: false,
    operator: "Dániel Csáki (private individual)",
    address: "[REGISTERED ADDRESS]",
    registry: "", // only for a company or sole trader
    tax: "", // only for a company or sole trader
    host: { name: "Rackhost Zrt.", address: "6722 Szeged, Tisza Lajos körút 41., Hungary", email: "info@rackhost.hu" },
    logDays: 30, // how long the host keeps server logs; confirm with the host
    updated: "2026-12-31",
    termsUpdated: "2026-12-31", // terms.md only
  },
  // Analytics IDs. A tag is only output once its ID is filled in.
  //  - Cloudflare Web Analytics: cookieless, runs for everyone (token from the Cloudflare dashboard)
  //  - Google Analytics 4: sets cookies, so it loads only after the visitor accepts (Measurement ID "G-...")
  analytics: { cloudflare: "ca97cd5a05dc41198769fd1c1493bd1d", ga4: "G-46VY0T47Z0", gaMonths: 14 },
  // Services that need consent. The banner appears when at least one is set.
  consent: {
    analytics: { name: "Google Analytics 4", purpose: "see which pages are read and how people find the site", privacy: "https://policies.google.com/privacy" },
    ads: null,
  },
  email: "info@maxcrit.com",
};
