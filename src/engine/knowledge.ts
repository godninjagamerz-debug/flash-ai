import { keywords, similarity, titleCase } from './text';

export interface KnowledgeEntry {
  id: string;
  title: string;
  aliases: string[];
  definition: string;
  details?: string;
  points?: string[];
  category: string;
}

/**
 * Offline knowledge core.
 *
 * This is the engine's "no-network" memory. It is intentionally concise and
 * factual so the assistant can still give a useful answer on a plane, in a
 * locked-down browser, or when public APIs are unreachable.
 */
export const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'javascript',
    title: 'JavaScript',
    aliases: ['js', 'ecmascript', 'javascript language'],
    category: 'Programming',
    definition:
      'JavaScript is a high-level, interpreted programming language and the native language of the web. It runs in every modern browser and, through Node.js, on servers as well.',
    details:
      'It supports dynamic typing, first-class functions, closures, prototypes and asynchronous programming with promises and async/await. The ECMAScript standard defines the language; browser and Node APIs extend it.',
    points: [
      'Powers interactivity in the browser (DOM, events, fetch).',
      'Runs on servers with Node.js, Deno and Bun.',
      'The ecosystem includes React, Vue, Svelte, Express and thousands of libraries.',
    ],
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    aliases: ['ts', 'typed javascript'],
    category: 'Programming',
    definition:
      'TypeScript is a statically typed superset of JavaScript developed by Microsoft. It adds types, interfaces and compile-time checks, then compiles down to plain JavaScript.',
    points: [
      'Catches many bugs before the code runs.',
      'Provides excellent editor autocomplete and refactoring.',
      'Used by most large frontend and backend codebases.',
    ],
  },
  {
    id: 'python',
    title: 'Python',
    aliases: ['python language', 'python programming'],
    category: 'Programming',
    definition:
      'Python is a high-level, general-purpose programming language known for readable syntax and a huge standard library. It is a leading language for data science, AI, automation and backend development.',
    points: [
      'Frameworks: Django, Flask, FastAPI.',
      'Data/AI: NumPy, pandas, scikit-learn, PyTorch, TensorFlow.',
      'Excellent for scripting, automation and teaching.',
    ],
  },
  {
    id: 'react',
    title: 'React',
    aliases: ['reactjs', 'react.js'],
    category: 'Programming',
    definition:
      'React is a JavaScript library for building user interfaces from reusable components. It uses a virtual DOM to update the page efficiently and is maintained by Meta.',
    points: [
      'Components + props + state model.',
      'Hooks such as useState and useEffect manage state and side effects.',
      'Next.js adds routing, server rendering and full-stack features.',
    ],
  },
  {
    id: 'html',
    title: 'HTML',
    aliases: ['hypertext markup language', 'html5'],
    category: 'Programming',
    definition:
      'HTML (HyperText Markup Language) is the standard language for structuring content on the web. Elements describe headings, paragraphs, links, images, forms and media.',
  },
  {
    id: 'css',
    title: 'CSS',
    aliases: ['cascading style sheets', 'css3'],
    category: 'Programming',
    definition:
      'CSS (Cascading Style Sheets) controls the presentation of web content: layout, colour, typography, spacing and animation. Modern CSS includes Flexbox, Grid, custom properties and container queries.',
  },
  {
    id: 'api',
    title: 'API',
    aliases: ['application programming interface'],
    category: 'Programming',
    definition:
      'An API (Application Programming Interface) is a defined contract that lets one piece of software talk to another. It specifies available operations, inputs, outputs and error behaviour.',
    points: [
      'REST APIs use HTTP verbs and JSON.',
      'GraphQL exposes a typed query language.',
      'Good APIs are documented, versioned and predictable.',
    ],
  },
  {
    id: 'http',
    title: 'HTTP',
    aliases: ['hypertext transfer protocol'],
    category: 'Programming',
    definition:
      'HTTP is the request/response protocol of the web. A client sends a method, URL, headers and optional body; a server returns a status code, headers and body. HTTPS is HTTP over TLS encryption.',
  },
  {
    id: 'git',
    title: 'Git',
    aliases: ['version control', 'git version control'],
    category: 'Programming',
    definition:
      'Git is a distributed version control system that records snapshots of a project. It enables branching, merging, history inspection and collaboration through remotes such as GitHub or GitLab.',
  },
  {
    id: 'docker',
    title: 'Docker',
    aliases: ['containers', 'containerization'],
    category: 'Programming',
    definition:
      'Docker packages an application and its dependencies into a container image. Containers share the host kernel, so they start quickly and behave consistently across machines.',
  },
  {
    id: 'sql',
    title: 'SQL',
    aliases: ['structured query language', 'database queries'],
    category: 'Programming',
    definition:
      'SQL (Structured Query Language) is the standard language for relational databases. It covers schema definition, inserts and updates, queries with joins and aggregates, and access control.',
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    aliases: ['ai', 'machine intelligence'],
    category: 'Technology',
    definition:
      'Artificial intelligence is the field of building systems that perform tasks associated with human intelligence, such as perception, reasoning, language understanding and decision making.',
    points: [
      'Machine learning learns patterns from data.',
      'Deep learning uses multi-layer neural networks.',
      'Large language models predict text and are trained on massive corpora.',
    ],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    aliases: ['ml', 'machine learning basics'],
    category: 'Technology',
    definition:
      'Machine learning is a branch of AI where algorithms improve at a task by learning patterns from data rather than following hand-written rules. Main types are supervised, unsupervised and reinforcement learning.',
  },
  {
    id: 'neural-network',
    title: 'Neural Network',
    aliases: ['neural networks', 'deep learning network'],
    category: 'Technology',
    definition:
      'A neural network is a layered set of weighted connections that transforms inputs into outputs. Training adjusts the weights with gradient descent to minimise a loss function.',
  },
  {
    id: 'llm',
    title: 'Large Language Model',
    aliases: ['llm', 'large language models', 'language model'],
    category: 'Technology',
    definition:
      'A large language model is a neural network trained to predict tokens in text. At sufficient scale it acquires broad language, reasoning and coding abilities and can be adapted with instructions or fine-tuning.',
  },
  {
    id: 'blockchain',
    title: 'Blockchain',
    aliases: ['distributed ledger'],
    category: 'Technology',
    definition:
      'A blockchain is an append-only ledger replicated across many computers. Cryptographic hashes link blocks, and a consensus protocol decides which new block is accepted, making tampering detectable.',
  },
  {
    id: 'bitcoin',
    title: 'Bitcoin',
    aliases: ['btc', 'cryptocurrency bitcoin'],
    category: 'Finance',
    definition:
      'Bitcoin is the first decentralised cryptocurrency, launched in 2009 by the pseudonymous Satoshi Nakamoto. It uses proof-of-work mining and a fixed supply cap of 21 million coins.',
  },
  {
    id: 'quantum-computing',
    title: 'Quantum Computing',
    aliases: ['quantum computer', 'qubits'],
    category: 'Technology',
    definition:
      'Quantum computing uses qubits that can exist in superpositions and become entangled. Quantum algorithms can solve certain problems, such as factoring and simulation, dramatically faster than classical computers.',
  },
  {
    id: 'internet',
    title: 'The Internet',
    aliases: ['internet', 'how the internet works'],
    category: 'Technology',
    definition:
      'The Internet is a global network of networks that communicate using the TCP/IP protocol suite. Data is broken into packets, routed across autonomous systems, and reassembled at the destination.',
  },
  {
    id: 'dns',
    title: 'DNS',
    aliases: ['domain name system'],
    category: 'Technology',
    definition:
      'DNS (Domain Name System) translates human-readable domain names into IP addresses. It is a hierarchical, distributed database with resolvers, root servers, TLD servers and authoritative servers.',
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    aliases: ['how plants make food', 'chlorophyll process'],
    category: 'Science',
    definition:
      'Photosynthesis is the process by which plants, algae and some bacteria convert light energy, carbon dioxide and water into glucose and oxygen. It happens in chloroplasts using chlorophyll.',
    details:
      'The light-dependent reactions produce ATP and NADPH, while the Calvin cycle uses them to fix carbon dioxide into sugars. The overall equation is 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂.',
  },
  {
    id: 'gravity',
    title: 'Gravity',
    aliases: ['gravitation', 'how gravity works'],
    category: 'Science',
    definition:
      'Gravity is the attraction between masses. Newton described it as a force proportional to the masses and inversely proportional to the square of distance; Einstein described it as curvature of spacetime.',
  },
  {
    id: 'evolution',
    title: 'Evolution',
    aliases: ['natural selection', 'theory of evolution'],
    category: 'Science',
    definition:
      'Evolution is the change in inherited characteristics of populations over generations. Natural selection, mutation, gene flow and genetic drift are its main mechanisms.',
  },
  {
    id: 'dna',
    title: 'DNA',
    aliases: ['deoxyribonucleic acid', 'genetics'],
    category: 'Science',
    definition:
      'DNA (deoxyribonucleic acid) is the molecule that stores genetic instructions. It is a double helix of nucleotides (A, T, C, G) that cells copy and translate into proteins.',
  },
  {
    id: 'climate-change',
    title: 'Climate Change',
    aliases: ['global warming', 'greenhouse effect'],
    category: 'Science',
    definition:
      'Climate change is the long-term shift in global temperatures and weather patterns, driven mainly by human greenhouse-gas emissions from burning fossil fuels, deforestation and agriculture.',
    points: [
      'CO₂, methane and nitrous oxide trap heat.',
      'Effects include sea-level rise, heatwaves and extreme rainfall.',
      'Mitigation means cutting emissions; adaptation means preparing for impacts.',
    ],
  },
  {
    id: 'black-hole',
    title: 'Black Hole',
    aliases: ['black holes', 'event horizon'],
    category: 'Science',
    definition:
      'A black hole is a region where gravity is so strong that nothing, not even light, can escape from inside its event horizon. They form when massive stars collapse and can grow by accreting matter.',
  },
  {
    id: 'solar-system',
    title: 'The Solar System',
    aliases: ['planets', 'solar system planets'],
    category: 'Science',
    definition:
      'The Solar System consists of the Sun and the objects bound to it: eight planets, dwarf planets, moons, asteroids and comets. The planets, in order, are Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.',
  },
  {
    id: 'relativity',
    title: 'Relativity',
    aliases: ['theory of relativity', 'einstein relativity'],
    category: 'Science',
    definition:
      'Relativity is Einstein’s framework describing space, time and gravity. Special relativity covers motion at constant speed and gives E = mc²; general relativity describes gravity as spacetime curvature.',
  },
  {
    id: 'electricity',
    title: 'Electricity',
    aliases: ['electric current', 'voltage'],
    category: 'Science',
    definition:
      'Electricity is the flow of electric charge. Voltage is the potential difference that drives current, current is the rate of charge flow, and resistance opposes it (Ohm’s law: V = IR).',
  },
  {
    id: 'france',
    title: 'France',
    aliases: ['french republic'],
    category: 'Geography',
    definition:
      'France is a country in Western Europe with Paris as its capital. It is the largest country in the European Union by area and a permanent member of the UN Security Council.',
  },
  {
    id: 'japan',
    title: 'Japan',
    aliases: ['nippon'],
    category: 'Geography',
    definition:
      'Japan is an island country in East Asia with Tokyo as its capital. It is known for its high-speed rail network, technology industry, cuisine and long cultural history.',
  },
  {
    id: 'india',
    title: 'India',
    aliases: ['republic of india', 'bharat'],
    category: 'Geography',
    definition:
      'India is a country in South Asia and the world’s most populous nation. Its capital is New Delhi, and it is a federal parliamentary republic with 28 states and 8 union territories.',
  },
  {
    id: 'everest',
    title: 'Mount Everest',
    aliases: ['everest', 'highest mountain'],
    category: 'Geography',
    definition:
      'Mount Everest is the highest mountain above sea level, at 8,848.86 metres (29,031.7 ft), on the border of Nepal and the Tibet Autonomous Region of China.',
  },
  {
    id: 'amazon',
    title: 'Amazon Rainforest',
    aliases: ['amazon', 'amazon forest'],
    category: 'Geography',
    definition:
      'The Amazon rainforest is the largest tropical rainforest on Earth, covering much of the Amazon basin across nine countries. Brazil contains roughly 60% of it and it holds extraordinary biodiversity.',
  },
  {
    id: 'pacific',
    title: 'Pacific Ocean',
    aliases: ['largest ocean'],
    category: 'Geography',
    definition:
      'The Pacific Ocean is the largest and deepest ocean, covering about one-third of Earth’s surface. The Mariana Trench contains its deepest known point, Challenger Deep.',
  },
  {
    id: 'rome',
    title: 'Rome',
    aliases: ['roman empire capital'],
    category: 'Geography',
    definition:
      'Rome is the capital of Italy and was the centre of the Roman Republic and Empire. It contains Vatican City, an independent city-state, and landmarks such as the Colosseum and Pantheon.',
  },
  {
    id: 'health',
    title: 'Healthy Living',
    aliases: ['health', 'healthy lifestyle', 'how to stay healthy'],
    category: 'Health',
    definition:
      'Healthy living combines regular movement, balanced nutrition, adequate sleep, stress management and preventive care. Small consistent habits outperform short intense efforts.',
    points: [
      'Aim for 150 minutes of moderate activity per week.',
      'Adults generally need 7–9 hours of sleep.',
      'Eat mostly whole foods; limit ultra-processed food and added sugar.',
      'Get recommended screenings and vaccinations.',
    ],
  },
  {
    id: 'sleep',
    title: 'Sleep',
    aliases: ['sleep hygiene', 'how to sleep better'],
    category: 'Health',
    definition:
      'Sleep is a reversible state of reduced consciousness essential for memory consolidation, immune function and metabolism. Adults typically need 7–9 hours per night.',
    points: [
      'Keep a consistent sleep and wake time.',
      'Get bright light in the morning and dim light at night.',
      'Avoid caffeine late in the day and screens before bed.',
    ],
  },
  {
    id: 'exercise',
    title: 'Exercise',
    aliases: ['working out', 'fitness'],
    category: 'Health',
    definition:
      'Exercise is planned physical activity that improves strength, endurance, mobility and health. Guidelines recommend both aerobic activity and muscle-strengthening work every week.',
  },
  {
    id: 'nutrition',
    title: 'Nutrition',
    aliases: ['diet', 'healthy eating'],
    category: 'Health',
    definition:
      'Nutrition is how the body obtains and uses energy and nutrients. A balanced pattern emphasises vegetables, fruit, whole grains, protein and healthy fats while limiting added sugar and sodium.',
  },
  {
    id: 'money',
    title: 'Personal Finance',
    aliases: ['finance', 'how to save money', 'budgeting'],
    category: 'Finance',
    definition:
      'Personal finance is the management of income, spending, saving, borrowing and investing. A durable system starts with a budget, an emergency fund and automatic saving.',
    points: [
      'Track cash flow and automate saving.',
      'Build 3–6 months of essential expenses as an emergency fund.',
      'Pay high-interest debt first.',
      'Invest early in diversified, low-cost funds.',
    ],
  },
  {
    id: 'inflation',
    title: 'Inflation',
    aliases: ['price inflation'],
    category: 'Finance',
    definition:
      'Inflation is the rate at which the general price level rises, reducing purchasing power. Central banks usually target a low, stable rate, often around 2%.',
  },
  {
    id: 'stock-market',
    title: 'Stock Market',
    aliases: ['stocks', 'shares', 'equities'],
    category: 'Finance',
    definition:
      'The stock market is where shares of publicly traded companies are bought and sold. Prices reflect expectations about future earnings, interest rates and risk.',
  },
  {
    id: 'compound-interest',
    title: 'Compound Interest',
    aliases: ['compounding'],
    category: 'Finance',
    definition:
      'Compound interest is interest earned on both the original principal and previously accumulated interest. Over long periods it produces exponential growth; the formula is A = P(1 + r/n)^(nt).',
  },
  {
    id: 'productivity',
    title: 'Productivity',
    aliases: ['time management', 'how to be productive'],
    category: 'Life',
    definition:
      'Productivity is getting meaningful work done with sustainable effort. It depends more on prioritisation, focus blocks and recovery than on working longer hours.',
    points: [
      'Choose one or two outcomes per day.',
      'Protect deep-work blocks and remove notifications.',
      'Use a capture system so ideas do not occupy attention.',
      'Review weekly and adjust.',
    ],
  },
  {
    id: 'learning',
    title: 'Learning',
    aliases: ['how to learn', 'study tips', 'learning techniques'],
    category: 'Life',
    definition:
      'Learning is the durable change in knowledge or skill produced by practice and experience. Retrieval practice, spacing and feedback are among the strongest evidence-based techniques.',
    points: [
      'Test yourself instead of re-reading.',
      'Space sessions over days rather than cramming.',
      'Explain the idea in your own words (Feynman technique).',
      'Interleave related topics and sleep on it.',
    ],
  },
  {
    id: 'writing',
    title: 'Writing',
    aliases: ['how to write better', 'writing tips'],
    category: 'Life',
    definition:
      'Strong writing is clear, specific and organised around the reader’s needs. Draft for meaning first, then cut, reorder and tighten.',
    points: [
      'State the point early.',
      'Use concrete nouns and active verbs.',
      'Cut filler and repetition.',
      'Read the draft aloud to find awkward phrasing.',
    ],
  },
  {
    id: 'critical-thinking',
    title: 'Critical Thinking',
    aliases: ['logic', 'reasoning'],
    category: 'Life',
    definition:
      'Critical thinking is disciplined reasoning about what to believe or do. It involves clarifying claims, checking evidence, identifying assumptions and considering alternatives.',
  },
  {
    id: 'cooking',
    title: 'Cooking',
    aliases: ['how to cook', 'boil an egg'],
    category: 'Life',
    definition:
      'Cooking is the preparation of food using heat and technique. Core skills are knife control, seasoning, heat management and tasting as you go.',
    points: [
      'A soft-boiled egg takes about 6 minutes; hard-boiled about 10.',
      'Salt pasta water and reserve some before draining.',
      'Pat meat dry and sear at high heat for browning.',
    ],
  },
  {
    id: 'coffee',
    title: 'Coffee',
    aliases: ['how to make coffee', 'brewing coffee'],
    category: 'Life',
    definition:
      'Coffee is brewed by extracting soluble compounds from roasted, ground beans. Grind size, water temperature (about 90–96°C), ratio and brew time determine flavour.',
  },
  {
    id: 'history-ww2',
    title: 'World War II',
    aliases: ['ww2', 'second world war'],
    category: 'History',
    definition:
      'World War II (1939–1945) was a global conflict that began with Germany’s invasion of Poland and ended with the defeat of the Axis powers. It involved most of the world’s nations and resulted in tens of millions of deaths.',
  },
  {
    id: 'history-rome',
    title: 'Roman Empire',
    aliases: ['ancient rome', 'roman history'],
    category: 'History',
    definition:
      'The Roman Empire was one of the largest empires of the ancient world, centred on Rome. It began with Augustus in 27 BCE and in the West ended in 476 CE; the Eastern (Byzantine) Empire lasted until 1453.',
  },
  {
    id: 'history-industrial',
    title: 'Industrial Revolution',
    aliases: ['industrial revolution history'],
    category: 'History',
    definition:
      'The Industrial Revolution was the transition from hand production to machine manufacturing, beginning in Britain around 1760. It transformed energy, transport, cities and labour.',
  },
  {
    id: 'shakespeare',
    title: 'William Shakespeare',
    aliases: ['shakespeare', 'romeo and juliet author'],
    category: 'Culture',
    definition:
      'William Shakespeare (1564–1616) was an English playwright and poet, widely regarded as the greatest writer in the English language. He wrote Romeo and Juliet, Hamlet, Macbeth and many other works.',
  },
  {
    id: 'music',
    title: 'Music',
    aliases: ['how music works'],
    category: 'Culture',
    definition:
      'Music is organised sound in time. Its core elements are pitch, rhythm, harmony, timbre, dynamics and form; cultures combine them in wildly different ways.',
  },
  {
    id: 'photography',
    title: 'Photography',
    aliases: ['how to take good photos', 'camera basics'],
    category: 'Culture',
    definition:
      'Photography records light on a sensor or film. Exposure is controlled by aperture, shutter speed and ISO; composition and light usually matter more than gear.',
    points: [
      'Use the rule of thirds and simplify the frame.',
      'Shoot in soft light near sunrise or sunset.',
      'Keep the shutter fast enough to avoid blur.',
    ],
  },
  {
    id: 'climate-policy',
    title: 'Renewable Energy',
    aliases: ['solar', 'wind energy', 'clean energy'],
    category: 'Science',
    definition:
      'Renewable energy comes from naturally replenished sources: solar, wind, hydro, geothermal and biomass. Storage, grids and flexibility are the main challenges for high shares of renewables.',
  },
  {
    id: 'space',
    title: 'Space Exploration',
    aliases: ['space travel', 'rockets'],
    category: 'Science',
    definition:
      'Space exploration is the use of astronomy and space technology to investigate the cosmos. Rockets reach orbit by accelerating horizontally to about 7.8 km/s, the orbital velocity at low Earth orbit.',
  },
  {
    id: 'robotics',
    title: 'Robotics',
    aliases: ['robots'],
    category: 'Technology',
    definition:
      'Robotics combines mechanical design, electronics and software to build machines that sense, plan and act. Modern robots range from factory arms to drones and mobile service robots.',
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    aliases: ['security', 'online safety', 'infosec'],
    category: 'Technology',
    definition:
      'Cybersecurity protects systems and data from unauthorised access, damage and disruption. Core practices are strong unique passwords, multi-factor authentication, patching, least privilege and backups.',
    points: [
      'Use a password manager and MFA.',
      'Keep software updated.',
      'Verify links and sender addresses before clicking.',
      'Back up important data with the 3-2-1 rule.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    aliases: ['online privacy', 'data privacy'],
    category: 'Technology',
    definition:
      'Privacy is control over how personal information is collected, used and shared. Online, it depends on browser settings, tracker blocking, account hygiene and reading what services collect.',
  },
  {
    id: 'business',
    title: 'Starting a Business',
    aliases: ['startup', 'how to start a business', 'entrepreneurship'],
    category: 'Business',
    definition:
      'Starting a business means solving a real problem for a specific customer at a price above cost. Validate demand before building, keep costs low, and iterate on what customers actually do.',
    points: [
      'Talk to 10–20 potential customers first.',
      'Ship a minimal offer quickly.',
      'Track one core metric and one channel.',
      'Protect cash flow above all.',
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing',
    aliases: ['how to market', 'promotion'],
    category: 'Business',
    definition:
      'Marketing is how a business creates, communicates and delivers value. Strong marketing starts with a sharp audience, a clear promise and a channel where that audience already spends attention.',
  },
  {
    id: 'negotiation',
    title: 'Negotiation',
    aliases: ['how to negotiate'],
    category: 'Business',
    definition:
      'Negotiation is a conversation aimed at agreement. Prepare your interests and alternatives, ask questions, trade rather than concede, and separate people from the problem.',
  },
  {
    id: 'web-development',
    title: 'Web Development',
    aliases: ['web dev', 'how to build a website'],
    category: 'Programming',
    definition:
      'Web development is building websites and web applications. The frontend uses HTML, CSS and JavaScript; the backend uses servers, databases and APIs. The two communicate over HTTP.',
    points: [
      'Learn HTML, CSS and JavaScript first.',
      'Then a framework such as React or Vue.',
      'Add a backend language and a database.',
      'Deploy early and iterate.',
    ],
  },
  {
    id: 'testing',
    title: 'Software Testing',
    aliases: ['unit testing', 'test driven development', 'tdd'],
    category: 'Programming',
    definition:
      'Software testing verifies that code behaves as intended. Unit tests check small functions, integration tests check components together, and end-to-end tests exercise real user flows.',
  },
  {
    id: 'algorithms',
    title: 'Algorithms',
    aliases: ['algorithm', 'big o notation'],
    category: 'Programming',
    definition:
      'An algorithm is a finite sequence of steps that solves a problem. Complexity is usually described with Big-O notation, such as O(1), O(log n), O(n) and O(n²).',
  },
  {
    id: 'data-structures',
    title: 'Data Structures',
    aliases: ['data structure', 'arrays lists maps'],
    category: 'Programming',
    definition:
      'Data structures organise data for efficient access and modification. Common ones are arrays, linked lists, stacks, queues, hash maps, trees, heaps and graphs.',
  },
];

const ALIAS_INDEX: Array<{ alias: string; entry: KnowledgeEntry }> = KNOWLEDGE.flatMap((entry) =>
  [entry.title, ...entry.aliases].map((alias) => ({ alias: alias.toLowerCase(), entry }))
);

/** Finds the most likely knowledge entry for a query. */
export function findKnowledge(query: string): { entry: KnowledgeEntry; score: number } | null {
  const lower = query.toLowerCase().trim();
  if (!lower) return null;

  let best: { entry: KnowledgeEntry; score: number } | null = null;
  for (const { alias, entry } of ALIAS_INDEX) {
    if (lower === alias) return { entry, score: 1 };
    if (lower.includes(alias) && alias.length >= 4) {
      const score = 0.7 + Math.min(0.25, alias.length / 120);
      if (!best || score > best.score) best = { entry, score };
    }
  }

  if (best) return best;

  const queryKeywords = keywords(query, 10);
  for (const entry of KNOWLEDGE) {
    const haystack = `${entry.title} ${entry.aliases.join(' ')} ${entry.definition}`;
    let score = similarity(query, haystack);
    for (const keyword of queryKeywords) {
      if (entry.title.toLowerCase().includes(keyword)) score += 0.1;
    }
    if (score > 0.35 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  return best;
}

export function renderKnowledge(entry: KnowledgeEntry): string {
  const intro = entry.definition;
  const lines: string[] = [intro];

  if (entry.details) {
    lines.push('', entry.details);
  }

  if (entry.points && entry.points.length > 0) {
    lines.push('', '**Key points**');
    for (const point of entry.points) lines.push(`- ${point}`);
  }

  lines.push(
    '',
    `*Answered offline by Zevzenith 1.1 from the local knowledge core. Topic: ${titleCase(
      entry.title
    )}.*`
  );

  return lines.join('\n');
}

export function knowledgeTopics(limit = 12): string[] {
  return KNOWLEDGE.slice(0, limit).map((entry) => entry.title);
}
