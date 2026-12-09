/** Small, dependency-free text + math utilities used by the engine. */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'than', 'that', 'this',
  'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am',
  'do', 'does', 'did', 'doing', 'have', 'has', 'had', 'having', 'i', 'you',
  'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my',
  'your', 'his', 'its', 'our', 'their', 'what', 'which', 'who', 'whom',
  'whose', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each',
  'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
  'own', 'same', 'so', 'too', 'very', 'can', 'will', 'just', 'should', 'now',
  'please', 'tell', 'explain', 'about', 'give', 'make', 'need', 'want',
  'know', 'like', 'get', 'got', 'would', 'could', 'also', 'into', 'from',
  'with', 'without', 'for', 'of', 'on', 'in', 'to', 'at', 'by', 'as', 'up',
  'down', 'out', 'off', 'over', 'under', 'again', 'further', 'once', 'here',
  'there', 'any', 'anything', 'something', 'everything', 'really', 'actually',
]);

export function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_#>~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function keywords(text: string, limit = 8): string[] {
  const counts = new Map<string, number>();
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([word]) => word);
}

export function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .map((word) =>
      word.length <= 2 && word === word.toLowerCase()
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}

export function splitSentences(text: string): string[] {
  const cleaned = normalizeWhitespace(text.replace(/\s*\n\s*/g, ' '));
  if (!cleaned) return [];
  const parts = cleaned
    .replace(/([.!?])\s+(?=[A-Z0-9"'(])/g, '$1\u0001')
    .split('\u0001')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0 ? parts : [cleaned];
}

export function firstSentences(text: string, count: number): string {
  return splitSentences(text).slice(0, count).join(' ');
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trim()}…`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'zevronat-site';
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function uniqueBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const k = key(item);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(item);
    }
  }
  return out;
}

export function pick<T>(items: T[], seed: number): T {
  if (items.length === 0) throw new Error('pick() called with an empty list');
  const index = Math.abs(Math.floor(seed)) % items.length;
  return items[index];
}

/** Deterministic 32-bit hash so generated content is stable per prompt. */
export function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function sentenceCase(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : plural ?? `${singular}s`;
}

export function formatList(items: string[], conjunction = 'and'): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, ${conjunction} ${items[items.length - 1]}`;
}

export function containsAny(text: string, needles: string[]): boolean {
  const lower = text.toLowerCase();
  return needles.some((needle) => lower.includes(needle));
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function extractNumbers(text: string): number[] {
  const matches = text.match(/-?\d+(?:[.,]\d+)?/g) ?? [];
  return matches
    .map((m) => Number(m.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n));
}

export function similarity(a: string, b: string): number {
  const setA = new Set(keywords(a, 20));
  const setB = new Set(keywords(b, 20));
  if (setA.size === 0 || setB.size === 0) return 0;
  let overlap = 0;
  for (const word of setA) if (setB.has(word)) overlap++;
  return overlap / Math.sqrt(setA.size * setB.size);
}

// ---------------------------------------------------------------------------
// Safe math evaluation
// ---------------------------------------------------------------------------

type Token = { type: 'number' | 'op' | 'paren' | 'ident' | 'comma'; value: string };

const FUNCTIONS: Record<string, (n: number) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  log: Math.log10,
  ln: Math.log,
  exp: Math.exp,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  sign: Math.sign,
};

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};

function tokenizeMath(input: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  const src = input.replace(/\s+/g, '');
  while (i < src.length) {
    const ch = src[i];
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < src.length && /[0-9._]/.test(src[i])) {
        if (src[i] !== '_') num += src[i];
        i++;
      }
      if ((num.match(/\./g) ?? []).length > 1) return null;
      tokens.push({ type: 'number', value: num });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < src.length && /[a-zA-Z0-9]/.test(src[i])) {
        ident += src[i];
        i++;
      }
      tokens.push({ type: 'ident', value: ident.toLowerCase() });
      continue;
    }
    if ('+-*/%^()'.includes(ch)) {
      if (ch === '(' || ch === ')') tokens.push({ type: 'paren', value: ch });
      else tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma', value: ',' });
      i++;
      continue;
    }
    if (ch === '×') { tokens.push({ type: 'op', value: '*' }); i++; continue; }
    if (ch === '÷') { tokens.push({ type: 'op', value: '/' }); i++; continue; }
    return null;
  }
  return tokens;
}

const PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '%': 2,
  '^': 3,
};

