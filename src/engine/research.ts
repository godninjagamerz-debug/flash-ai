import type { LiveFact, ResearchBundle, ResearchExtract, Source } from './types';
import { normalizeWhitespace, titleCase, truncate, uniqueBy } from './text';

/**
 * Zevzenith 1.0 — the data gatherer.
 *
 * Runs entirely in the browser against public, CORS-enabled endpoints:
 *  - Wikipedia (search + summaries)
 *  - DuckDuckGo Instant Answer
 *  - Open-Meteo (weather, no key)
 *  - CoinGecko (crypto, no key)
 *  - Frankfurter (foreign exchange, no key)
 *
 * No API key, server, GPU or model download is involved.
 */

const CACHE_KEY = 'zevronat_engine_research_cache_v2';
const CACHE_TTL = 1000 * 60 * 60 * 6; // 6 hours
const REQUEST_TIMEOUT = 9000;

interface CachedBundle {
  data: ResearchBundle;
  timestamp: number;
}

function readCache(): Record<string, CachedBundle> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as Record<string, CachedBundle>;
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, CachedBundle>): void {
  try {
    const entries = Object.entries(cache)
      .filter(([, value]) => Date.now() - value.timestamp < CACHE_TTL)
      .sort((a, b) => b[1].timestamp - a[1].timestamp)
      .slice(0, 120);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Storage full — ignore, cache is an optimisation only.
  }
}

export function normalizeQuery(query: string): string {
  return normalizeWhitespace(
    query
      .toLowerCase()
      .replace(/[?!.]+$/g, '')
      .replace(/^(please|can you|could you|tell me|explain|what is|what are|who is|who was|define|meaning of)\s+/i, '')
      .replace(/^(about|regarding)\s+/i, '')
  );
}

async function fetchJson<T>(url: string, timeout = REQUEST_TIMEOUT): Promise<T | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(timeout),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

interface WikiSearchResponse {
  query?: {
    search?: Array<{ title: string; snippet: string; wordcount?: number }>;
  };
}

interface WikiSummaryResponse {
  title?: string;
  extract?: string;
  description?: string;
  content_urls?: { desktop?: { page?: string } };
}

interface DdgResponse {
  AbstractText?: string;
  AbstractURL?: string;
  Heading?: string;
  AbstractSource?: string;
  RelatedTopics?: Array<
    | { Text?: string; FirstURL?: string }
    | { Name?: string; Topics?: Array<{ Text?: string; FirstURL?: string }> }
  >;
  Results?: Array<{ Text?: string; FirstURL?: string }>;
}

function cleanSnippet(html: string): string {
  return normalizeWhitespace(
    html
      .replace(/<[^>]+>/g, ' ')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
  );
}

async function searchWikipedia(query: string): Promise<{
  extracts: ResearchExtract[];
  sources: Source[];
}> {
  const searchUrl =
    'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*' +
    `&list=search&srlimit=6&srprop=snippet&srsearch=${encodeURIComponent(query)}`;
  const search = await fetchJson<WikiSearchResponse>(searchUrl);
  const titles = (search?.query?.search ?? []).map((item) => item.title);
  if (titles.length === 0) return { extracts: [], sources: [] };

  const summaries = await Promise.all(
    titles.slice(0, 5).map(async (title) => {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        title.replace(/ /g, '_')
      )}?redirect=true`;
      return fetchJson<WikiSummaryResponse>(url);
    })
  );

  const extracts: ResearchExtract[] = [];
  const sources: Source[] = [];

  summaries.forEach((summary, index) => {
    if (!summary?.extract) return;
    const pageUrl =
      summary.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent((summary.title ?? titles[index]).replace(/ /g, '_'))}`;
    const extract = normalizeWhitespace(summary.extract);
    extracts.push({
      title: summary.title ?? titles[index],
      url: pageUrl,
      extract,
      provider: 'wikipedia',
    });
    sources.push({
      title: summary.title ?? titles[index],
      url: pageUrl,
      snippet: truncate(extract, 320),
      domain: 'wikipedia.org',
      provider: 'wikipedia',
      relevance: 1 - index * 0.08,
    });
  });

  // Add search snippets as lightweight supporting sources for any remaining results.
  (search?.query?.search ?? []).slice(extracts.length, 6).forEach((item, i) => {
    const snippet = cleanSnippet(item.snippet);
    if (!snippet) return;
    sources.push({
      title: item.title,
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
      snippet,
      domain: 'wikipedia.org',
      provider: 'wikipedia',
      relevance: 0.55 - i * 0.05,
    });
  });

  return { extracts, sources };
}

