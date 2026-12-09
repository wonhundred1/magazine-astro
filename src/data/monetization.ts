/**
 * Single switchboard for ads and affiliate links on the magazine.
 *
 * Nothing on the public site changes until a value in this file is filled in:
 *  - `adsense.client` is empty  -> no AdSense script, no ad units, no <ins> tags
 *  - an affiliate template is empty -> no affiliate box is rendered at all
 *
 * So this file can ship as-is on `main` without showing ads or links anywhere.
 */

// Public AdSense client id of the site that hosts the units, e.g. 'ca-pub-1164265543802641'.
// Read from the build environment first (Cloudflare Pages env var PUBLIC_ADSENSE_CLIENT),
// so the id does not have to live in git.
const clientFromEnv = (import.meta.env.PUBLIC_ADSENSE_CLIENT ?? '').trim();

export const adsense = {
  client: clientFromEnv,
  /** Manual units. Leave empty to run Auto ads only (recommended on first approval). */
  articleTopSlot: '',
  articleEndSlot: '',
  /** Auto ads: one loader script in <head>; placement is decided by Google. */
  autoAds: true,
};

/** Ads are only rendered when a well-formed client id is present. */
export const adsenseEnabled = /^ca-pub-\d{10,}$/.test(adsense.client);

/**
 * Affiliate link templates.
 *
 * `{query}` is replaced with the value from REGION_PLANS below (URL-encoded).
 * `{aid}` and other provider parameters are replaced from `vars`.
 *
 * Copy the exact link pattern from each provider's dashboard once the account is
 * approved, then paste it here. Examples of the shapes providers hand out:
 *   Stay22  (Allez)     https://www.stay22.com/allez/<provider>?aid=<AID>&...&destination={query}
 *   Klook               https://www.klook.com/en-US/search/?query={query}&aid=<AID>
 *   Trip.com            https://www.trip.com/hotels/list?...&Allianceid=<ID>&Sid=<SID>&trip_sub1={query}
 *   MyRealTrip          deeplinks are generated per product in the partner console (no stable pattern)
 *
 * Leave a template empty until you have the real pattern; the box stays hidden.
 */
export const affiliateTemplates = {
  // Stay22 Allez (roam) — documented parameters: dev.stay22.com/docs/allez/parameters
  // `address` takes the city; the country keeps the geocoder inside Korea.
  stay: 'https://www.stay22.com/allez/roam?aid={aid}&address={query}%2C%20South%20Korea&campaign=sigorhaus_magazine_stay',
  // Klook affiliate: a plain klook.com URL plus `?aid=` is the partner's own tracked form.
  tour: 'https://www.klook.com/en-US/search/?query={query}&aid={klookaid}',
};

export const affiliateVars: Record<string, string> = {
  aid: 'sigorhaus', // Stay22 AID
  klookaid: '147206', // Klook affiliate ID
  allianceid: '', // Trip.com
  sid: '', // Trip.com
};

/**
 * Stay22 LetMeAllez script (Lift + Spark + Nova), created 2026-12-09 for sigorhaus.com.
 * Empty id -> no third-party script is loaded at all.
 */
export const stay22 = {
  lmaId: '6b195dc61fc376f1256201a2',
};

export const stay22Enabled = /^[a-f0-9]{24}$/i.test(stay22.lmaId);

/** The loader exactly as the Stay22 Hub hands it out; empty when no id is set. */
export const stay22Snippet = stay22Enabled
  ? `(function (s, t, a, y, twenty, two) {
  s.Stay22 = s.Stay22 || {};
  s.Stay22.params = { lmaID: '${stay22.lmaId}' };
  twenty = t.createElement(a);
  two = t.getElementsByTagName(a)[0];
  twenty.async = 1;
  twenty.src = y;
  two.parentNode.insertBefore(twenty, two);
})(window, document, 'script', 'https://lma.stay22.com/letmeallez.js');`
  : '';

export const disclosure = {
  en:
    'This article contains affiliate links. If you book or buy through them, Sigorhaus earns a commission at no extra cost to you. Places and prices are checked independently of those links.',
  short: 'Affiliate links · we earn a commission',
};

export interface AffiliateOffer {
  label: string;
  network: string;
  url: string;
}

/** Region -> where to sleep and what to search for. Edit here, not in the pages. */
interface RegionPlan {
  /** City used for the hotel search. Day trips point at their hub city. */
  stayCity: string;
  /** Search term for tours and tickets. */
  tourQuery: string;
}

