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
 *   GetYourGuide        https://www.getyourguide.com/<destination>/?partner_id=<ID>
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
  // GetYourGuide: `?partner_id=` on any getyourguide.com URL is the form their partner
  // docs give for a manually built deep link (Deep links 101, updated 2024-07-03);
  // `utm_medium=online_publisher` and `cmp=` are their optional campaign parameters.
  // `{query}` is a destination path from GYG_BY_REGION, e.g. `busan-l32281`.
  gyg: 'https://www.getyourguide.com/{query}/?partner_id={gygaid}&utm_medium=online_publisher&cmp=sigorhaus_magazine',
};

export const affiliateVars: Record<string, string> = {
  aid: 'sigorhaus', // Stay22 AID
  klookaid: '147206', // Klook affiliate ID
  gygaid: 'G97XLOH', // GetYourGuide partner ID (8% base commission, active 2026-12-12)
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

/**
 * Stay22 Maps created in the Hub on 2026-12-17 (hub.stay22.com/en/maps).
 * Keyed by the `region` frontmatter value; a region without an entry gets no map.
 * The id is the one in the Hub's embed code: https://www.stay22.com/embed/<id>
 */
export const stay22Maps: Record<string, { id: string; label: string }> = {
  Geoje: { id: '6b233345a8e2aeb7717b211c', label: 'Geoje' },
  Tongyeong: { id: '6b23348ca8e2aeb7717b24d3', label: 'Tongyeong' },
  Yeosu: { id: '6b233605a8e2aeb7717b2802', label: 'Yeosu' },
  Gwangju: { id: '6b23379fa8e2aeb7717b2c47', label: 'Gwangju' },
  Daegu: { id: '6b2338cea8e2aeb7717b2fe2', label: 'Daegu' },
  Mokpo: { id: '6b233a43a8e2aeb7717b350a', label: 'Mokpo' },
  Busan: { id: '6b233ce23af9d2595575018c', label: 'Busan' },
  Suncheon: { id: '6b233e3c3af9d25955750567', label: 'Suncheon' },
  Jeonju: { id: '6b233f6e3af9d2595575084e', label: 'Jeonju' },
  Jinju: { id: '6b2340763af9d25955750b59', label: 'Jinju' },
  Andong: { id: '6b2341613af9d25955750d76', label: 'Andong' },
  Changwon: { id: '6b2342853af9d259557511aa', label: 'Changwon' },
  'Changwon-Jinhae': { id: '6b2342853af9d259557511aa', label: 'Changwon' },
  Daejeon: { id: '6b2343483af9d2595575153e', label: 'Daejeon' },
  Pohang: { id: '6b2344113af9d2595575194b', label: 'Pohang' },
  Gyeongju: { id: '6b2344ba3af9d25955751be2', label: 'Gyeongju' },
  Gimhae: { id: '6b2346f33af9d2595575234c', label: 'Gimhae' },
  Ulsan: { id: '6b2347a83af9d25955752516', label: 'Ulsan' },
  Namwon: { id: '6b23486c3af9d2595575274a', label: 'Namwon' },
  Mungyeong: { id: '6b234914a8e2aeb7717b63e6', label: 'Mungyeong' },
  Yeongju: { id: '6b2349bba8e2aeb7717b66b7', label: 'Yeongju' },
  Hadong: { id: '6b234a59a8e2aeb7717b6880', label: 'Hadong' },
  Geochang: { id: '6b234b01a8e2aeb7717b6a63', label: 'Geochang' },
  Damyang: { id: '6b234cf4a8e2aeb7717b6e8c', label: 'Damyang' },
  Miryang: { id: '6b234d73a8e2aeb7717b6fea', label: 'Miryang' },
  Hampyeong: { id: '6b234e02a8e2aeb7717b70c8', label: 'Hampyeong' },
  Gochang: { id: '6b234e78a8e2aeb7717b7187', label: 'Gochang' },
  Cheongsong: { id: '6b234f00a8e2aeb7717b74c1', label: 'Cheongsong' },
  Goheung: { id: '6b234f7aa8e2aeb7717b75df', label: 'Goheung' },
  Jindo: { id: '6b234fe9a8e2aeb7717b76fe', label: 'Jindo' },
  Jeongeup: { id: '6b235061a8e2aeb7717b78cc', label: 'Jeongeup' },
  Yangsan: { id: '6b2350dda8e2aeb7717b7a30', label: 'Yangsan' },
  Namhae: { id: '6b23515da8e2aeb7717b7b93', label: 'Namhae' },
  Goseong: { id: '6b2351e7a8e2aeb7717b7c9a', label: 'Goseong' },
  Imsil: { id: '6b235269a8e2aeb7717b7d66', label: 'Imsil' },
  Bonghwa: { id: '6b2352f2a8e2aeb7717b7e8a', label: 'Bonghwa' },
  Changnyeong: { id: '6b235378a8e2aeb7717b7fbb', label: 'Changnyeong' },
  Gokseong: { id: '6b235406a8e2aeb7717b8141', label: 'Gokseong' },
  Haenam: { id: '6b23548ea8e2aeb7717b82a5', label: 'Haenam' },
  Gurye: { id: '6b2354fda8e2aeb7717b8407', label: 'Gurye' },
  Chilgok: { id: '6b235562a8e2aeb7717b8508', label: 'Chilgok' },
  Boseong: { id: '6b2355c1a8e2aeb7717b85ef', label: 'Boseong' },
};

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
  /** City used for the hotel search. Day trips point at their hub city. Optional: leave out a city with no Stay22 hotel link yet. */
  stayCity?: string;
  /** Search term for tours and tickets. Optional: leave out when only a hotel link is wired. */
  tourQuery?: string;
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
  // Beyond the Hub (Japan), 2026-12-28: the Stay22 template is hard-wired to South Korea and
  // there is no Stay22 map or GetYourGuide destination for Japan yet, so only the verified
  // Klook search link is wired. The tour search points at the hub city, Fukuoka.
  'Hita, Oita, Japan': { tourQuery: 'Fukuoka' },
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

/**
 * GetYourGuide destination page for each region that has bookable activities there.
 * `path` is the destination part of the URL, `label` is what the reader sees.
 *
 * Checked on 2026-12-12; the nine regions added below were checked again on 2026-12-22.
 * Every path here is a live destination page listing bookable activities. A county-sized
 * day trip points at the hub city its hotel search already uses (Boseong -> Suncheon-si,
 * Mungyeong -> Andong, Haenam/Jindo -> Gwangju). GetYourGuide answers an unmatched search
 * with tours from other countries (a search for Yeongju returns London and Kyoto), so a
 * region without a destination page or a hub must stay out of this map.
 *
 * 2026-12-22 additions (13 posts that had no GetYourGuide link):
 *   Jinju    -> jinju-si-l156768  live destination, 4 activities (e.g. Namgang Yudeung ticket)
 *   Namhae   -> jinju-si-l156768  county hub of Jinju (already stayCity: Jinju)
 *   Changwon -> jinhae-l188112    same destination as Changwon-Jinhae, 5 activities
 *   Daejeon  -> daejeon-l150338   live destination with 1 activity; also links the
 *                                 Gongju & Buyeo Baekje tour that stops in Daejeon
 *   Haenam / Jindo / Mokpo -> gwangju-l150339
 *                                 Mokpo-si (l157428) exists but shows "No results found";
 *                                 Gwangju's private car charter lists Mokpo, Haenam and
 *                                 Jindo itineraries, and Gwangju is already the hub for
 *                                 Damyang/Gochang/Gokseong/Hampyeong
 *   Yeongju  -> andong-l90678     Andong is the hub for Bonghwa, Mungyeong and Cheongsong
 *   Geochang -> jinju-si-l156768  no Geochang page; nearest destination (~52 km, same province)
 */
export const GYG_BY_REGION: Record<string, { path: string; label: string }> = {
  Andong: { path: 'andong-l90678', label: 'Andong' },
  Bonghwa: { path: 'andong-l90678', label: 'Andong' },
  Boseong: { path: 'suncheon-si-l156248', label: 'Suncheon' },
  Busan: { path: 'busan-l32281', label: 'Busan' },
  Changwon: { path: 'jinhae-l188112', label: 'Jinhae' },
  'Changwon-Jinhae': { path: 'jinhae-l188112', label: 'Jinhae' },
  Changnyeong: { path: 'daegu-l136583', label: 'Daegu' },
  Cheongsong: { path: 'andong-l90678', label: 'Andong' },
  Chilgok: { path: 'daegu-l136583', label: 'Daegu' },
  Daegu: { path: 'daegu-l136583', label: 'Daegu' },
  Daejeon: { path: 'daejeon-l150338', label: 'Daejeon' },
  Damyang: { path: 'gwangju-l150339', label: 'Gwangju' },
  Geochang: { path: 'jinju-si-l156768', label: 'Jinju' },
  Geoje: { path: 'geoje-si-l151190', label: 'Geoje' },
  Gimhae: { path: 'busan-l32281', label: 'Busan' },
  Gochang: { path: 'gwangju-l150339', label: 'Gwangju' },
  Goheung: { path: 'yeosu-l90801', label: 'Yeosu' },
  Gokseong: { path: 'gwangju-l150339', label: 'Gwangju' },
  Goseong: { path: 'tongyeong-l91325', label: 'Tongyeong' },
  Gurye: { path: 'suncheon-si-l156248', label: 'Suncheon' },
  Gwangju: { path: 'gwangju-l150339', label: 'Gwangju' },
  Gyeongju: { path: 'gyeongju-l90389', label: 'Gyeongju' },
  Hadong: { path: 'hadong-l217556', label: 'Hadong' },
  Haenam: { path: 'gwangju-l150339', label: 'Gwangju' },
  Hampyeong: { path: 'gwangju-l150339', label: 'Gwangju' },
  Imsil: { path: 'jeonju-l32323', label: 'Jeonju' },
  Jeongeup: { path: 'jeonju-l32323', label: 'Jeonju' },
  Jeonju: { path: 'jeonju-l32323', label: 'Jeonju' },
  Jindo: { path: 'gwangju-l150339', label: 'Gwangju' },
  Jinju: { path: 'jinju-si-l156768', label: 'Jinju' },
  Miryang: { path: 'daegu-l136583', label: 'Daegu' },
  Mokpo: { path: 'gwangju-l150339', label: 'Gwangju' },
  Mungyeong: { path: 'andong-l90678', label: 'Andong' },
  Namhae: { path: 'jinju-si-l156768', label: 'Jinju' },
  Namwon: { path: 'jeonju-l32323', label: 'Jeonju' },
  Pohang: { path: 'pohang-si-l152243', label: 'Pohang' },
  Suncheon: { path: 'suncheon-si-l156248', label: 'Suncheon' },
  Tongyeong: { path: 'tongyeong-l91325', label: 'Tongyeong' },
  Ulsan: { path: 'ulsan-l150340', label: 'Ulsan' },
  Yangsan: { path: 'busan-l32281', label: 'Busan' },
  Yeongju: { path: 'andong-l90678', label: 'Andong' },
  Yeosu: { path: 'yeosu-l90801', label: 'Yeosu' },
};

export function offersForRegion(region: string): AffiliateOffer[] {
  const plan = REGION_PLANS[region];
  if (!plan) return [];

  const vars = { ...affiliateVars };
  const offers: AffiliateOffer[] = [];

  const stayUrl = plan.stayCity
    ? fill(affiliateTemplates.stay, { ...vars, query: plan.stayCity })
    : '';
  if (stayUrl) {
    offers.push({
      label: `Hotels in ${plan.stayCity}`,
      network: 'Stay22',
      url: stayUrl,
    });
  }

  const tourUrl = plan.tourQuery
    ? fill(affiliateTemplates.tour, { ...vars, query: plan.tourQuery })
    : '';
  if (tourUrl) {
    offers.push({
      label: `Tours & tickets — ${plan.tourQuery}`,
      network: 'Klook / MyRealTrip',
      url: tourUrl,
    });
  }

  // GetYourGuide runs second, as an alternative to the Klook search above, and only for
  // regions whose destination page has activities (see GYG_BY_REGION).
  const gyg = GYG_BY_REGION[region];
  if (gyg) {
    const gygUrl = fill(affiliateTemplates.gyg, { ...vars, query: gyg.path });
    if (gygUrl) {
      offers.push({
        label: `More tours — ${gyg.label}`,
        network: 'GetYourGuide',
        url: gygUrl,
      });
    }
  }

  return offers;
}