/** Evaluates an arithmetic expression. Returns null if the input is not math. */
export function evaluateMath(expression: string): { value: number; formatted: string } | null {
  let src = expression
    .toLowerCase()
    .replace(/what\s+is|calculate|compute|solve|equals?|answer|=/g, '')
    .replace(/\bx\b/g, '*')
    .replace(/÷/g, '/')
    .replace(/×/g, '*')
    .replace(/[?!,]+/g, '')
    .trim();

  // "15% of 200"
  const percentOf = src.match(/^(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)$/);
  if (percentOf) {
    const value = (Number(percentOf[1]) / 100) * Number(percentOf[2]);
    return { value, formatted: formatNumber(value) };
  }

  if (!/[0-9]/.test(src) || !/[+\-*/%^()]|sqrt|sin|cos|tan|log|ln|abs|round|floor|ceil/.test(src)) {
    return null;
  }

  const tokens = tokenizeMath(src);
  if (!tokens || tokens.length === 0) return null;

  const output: Token[] = [];
  const stack: Token[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'number') {
      output.push(token);
    } else if (token.type === 'ident') {
      if (FUNCTIONS[token.value]) {
        stack.push({ type: 'ident', value: token.value });
      } else if (token.value in CONSTANTS) {
        output.push({ type: 'number', value: String(CONSTANTS[token.value]) });
      } else {
        return null;
      }
    } else if (token.type === 'comma') {
      while (stack.length > 0 && stack[stack.length - 1].type !== 'paren') {
        output.push(stack.pop()!);
      }
      if (stack.length === 0) return null;
    } else if (token.type === 'op') {
      // Unary minus
      const prev = tokens[i - 1];
      const isUnary =
        token.value === '-' &&
        (!prev || prev.type === 'op' || prev.value === '(' || prev.type === 'comma');
      if (isUnary) {
        output.push({ type: 'number', value: '0' });
      }
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top.type === 'ident') break;
        if (top.type === 'op' && PRECEDENCE[top.value] >= PRECEDENCE[token.value]) {
          if (token.value === '^') break; // right associative
          output.push(stack.pop()!);
        } else break;
      }
      stack.push(token);
    } else if (token.value === '(') {
      stack.push(token);
    } else if (token.value === ')') {
      while (stack.length > 0 && stack[stack.length - 1].value !== '(') {
        output.push(stack.pop()!);
      }
      if (stack.length === 0) return null;
      stack.pop();
      if (stack.length > 0 && stack[stack.length - 1].type === 'ident') {
        output.push(stack.pop()!);
      }
    }
  }

  while (stack.length > 0) {
    const token = stack.pop()!;
    if (token.value === '(') return null;
    output.push(token);
  }

  const values: number[] = [];
  for (const token of output) {
    if (token.type === 'number') {
      values.push(Number(token.value));
    } else if (token.type === 'op') {
      const b = values.pop();
      const a = values.pop();
      if (a === undefined || b === undefined) return null;
      let result: number;
      switch (token.value) {
        case '+': result = a + b; break;
        case '-': result = a - b; break;
        case '*': result = a * b; break;
        case '/': result = b === 0 ? Number.NaN : a / b; break;
        case '%': result = b === 0 ? Number.NaN : a % b; break;
        case '^': result = a ** b; break;
        default: return null;
      }
      values.push(result);
    } else if (token.type === 'ident') {
      const fn = FUNCTIONS[token.value];
      const a = values.pop();
      if (!fn || a === undefined) return null;
      values.push(fn(a));
    }
  }

  if (values.length !== 1 || !Number.isFinite(values[0])) return null;
  const value = values[0];
  return { value, formatted: formatNumber(value) };
}

export function formatNumber(value: number): string {
  if (Number.isInteger(value) && Math.abs(value) < 1e15) {
    return value.toLocaleString('en-US');
  }
  return Number(value.toPrecision(10)).toLocaleString('en-US', {
    maximumFractionDigits: 10,
  });
}

// ---------------------------------------------------------------------------
// Unit conversion
// ---------------------------------------------------------------------------