async function searchDuckDuckGo(query: string): Promise<{
  extracts: ResearchExtract[];
  sources: Source[];
}> {
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&t=zevronat' +
    `&q=${encodeURIComponent(query)}`;
  const data = await fetchJson<DdgResponse>(url, 7000);
  if (!data) return { extracts: [], sources: [] };

  const extracts: ResearchExtract[] = [];
  const sources: Source[] = [];

  if (data.AbstractText) {
    const pageUrl = data.AbstractURL || `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
    extracts.push({
      title: data.Heading || titleCase(query),
      url: pageUrl,
      extract: normalizeWhitespace(data.AbstractText),
      provider: 'duckduckgo',
    });
    sources.push({
      title: data.Heading || titleCase(query),
      url: pageUrl,
      snippet: truncate(data.AbstractText, 320),
      domain: domainOf(pageUrl),
      provider: 'duckduckgo',
      relevance: 0.9,
    });
  }

  const related: Array<{ Text?: string; FirstURL?: string }> = [];
  for (const topic of data.RelatedTopics ?? []) {
    if ('Topics' in topic && topic.Topics) related.push(...topic.Topics);
    else if ('Text' in topic) related.push(topic);
  }
  for (const item of related.slice(0, 4)) {
    if (!item.Text || !item.FirstURL) continue;
    sources.push({
      title: truncate(item.Text, 80),
      url: item.FirstURL,
      snippet: truncate(item.Text, 260),
      domain: domainOf(item.FirstURL),
      provider: 'duckduckgo',
      relevance: 0.6,
    });
  }

  return { extracts, sources };
}

// ---------------------------------------------------------------------------
// Live data providers
// ---------------------------------------------------------------------------

const CITY_TIMEZONES: Record<string, string> = {
  london: 'Europe/London',
  paris: 'Europe/Paris',
  berlin: 'Europe/Berlin',
  madrid: 'Europe/Madrid',
  rome: 'Europe/Rome',
  amsterdam: 'Europe/Amsterdam',
  moscow: 'Europe/Moscow',
  dubai: 'Asia/Dubai',
  mumbai: 'Asia/Kolkata',
  delhi: 'Asia/Kolkata',
  bangalore: 'Asia/Kolkata',
  kolkata: 'Asia/Kolkata',
  chennai: 'Asia/Kolkata',
  karachi: 'Asia/Karachi',
  dhaka: 'Asia/Dhaka',
  singapore: 'Asia/Singapore',
  hongkong: 'Asia/Hong_Kong',
  'hong kong': 'Asia/Hong_Kong',
  tokyo: 'Asia/Tokyo',
  seoul: 'Asia/Seoul',
  beijing: 'Asia/Shanghai',
  shanghai: 'Asia/Shanghai',
  sydney: 'Australia/Sydney',
  melbourne: 'Australia/Melbourne',
  auckland: 'Pacific/Auckland',
  'new york': 'America/New_York',
  'los angeles': 'America/Los_Angeles',
  chicago: 'America/Chicago',
  toronto: 'America/Toronto',
  vancouver: 'America/Vancouver',
  'mexico city': 'America/Mexico_City',
  'sao paulo': 'America/Sao_Paulo',
  'são paulo': 'America/Sao_Paulo',
  'buenos aires': 'America/Argentina/Buenos_Aires',
  cairo: 'Africa/Cairo',
  lagos: 'Africa/Lagos',
  johannesburg: 'Africa/Johannesburg',
  nairobi: 'Africa/Nairobi',
};

const CRYPTO_IDS: Record<string, string> = {
  bitcoin: 'bitcoin',
  btc: 'bitcoin',
  ethereum: 'ethereum',
  eth: 'ethereum',
  solana: 'solana',
  sol: 'solana',
  dogecoin: 'dogecoin',
  doge: 'dogecoin',
  cardano: 'cardano',
  ada: 'cardano',
  ripple: 'ripple',
  xrp: 'ripple',
  polkadot: 'polkadot',
  dot: 'polkadot',
  litecoin: 'litecoin',
  ltc: 'litecoin',
  chainlink: 'chainlink',
  link: 'chainlink',
  avalanche: 'avalanche-2',
  avax: 'avalanche-2',
  tron: 'tron',
  trx: 'tron',
  shiba: 'shiba-inu',
  shib: 'shiba-inu',
};

const CURRENCIES = ['usd', 'eur', 'gbp', 'inr', 'jpy', 'aud', 'cad', 'chf', 'cny', 'brl', 'zar'];

export function extractCity(query: string): string | null {
  const lower = query.toLowerCase();
  const patterns = [
    /weather(?:\s+(?:in|at|for))?\s+([a-z][a-z\s.'-]{1,40}?)(?:\s+(?:today|tomorrow|now|this week|forecast))?$/,
    /(?:in|at|for)\s+([a-z][a-z\s.'-]{1,40}?)\s+weather/,
    /temperature(?:\s+(?:in|at|for))?\s+([a-z][a-z\s.'-]{1,40}?)$/,
  ];
  for (const pattern of patterns) {
    const match = lower.match(pattern);
    if (match?.[1]) {
      const candidate = match[1]
        .replace(/\b(today|tomorrow|now|currently|right now|this week)\b/g, '')
        .trim();
      if (candidate.length > 1) return titleCase(candidate);
    }
  }
  for (const city of Object.keys(CITY_TIMEZONES)) {
    if (lower.includes(city)) return titleCase(city);
  }
  return null;
}

function weatherCodeToText(code: number): string {
  const map: Record<number, string> = {
    0: 'clear sky',
    1: 'mainly clear',
    2: 'partly cloudy',
    3: 'overcast',
    45: 'fog',
    48: 'depositing rime fog',
    51: 'light drizzle',
    53: 'moderate drizzle',
    55: 'dense drizzle',
    56: 'light freezing drizzle',
    57: 'dense freezing drizzle',
    61: 'slight rain',
    63: 'moderate rain',
    65: 'heavy rain',
    66: 'light freezing rain',
    67: 'heavy freezing rain',
    71: 'slight snow',
    73: 'moderate snow',
    75: 'heavy snow',
    77: 'snow grains',
    80: 'slight rain showers',
    81: 'moderate rain showers',
    82: 'violent rain showers',
    85: 'slight snow showers',
    86: 'heavy snow showers',
    95: 'thunderstorm',
    96: 'thunderstorm with slight hail',
    99: 'thunderstorm with heavy hail',
  };
  return map[code] ?? 'unsettled conditions';
}

interface GeocodeResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
    timezone?: string;
  }>;
}

interface ForecastResponse {
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    precipitation?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
  };
  current_units?: { temperature_2m?: string; wind_speed_10m?: string };
}

async function fetchWeather(city: string): Promise<{ facts: LiveFact[]; extract?: ResearchExtract }> {
  const geo = await fetchJson<GeocodeResponse>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    7000
  );
  const place = geo?.results?.[0];
  if (!place) return { facts: [] };

  const forecast = await fetchJson<ForecastResponse>(
    'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${place.latitude}&longitude=${place.longitude}` +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m' +
      '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3',
    8000
  );
  if (!forecast?.current) return { facts: [] };

  const current = forecast.current;
  const unit = forecast.current_units?.temperature_2m ?? '°C';
  const condition = weatherCodeToText(current.weather_code ?? 0);
  const location = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
  const todayMax = forecast.daily?.temperature_2m_max?.[0];
  const todayMin = forecast.daily?.temperature_2m_min?.[0];
  const rainChance = forecast.daily?.precipitation_probability_max?.[0];

  const facts: LiveFact[] = [
    { label: 'Location', value: location, source: 'Open-Meteo' },
    { label: 'Condition', value: condition, source: 'Open-Meteo' },
    {
      label: 'Temperature',
      value: `${current.temperature_2m}${unit}`,
      detail:
        todayMax !== undefined && todayMin !== undefined
          ? `High ${todayMax}${unit} · Low ${todayMin}${unit}`
          : undefined,
      source: 'Open-Meteo',
    },
    {
      label: 'Feels like',
      value: `${current.apparent_temperature}${unit}`,
      source: 'Open-Meteo',
    },
    {
      label: 'Humidity',
      value: `${current.relative_humidity_2m}%`,
      source: 'Open-Meteo',
    },
    {
      label: 'Wind',
      value: `${current.wind_speed_10m} ${forecast.current_units?.wind_speed_10m ?? 'km/h'}`,
      source: 'Open-Meteo',
    },
  ];
  if (rainChance !== undefined) {
    facts.push({ label: 'Rain chance', value: `${rainChance}%`, source: 'Open-Meteo' });
  }

  const extract: ResearchExtract = {
    title: `Weather in ${location}`,
    url: `https://open-meteo.com/en/docs#latitude=${place.latitude}&longitude=${place.longitude}`,
    extract:
      `Right now in ${location} it is ${current.temperature_2m}${unit} and ${condition}. ` +
      `It feels like ${current.apparent_temperature}${unit}, humidity is ${current.relative_humidity_2m}%, ` +
      `and wind is ${current.wind_speed_10m} ${forecast.current_units?.wind_speed_10m ?? 'km/h'}.` +
      (todayMax !== undefined && todayMin !== undefined
        ? ` Today's range is ${todayMin}${unit} to ${todayMax}${unit}.`
        : '') +
      (rainChance !== undefined ? ` Chance of precipitation is ${rainChance}%.` : ''),
    provider: 'open-meteo',
  };

  return { facts, extract };
}

