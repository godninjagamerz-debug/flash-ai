import type { ResearchBundle, SitePlan } from './types';
import { hashString, keywords, pick, titleCase } from './text';

/**
 * Zevzenith 1.4 — the creativity director.
 *
 * Temperature: 2.0. This model is deliberately loose: it produces many
 * options, unexpected combinations and strong art direction.
 */

export interface Palette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
}

const PALETTES: Array<{ name: string; mood: string[]; palette: Palette }> = [
  {
    name: 'Midnight Aurora',
    mood: ['tech', 'ai', 'saas', 'startup', 'software', 'future', 'crypto', 'data'],
    palette: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
      accent: '#22d3ee',
      background: '#070a16',
      surface: '#0f1629',
      text: '#f8fafc',
      muted: '#94a3b8',
    },
  },
  {
    name: 'Sunlit Studio',
    mood: ['portfolio', 'design', 'creative', 'agency', 'photography', 'art', 'studio'],
    palette: {
      primary: '#f97316',
      secondary: '#fb7185',
      accent: '#facc15',
      background: '#fffbf5',
      surface: '#ffffff',
      text: '#1c1917',
      muted: '#78716c',
    },
  },
  {
    name: 'Forest Table',
    mood: ['restaurant', 'cafe', 'coffee', 'food', 'bakery', 'organic', 'farm', 'wellness'],
    palette: {
      primary: '#166534',
      secondary: '#65a30d',
      accent: '#d97706',
      background: '#fbfaf5',
      surface: '#ffffff',
      text: '#14261a',
      muted: '#5f6b60',
    },
  },
  {
    name: 'Coastal Calm',
    mood: ['travel', 'hotel', 'spa', 'health', 'clinic', 'yoga', 'beach', 'resort'],
    palette: {
      primary: '#0891b2',
      secondary: '#14b8a6',
      accent: '#f59e0b',
      background: '#f5fbfd',
      surface: '#ffffff',
      text: '#0f2b33',
      muted: '#5b7680',
    },
  },
  {
    name: 'Editorial Ink',
    mood: ['blog', 'magazine', 'news', 'writing', 'book', 'school', 'education', 'law'],
    palette: {
      primary: '#1d4ed8',
      secondary: '#0f172a',
      accent: '#dc2626',
      background: '#fdfdfc',
      surface: '#ffffff',
      text: '#111827',
      muted: '#6b7280',
    },
  },
  {
    name: 'Electric Night',
    mood: ['gym', 'fitness', 'gaming', 'music', 'event', 'club', 'sports', 'esports'],
    palette: {
      primary: '#a3e635',
      secondary: '#22d3ee',
      accent: '#f43f5e',
      background: '#08090d',
      surface: '#12141c',
      text: '#f7f7f8',
      muted: '#9ca3af',
    },
  },
  {
    name: 'Soft Commerce',
    mood: ['shop', 'store', 'ecommerce', 'fashion', 'beauty', 'jewelry', 'boutique'],
    palette: {
      primary: '#be185d',
      secondary: '#7c3aed',
      accent: '#f59e0b',
      background: '#fffafc',
      surface: '#ffffff',
      text: '#26141c',
      muted: '#7a6570',
    },
  },
  {
    name: 'Civic Trust',
    mood: ['nonprofit', 'charity', 'government', 'finance', 'bank', 'insurance', 'consulting'],
    palette: {
      primary: '#0e7490',
      secondary: '#1e40af',
      accent: '#059669',
      background: '#f8fafc',
      surface: '#ffffff',
      text: '#0f172a',
      muted: '#64748b',
    },
  },
];

const NAME_PREFIXES = [
  'Nova', 'Lumen', 'Vero', 'Aster', 'Kite', 'Orbit', 'Haven', 'Ember', 'Pixel',
  'Atlas', 'Nimbus', 'Sable', 'Quartz', 'Verve', 'Echo', 'Terra', 'Solace',
  'Mosaic', 'Drift', 'Prism', 'Fable', 'Zenith', 'Aura', 'Cobalt',
];

const NAME_SUFFIXES = [
  'Labs', 'Studio', 'Works', 'House', 'Collective', 'Co', 'Space', 'Craft',
  'Digital', 'Group', 'Field', 'Point', 'Forge', 'Room', 'Project', '& Co',
];

const TAGLINE_TEMPLATES = [
  'Built for people who notice the details.',
  'Less friction. More momentum.',
  'Where good ideas become obvious.',
  'Simple on the surface. Serious underneath.',
  'Made to be used, not just admired.',
  'Your next favourite place on the internet.',
  'Clarity, delivered.',
  'Small team. Unreasonable standards.',
  'The fastest route from idea to outcome.',
  'Designed for the way you actually work.',
];