export const REGION_PLANS: Record<string, RegionPlan> = {
  Andong: { stayCity: 'Andong', tourQuery: 'Andong Hahoe' },
  Bonghwa: { stayCity: 'Andong', tourQuery: 'Buncheon Santa Village' },
  Boseong: { stayCity: 'Suncheon', tourQuery: 'Boseong tea field' },
  Busan: { stayCity: 'Busan', tourQuery: 'Busan' },
  'Changwon-Jinhae': { stayCity: 'Changwon', tourQuery: 'Jinhae' },
  Changwon: { stayCity: 'Changwon', tourQuery: 'Changwon' },
  Changnyeong: { stayCity: 'Daegu', tourQuery: 'Upo Wetland' },
  Cheongsong: { stayCity: 'Andong', tourQuery: 'Cheongsong Eoreumgol' },
  Chilgok: { stayCity: 'Daegu', tourQuery: 'Chilgok' },
  Daegu: { stayCity: 'Daegu', tourQuery: 'Daegu' },
  Daejeon: { stayCity: 'Daejeon', tourQuery: 'Daejeon' },
  Damyang: { stayCity: 'Gwangju', tourQuery: 'Damyang bamboo' },
  Geochang: { stayCity: 'Geochang', tourQuery: 'Geochang' },
  Geoje: { stayCity: 'Geoje', tourQuery: 'Geoje' },
  Gimhae: { stayCity: 'Busan', tourQuery: 'Gimhae' },
  Gochang: { stayCity: 'Gwangju', tourQuery: 'Gochang dolmen' },
  Goheung: { stayCity: 'Yeosu', tourQuery: 'Goheung Naro' },
  Gokseong: { stayCity: 'Gwangju', tourQuery: 'Gokseong train village' },
  Goseong: { stayCity: 'Tongyeong', tourQuery: 'Goseong' },
  Gurye: { stayCity: 'Suncheon', tourQuery: 'Hwaeomsa' },
  Gwangju: { stayCity: 'Gwangju', tourQuery: 'Gwangju' },
  Gyeongju: { stayCity: 'Gyeongju', tourQuery: 'Gyeongju' },
  Hadong: { stayCity: 'Hadong', tourQuery: 'Hadong tea' },
  Haenam: { stayCity: 'Mokpo', tourQuery: 'Haenam Usuyeong' },
  Hampyeong: { stayCity: 'Gwangju', tourQuery: 'Hampyeong' },
  Imsil: { stayCity: 'Jeonju', tourQuery: 'Imsil cheese' },
  Jeongeup: { stayCity: 'Jeonju', tourQuery: 'Naejangsan' },
  Jeonju: { stayCity: 'Jeonju', tourQuery: 'Jeonju Hanok Village' },
  Jindo: { stayCity: 'Mokpo', tourQuery: 'Jindo' },
  Jinju: { stayCity: 'Jinju', tourQuery: 'Jinju' },
  Miryang: { stayCity: 'Daegu', tourQuery: 'Miryang' },
  Mokpo: { stayCity: 'Mokpo', tourQuery: 'Mokpo cable car' },
  Mungyeong: { stayCity: 'Andong', tourQuery: 'Mungyeong Saejae' },
  Namhae: { stayCity: 'Jinju', tourQuery: 'Namhae German Village' },
  Namwon: { stayCity: 'Jeonju', tourQuery: 'Namwon Gwanghalluwon' },
  Pohang: { stayCity: 'Pohang', tourQuery: 'Pohang Homigot' },
  Suncheon: { stayCity: 'Suncheon', tourQuery: 'Suncheon Bay' },
  Tongyeong: { stayCity: 'Tongyeong', tourQuery: 'Tongyeong' },
  Ulsan: { stayCity: 'Ulsan', tourQuery: 'Ulsan' },
  Yangsan: { stayCity: 'Busan', tourQuery: 'Tongdosa' },
  Yeongju: { stayCity: 'Yeongju', tourQuery: 'Museom Village' },
  Yeosu: { stayCity: 'Yeosu', tourQuery: 'Yeosu' },
};

function fill(template: string, vars: Record<string, string>): string {
  if (!template) return '';
  const filled = template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key];
    return value === undefined || value === '' ? match : encodeURIComponent(value);
  });
  // A half-filled URL (leftover {placeholder}) would send readers somewhere wrong.
  return /\{\w+\}/.test(filled) ? '' : filled;
}

export function offersForRegion(region: string): AffiliateOffer[] {
  const plan = REGION_PLANS[region];
  if (!plan) return [];

  const vars = { ...affiliateVars };
  const offers: AffiliateOffer[] = [];

  const stayUrl = fill(affiliateTemplates.stay, { ...vars, query: plan.stayCity });
  if (stayUrl) {
    offers.push({
      label: `Hotels in ${plan.stayCity}`,
      network: 'Stay22',
      url: stayUrl,
    });
  }

  const tourUrl = fill(affiliateTemplates.tour, { ...vars, query: plan.tourQuery });
  if (tourUrl) {
    offers.push({
      label: `Tours & tickets — ${plan.tourQuery}`,
      network: 'Klook / MyRealTrip',
      url: tourUrl,
    });
  }

  return offers;
}