async function fetchCrypto(query: string): Promise<{ facts: LiveFact[]; extract?: ResearchExtract }> {
  const lower = query.toLowerCase();
  const coins = Object.keys(CRYPTO_IDS).filter((name) => new RegExp(`\\b${name}\\b`).test(lower));
  const ids = [...new Set(coins.map((name) => CRYPTO_IDS[name]))].slice(0, 4);
  if (ids.length === 0) return { facts: [] };

  const data = await fetchJson<Record<string, { usd?: number; usd_24h_change?: number }>>(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(',')}&vs_currencies=usd&include_24hr_change=true`,
    8000
  );
  if (!data) return { facts: [] };

  const facts: LiveFact[] = [];
  const sentences: string[] = [];
  for (const id of ids) {
    const entry = data[id];
    if (!entry?.usd) continue;
    const change = entry.usd_24h_change ?? 0;
    const label = titleCase(id.replace(/-/g, ' '));
    facts.push({
      label,
      value: `$${entry.usd.toLocaleString('en-US', { maximumFractionDigits: 8 })}`,
      detail: `${change >= 0 ? '+' : ''}${change.toFixed(2)}% in 24h`,
      source: 'CoinGecko',
    });
    sentences.push(
      `${label} is trading at $${entry.usd.toLocaleString('en-US', {
        maximumFractionDigits: 8,
      })} (${change >= 0 ? '+' : ''}${change.toFixed(2)}% over 24 hours).`
    );
  }

  if (facts.length === 0) return { facts: [] };
  return {
    facts,
    extract: {
      title: 'Live cryptocurrency prices',
      url: 'https://www.coingecko.com/',
      extract: `${sentences.join(' ')} Prices are live from CoinGecko and move continuously.`,
      provider: 'coingecko',
    },
  };
}

async function fetchExchangeRate(query: string): Promise<{ facts: LiveFact[]; extract?: ResearchExtract }> {
  const match = query.toLowerCase().match(/\b(usd|eur|gbp|inr|jpy|aud|cad|chf|cny|brl|zar)\b\s*(?:to|in|into)\s*\b(usd|eur|gbp|inr|jpy|aud|cad|chf|cny|brl|zar)\b/);
  if (!match) return { facts: [] };
  const from = match[1].toUpperCase();
  const to = match[2].toUpperCase();
  const data = await fetchJson<{ rates?: Record<string, number>; date?: string }>(
    `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
    8000
  );
  const rate = data?.rates?.[to];
  if (!rate) return { facts: [] };

  return {
    facts: [
      {
        label: `${from} → ${to}`,
        value: rate.toLocaleString('en-US', { maximumFractionDigits: 6 }),
        detail: data?.date ? `Reference date ${data.date}` : undefined,
        source: 'Frankfurter (ECB)',
      },
    ],
    extract: {
      title: `${from} to ${to} exchange rate`,
      url: 'https://www.frankfurter.app/',
      extract: `1 ${from} equals ${rate.toLocaleString('en-US', {
        maximumFractionDigits: 6,
      })} ${to}${data?.date ? ` (ECB reference rate, ${data.date})` : ''}.`,
      provider: 'frankfurter',
    },
  };
}