const SITE_TYPES: Array<{ type: string; keywords: string[]; sections: string[] }> = [
  {
    type: 'restaurant',
    keywords: ['restaurant', 'cafe', 'coffee', 'bakery', 'food', 'menu', 'bistro', 'pizza', 'sushi'],
    sections: ['Home', 'Menu', 'About', 'Gallery', 'Reservations', 'Contact'],
  },
  {
    type: 'portfolio',
    keywords: ['portfolio', 'designer', 'developer', 'photographer', 'artist', 'freelance', 'personal'],
    sections: ['Home', 'Work', 'About', 'Services', 'Testimonials', 'Contact'],
  },
  {
    type: 'saas',
    keywords: ['saas', 'startup', 'app', 'platform', 'software', 'ai', 'tool', 'dashboard'],
    sections: ['Product', 'Features', 'How it works', 'Pricing', 'FAQ', 'Contact'],
  },
  {
    type: 'ecommerce',
    keywords: ['shop', 'store', 'ecommerce', 'product', 'brand', 'fashion', 'jewelry', 'boutique'],
    sections: ['Shop', 'Collections', 'About', 'Reviews', 'Shipping', 'Contact'],
  },
  {
    type: 'agency',
    keywords: ['agency', 'marketing', 'studio', 'consulting', 'branding', 'advertising'],
    sections: ['Home', 'Services', 'Work', 'Process', 'Clients', 'Contact'],
  },
  {
    type: 'blog',
    keywords: ['blog', 'magazine', 'news', 'publication', 'writing', 'newsletter'],
    sections: ['Home', 'Latest', 'Topics', 'About', 'Newsletter', 'Contact'],
  },
  {
    type: 'gym',
    keywords: ['gym', 'fitness', 'trainer', 'workout', 'yoga', 'sports', 'coach'],
    sections: ['Home', 'Programs', 'Trainers', 'Schedule', 'Pricing', 'Contact'],
  },
  {
    type: 'event',
    keywords: ['event', 'conference', 'festival', 'concert', 'meetup', 'wedding'],
    sections: ['Home', 'Schedule', 'Speakers', 'Venue', 'Tickets', 'Contact'],
  },
  {
    type: 'education',
    keywords: ['school', 'course', 'academy', 'learning', 'education', 'tutor', 'bootcamp'],
    sections: ['Home', 'Courses', 'Instructors', 'Results', 'Pricing', 'Contact'],
  },
  {
    type: 'nonprofit',
    keywords: ['nonprofit', 'charity', 'foundation', 'ngo', 'donate', 'community'],
    sections: ['Home', 'Mission', 'Impact', 'Programs', 'Donate', 'Contact'],
  },
  {
    type: 'realestate',
    keywords: ['real estate', 'property', 'realtor', 'homes', 'apartment', 'rent'],
    sections: ['Home', 'Listings', 'Neighborhoods', 'About', 'Testimonials', 'Contact'],
  },
  {
    type: 'travel',
    keywords: ['travel', 'hotel', 'resort', 'tour', 'trip', 'destination', 'spa'],
    sections: ['Home', 'Rooms', 'Experiences', 'Gallery', 'Reviews', 'Book'],
  },
];

export function detectSiteType(prompt: string): { type: string; sections: string[] } {
  const lower = prompt.toLowerCase();
  let best = { type: 'business', sections: ['Home', 'Services', 'About', 'Work', 'Reviews', 'Contact'], score: 0 };
  for (const candidate of SITE_TYPES) {
    const score = candidate.keywords.filter((keyword) => lower.includes(keyword)).length;
    if (score > best.score) best = { ...candidate, score };
  }
  return { type: best.type, sections: best.sections };
}

export function choosePalette(prompt: string): Palette {
  const lower = prompt.toLowerCase();
  let best = { palette: PALETTES[0].palette, score: -1 };
  for (const candidate of PALETTES) {
    const score = candidate.mood.filter((mood) => lower.includes(mood)).length;
    if (score > best.score) best = { palette: candidate.palette, score };
  }
  return best.palette;
}

export function chooseMood(prompt: string): string {
  const lower = prompt.toLowerCase();
  for (const candidate of PALETTES) {
    if (candidate.mood.some((mood) => lower.includes(mood))) return candidate.name;
  }
  return 'Modern Minimal';
}