const UNIT_TABLE: Record<string, { dimension: string; factor: number }> = {
  // length (factor = metres)
  mm: { dimension: 'length', factor: 0.001 },
  millimeter: { dimension: 'length', factor: 0.001 },
  millimeters: { dimension: 'length', factor: 0.001 },
  cm: { dimension: 'length', factor: 0.01 },
  centimeter: { dimension: 'length', factor: 0.01 },
  centimeters: { dimension: 'length', factor: 0.01 },
  m: { dimension: 'length', factor: 1 },
  meter: { dimension: 'length', factor: 1 },
  meters: { dimension: 'length', factor: 1 },
  metre: { dimension: 'length', factor: 1 },
  metres: { dimension: 'length', factor: 1 },
  km: { dimension: 'length', factor: 1000 },
  kilometer: { dimension: 'length', factor: 1000 },
  kilometers: { dimension: 'length', factor: 1000 },
  kilometre: { dimension: 'length', factor: 1000 },
  kilometres: { dimension: 'length', factor: 1000 },
  in: { dimension: 'length', factor: 0.0254 },
  inch: { dimension: 'length', factor: 0.0254 },
  inches: { dimension: 'length', factor: 0.0254 },
  ft: { dimension: 'length', factor: 0.3048 },
  foot: { dimension: 'length', factor: 0.3048 },
  feet: { dimension: 'length', factor: 0.3048 },
  yd: { dimension: 'length', factor: 0.9144 },
  yard: { dimension: 'length', factor: 0.9144 },
  yards: { dimension: 'length', factor: 0.9144 },
  mi: { dimension: 'length', factor: 1609.344 },
  mile: { dimension: 'length', factor: 1609.344 },
  miles: { dimension: 'length', factor: 1609.344 },
  nmi: { dimension: 'length', factor: 1852 },
  nauticalmile: { dimension: 'length', factor: 1852 },
  nauticalmiles: { dimension: 'length', factor: 1852 },

  // mass (factor = kilograms)
  mg: { dimension: 'mass', factor: 1e-6 },
  milligram: { dimension: 'mass', factor: 1e-6 },
  milligrams: { dimension: 'mass', factor: 1e-6 },
  g: { dimension: 'mass', factor: 0.001 },
  gram: { dimension: 'mass', factor: 0.001 },
  grams: { dimension: 'mass', factor: 0.001 },
  kg: { dimension: 'mass', factor: 1 },
  kilogram: { dimension: 'mass', factor: 1 },
  kilograms: { dimension: 'mass', factor: 1 },
  t: { dimension: 'mass', factor: 1000 },
  tonne: { dimension: 'mass', factor: 1000 },
  tonnes: { dimension: 'mass', factor: 1000 },
  oz: { dimension: 'mass', factor: 0.028349523125 },
  ounce: { dimension: 'mass', factor: 0.028349523125 },
  ounces: { dimension: 'mass', factor: 0.028349523125 },
  lb: { dimension: 'mass', factor: 0.45359237 },
  lbs: { dimension: 'mass', factor: 0.45359237 },
  pound: { dimension: 'mass', factor: 0.45359237 },
  pounds: { dimension: 'mass', factor: 0.45359237 },
  st: { dimension: 'mass', factor: 6.35029318 },
  stone: { dimension: 'mass', factor: 6.35029318 },

  // volume (factor = litres)
  ml: { dimension: 'volume', factor: 0.001 },
  milliliter: { dimension: 'volume', factor: 0.001 },
  milliliters: { dimension: 'volume', factor: 0.001 },
  l: { dimension: 'volume', factor: 1 },
  liter: { dimension: 'volume', factor: 1 },
  liters: { dimension: 'volume', factor: 1 },
  litre: { dimension: 'volume', factor: 1 },
  litres: { dimension: 'volume', factor: 1 },
  gal: { dimension: 'volume', factor: 3.785411784 },
  gallon: { dimension: 'volume', factor: 3.785411784 },
  gallons: { dimension: 'volume', factor: 3.785411784 },
  cup: { dimension: 'volume', factor: 0.2365882365 },
  cups: { dimension: 'volume', factor: 0.2365882365 },
  tbsp: { dimension: 'volume', factor: 0.01478676478125 },
  tsp: { dimension: 'volume', factor: 0.00492892159375 },

  // speed (factor = m/s)
  mph: { dimension: 'speed', factor: 0.44704 },
  kph: { dimension: 'speed', factor: 0.2777777778 },
  kmh: { dimension: 'speed', factor: 0.2777777778 },
  ms: { dimension: 'speed', factor: 1 },
  knot: { dimension: 'speed', factor: 0.514444 },
  knots: { dimension: 'speed', factor: 0.514444 },

  // data (factor = bytes)
  b: { dimension: 'data', factor: 1 },
  byte: { dimension: 'data', factor: 1 },
  bytes: { dimension: 'data', factor: 1 },
  kb: { dimension: 'data', factor: 1024 },
  mb: { dimension: 'data', factor: 1024 ** 2 },
  gb: { dimension: 'data', factor: 1024 ** 3 },
  tb: { dimension: 'data', factor: 1024 ** 4 },
};