function fetchTime(query: string): { facts: LiveFact[]; extract?: ResearchExtract } {
  const lower = query.toLowerCase();
  const cityKey = Object.keys(CITY_TIMEZONES)
    .sort((a, b) => b.length - a.length)
    .find((city) => lower.includes(city));
  if (!cityKey) return { facts: [] };

  const timezone = CITY_TIMEZONES[cityKey];
  const now = new Date();
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  return {
    facts: [
      {
        label: `Time in ${titleCase(cityKey)}`,
        value: new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          hour: 'numeric',
          minute: '2-digit',
          timeZoneName: 'short',
        }).format(now),
        detail: time,
        source: 'Browser Intl (IANA timezone)',
      },
    ],
    extract: {
      title: `Current time in ${titleCase(cityKey)}`,
      url: `https://www.timeanddate.com/worldclock/`,
      extract: `It is currently ${time} in ${titleCase(cityKey)} (${timezone}).`,
      provider: 'browser-intl',
    },
  };
}

export interface GatherOptions {
  signal?: AbortSignal;
  allowNetwork?: boolean;
}

/** Gathers everything known about a topic. Always resolves. */
export async function gatherResearch(
  query: string,
  options: GatherOptions = {}
): Promise<ResearchBundle> {
  const normalizedQuery = normalizeQuery(query);
  const cacheKey = normalizedQuery.slice(0, 180);
  const cache = readCache();
  const cached = cache[cacheKey];

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const emptyBundle: ResearchBundle = {
    query,
    normalizedQuery,
    summary: '',
    extracts: [],
    sources: [],
    facts: [],
    entities: [],
    live: [],
    fetchedAt: Date.now(),
    online: false,
    providers: [],
  };

  if (options.allowNetwork === false || typeof fetch === 'undefined') {
    return emptyBundle;
  }

  const lower = query.toLowerCase();
  const city = extractCity(query);
  const wantsWeather = /(weather|temperature|forecast|rain|humidity)/.test(lower) && !!city;
  const wantsCrypto = Object.keys(CRYPTO_IDS).some((name) => new RegExp(`\\b${name}\\b`).test(lower));
  const wantsRate = /\b(usd|eur|gbp|inr|jpy|aud|cad|chf|cny|brl|zar)\b\s*(?:to|in|into)\s*\b(usd|eur|gbp|inr|jpy|aud|cad|chf|cny|brl|zar)\b/.test(lower);
  const wantsTime = /\b(time|what time|current time)\b/.test(lower);

  const liveFacts: LiveFact[] = [];
  const liveExtracts: ResearchExtract[] = [];

  if (wantsWeather && city) {
    const weather = await fetchWeather(city);
    liveFacts.push(...weather.facts);
    if (weather.extract) liveExtracts.push(weather.extract);
  }
  if (wantsCrypto) {
    const crypto = await fetchCrypto(query);
    liveFacts.push(...crypto.facts);
    if (crypto.extract) liveExtracts.push(crypto.extract);
  }
  if (wantsRate) {
    const rate = await fetchExchangeRate(query);
    liveFacts.push(...rate.facts);
    if (rate.extract) liveExtracts.push(rate.extract);
  }
  if (wantsTime) {
    const time = fetchTime(query);
    liveFacts.push(...time.facts);
    if (time.extract) liveExtracts.push(time.extract);
  }

  const needsWeb = liveFacts.length === 0 || !wantsWeather;
  let wikiExtracts: ResearchExtract[] = [];
  let wikiSources: Source[] = [];
  let ddgExtracts: ResearchExtract[] = [];
  let ddgSources: Source[] = [];

  if (needsWeb) {
    const [wiki, ddg] = await Promise.all([
      searchWikipedia(normalizedQuery || query),
      searchDuckDuckGo(normalizedQuery || query),
    ]);
    wikiExtracts = wiki.extracts;
    wikiSources = wiki.sources;
    ddgExtracts = ddg.extracts;
    ddgSources = ddg.sources;
  }

  const extracts = uniqueBy([...liveExtracts, ...wikiExtracts, ...ddgExtracts], (item) => item.url);
  const sources = uniqueBy(
    [...liveExtracts.map<Source>((e) => ({
      title: e.title,
      url: e.url,
      snippet: truncate(e.extract, 320),
      domain: domainOf(e.url),
      provider: e.provider,
      relevance: 1,
    })), ...wikiSources, ...ddgSources],
    (source) => source.url
  ).slice(0, 10);

  const summary = extracts[0]?.extract ?? '';

  const bundle: ResearchBundle = {
    ...emptyBundle,
    summary,
    extracts,
    sources,
    facts: extracts.flatMap((e) =>
      e.extract
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.length > 40)
        .slice(0, 2)
    ),
    entities: [],
    live: liveFacts,
    online: extracts.length > 0 || liveFacts.length > 0,
    providers: [...new Set(extracts.map((e) => e.provider).concat(liveFacts.map(() => 'live')))],
    fetchedAt: Date.now(),
  };

  if (bundle.online) {
    cache[cacheKey] = { data: bundle, timestamp: Date.now() };
    writeCache(cache);
  }

  return bundle;
}

export function clearResearchCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

export function getResearchCacheSize(): number {
  return Object.keys(readCache()).length;
}