function deriveTopic(prompt: string): string {
  const explicit = prompt.match(
    /\b(?:called|named)\s+["']?([A-Za-z0-9][\w&'.-]*(?:\s+[A-Za-z0-9][\w&'.-]*){0,2})/
  );
  if (explicit?.[1]) {
    return titleCase(explicit[1].trim().replace(/\s+(?:with|that|which|and|for|in|on)$/i, ''));
  }

  const cleaned = prompt
    .replace(/\b(build|create|make|design|generate|a|an|the|website|web app|webapp|landing page|site|for|about|my|our)\b/gi, ' ')
    .replace(/[^\w\s&'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').filter(Boolean).slice(0, 4);
  return titleCase(words.join(' ') || 'Zevronat');
}

export function generateBrandNames(prompt: string, count = 6): string[] {
  const seed = hashString(prompt);
  const topic = deriveTopic(prompt);
  const names = new Set<string>();

  names.add(topic);
  for (let i = 0; i < count * 3 && names.size < count; i++) {
    const prefix = pick(NAME_PREFIXES, seed + i * 7);
    const suffix = pick(NAME_SUFFIXES, seed + i * 13);
    names.add(`${prefix} ${suffix}`);
  }
  return [...names].slice(0, count);
}

export function generateTaglines(prompt: string, count = 5): string[] {
  const seed = hashString(prompt);
  const topic = deriveTopic(prompt);
  const taglines = new Set<string>();
  taglines.add(`${topic}, made remarkably simple.`);
  for (let i = 0; i < count * 3 && taglines.size < count; i++) {
    taglines.add(pick(TAGLINE_TEMPLATES, seed + i * 17));
  }
  return [...taglines].slice(0, count);
}

export interface CreativeDirection {
  brandName: string;
  tagline: string;
  mood: string;
  palette: Palette;
  names: string[];
  taglines: string[];
  angles: string[];
  siteType: string;
}

export function directCreatively(prompt: string, research?: ResearchBundle): CreativeDirection {
  const names = generateBrandNames(prompt, 6);
  const taglines = generateTaglines(prompt, 5);
  const site = detectSiteType(prompt);
  const seed = hashString(prompt + (research?.summary ?? ''));
  const topic = deriveTopic(prompt);

  const angles = [
    `Lead with a bold promise: "${taglines[0]}"`,
    `Use one oversized visual and very little copy — confidence through restraint.`,
    `Turn the first screen into a question the visitor already wants answered about ${topic}.`,
    `Add a subtle motion moment on scroll instead of a loud animation everywhere.`,
    `Make the primary action feel like an invitation, not a demand.`,
    `Close with a human detail — a face, a place or a number — to earn trust.`,
  ];

  return {
    brandName: names[0],
    tagline: taglines[0],
    mood: chooseMood(prompt),
    palette: choosePalette(prompt),
    names,
    taglines,
    angles: angles.slice(0, 4),
    siteType: site.type,
  };
}

const POEM_OPENERS = [
  'The morning leans against the glass,',
  'Somewhere a quiet engine turns,',
  'We keep the small things in our hands,',
  'The city folds its lights away,',
  'There is a door we never lock,',
];

export function composeCreativeAnswer(query: string): string {
  const lower = query.toLowerCase();
  const topic = deriveTopic(query);
  const seed = hashString(query);
  const direction = directCreatively(query);

  if (/\bpoem|verse|haiku\b/.test(lower)) {
    const opener = pick(POEM_OPENERS, seed);
    const isHaiku = /\bhaiku\b/.test(lower);
    if (isHaiku) {
      return [
        `**Haiku — ${topic}**`,
        '',
        `${titleCase(topic)} in still air`,
        'a small light learns how to stay',
        'the world turns gently.',
        '',
        '*Written by Zevzenith 1.4 at temperature 2.0.*',
      ].join('\n');
    }
    return [
      `**${titleCase(topic)}**`,
      '',
      opener,
      `and ${topic.toLowerCase()} becomes a word we say`,
      'like weather, like a promise, like a room.',
      '',
      'We measure time in almosts,',
      'in coffee going cold,',
      'in the blue hour before the answer comes.',
      '',
      `Then ${topic.toLowerCase()} arrives —`,
      'not loud, not finished,',
      'just true enough to keep.',
      '',
      '*Written by Zevzenith 1.4 at temperature 2.0.*',
    ].join('\n');
  }

  if (/\bstory|opening|scene|fiction\b/.test(lower)) {
    return [
      `**Opening scene — ${titleCase(topic)}**`,
      '',
      `The first thing Mira noticed about ${topic.toLowerCase()} was the sound: not silence, but the held breath before it. She had rehearsed this moment for three weeks, and still the room refused to behave.`,
      '',
      `Outside, the streetlights were switching on one by one, as if the city were counting down. Inside, the only light came from a screen that had been waiting all day to tell her something she already knew.`,
      '',
      `She put down her bag. "Okay," she said, to no one in particular. "Let's begin."`,
      '',
      '*Written by Zevzenith 1.4 at temperature 2.0.*',
    ].join('\n');
  }

  if (/\bname|brand|tagline|slogan|rename\b/.test(lower)) {
    return [
      `## Creative direction for ${titleCase(topic)}`,
      '',
      `**Mood:** ${direction.mood}`,
      '',
      '### Name options',
      ...direction.names.map((name, index) => `${index + 1}. **${name}**`),
      '',
      '### Taglines',
      ...direction.taglines.map((tagline) => `- ${tagline}`),
      '',
      '### Art direction',
      ...direction.angles.map((angle) => `- ${angle}`),
      '',
      `**Palette:** primary \`${direction.palette.primary}\`, secondary \`${direction.palette.secondary}\`, accent \`${direction.palette.accent}\`.`,
      '',
      '*Structured by Zevzenith 1.1.*',
    ].join('\n');
  }

  const ideas = [
    `Start with the smallest possible version of ${topic.toLowerCase()} that a real person could use today.`,
    `Give it one signature detail people will remember and describe to someone else.`,
    `Remove one feature you were excited about. Clarity is a creative choice.`,
    `Name the feeling you want the audience to have in three words, then design backwards from it.`,
  ];

  return [
    `## Creative brief: ${titleCase(topic)}`,
    '',
    `**Direction:** ${direction.mood}. ${direction.tagline}`,
    '',
    '### Big ideas',
    ...ideas.map((idea, index) => `${index + 1}. ${idea}`),
    '',
    '### Name directions',
    ...direction.names.slice(0, 5).map((name) => `- ${name}`),
    '',
    '### Taglines',
    ...direction.taglines.slice(0, 4).map((tagline) => `- ${tagline}`),
    '',
    `**Suggested palette:** ${direction.palette.primary} · ${direction.palette.secondary} · ${direction.palette.accent}`,
    '',
    '*Directed by Zevzenith 1.4 at temperature 2.0.*',
  ].join('\n');
}

export function buildSitePlan(
  prompt: string,
  research: ResearchBundle,
  direction: CreativeDirection
): SitePlan {
  const topic = deriveTopic(prompt);
  const site = detectSiteType(prompt);
  const keywordsList = keywords(prompt, 8);
  const researchSentences = research.summary
    ? research.summary.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
    : '';

  const sectionContent: Record<string, { heading: string; body: string }> = {
    Home: {
      heading: direction.tagline,
      body: `${topic} is built around one idea: make the first visit feel effortless. ${researchSentences}`.trim(),
    },
    Product: {
      heading: `Everything ${topic} does, without the noise`,
      body: 'A focused set of capabilities designed to remove friction from the work you already do.',
    },
    Features: {
      heading: 'Built for real use',
      body: 'Fast by default, accessible on every device, and clear enough that nobody needs a manual.',
    },
    'How it works': {
      heading: 'Three steps, no surprises',
      body: 'Tell us what you need, watch it come together, and take it with you. That is the whole process.',
    },
    Services: {
      heading: 'What we do best',
      body: `Strategy, design and delivery for ${topic.toLowerCase()} — handled by a small senior team.`,
    },
    Menu: {
      heading: 'Made fresh, served simply',
      body: 'A short menu of things we are proud of. Ask the team what is best today.',
    },
    Shop: {
      heading: 'The collection',
      body: 'Considered pieces, made in small batches, built to last longer than the season.',
    },
    Work: {
      heading: 'Selected work',
      body: 'A few projects that show how we think, not just what we make.',
    },
    About: {
      heading: `The story behind ${topic}`,
      body: `We started ${topic} because the obvious version of it did not exist yet. ${researchSentences}`.trim(),
    },
    Mission: {
      heading: 'Why we exist',
      body: `To make ${topic.toLowerCase()} work for the people who need it most, with transparency at every step.`,
    },
    Programs: {
      heading: 'Programs that meet people where they are',
      body: 'Practical, local and designed with the community rather than for it.',
    },
    Gallery: {
      heading: 'A look inside',
      body: 'Places, people and details that capture what it feels like to be here.',
    },
    Reviews: {
      heading: 'What people say',
      body: 'The best compliment is a return visit — and a recommendation to a friend.',
    },
    Testimonials: {
      heading: 'Trusted by people who are hard to impress',
      body: 'Clear communication, on time, and no surprises at the end. That is the standard.',
    },
    Pricing: {
      heading: 'Simple pricing',
      body: 'One clear price, everything included, cancel whenever you like.',
    },
    Schedule: {
      heading: 'This week',
      body: 'Sessions run morning and evening. Pick a time that fits your life.',
    },
    Speakers: {
      heading: 'People worth listening to',
      body: 'Practitioners, not pitch decks. Every session is built around something you can use on Monday.',
    },
    Courses: {
      heading: 'Learn by doing',
      body: 'Short, practical courses with feedback from people who do the work professionally.',
    },
    Instructors: {
      heading: 'Meet the team',
      body: 'Working professionals who teach the way they wish they had been taught.',
    },
    Listings: {
      heading: 'Available now',
      body: 'A curated set of properties, each one visited and verified by our team.',
    },
    Rooms: {
      heading: 'Stay a little longer',
      body: 'Rooms designed for rest, with the small details that make a place feel like yours.',
    },
    Experiences: {
      heading: 'Things worth leaving the room for',
      body: 'Local guides, quiet routes and one or two well-kept secrets.',
    },
    Impact: {
      heading: 'Measured, not claimed',
      body: 'Every program reports what changed, what did not, and what we will do differently.',
    },
    Donate: {
      heading: 'Turn intention into action',
      body: 'Every contribution is tracked and reported. You will always know what it funded.',
    },
    Venue: {
      heading: 'Getting here',
      body: 'Central, accessible and easy to find. Travel notes and accessibility details below.',
    },
    Tickets: {
      heading: 'Reserve your place',
      body: 'Early booking is recommended. All tickets include access to every session.',
    },
    Collections: {
      heading: 'Curated collections',
      body: 'Start with a point of view. Each collection is built around a single idea.',
    },
    Latest: {
      heading: 'Latest writing',
      body: 'New essays on craft, tools and the decisions behind the work.',
    },
    Topics: {
      heading: 'Browse by topic',
      body: 'Follow the threads that matter to you.',
    },
    Newsletter: {
      heading: 'One good email, occasionally',
      body: 'No noise. Just the pieces worth your time.',
    },
    Process: {
      heading: 'How we work',
      body: 'Discover, define, build, measure. Short cycles, visible progress, no black boxes.',
    },
    Clients: {
      heading: 'People we work with',
      body: 'Long-term partners who value clarity over theatre.',
    },
    Results: {
      heading: 'Outcomes, not attendance',
      body: 'We measure success by what learners can do afterwards.',
    },
    Trainers: {
      heading: 'Coaches who practise what they teach',
      body: 'Certified, experienced and genuinely invested in your progress.',
    },
    Neighborhoods: {
      heading: 'Know the area',
      body: 'Schools, transport, green space and the feel of each street.',
    },
    Shipping: {
      heading: 'Shipping and returns',
      body: 'Free shipping over a threshold, easy returns, and a real person on support.',
    },
    FAQ: {
      heading: 'Questions, answered',
      body: 'The things people ask before they start.',
    },
    Contact: {
      heading: 'Say hello',
      body: 'Tell us what you are working on. We reply within one business day.',
    },
    Reservations: {
      heading: 'Book a table',
      body: 'Walk-ins welcome, reservations recommended for groups of four or more.',
    },
    Book: {
      heading: 'Check availability',
      body: 'Choose your dates and we will confirm within a few hours.',
    },
  };

  const sections = site.sections.map((label) => {
    const content = sectionContent[label] ?? {
      heading: label,
      body: `${label} at ${topic}, presented clearly and without filler.`,
    };
    return { id: label.toLowerCase().replace(/\s+/g, '-'), label, ...content };
  });

  const features = [
    { icon: '⚡', title: 'Fast by default', body: 'A lean page that loads before attention runs out.' },
    { icon: '📱', title: 'Every screen', body: 'Layouts that adapt cleanly from phone to desktop.' },
    { icon: '♿', title: 'Accessible', body: 'Semantic markup, strong contrast and keyboard support.' },
    { icon: '🔒', title: 'Privacy first', body: 'No unnecessary trackers, no dark patterns.' },
    { icon: '🧭', title: 'Clear navigation', body: 'Visitors always know where they are and what to do next.' },
    { icon: '🚀', title: 'Ready to ship', body: 'Static files you can deploy anywhere in minutes.' },
  ].slice(0, site.type === 'saas' ? 6 : 4);

  return {
    prompt,
    siteType: site.type,
    brandName: direction.brandName,
    tagline: direction.tagline,
    audience: `${topic} customers and first-time visitors`,
    mood: direction.mood,
    palette: direction.palette,
    sections,
    features,
    keywords: keywordsList,
    sources: research.sources.slice(0, 5),
    researchSummary: research.summary,
  };
}