const TEMP_UNITS = new Set(['c', 'celsius', 'f', 'fahrenheit', 'k', 'kelvin']);

export function convertUnits(input: string): { from: string; to: string; inputValue: number; outputValue: number; formatted: string } | null {
  const cleaned = input.toLowerCase().replace(/°\s*/g, '').replace(/,/g, '');
  const match = cleaned.match(
    /(-?\d+(?:\.\d+)?)\s*([a-z]+)\s*(?:to|in|into|=|as)\s*([a-z]+)/
  ) ?? cleaned.match(
    /(?:convert|how many)\s+(-?\d+(?:\.\d+)?)\s*([a-z]+)\s*(?:to|in|into|=|as)?\s*([a-z]+)/
  );
  if (!match) return null;

  const value = Number(match[1]);
  const from = match[2].trim();
  const to = match[3].trim();

  if (TEMP_UNITS.has(from) && TEMP_UNITS.has(to)) {
    const celsius =
      from.startsWith('c') ? value : from.startsWith('f') ? ((value - 32) * 5) / 9 : value - 273.15;
    const output =
      to.startsWith('c') ? celsius : to.startsWith('f') ? (celsius * 9) / 5 + 32 : celsius + 273.15;
    const symbol = to.startsWith('c') ? '°C' : to.startsWith('f') ? '°F' : 'K';
    return {
      from,
      to,
      inputValue: value,
      outputValue: output,
      formatted: `${formatNumber(output)}${symbol}`,
    };
  }

  const fromUnit = UNIT_TABLE[from];
  const toUnit = UNIT_TABLE[to];
  if (!fromUnit || !toUnit || fromUnit.dimension !== toUnit.dimension) return null;

  const output = (value * fromUnit.factor) / toUnit.factor;
  return {
    from,
    to,
    inputValue: value,
    outputValue: output,
    formatted: `${formatNumber(Number(output.toPrecision(8)))} ${to}`,
  };
}

export function detectIntent(input: string): import('./types').AnswerIntent {
  const lower = input.toLowerCase().trim();

  if (/^(hi|hello|hey|yo|sup|good (morning|afternoon|evening)|howdy|hola)\b/.test(lower)) {
    return 'greeting';
  }
  if (/(who are you|what are you|your name|what can you do|capabilities|which models|model list|who made you|about you)/.test(lower)) {
    return 'identity';
  }
  if (/(build|create|make|design|generate).{0,30}(website|web app|webapp|landing page|site|portfolio|store|dashboard)/.test(lower)) {
    return 'web-build';
  }
  if (/(write|generate|fix|debug|refactor|code|function|component|script|program|html|css|javascript|typescript|python|react|sql|api|class|algorithm)/.test(lower)) {
    return 'code';
  }
  if (/(write|compose|invent|brainstorm|name|tagline|story|poem|slogan|brand|creative|idea|imagine|design a logo)/.test(lower)) {
    return 'creative';
  }
  if (/(weather|temperature|forecast|rain|humidity)/.test(lower)) {
    return 'live-data';
  }
  if (/(bitcoin|ethereum|solana|crypto|dogecoin|price of|stock price|exchange rate|usd to|eur to|inr to)/.test(lower)) {
    return 'live-data';
  }
  if (/(convert|how many .* (in|to) )/.test(lower)) {
    return 'conversion';
  }
  if (/[0-9]/.test(lower) && /[+\-*/%^]/.test(lower) && evaluateMath(input)) {
    return 'math';
  }
  if (/^[\d\s+\-*/%^().,a-z]+$/.test(lower) && /[0-9]/.test(lower) && /[+\-*/%^]/.test(lower)) {
    return 'math';
  }
  if (/(how (to|do|can|should)|steps to|guide|tutorial|learn|setup|set up|install)/.test(lower)) {
    return 'howto';
  }
  if (/(vs\.?|versus|compare|comparison|difference between|better than|pros and cons)/.test(lower)) {
    return 'comparison';
  }
  if (/(should i|do you think|your opinion|which is better|recommend)/.test(lower)) {
    return 'opinion';
  }
  return 'research';
}
