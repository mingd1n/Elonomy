import { load } from "cheerio/slim";
import { baseline, rollOut, type SourceResult, type Update, type UpdateList } from "./updates";

const maxAge = 15 * 60 * 1000;
const requestLimit = 320_000;
type Reader = { name: string; url: string; read: (html: string, now: string) => Update[] };
const domains = /^[a-z0-9.-]+$/;

function formatDate(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(+date) && +date < Date.now() + 24 * 60 * 60 * 1000 ? date.toISOString().slice(0, 10) : null;
}

function clean(text: string) {
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function safeLink(raw: string, origin?: string) {
  try {
    const page = origin ? new URL(raw, origin) : new URL(raw);
    if (page.protocol !== "https:" || !domains.test(page.hostname)) return null;
    for (const field of Array.from(page.searchParams.keys())) {
      if (field.startsWith("utm_") || field === "oc") page.searchParams.delete(field);
    }
    page.hash = "";
    return page.toString();
  } catch {
    return null;
  }
}

// Comprehensive product matchers covering all 7 companies / 42 exhibits (SpaceX, Tesla, AI Chips, xAI, Neuralink, Boring, X)
const matchers: [RegExp, string[]][] = [
  // SpaceX & Orbital Compute
  [/\b(starmind|kyber galaxy)\b|orbital data center|space[- ]based data center|space computing.{0,40}spacex|vera rubin.{0,50}(space|orbit|spacex)|ai1 satellite/i, ["starmind", "starlink"]],
  [/\bstarlink\s+mobile\b|direct[- ]to[- ]cell|starlink.{0,30}(smartphone|cellphone|t-mobile|cellular)/i, ["starlink_mobile", "starlink"]],
  [/\bstarlink\b/i, ["starlink"]],
  [/\bstarship\s+hls\b|human landing system|artemis.{0,40}starship|lunar starship/i, ["starship_hls", "starship"]],
  [/\b(starship|super heavy|mechazilla|raptor\s*[234]|booster catch)\b/i, ["starship"]],
  [/\bfalcon\s*heavy\b/i, ["falcon_heavy"]],
  [/\bfalcon\s*9\b/i, ["falcon_9"]],
  [/\bstarbase\s+louisiana\b|\bpecan island\b/i, ["starbase_louisiana"]],
  [/\b(lc-?39a|slc-?37|roberts road)\b|(kennedy space center|cape canaveral).{0,35}(spacex|starship|falcon)/i, ["florida_launch_sites"]],
  [/\bstarbase\b|\bboca chica\b|texas pad\s*[12]\b/i, ["starbase_texas"]],
  [/\bbastrop\b.{0,35}(turbine|foundry|blade)/i, ["bastrop_turbine_foundry"]],
  [/\btera\s?fab\b/i, ["terafab", "tesla_ai_chip"]],

  // Tesla Vehicles, Autonomy, Energy & Robotics
  [/\b(cybercab|robotaxi)\b/i, ["cybercab"]],
  [/\b(full[ -]self[ -]driving|fsd)\b/i, ["fsd_supervised"]],
  [/\bmodel[ -]3\b/i, ["model_3"]],
  [/\bmodel[ -]y\b/i, ["model_y"]],
  [/\bcybertruck\b/i, ["cybertruck"]],
  [/\b(robovan|cybervan)\b/i, ["robovan"]],
  [/\broadster\b/i, ["roadster"]],
  [/\btesla semi\b|\bsemi (truck|production|factory|megacharger)\b/i, ["semi"]],
  [/\boptimus\b.{0,30}(tesla|robot|humanoid)|tesla.{0,20}\boptimus\b/i, ["optimus"]],
  [/\bpowerwall\b/i, ["powerwall"]],
  [/\b(megapack|megafactory|tesla energy storage)\b/i, ["megapack"]],
  [/\b(solar roof|tesla solar)\b/i, ["tesla_solar"]],
  [/\bsupercharg(?:er|ers|ing)\b/i, ["supercharger"]],
  [/\bgiga(?:factory| texas| berlin| mexico| nevada| shanghai)\b/i, ["gigafactory"]],

  // Tesla AI Chips
  [/\bai5\b.{0,35}(tesla|chip|samsung|tsmc|fsd)|tesla.{0,25}\bai5\b/i, ["ai5", "tesla_ai_chip"]],
  [/\bai6\b.{0,35}(tesla|chip|samsung|tsmc)|tesla.{0,25}\bai6\b/i, ["ai6", "tesla_ai_chip"]],
  [/\bai7\b.{0,35}(tesla|chip)|tesla.{0,25}\bai7\b/i, ["ai7", "tesla_ai_chip"]],

  // xAI
  [/\bcolossus\b.{0,35}(xai|memphis|gpu|cluster|supercomputer|data center)|xai.{0,25}\bcolossus\b/i, ["colossus"]],
  [/\bgrok\s+imagine\b/i, ["grok_imagine", "grok"]],
  [/\bgrok\s+bot\b/i, ["grok_bot", "grok"]],
  [/\bgrok\s+build\b/i, ["grok_build", "grok"]],
  [/\bgrok\b.{0,35}(xai|model|ai|musk|app|x\.ai)|\bxai\b.{0,30}\bgrok\b/i, ["grok"]],

  // Neuralink
  [/\bneuralink\b.{0,40}\b(voice|speech)\b|\bvoice study\b/i, ["neuralink_voice"]],
  [/\bblindsight\b.{0,35}(neuralink|vision|fda)|neuralink.{0,25}\bblindsight\b/i, ["blindsight"]],
  [/\bneuralink\b.{0,35}\br1\b|\br1\b.{0,25}(surgical robot|neuralink)/i, ["neuralink_r1"]],
  [/\bneuralink\b|\btelepathy\b.{0,30}(implant|n1|brain)/i, ["telepathy_n1"]],

  // The Boring Company
  [/\bprufrock\b.{0,35}(boring|tunnel)|boring company.{0,25}\bprufrock\b/i, ["prufrock"]],
  [/\b(vegas loop|boring loop|boring company)\b/i, ["boring_loop"]],

  // X Platform
  [/\bX (Premium|Subscription|Payments|Money|TV|Chat)\b|\b(x\.com|elon musk'?s x)\b.{0,30}(launch|feature|update|grok)/i, ["x_platform"]],
];

const noiseFilter = /\b(stock price|shares jump|shares fall|tsla stock|price target|wall street analyst|buy or sell|options activity|jim cramer)\b/i;

function matchProducts(title: string, summary: string) {
  const combined = `${title} ${summary}`;
  if (noiseFilter.test(title)) return [];
  return [...new Set(matchers.flatMap(([pattern, ids]) => (pattern.test(combined) ? ids : [])))];
}

function collectFeed(
  name: string,
  origin: string | null,
  html: string,
  now: string,
  opts: { sourceType?: "官方" | "媒体"; label?: string; requireElonContext?: boolean } = {},
) {
  const $ = load(html, { xml: true });
  if (!$("rss channel, feed").length) throw new Error("Unexpected feed document");
  return $("channel > item, feed > entry").toArray().slice(0, 40).flatMap((element): Update[] => {
    const row = $(element);
    const rawTitle = clean(row.find("title").first().text());
    const sourceNode = clean(row.find("source").first().text());
    // Strip trailing " - Publisher Name" that Google News appends to titles
    const title = (sourceNode && rawTitle.endsWith(` - ${sourceNode}`)
      ? rawTitle.slice(0, -(` - ${sourceNode}`).length)
      : rawTitle).slice(0, 190);
    const rawDesc = clean(row.find("description, summary").first().text()).slice(0, 260);
    const url = safeLink(row.find("link").first().attr("href") ?? row.find("link").first().text(), origin ?? undefined);
    const published_at = formatDate(row.find("pubDate, published, updated").first().text());
    if (!title || !url || !published_at) return [];
    if (origin && new URL(url).origin !== origin) return [];
    if (opts.requireElonContext && !/\b(spacex|tesla|xai|grok|starmind|starlink|starship|neuralink|boring|musk|kyber galaxy)\b/i.test(`${title} ${rawDesc}`)) {
      return [];
    }
    const product_ids = matchProducts(title, rawDesc);
    if (!product_ids.length) return [];
    const summary = rawDesc && rawDesc.toLowerCase() !== title.toLowerCase() && !rawDesc.startsWith(title.slice(0, 40))
      ? rawDesc.slice(0, 180)
      : "";
    return [{
      id: url,
      product_ids,
      title,
      summary,
      event_date: null,
      published_at,
      checked_at: now,
      source_name: sourceNode || name,
      source_url: url,
      source_type: opts.sourceType ?? "媒体",
      label: opts.label ?? "媒体报道",
    }];
  });
}

function readNeuralink(html: string, now: string): Update[] {
  const $ = load(html);
  if (!$("a[href^='/updates/']").length) throw new Error("Unexpected Neuralink index");
  return $("a[href^='/updates/']").toArray().flatMap((a): Update[] => {
    const node = $(a);
    const url = safeLink(node.attr("href") ?? "", "https://neuralink.com");
    const title = clean(node.find("h2, h3, h4").first().text());
    if (!url || !title || !/\/updates\/[a-z\d-]+\/$/.test(new URL(url).pathname)) return [];
    const text = clean(node.text());
    const voice = /\bVOICE study\b|\bthought to speech\b|\bdesignation for speech\b/i.test(text);
    const blindsight = /\bblindsight\b/i.test(text);
    const telepathy = /\btelepathy\b|\bN1 implant\b|\bPRIME study\b/i.test(text);
    if (!voice && !telepathy && !blindsight) return [];
    const date = formatDate(text.match(/[A-Z][a-z]{2}\s\d{1,2},\s\d{4}/)?.[0] ?? "");
    if (!date || title.length > 200) return [];
    const product_ids = [
      ...(telepathy ? ["telepathy_n1"] : []),
      ...(voice ? ["neuralink_voice"] : []),
      ...(blindsight ? ["blindsight"] : []),
    ];
    return [{
      id: url, product_ids, title, summary: "", event_date: null,
      published_at: date, checked_at: now, source_name: "Neuralink", source_url: url,
      source_type: "官方", label: "研究更新",
    }];
  });
}

const twitterPost = "https://twitter.com/Tesla/status/2124222447855743019";
const sourceReaders: Reader[] = [
  {
    name: "Tesla 官方 X",
    url: "https://publish.twitter.com/oembed?omit_script=true&url=" + encodeURIComponent(twitterPost),
    read(html, now) {
      const post = JSON.parse(html) as { author_url?: string; html?: string };
      if (!/^(https:\/\/(x\.com|twitter\.com)\/Tesla)\/?$/i.test(post.author_url ?? "")) throw new Error("Unexpected account");
      const text = clean(load(post.html ?? "")("blockquote p").text());
      if (!text.toLowerCase().includes("fsd v15 now starting to roll out")) throw new Error("Post changed");
      const original = baseline.find(i => i.source_url === rollOut)!;
      return [{ ...original, checked_at: now }];
    },
  },
  {
    name: "NVIDIA Newsroom",
    url: "https://nvidianews.nvidia.com/releases.xml",
    read: (html, now) => collectFeed("NVIDIA Newsroom", null, html, now, {
      sourceType: "官方", label: "官方发布", requireElonContext: true,
    }),
  },
  {
    name: "NASASpaceflight",
    url: "https://www.nasaspaceflight.com/feed/",
    read: (html, now) => collectFeed("NASASpaceflight", "https://www.nasaspaceflight.com", html, now),
  },
  {
    name: "SpaceNews",
    url: "https://spacenews.com/feed/",
    read: (html, now) => collectFeed("SpaceNews", "https://spacenews.com", html, now),
  },
  {
    name: "Teslarati",
    url: "https://www.teslarati.com/feed/",
    read: (html, now) => collectFeed("Teslarati", "https://www.teslarati.com", html, now),
  },
  {
    name: "Drive Tesla",
    url: "https://driveteslacanada.ca/feed/",
    read: (html, now) => collectFeed("Drive Tesla", "https://driveteslacanada.ca", html, now),
  },
  {
    name: "Google News · SpaceX 与轨道算力",
    url: "https://news.google.com/rss/search?q=SpaceX+OR+Starmind+OR+Starlink+OR+Starship+OR+%22orbital+data+center%22+when:14d&hl=en-US&gl=US&ceid=US:en",
    read: (html, now) => collectFeed("Google News", null, html, now, { requireElonContext: true }),
  },
  {
    name: "Google News · Tesla / xAI / Neuralink",
    url: "https://news.google.com/rss/search?q=Tesla+OR+xAI+OR+Colossus+OR+Grok+OR+Neuralink+OR+%22Boring+Company%22+when:14d&hl=en-US&gl=US&ceid=US:en",
    read: (html, now) => collectFeed("Google News", null, html, now, { requireElonContext: true }),
  },
  {
    name: "Neuralink",
    url: "https://neuralink.com/updates/",
    read: readNeuralink,
  },
];

async function readSource(source: Reader, now: string) {
  const response = await fetch(source.url, {
    signal: AbortSignal.timeout(7000),
    headers: {
      Accept: "application/rss+xml, application/xml, application/json, text/html;q=0.9",
      "User-Agent": "Mozilla/5.0 (compatible; ElonomyBot/1.0)",
    },
  });
  if (!response.ok) throw new Error("Source response " + response.status);
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty source response");
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > requestLimit && source.name !== "Neuralink") break;
      if (size > 650_000) break;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return source.read(text + decoder.decode(), now);
}

const latest = new Map<string, Update[]>();
let ready: UpdateList | undefined;
let fetchedAt = 0;
let running: Promise<UpdateList> | undefined;
const dateOf = (i: Update) => i.published_at ?? i.event_date ?? i.checked_at.slice(0, 10);
const titleKey = (t: string) => t.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "").slice(0, 48);

async function refresh(): Promise<UpdateList> {
  const now = new Date().toISOString();
  const states: SourceResult[] = await Promise.all(sourceReaders.map(async (source) => {
    try {
      const items = await readSource(source, now);
      latest.set(source.name, items);
      return { name: source.name, state: "ok", count: items.length };
    } catch {
      return { name: source.name, state: "unavailable", count: latest.get(source.name)?.length ?? 0 };
    }
  }));
  const unique = new Map(baseline.map(item => [item.id, item]));
  const knownUrls = new Set(baseline.map(item => item.source_url));
  const knownTitles = new Set(baseline.map(item => titleKey(item.title)));
  for (const group of latest.values()) {
    for (const item of group) {
      const tk = titleKey(item.title);
      if (unique.has(item.id)) {
        unique.set(item.id, item);
      } else if (!knownUrls.has(item.source_url) && !knownTitles.has(tk)) {
        unique.set(item.id, item);
        knownUrls.add(item.source_url);
        knownTitles.add(tk);
      }
    }
  }
  fetchedAt = Date.now();
  return ready = {
    items: [...unique.values()].sort((a, b) => dateOf(b).localeCompare(dateOf(a))),
    checkedAt: states.some(source => source.state === "ok") ? now : ready?.checkedAt ?? null,
    sources: states,
  };
}

export function updates(): Promise<UpdateList> {
  if (ready && Date.now() - fetchedAt < maxAge) return Promise.resolve(ready);
  if (!running) running = refresh().finally(() => { running = undefined; });
  return running;
}
