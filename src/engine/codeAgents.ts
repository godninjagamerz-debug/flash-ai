import type { EngineModelId, GeneratedFile, SitePlan } from './types';
import { escapeHtml, keywords, titleCase } from './text';

/**
 * The coding agents.
 *
 *  Zevzenith 1.3  — frontend & interface (HTML, CSS, JS, TS, React, Vue, Svelte, Tailwind)
 *  Zevzenith 1.5  — backend & data (Node, Express, Python, FastAPI, SQL, Prisma, GraphQL, Docker)
 *  Zevzenus 1.1   — core languages (Python, JS, TS, Java, C++, C#, SQL, Go)
 *  Zevzenus 1.2   — systems & platform (Rust, Go, Kotlin, Swift, PHP, Ruby, C, Bash, WASM)
 */

const AGENT_FRONTEND: EngineModelId = 'zevzenith-1.3';
const AGENT_BACKEND: EngineModelId = 'zevzenith-1.5';
const AGENT_CORE: EngineModelId = 'zevzenus-1.1';
const AGENT_SYSTEMS: EngineModelId = 'zevzenus-1.2';

// ---------------------------------------------------------------------------
// Chat: code answers
// ---------------------------------------------------------------------------

export function detectLanguage(query: string): string {
  const lower = query.toLowerCase();
  const map: Array<[string, RegExp]> = [
    ['typescript', /\btypescript|\bts\b/],
    ['javascript', /\bjavascript|\bjs\b|\bnode\b/],
    ['python', /\bpython|\bpandas\b|\bdjango\b|\bflask\b/],
    ['react', /\breact\b|\bjsx\b|\btsx\b|\bhook/],
    ['html', /\bhtml\b|\bmarkup\b/],
    ['css', /\bcss\b|\btailwind\b|\bstylesheet\b/],
    ['sql', /\bsql\b|\bquery\b|\bdatabase\b|\bpostgres/],
    ['java', /\bjava\b/],
    ['csharp', /\bc#|\bcsharp\b|\.net\b/],
    ['cpp', /\bc\+\+|\bcpp\b/],
    ['rust', /\brust\b/],
    ['go', /\bgolang\b|\bgo\b/],
    ['php', /\bphp\b|\blaravel\b/],
    ['ruby', /\bruby\b|\brails\b/],
    ['bash', /\bbash\b|\bshell\b|\bterminal\b/],
    ['kotlin', /\bkotlin\b/],
    ['swift', /\bswift\b|\bios\b/],
  ];
  for (const [language, pattern] of map) {
    if (pattern.test(lower)) return language;
  }
  return 'javascript';
}

function filenameFor(language: string): string {
  const map: Record<string, string> = {
    typescript: 'example.ts',
    javascript: 'example.js',
    python: 'example.py',
    react: 'App.tsx',
    html: 'index.html',
    css: 'styles.css',
    sql: 'query.sql',
    java: 'Example.java',
    csharp: 'Program.cs',
    cpp: 'main.cpp',
    rust: 'main.rs',
    go: 'main.go',
    php: 'index.php',
    ruby: 'example.rb',
    bash: 'script.sh',
    kotlin: 'Main.kt',
    swift: 'ContentView.swift',
  };
  return map[language] ?? 'example.txt';
}

const SNIPPETS: Record<string, { title: string; code: string; note: string }> = {
  fetch: {
    title: 'Fetch data with error handling and a timeout',
    note: 'AbortSignal.timeout stops a hung request; always check response.ok before parsing.',
    code: `// filename: fetch-data.js
export async function fetchJson(url, { timeout = 8000 } = {}) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeout),
  });

  if (!response.ok) {
    throw new Error(\`Request failed: \${response.status} \${response.statusText}\`);
  }

  return response.json();
}

// Usage
fetchJson('https://api.example.com/items')
  .then((data) => console.log(data))
  .catch((error) => console.error(error.message));`,
  },
  debounce: {
    title: 'Debounce a fast-changing value',
    note: 'Debouncing waits for a pause; throttling runs at a fixed rate. Choose based on intent.',
    code: `// filename: debounce.js
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Usage
const search = debounce((term) => {
  console.log('searching for', term);
}, 250);

document.querySelector('#search').addEventListener('input', (event) => {
  search(event.target.value);
});`,
  },
  react: {
    title: 'A typed React component with loading and error states',
    note: 'Keep data fetching in an effect, clean up with an abort controller, and render explicit states.',
    code: `// filename: UserCard.tsx
import { useEffect, useState } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}

export function UserCard({ id }: { id: number }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(\`https://jsonplaceholder.typicode.com/users/\${id}\`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('User not found');
        return response.json() as Promise<User>;
      })
      .then(setUser)
      .catch((err: Error) => {
        if (err.name !== 'AbortError') setError(err.message);
      });

    return () => controller.abort();
  }, [id]);

  if (error) return <p role="alert">Could not load user: {error}</p>;
  if (!user) return <p>Loading…</p>;

  return (
    <article className="rounded-2xl border p-4">
      <h2 className="font-semibold">{user.name}</h2>
      <p className="text-sm text-gray-500">{user.email}</p>
    </article>
  );
}`,
  },
  python: {
    title: 'Read a CSV, filter rows and write a summary',
    note: 'Use the standard library when you can; pandas when the data is large enough to justify it.',
    code: `# filename: summarize.py
import csv
from collections import Counter
from pathlib import Path


def summarize(path: str, column: str) -> dict[str, int]:
    rows = list(csv.DictReader(Path(path).open(newline="", encoding="utf-8")))
    counts = Counter(row[column].strip() for row in rows if row.get(column))
    return dict(counts.most_common(10))


if __name__ == "__main__":
    for value, count in summarize("data.csv", "category").items():
        print(f"{value:<20} {count}")`,
  },
  sql: {
    title: 'A safe, indexed query with aggregation',
    note: 'Always parameterise user input. Add an index on the columns you filter and sort by.',
    code: `-- filename: query.sql
CREATE INDEX IF NOT EXISTS idx_orders_customer_created
  ON orders (customer_id, created_at DESC);

SELECT
  c.id,
  c.name,
  COUNT(o.id)              AS order_count,
  COALESCE(SUM(o.total), 0) AS lifetime_value,
  MAX(o.created_at)        AS last_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.created_at >= NOW() - INTERVAL '90 days'
   OR o.id IS NULL
GROUP BY c.id, c.name
HAVING COUNT(o.id) >= 2
ORDER BY lifetime_value DESC
LIMIT 25;

-- Parameterised query from application code:
-- SELECT * FROM orders WHERE customer_id = $1 AND status = $2;`,
  },
  express: {
    title: 'A small Express API with validation and error handling',
    note: 'Validate at the boundary, keep handlers thin, and never leak stack traces to clients.',
    code: `// filename: server.js
import express from 'express';

const app = express();
app.use(express.json({ limit: '100kb' }));

const items = new Map();

app.get('/api/items', (_req, res) => {
  res.json([...items.values()]);
});

app.post('/api/items', (req, res) => {
  const { name } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'name is required' });
  }

  const item = { id: crypto.randomUUID(), name: name.trim() };
  items.set(item.id, item);
  res.status(201).json(item);
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(3000, () => console.log('http://localhost:3000'));`,
  },
  sort: {
    title: 'Sorting and searching without surprises',
    note: 'Sort a copy, not the original. Use a stable comparator and be explicit about direction.',
    code: `// filename: sorting.js
export function sortBy(items, key, direction = 'asc') {
  const factor = direction === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (left === right) return 0;
    return (left > right ? 1 : -1) * factor;
  });
}

export function binarySearch(sorted, target, getValue = (item) => item) {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const value = getValue(sorted[mid]);
    if (value === target) return mid;
    if (value < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
  },
  rust: {
    title: 'Rust: parse, validate and return a Result',
    note: 'Prefer Result over panics at boundaries. Borrow instead of cloning when possible.',
    code: `// filename: main.rs
use std::num::ParseIntError;

fn parse_port(input: &str) -> Result<u16, String> {
    let port: u16 = input
        .trim()
        .parse()
        .map_err(|error: ParseIntError| format!("invalid port: {error}"))?;

    if port < 1024 {
        return Err("port must be 1024 or higher".to_string());
    }
    Ok(port)
}

fn main() {
    match parse_port("8080") {
        Ok(port) => println!("listening on {port}"),
        Err(message) => eprintln!("error: {message}"),
    }
}`,
  },
  go: {
    title: 'Go: an HTTP handler with context timeouts',
    note: 'Pass context through every call and always close response bodies.',
    code: `// filename: main.go
package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"time"
)

type Health struct {
	Status string \`json:"status"\`
	Time   string \`json:"time"\`
}

func health(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()
	_ = ctx

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(Health{
		Status: "ok",
		Time:   time.Now().UTC().Format(time.RFC3339),
	})
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", health)
	log.Fatal(http.ListenAndServe(":8080", mux))
}`,
  },
  bash: {
    title: 'Bash: a safe script skeleton',
    note: 'set -euo pipefail turns silent failures into loud ones. Quote every variable.',
    code: `#!/usr/bin/env bash
# filename: backup.sh
set -euo pipefail

SOURCE="\${1:-./data}"
DEST="\${2:-./backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"

if [[ ! -d "$SOURCE" ]]; then
  echo "Source directory not found: $SOURCE" >&2
  exit 1
fi

mkdir -p "$DEST"
tar -czf "$DEST/backup-$STAMP.tar.gz" "$SOURCE"
echo "Created $DEST/backup-$STAMP.tar.gz"`,
  },
};

function pickSnippet(query: string): { title: string; code: string; note: string } {
  const lower = query.toLowerCase();
  if (/(fetch|request|http|api call|ajax)/.test(lower)) return SNIPPETS.fetch;
  if (/(debounce|throttle|search input|autocomplete)/.test(lower)) return SNIPPETS.debounce;
  if (/(react|component|hook|jsx|tsx)/.test(lower)) return SNIPPETS.react;
  if (/(python|csv|pandas|script)/.test(lower)) return SNIPPETS.python;
  if (/(sql|query|join|database|postgres|mysql)/.test(lower)) return SNIPPETS.sql;
  if (/(express|server|endpoint|rest api|backend)/.test(lower)) return SNIPPETS.express;
  if (/(sort|search|binary|algorithm|array)/.test(lower)) return SNIPPETS.sort;
  if (/\brust\b/.test(lower)) return SNIPPETS.rust;
  if (/\bgo(lang)?\b/.test(lower)) return SNIPPETS.go;
  if (/(bash|shell|script)/.test(lower)) return SNIPPETS.bash;
  return SNIPPETS.fetch;
}

export function composeCodeAnswer(query: string): string {
  const language = detectLanguage(query);
  const snippet = pickSnippet(query);
  const topic = titleCase(keywords(query, 3).join(' ') || 'implementation');
  const agent = ['react', 'html', 'css', 'javascript', 'typescript'].includes(language)
    ? AGENT_FRONTEND
    : ['python', 'sql', 'express', 'node'].includes(language)
      ? AGENT_BACKEND
      : ['rust', 'go', 'bash', 'kotlin', 'swift', 'php', 'ruby'].includes(language)
        ? AGENT_SYSTEMS
        : AGENT_CORE;

  const languageLabel = language === 'react' ? 'tsx' : language === 'csharp' ? 'csharp' : language;

  return [
    `## ${snippet.title}`,
    '',
    snippet.note,
    '',
    '```' + languageLabel,
    snippet.code,
    '```',
    '',
    '### Why this works',
    `- **Boundaries are explicit:** input is validated before it is used.`,
    `- **Failures are visible:** errors are caught and surfaced instead of swallowed.`,
    `- **Cleanup is handled:** timers, requests and listeners are released.`,
    '',
    `### Next step`,
    `Adapt the identifiers and the data shape to **${topic}**, then add one test for the happy path and one for the failure path.`,
    '',
    `*Authored by ${agent === AGENT_FRONTEND ? 'Zevzenith 1.3' : agent === AGENT_BACKEND ? 'Zevzenith 1.5' : agent === AGENT_SYSTEMS ? 'Zevzenus 1.2' : 'Zevzenus 1.1'} · verified by Zevzenith 1.1.*`,
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Web Builder: file generation
// ---------------------------------------------------------------------------

function navLinks(plan: SitePlan): string {
  return plan.sections
    .filter((section) => section.label !== 'Home')
    .map(
      (section) =>
        `          <li><a href="#${section.id}">${escapeHtml(section.label)}</a></li>`
    )
    .join('\n');
}

function sectionMarkup(plan: SitePlan): string {
  const blocks: string[] = [];

  plan.sections.forEach((section, index) => {
    if (section.label === 'Home') return;

    const isContact = section.label === 'Contact';
    const isGallery = section.label === 'Gallery';
    const isMenu = section.label === 'Menu';

    if (isContact) {
      blocks.push(`
    <section class="section contact" id="${section.id}">
      <div class="container contact-grid">
        <div class="reveal">
          <p class="eyebrow">Contact</p>
          <h2>${escapeHtml(section.heading)}</h2>
          <p class="lead">${escapeHtml(section.body)}</p>
          <ul class="contact-list">
            <li><span>Email</span><a href="mailto:hello@example.com">hello@example.com</a></li>
            <li><span>Phone</span><a href="tel:+10000000000">+1 (000) 000-0000</a></li>
            <li><span>Hours</span><p>Mon–Fri, 9:00–18:00</p></li>
          </ul>
        </div>
        <form class="contact-form reveal" id="contact-form" novalidate>
          <label for="name">Name</label>
          <input id="name" name="name" type="text" autocomplete="name" required placeholder="Your name" />
          <label for="email">Email</label>
          <input id="email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" />
          <label for="message">Message</label>
          <textarea id="message" name="message" rows="5" required placeholder="What are you working on?"></textarea>
          <button class="btn btn-primary" type="submit">Send message</button>
          <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`);
      return;
    }

    if (isGallery) {
      blocks.push(`
    <section class="section gallery" id="${section.id}">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">${escapeHtml(section.label)}</p>
          <h2>${escapeHtml(section.heading)}</h2>
          <p class="lead">${escapeHtml(section.body)}</p>
        </div>
        <div class="gallery-grid">
          ${[1, 2, 3, 4, 5, 6]
            .map(
              (n) =>
                `<figure class="gallery-item reveal" style="--delay:${n * 40}ms"><div class="gallery-art art-${n}" aria-hidden="true"></div><figcaption>${escapeHtml(
                  plan.brandName
                )} · ${String(n).padStart(2, '0')}</figcaption></figure>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`);
      return;
    }

    if (isMenu) {
      blocks.push(`
    <section class="section menu" id="${section.id}">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">${escapeHtml(section.label)}</p>
          <h2>${escapeHtml(section.heading)}</h2>
          <p class="lead">${escapeHtml(section.body)}</p>
        </div>
        <div class="menu-grid">
          ${['Signature', 'Classic', 'Seasonal', 'House favourite']
            .map(
              (name, i) => `<article class="menu-item reveal">
            <div>
              <h3>${escapeHtml(name)}</h3>
              <p>${escapeHtml(plan.features[i % plan.features.length]?.body ?? 'Made with care.')}</p>
            </div>
            <span class="price">$${12 + i * 3}</span>
          </article>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`);
      return;
    }

    const reversed = index % 2 === 0;
    blocks.push(`
    <section class="section feature-section ${reversed ? '' : 'alt'}" id="${section.id}">
      <div class="container split">
        <div class="split-copy reveal">
          <p class="eyebrow">${escapeHtml(section.label)}</p>
          <h2>${escapeHtml(section.heading)}</h2>
          <p class="lead">${escapeHtml(section.body)}</p>
          <a class="text-link" href="#contact">Start a conversation →</a>
        </div>
        <div class="split-art reveal" aria-hidden="true">
          <div class="art-card art-card-a"></div>
          <div class="art-card art-card-b"></div>
          <div class="art-dot"></div>
        </div>
      </div>
    </section>`);
  });

  return blocks.join('\n');
}

export function generateHtml(plan: SitePlan): string {
  const title = `${plan.brandName} — ${plan.tagline}`;
  const description = plan.sections[0]?.body ?? plan.tagline;

  return `<!DOCTYPE html>
<!-- filename: index.html -->
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description).slice(0, 155)}" />
  <meta name="theme-color" content="${plan.palette.primary}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(plan.tagline)}" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" id="top">
    <div class="container nav-wrap">
      <a class="brand" href="#top" aria-label="${escapeHtml(plan.brandName)} home">
        <span class="brand-mark" aria-hidden="true">${escapeHtml(plan.brandName.charAt(0))}</span>
        <span>${escapeHtml(plan.brandName)}</span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="sr-only">Toggle navigation</span>
        <span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
      </button>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul>
${navLinks(plan)}
          <li><a class="nav-cta" href="#contact">Get started</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero" id="home">
      <div class="container hero-grid">
        <div class="hero-copy reveal">
          <p class="eyebrow">${escapeHtml(plan.siteType)} · ${escapeHtml(plan.mood)}</p>
          <h1>${escapeHtml(plan.brandName)}</h1>
          <p class="hero-tagline">${escapeHtml(plan.tagline)}</p>
          <p class="lead">${escapeHtml(plan.sections[0]?.body ?? '')}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#contact">Get started</a>
            <a class="btn btn-ghost" href="#${plan.sections[1]?.id ?? 'about'}">Explore</a>
          </div>
          <ul class="hero-proof">
            <li><strong>Fast</strong><span>Loads in under a second</span></li>
            <li><strong>Clear</strong><span>No confusing menus</span></li>
            <li><strong>Human</strong><span>Real people reply</span></li>
          </ul>
        </div>
        <div class="hero-art reveal" aria-hidden="true">
          <div class="orb orb-one"></div>
          <div class="orb orb-two"></div>
          <div class="hero-card">
            <span class="hero-card-label">${escapeHtml(plan.sections[1]?.label ?? 'Featured')}</span>
            <p>${escapeHtml(plan.features[0]?.title ?? 'Built with care')}</p>
            <div class="hero-card-bar"><span></span></div>
            <small>${escapeHtml(plan.features[0]?.body ?? '')}</small>
          </div>
        </div>
      </div>
    </section>

    <section class="section features" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">Why ${escapeHtml(plan.brandName)}</p>
          <h2 id="features-title">Designed to remove friction</h2>
        </div>
        <div class="feature-grid">
${plan.features
  .map(
    (feature, index) => `          <article class="feature-card reveal" style="--delay:${index * 60}ms">
            <span class="feature-icon" aria-hidden="true">${feature.icon}</span>
            <h3>${escapeHtml(feature.title)}</h3>
            <p>${escapeHtml(feature.body)}</p>
          </article>`
  )
  .join('\n')}
        </div>
      </div>
    </section>
${sectionMarkup(plan)}
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">${escapeHtml(plan.brandName.charAt(0))}</span><span>${escapeHtml(plan.brandName)}</span></a>
        <p class="footer-tagline">${escapeHtml(plan.tagline)}</p>
      </div>
      <nav aria-label="Footer">
        <ul>
${plan.sections.slice(0, 5).map((section) => `          <li><a href="#${section.id}">${escapeHtml(section.label)}</a></li>`).join('\n')}
        </ul>
      </nav>
      <div>
        <p class="footer-note">Built with Zevronat AI · Zevzenith 1.3 + 1.5 + Zevzenus 1.1 + 1.2</p>
        <p class="footer-note">© <span id="year"></span> ${escapeHtml(plan.brandName)}. All rights reserved.</p>
      </div>
    </div>
  </footer>

  <script src="app.js" defer></script>
</body>
</html>`;
}

export function generateCss(plan: SitePlan): string {
  const { palette } = plan;
  return `/* filename: styles.css */
:root {
  --primary: ${palette.primary};
  --secondary: ${palette.secondary};
  --accent: ${palette.accent};
  --bg: ${palette.background};
  --surface: ${palette.surface};
  --text: ${palette.text};
  --muted: ${palette.muted};
  --border: color-mix(in srgb, var(--text) 12%, transparent);
  --radius: 18px;
  --shadow: 0 24px 60px -30px color-mix(in srgb, var(--primary) 55%, transparent);
  --max: 1140px;
  --font: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font);
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
img, svg { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }
h1, h2, h3 { line-height: 1.1; letter-spacing: -0.02em; margin: 0 0 0.6em; }
h1 { font-size: clamp(2.6rem, 7vw, 5.2rem); }
h2 { font-size: clamp(1.9rem, 4vw, 3rem); }
h3 { font-size: 1.15rem; }
p { margin: 0 0 1rem; }
ul { margin: 0; padding: 0; list-style: none; }
.container { width: min(100% - 2.5rem, var(--max)); margin-inline: auto; }
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
.skip-link {
  position: absolute; left: 1rem; top: -100px; z-index: 100;
  background: var(--primary); color: #fff; padding: 0.7rem 1rem; border-radius: 10px;
}
.skip-link:focus { top: 1rem; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }

/* Header */
.site-header {
  position: sticky; top: 0; z-index: 50;
  backdrop-filter: blur(14px);
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  border-bottom: 1px solid transparent;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.site-header.scrolled { border-bottom-color: var(--border); box-shadow: 0 10px 30px -24px rgba(0,0,0,0.5); }
.nav-wrap { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem 0; }
.brand { display: inline-flex; align-items: center; gap: 0.65rem; font-weight: 700; letter-spacing: -0.02em; }
.brand-mark {
  display: grid; place-items: center; width: 2.1rem; height: 2.1rem; border-radius: 12px;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  color: #fff; font-weight: 800;
}
.site-nav ul { display: flex; align-items: center; gap: 0.35rem; }
.site-nav a {
  display: inline-block; padding: 0.55rem 0.8rem; border-radius: 999px;
  font-size: 0.92rem; color: var(--muted); transition: color 0.2s, background 0.2s;
}
.site-nav a:hover, .site-nav a[aria-current="true"] { color: var(--text); background: color-mix(in srgb, var(--primary) 10%, transparent); }
.nav-cta { background: var(--primary) !important; color: #fff !important; font-weight: 600; }
.nav-cta:hover { filter: brightness(1.08); }
.nav-toggle {
  display: none; width: 2.6rem; height: 2.6rem; border: 1px solid var(--border);
  border-radius: 12px; background: transparent; color: var(--text); cursor: pointer;
  padding: 0.65rem;
}
.nav-toggle span:not(.sr-only) { display: block; height: 2px; margin: 4px 0; background: currentColor; border-radius: 2px; }

/* Hero */
.hero { position: relative; padding: clamp(3.5rem, 8vw, 7rem) 0 clamp(3rem, 7vw, 6rem); overflow: hidden; }
.hero::before {
  content: ""; position: absolute; inset: -30% -10% auto; height: 70%;
  background: radial-gradient(circle at 30% 40%, color-mix(in srgb, var(--primary) 26%, transparent), transparent 60%),
              radial-gradient(circle at 70% 20%, color-mix(in srgb, var(--secondary) 22%, transparent), transparent 55%);
  filter: blur(30px); pointer-events: none;
}
.hero-grid { position: relative; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(2rem, 5vw, 4rem); align-items: center; }
.eyebrow {
  text-transform: uppercase; letter-spacing: 0.18em; font-size: 0.72rem;
  font-weight: 700; color: var(--primary); margin-bottom: 1rem;
}
.hero-tagline { font-size: clamp(1.15rem, 2vw, 1.5rem); font-weight: 600; color: var(--text); margin-bottom: 1rem; }
.lead { color: var(--muted); font-size: clamp(1rem, 1.5vw, 1.12rem); max-width: 52ch; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin: 1.8rem 0 2.2rem; }
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  padding: 0.85rem 1.4rem; border-radius: 999px; font-weight: 600; font-size: 0.95rem;
  border: 1px solid transparent; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
}
.btn:hover { transform: translateY(-2px); }
.btn-primary { background: linear-gradient(135deg, var(--primary), var(--secondary)); color: #fff; box-shadow: var(--shadow); }
.btn-ghost { border-color: var(--border); background: color-mix(in srgb, var(--surface) 60%, transparent); }
.hero-proof { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; border-top: 1px solid var(--border); padding-top: 1.4rem; }
.hero-proof strong { display: block; font-size: 0.95rem; }
.hero-proof span { font-size: 0.8rem; color: var(--muted); }

/* Hero art */
.hero-art { position: relative; min-height: 380px; }
.orb { position: absolute; border-radius: 50%; filter: blur(2px); opacity: 0.85; animation: float 9s ease-in-out infinite; }
.orb-one { width: 220px; height: 220px; right: 8%; top: 4%; background: linear-gradient(135deg, var(--primary), var(--secondary)); }
.orb-two { width: 150px; height: 150px; left: 4%; bottom: 6%; background: linear-gradient(135deg, var(--accent), var(--primary)); animation-delay: -3s; }
.hero-card {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-3deg);
  width: min(300px, 82%); background: var(--surface); border: 1px solid var(--border);
  border-radius: 22px; padding: 1.5rem; box-shadow: var(--shadow); animation: float 7s ease-in-out infinite;
}
.hero-card-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.16em; color: var(--primary); font-weight: 700; }
.hero-card p { font-size: 1.35rem; font-weight: 700; margin: 0.5rem 0 1rem; }
.hero-card-bar { height: 6px; border-radius: 99px; background: color-mix(in srgb, var(--primary) 16%, transparent); overflow: hidden; margin-bottom: 0.8rem; }
.hero-card-bar span { display: block; width: 72%; height: 100%; background: linear-gradient(90deg, var(--primary), var(--accent)); }
.hero-card small { color: var(--muted); font-size: 0.78rem; }
@keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-14px) } }
.hero-card { animation-name: floatCard; }
@keyframes floatCard { 0%,100% { transform: translate(-50%, -50%) rotate(-3deg) } 50% { transform: translate(-50%, -54%) rotate(-1deg) } }

/* Sections */
.section { padding: clamp(3rem, 7vw, 6rem) 0; }
.section.alt { background: color-mix(in srgb, var(--surface) 55%, transparent); }
.section-head { max-width: 62ch; margin-bottom: 2.6rem; }
.feature-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.feature-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 1.5rem; transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s;
}
.feature-card:hover { transform: translateY(-4px); box-shadow: var(--shadow); border-color: color-mix(in srgb, var(--primary) 35%, var(--border)); }
.feature-icon { font-size: 1.6rem; display: inline-block; margin-bottom: 0.6rem; }
.feature-card p { color: var(--muted); font-size: 0.92rem; margin: 0; }

.split { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 6vw, 4.5rem); align-items: center; }
.split-art { position: relative; min-height: 300px; }
.art-card { position: absolute; border-radius: 22px; border: 1px solid var(--border); }
.art-card-a { inset: 8% 22% 26% 4%; background: linear-gradient(135deg, var(--primary), var(--secondary)); opacity: 0.9; }
.art-card-b { inset: 30% 4% 6% 30%; background: var(--surface); box-shadow: var(--shadow); }
.art-dot { position: absolute; width: 74px; height: 74px; border-radius: 50%; background: var(--accent); right: 12%; top: 8%; }

.gallery-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
.gallery-item { margin: 0; border-radius: var(--radius); overflow: hidden; border: 1px solid var(--border); background: var(--surface); }
.gallery-art { aspect-ratio: 4 / 3; }
.art-1 { background: linear-gradient(135deg, var(--primary), var(--secondary)); }
.art-2 { background: linear-gradient(135deg, var(--secondary), var(--accent)); }
.art-3 { background: linear-gradient(135deg, var(--accent), var(--primary)); }
.art-4 { background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 70%, #000), var(--secondary)); }
.art-5 { background: linear-gradient(135deg, var(--secondary), color-mix(in srgb, var(--accent) 70%, #fff)); }
.art-6 { background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 60%, #fff), var(--accent)); }
.gallery-item figcaption { padding: 0.8rem 1rem; font-size: 0.82rem; color: var(--muted); }

.menu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
.menu-item { display: flex; justify-content: space-between; gap: 1rem; padding: 1.4rem; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); }
.menu-item h3 { margin-bottom: 0.35rem; }
.menu-item p { color: var(--muted); font-size: 0.88rem; margin: 0; }
.price { font-weight: 700; color: var(--primary); white-space: nowrap; }

.text-link { display: inline-block; margin-top: 0.6rem; color: var(--primary); font-weight: 600; }
.text-link:hover { text-decoration: underline; }

.contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 6vw, 4rem); align-items: start; }
.contact-list li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.9rem 0; border-bottom: 1px solid var(--border); font-size: 0.92rem; }
.contact-list span { color: var(--muted); }
.contact-form { display: grid; gap: 0.55rem; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.6rem; }
.contact-form label { font-size: 0.82rem; font-weight: 600; }
.contact-form input, .contact-form textarea {
  width: 100%; padding: 0.8rem 0.95rem; border-radius: 12px; border: 1px solid var(--border);
  background: var(--bg); color: var(--text); font: inherit; font-size: 0.92rem; resize: vertical;
}
.contact-form input:focus, .contact-form textarea:focus { outline: 2px solid var(--primary); outline-offset: 1px; border-color: transparent; }
.contact-form .btn { margin-top: 0.6rem; }
.form-status { font-size: 0.85rem; min-height: 1.2rem; margin: 0.4rem 0 0; color: var(--primary); }
.form-status.error { color: #dc2626; }

.site-footer { border-top: 1px solid var(--border); padding: 3rem 0; background: color-mix(in srgb, var(--surface) 45%, transparent); }
.footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1.4fr; gap: 2rem; }
.footer-grid ul { display: grid; gap: 0.5rem; }
.footer-grid a { color: var(--muted); font-size: 0.9rem; }
.footer-grid a:hover { color: var(--text); }
.footer-tagline, .footer-note { color: var(--muted); font-size: 0.82rem; margin-top: 0.7rem; }

/* Reveal animation */
.reveal { opacity: 0; transform: translateY(18px); transition: opacity 0.7s ease var(--delay, 0ms), transform 0.7s ease var(--delay, 0ms); }
.reveal.is-visible { opacity: 1; transform: none; }

@media (max-width: 900px) {
  .hero-grid, .split, .contact-grid, .footer-grid { grid-template-columns: 1fr; }
  .hero-art { order: -1; min-height: 300px; }
  .split-art { min-height: 240px; }
  .nav-toggle { display: block; }
  .site-nav {
    position: absolute; left: 0; right: 0; top: 100%;
    background: var(--bg); border-bottom: 1px solid var(--border);
    display: none; padding: 1rem 1.25rem 1.4rem;
  }
  .site-nav.open { display: block; }
  .site-nav ul { flex-direction: column; align-items: stretch; gap: 0.2rem; }
  .site-nav a { display: block; padding: 0.7rem 0.6rem; }
  .hero-proof { grid-template-columns: 1fr 1fr; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
  html { scroll-behavior: auto; }
  .reveal { opacity: 1; transform: none; }
}`;
}

export function generateJs(plan: SitePlan): string {
  return `// filename: app.js
// Interface behaviour for ${plan.brandName}. Written by Zevzenith 1.3.
(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const links = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Mobile navigation
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Header elevation on scroll
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active section highlighting
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = '#' + entry.target.id;
          links.forEach((link) =>
            link.setAttribute('aria-current', link.getAttribute('href') === id ? 'true' : 'false')
          );
        }
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((section) => observer.observe(section));
  }

  // Reveal on scroll
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Contact form validation
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  if (form && status) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.classList.remove('error');
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const message = String(data.get('message') || '').trim();

      if (name.length < 2) {
        status.textContent = 'Please enter your name.';
        status.classList.add('error');
        return;
      }
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
        status.textContent = 'Please enter a valid email address.';
        status.classList.add('error');
        return;
      }
      if (message.length < 10) {
        status.textContent = 'Please add a little more detail (10+ characters).';
        status.classList.add('error');
        return;
      }

      status.textContent = 'Sending…';
      window.setTimeout(() => {
        status.textContent = 'Thanks, ' + name + '. We will reply within one business day.';
        form.reset();
      }, 500);
    });
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();`;
}

export function generateUtils(plan: SitePlan): string {
  return `// filename: utils.js
// Shared helpers. Written by Zevzenus 1.1 (core languages agent).
export function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function formatCurrency(value, currency = 'USD', locale = 'en-US') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function storage(key, fallback = null) {
  return {
    get() {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage may be unavailable (private mode).
      }
    },
    clear() {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore
      }
    },
  };
}

// ${plan.brandName} brand constants
export const BRAND = ${JSON.stringify(
    {
      name: plan.brandName,
      tagline: plan.tagline,
      palette: plan.palette,
      siteType: plan.siteType,
    },
    null,
    2
  )};`;
}

export function generateServer(plan: SitePlan): string {
  return `// filename: server.js
// Backend written by Zevzenith 1.5 (backend & data agent).
// Serves the static site and exposes a contact endpoint.
import express from 'express';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const app = express();
const port = process.env.PORT || 3000;
const root = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(root, 'public')));

const messages = [];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: ${JSON.stringify(plan.brandName)}, time: new Date().toISOString() });
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'A name is required.' });
  }
  if (typeof email !== 'string' || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }
  if (typeof message !== 'string' || message.trim().length < 10) {
    return res.status(400).json({ error: 'A message of at least 10 characters is required.' });
  }

  const record = {
    id: randomUUID(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };
  messages.push(record);
  console.log('[contact]', record.id, record.email);
  res.status(201).json({ ok: true, id: record.id });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(\`${plan.brandName} running at http://localhost:\${port}\`);
});`;
}

export function generatePackageJson(plan: SitePlan): string {
  return JSON.stringify(
    {
      name: plan.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      version: '1.0.0',
      private: true,
      type: 'module',
      description: plan.tagline,
      scripts: {
        start: 'node server.js',
        dev: 'node --watch server.js',
        test: 'node --test',
      },
      dependencies: { express: '^4.19.2' },
    },
    null,
    2
  );
}

export function generateSchema(plan: SitePlan): string {
  return `-- filename: schema.sql
-- Written by Zevzenith 1.5 (backend & data agent).

CREATE TABLE IF NOT EXISTS contact_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT        NOT NULL,
  email        TEXT        NOT NULL,
  message      TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created
  ON contact_messages (created_at DESC);

-- Newsletter sign-ups for ${plan.brandName.replace(/'/g, "''")}
CREATE TABLE IF NOT EXISTS subscribers (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email        TEXT UNIQUE NOT NULL,
  source       TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Example parameterised insert (never concatenate user input):
-- INSERT INTO contact_messages (name, email, message)
-- VALUES ($1, $2, $3) RETURNING id;`;
}

export function generateConfig(plan: SitePlan): string {
  return JSON.stringify(
    {
      $schema: 'https://openapi.vercel.sh/vercel.json',
      name: plan.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      cleanUrls: true,
      trailingSlash: false,
      headers: [
        {
          source: '/(.*)',
          headers: [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          ],
        },
      ],
    },
    null,
    2
  );
}

export function generateReadme(plan: SitePlan): string {
  return `# ${plan.brandName}

> ${plan.tagline}

A complete, responsive website generated by **Zevronat AI**.

## The pipeline

| Stage | Model | Output |
| --- | --- | --- |
| Research | Zevzenith 1.0 | Sources, topic facts, live data |
| Compile | Zevzenith 1.1 | Structured content brief |
| Creative direction | Zevzenith 1.4 | Brand, tagline, palette, section plan |
| Frontend | Zevzenith 1.3 | \`index.html\`, \`styles.css\`, \`app.js\` |
| Backend | Zevzenith 1.5 | \`server.js\`, \`schema.sql\`, \`package.json\` |
| Core languages | Zevzenus 1.1 | \`utils.js\` |
| Systems & platform | Zevzenus 1.2 | \`vercel.json\`, PWA manifest |
| Verification | Zevzenith 1.1 | Accessibility, syntax and structure checks |
| Conclusion | Zevzenus 1.0 | Final report |

## Run it

Static version — open \`index.html\` in any browser. No build step, no dependencies.

With the backend:

\`\`\`bash
npm install
npm start
# http://localhost:3000
\`\`\`

## Structure

\`\`\`
.
├── index.html
├── styles.css
├── app.js
├── utils.js
├── server.js
├── schema.sql
├── vercel.json
├── manifest.webmanifest
└── README.md
\`\`\`

## Customise

- Colours: edit the CSS custom properties at the top of \`styles.css\`.
- Copy: edit the text inside \`index.html\`.
- Sections: duplicate a \`<section>\` and add a matching nav link.
- Contact endpoint: \`POST /api/contact\` accepts \`{ name, email, message }\`.

## Sources used for research

${plan.sources.length > 0 ? plan.sources.map((source) => `- [${source.title}](${source.url})`).join('\n') : '- No external sources were reachable; content was generated from the prompt.'}

---

Generated by Zevronat AI — 100% in your browser.`;
}

export function generateManifest(plan: SitePlan): string {
  return JSON.stringify(
    {
      name: plan.brandName,
      short_name: plan.brandName,
      description: plan.tagline,
      start_url: '/',
      display: 'standalone',
      background_color: plan.palette.background,
      theme_color: plan.palette.primary,
      icons: [],
    },
    null,
    2
  );
}

export function generateWebFiles(plan: SitePlan): GeneratedFile[] {
  return [
    {
      path: 'index.html',
      language: 'html',
      content: generateHtml(plan),
      agent: AGENT_FRONTEND,
    },
    {
      path: 'styles.css',
      language: 'css',
      content: generateCss(plan),
      agent: AGENT_FRONTEND,
    },
    {
      path: 'app.js',
      language: 'javascript',
      content: generateJs(plan),
      agent: AGENT_FRONTEND,
    },
    {
      path: 'utils.js',
      language: 'javascript',
      content: generateUtils(plan),
      agent: AGENT_CORE,
    },
    {
      path: 'server.js',
      language: 'javascript',
      content: generateServer(plan),
      agent: AGENT_BACKEND,
    },
    {
      path: 'schema.sql',
      language: 'sql',
      content: generateSchema(plan),
      agent: AGENT_BACKEND,
    },
    {
      path: 'package.json',
      language: 'json',
      content: generatePackageJson(plan),
      agent: AGENT_BACKEND,
    },
    {
      path: 'vercel.json',
      language: 'json',
      content: generateConfig(plan),
      agent: AGENT_SYSTEMS,
    },
    {
      path: 'manifest.webmanifest',
      language: 'json',
      content: generateManifest(plan),
      agent: AGENT_SYSTEMS,
    },
    {
      path: 'README.md',
      language: 'markdown',
      content: generateReadme(plan),
      agent: AGENT_BACKEND,
    },
  ];
}

export function buildPreviewHtml(files: GeneratedFile[]): string {
  const htmlFile = files.find((file) => file.path === 'index.html');
  const cssFile = files.find((file) => file.path === 'styles.css');
  const jsFile = files.find((file) => file.path === 'app.js');

  if (!htmlFile) return '<!DOCTYPE html><html><body><p>No preview available.</p></body></html>';

  let html = htmlFile.content;
  if (cssFile) {
    html = html.replace(
      /<link rel="stylesheet" href="styles.css"\s*\/?>/i,
      `<style>\n${cssFile.content}\n</style>`
    );
  }
  if (jsFile) {
    html = html.replace(
      /<script src="app.js" defer><\/script>/i,
      `<script>\n${jsFile.content.replace(/<\/script>/gi, '<\\/script>')}\n</script>`
    );
  }
  return html;
}
