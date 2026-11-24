import { load } from "cheerio/slim";
import { baseline, rollOut, type SourceResult, type Update, type UpdateList } from "./updates";

const maxAge = 15 * 60 * 1000;
const requestLimit = 170_000;
type Reader = { name: string; url: string; read: (html: string, now: string) => Update[] };
const domains = /^[a-z0-9.-]+$/;

function formatDate(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(+date) && +date < Date.now() + 24 * 60 * 60 * 1000 ? date.toISOString().slice(0, 10) : null;
}

function clean(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function safeLink(raw: string, origin: string) {
  try {
    const page = new URL(raw, origin);
    if (page.protocol !== "https:" || !domains.test(page.hostname)) return null;
    for (const field of Array.from(page.searchParams.keys())) {
      if (field.startsWith("utm_")) page.searchParams.delete(field);
    }
    page.hash = "";
    return page.toString();
  } catch {
    return null;
  }
}

const matchers: [RegExp, string[]][] = [
  [/\b(cybercab|robotaxi)\b/i, ["cybercab"]],
  [/\b(full[ -]self[ -]driving|fsd)\b/i, ["fsd_supervised"]],
  [/\bmodel[ -]3\b/i, ["model_3"]],
  [/\bmodel[ -]y\b/i, ["model_y"]],
  [/\bcybertruck\b/i, ["cybertruck"]],
  [/\b(robovan|cybervan)\b/i, ["robovan"]],
  [/\broadster\b/i, ["roadster"]],
  [/\btesla semi\b|\bsemi (truck|production)\b/i, ["semi"]],
  [/\boptimus\b/i, ["optimus"]],
  [/\bpowerwall\b/i, ["powerwall"]],
  [/\b(megapack|energy storage)\b/i, ["megapack"]],
  [/\b(solar roof|tesla solar)\b/i, ["tesla_solar"]],
  [/\bsupercharg(?:er|ers|ing)\b/i, ["supercharger"]],
  [/\bgiga(?:factory| texas| berlin| mexico| nevada)\b/i, ["gigafactory"]],
  [/\b(tera\s?fab)\b/i, ["terafab", "tesla_ai_chip"]],
  [/\bai5\b/i, ["ai5", "tesla_ai_chip"]],
  [/\bai6\b/i, ["ai6", "tesla_ai_chip"]],
  [/\bai7\b/i, ["ai7", "tesla_ai_chip"]],
  [/\bcolossus\b/i, ["colossus"]],
  [/\bX (Premium|Subscription)\b/, ["x_platform"]],
];

function collectFeed(name: string, origin: string, html: string, now: string) {
  const $ = load(html, { xml: true });
  if (!$("rss channel, feed").length) throw new Error("Unexpected feed document");
  return $("channel > item, feed > entry").toArray().slice(0, 30).flatMap((element): Update[] => {
    const row = $(element);
    const title = clean(row.find("title").first().text()).slice(0, 190);
    const url = safeLink(row.find("link").first().attr("href") ?? row.find("link").first().text(), origin);
    const published_at = formatDate(row.find("pubDate, published, updated").first().text());
    if (!title || !url || !published_at || new URL(url).origin !== origin) return [];
    if (/\b(stock|shares|TSLA|analyst price target)\b/i.test(title)) return [];
    const product_ids = [...new Set(matchers.flatMap(([pattern, ids]) => pattern.test(title) ? ids : []))];
    if (!product_ids.length) return [];
    return [{ id: url, product_ids, title, summary: "", event_date: null, published_at,
      checked_at: now, source_name: name, source_url: url, source_type: "媒体", label: "媒体报道" }];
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
    const telepathy = /\btelepathy\b|\bN1 implant\b|\bPRIME study\b/i.test(text);
    if (!voice && !telepathy) return [];
    const date = formatDate(text.match(/[A-Z][a-z]{2}\s\d{1,2},\s\d{4}/)?.[0] ?? "");
    if (!date || title.length > 200) return [];
    const product_ids = [...(telepathy ? ["telepathy_n1"] : []), ...(voice ? ["neuralink_voice"] : [])];
    return [{ id: url, product_ids, title, summary: "", event_date: null,
      published_at: date, checked_at: now, source_name: "Neuralink", source_url: url,
      source_type: "官方", label: "研究更新" }];
  });
}

const twitterPost = "https://twitter.com/Tesla/status/2124222447855743019";
const sourceReaders: Reader[] = [
  { name: "Tesla 官方 X", url: "https://publish.twitter.com/oembed?omit_script=true&url="+encodeURIComponent(twitterPost),
    read(html, now) {
      const post = JSON.parse(html) as { author_url?: string; html?: string };
      if (!/^(https:\/\/(x\.com|twitter\.com)\/Tesla)\/?$/i.test(post.author_url ?? "")) throw new Error("Unexpected account");
      const text = clean(load(post.html ?? "")("blockquote p").text());
      if (!text.toLowerCase().includes("fsd v15 now starting to roll out")) throw new Error("Post changed");
      const original = baseline.find(i=>i.source_url===rollOut)!;
      return [{ ...original, checked_at: now }];
    } },
  { name: "Teslarati", url: "https://www.teslarati.com/feed/",
    read: (html, now) => collectFeed("Teslarati","https://www.teslarati.com",html,now) },
  { name: "Drive Tesla", url: "https://driveteslacanada.ca/feed/",
    read: (html, now) => collectFeed("Drive Tesla","https://driveteslacanada.ca",html,now) },
  { name: "Neuralink", url: "https://neuralink.com/updates/", read: readNeuralink },
];

async function readSource(source: Reader, now: string) {
  const response = await fetch(source.url, {
    signal: AbortSignal.timeout(6500),
    headers: { Accept: "application/rss+xml, application/xml, application/json, text/html;q=0.9" },
  });
  if (!response.ok) throw new Error("Source response "+response.status);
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
      if (size > requestLimit && source.name !== "Neuralink") throw new Error("Source too large");
      if (size > 600_000) throw new Error("Source too large");
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return source.read(text+decoder.decode(), now);
}

const latest = new Map<string, Update[]>();
let ready: UpdateList | undefined;
let fetchedAt = 0;
let running: Promise<UpdateList> | undefined;
const dateOf = (i: Update) => i.published_at ?? i.event_date ?? i.checked_at.slice(0, 10);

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
  const known = new Set(baseline.map(item => item.source_url));
  for (const group of latest.values()) {
    for (const item of group) {
      if (unique.has(item.id) || !known.has(item.source_url)) unique.set(item.id, item);
    }
  }
  fetchedAt = Date.now();
  return ready = {
    items: [...unique.values()].sort((a,b) => dateOf(b).localeCompare(dateOf(a))),
    checkedAt: states.some(source => source.state === "ok") ? now : ready?.checkedAt ?? null,
    sources: states,
  };
}

export function updates(): Promise<UpdateList> {
  if (ready && Date.now() - fetchedAt < maxAge) return Promise.resolve(ready);
  if (!running) running = refresh().finally(() => { running = undefined; });
  return running;
}
