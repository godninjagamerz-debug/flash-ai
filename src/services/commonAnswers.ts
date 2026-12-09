/**
 * Zevronat AI Common Answers Service
 *
 * Pre-populates the learning cache with answers to commonly asked questions
 * so users get instant responses for popular queries.
 */

import { learningCacheService } from './learningCacheService';

// Common questions and answers - covering top categories
const COMMON_QA: Array<{ question: string; answer: string }> = [
  // General Knowledge
  {
    question: 'What is the capital of France?',
    answer: 'The capital of France is **Paris**.'
  },
  {
    question: 'What is the largest planet in our solar system?',
    answer: 'The largest planet in our solar system is **Jupiter**.'
  },
  {
    question: 'How many continents are there?',
    answer: 'There are **7 continents**: Africa, Antarctica, Asia, Europe, North America, Oceania (Australia), and South America.'
  },
  {
    question: 'What is the speed of light?',
    answer: 'The speed of light in a vacuum is approximately **299,792,458 meters per second** (or about 186,282 miles per second).'
  },
  {
    question: 'Who wrote Romeo and Juliet?',
    answer: '**William Shakespeare** wrote Romeo and Juliet, likely between 1591 and 1595.'
  },
  {
    question: 'What is the chemical symbol for gold?',
    answer: 'The chemical symbol for gold is **Au** (from the Latin *aurum*).'
  },
  {
    question: 'How many bones are in the human body?',
    answer: 'An adult human body has **206 bones**. Babies are born with around 270 bones, which fuse together as they grow.'
  },
  {
    question: 'What is the tallest mountain in the world?',
    answer: '**Mount Everest** is the tallest mountain above sea level at 8,848.86 meters (29,031.7 feet).'
  },
  {
    question: 'What is the largest ocean on Earth?',
    answer: 'The **Pacific Ocean** is the largest ocean, covering about 63 million square miles (165 million km²).'
  },
  {
    question: 'Who painted the Mona Lisa?',
    answer: '**Leonardo da Vinci** painted the Mona Lisa between 1503 and 1519.'
  },

  // Technology & Programming
  {
    question: 'What is JavaScript?',
    answer: 'JavaScript is a **high-level, interpreted programming language** primarily used for web development. It runs in browsers and on servers (Node.js), enabling interactive websites, web apps, and backend services.'
  },
  {
    question: 'What is React?',
    answer: 'React is a **JavaScript library for building user interfaces**, developed by Meta. It uses a component-based architecture with a virtual DOM for efficient rendering. Key features: JSX, hooks, state management, and a large ecosystem.'
  },
  {
    question: 'What is Python used for?',
    answer: 'Python is a **versatile programming language** used for: web development (Django, Flask), data science (pandas, NumPy), AI/ML (TensorFlow, PyTorch), automation, scripting, scientific computing, and more.'
  },
  {
    question: 'What is an API?',
    answer: 'API (**Application Programming Interface**) is a set of rules that allows different software applications to communicate. It defines methods and data formats for requesting and exchanging information between systems.'
  },
  {
    question: 'What is Git?',
    answer: 'Git is a **distributed version control system** that tracks changes in source code. It enables collaboration, branching, merging, and history tracking. Popular platforms: GitHub, GitLab, Bitbucket.'
  },
  {
    question: 'What is Docker?',
    answer: 'Docker is a **containerization platform** that packages applications with their dependencies into portable containers. Containers run consistently across environments, simplifying deployment and scaling.'
  },
  {
    question: 'What is SQL?',
    answer: 'SQL (**Structured Query Language**) is a standard language for managing relational databases. It\'s used to query, insert, update, and delete data. Common databases: PostgreSQL, MySQL, SQLite, SQL Server.'
  },
  {
    question: 'What is TypeScript?',
    answer: 'TypeScript is a **typed superset of JavaScript** that adds static type checking. It compiles to plain JavaScript and helps catch errors early, improves code maintainability, and provides better IDE support.'
  },
  {
    question: 'What is a REST API?',
    answer: 'A REST (**Representational State Transfer**) API uses HTTP methods (GET, POST, PUT, DELETE) to perform CRUD operations on resources. It\'s stateless, cacheable, and uses standard status codes.'
  },
  {
    question: 'What is Node.js?',
    answer: 'Node.js is a **JavaScript runtime** built on Chrome\'s V8 engine. It allows running JavaScript on the server side, enabling full-stack development with a single language. It uses an event-driven, non-blocking I/O model.'
  },

  // AI & Machine Learning
  {
    question: 'What is artificial intelligence?',
    answer: 'Artificial Intelligence (AI) refers to **computer systems that can perform tasks typically requiring human intelligence**: learning, reasoning, perception, language understanding, and problem-solving.'
  },
  {
    question: 'What is machine learning?',
    answer: 'Machine Learning (ML) is a **subset of AI** where algorithms learn patterns from data without explicit programming. Types: supervised learning, unsupervised learning, and reinforcement learning.'
  },
  {
    question: 'What is a neural network?',
    answer: 'A neural network is a **computational model inspired by the human brain**, composed of interconnected nodes (neurons) organized in layers. It learns by adjusting weights based on training data.'
  },
  {
    question: 'What is deep learning?',
    answer: 'Deep learning is a **subset of ML using neural networks with many layers** (deep networks). It excels at pattern recognition in images, speech, text, and other unstructured data.'
  },
  {
    question: 'What is GPT?',
    answer: 'GPT (**Generative Pre-trained Transformer**) is a type of large language model developed by OpenAI. It uses the transformer architecture to generate human-like text by predicting the next token.'
  },
  {
    question: 'What is a transformer model?',
    answer: 'The transformer is a **neural network architecture** introduced in 2017 that uses self-attention mechanisms to process sequences in parallel. It\'s the foundation of modern LLMs like GPT, BERT, and T5.'
  },
  {
    question: 'What is prompt engineering?',
    answer: 'Prompt engineering is the **practice of designing effective inputs (prompts) to get desired outputs from AI models**. Techniques include few-shot prompting, chain-of-thought, and role-based prompting.'
  },
  {
    question: 'What is RAG?',
    answer: 'RAG (**Retrieval-Augmented Generation**) combines **information retrieval with text generation**. It fetches relevant documents from a knowledge base and uses them as context for the LLM to generate more accurate answers.'
  },
  {
    question: 'What are AI hallucinations?',
    answer: 'AI hallucinations are **confident but factually incorrect outputs** generated by language models. They occur when models predict plausible-sounding but false information due to training limitations or ambiguous prompts.'
  },

  // Science & Math
  {
    question: 'What is photosynthesis?',
    answer: 'Photosynthesis is the **process by which plants convert sunlight, CO₂, and water into glucose and oxygen**: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂.'
  },
  {
    question: 'What is DNA?',
    answer: 'DNA (**Deoxyribonucleic Acid**) is a **molecule that carries genetic instructions** for all living organisms. It has a double helix structure with four nucleotide bases: A, T, C, G.'
  },
  {
    question: 'What is gravity?',
    answer: 'Gravity is a **fundamental force of attraction** between objects with mass. Einstein\'s general relativity describes it as the curvature of spacetime caused by mass and energy.'
  },
  {
    question: 'What is the theory of evolution?',
    answer: 'Evolution by natural selection (Darwin) explains how **species change over time** through variation, inheritance, selection, and time. Organisms with advantageous traits survive and reproduce more.'
  },
  {
    question: 'What is climate change?',
    answer: 'Climate change refers to **long-term shifts in global temperatures and weather patterns**, primarily driven by human activities like burning fossil fuels, which increase greenhouse gases (CO₂, methane) trapping heat.'
  },
  {
    question: 'What is quantum computing?',
    answer: 'Quantum computing uses **quantum bits (qubits)** that can exist in superposition (0 and 1 simultaneously). It leverages entanglement and interference to solve certain problems exponentially faster than classical computers.'
  },
  {
    question: 'What is the Pythagorean theorem?',
    answer: 'In a right triangle: **a² + b² = c²**, where c is the hypotenuse (longest side) and a, b are the other two sides.'
  },
  {
    question: 'What is calculus?',
    answer: 'Calculus is the **mathematical study of continuous change**. Two main branches: differential calculus (rates of change, derivatives) and integral calculus (accumulation, areas under curves).'
  },

  // Daily Life & Practical
  {
    question: 'How do I boil an egg?',
    answer: 'Place eggs in a pot, cover with cold water by 1 inch. Bring to a boil, then cover and remove from heat. Let sit: 4-6 min for soft, 8-10 min for medium, 12 min for hard boiled. Transfer to ice water.'
  },
  {
    question: 'What is a good sleep schedule?',
    answer: 'Adults need **7-9 hours of sleep**. Consistent schedule: same bed/wake time daily. Avoid caffeine after 2pm, screens 1hr before bed, keep room cool (65-68°F/18-20°C) and dark.'
  },
  {
    question: 'How to stay productive?',
    answer: 'Key strategies: **1) Prioritize with Eisenhower Matrix** (urgent vs important), **2) Time-blocking** dedicated focus periods, **3) Pomodoro technique** (25 min work/5 min break), **4) Eliminate distractions**, **5) Regular review** of goals.'
  },
  {
    question: 'What is a healthy diet?',
    answer: 'A balanced diet includes: **vegetables & fruits** (half plate), **lean proteins** (fish, beans, poultry), **whole grains**, **healthy fats** (olive oil, nuts, avocado), **limited processed foods/sugar**, **adequate water** (8+ cups daily).'
  },
  {
    question: 'How to reduce stress?',
    answer: 'Effective techniques: **exercise** (releases endorphins), **deep breathing/meditation**, **adequate sleep**, **time in nature**, **social connection**, **hobbies**, **journaling**, **setting boundaries**, **professional help** if needed.'
  },
  {
    question: 'How to learn a new language?',
    answer: 'Best approach: **1) Daily practice** (15-30 min), **2) Immersion** (media, conversation), **3) Spaced repetition** (Anki), **4) Focus on high-frequency words**, **5) Speak from day one**, **6) Use apps** (Duolingo, Babbel), **7) Find language partners**.'
  },
  {
    question: 'What is compound interest?',
    answer: 'Compound interest is **interest earned on both principal and accumulated interest**. Formula: A = P(1 + r/n)^(nt). It grows exponentially over time — "interest on interest" — making early investing powerful.'
  },
  {
    question: 'How to write a resume?',
    answer: 'Key elements: **1) Header** (name, contact, LinkedIn), **2) Professional summary** (2-3 lines), **3) Experience** (reverse chronological, bullet points with metrics), **4) Skills** (technical + soft), **5) Education**, **6) Projects/Certifications**. Tailor to each job.'
  },
  {
    question: 'How to prepare for a job interview?',
    answer: '**Research** the company, **review** the job description, **practice** STAR method (Situation, Task, Action, Result) for behavioral questions, **prepare** questions to ask, **dress** appropriately, **arrive** early, **follow up** with thank-you email.'
  },

  // Fun & Trivia
  {
    question: 'Why is the sky blue?',
    answer: 'The sky appears blue because of **Rayleigh scattering** — shorter (blue) wavelengths of sunlight scatter more than longer (red) wavelengths when hitting air molecules in the atmosphere.'
  },
  {
    question: 'How many time zones are there?',
    answer: 'There are **24 standard time zones** (one per hour), but due to political boundaries and half-hour/quarter-hour offsets, there are actually **38+ time zones** in practice.'
  },
  {
    question: 'What is the longest river in the world?',
    answer: 'The **Nile River** (6,650 km / 4,130 miles) is traditionally considered the longest, though the **Amazon River** (6,400 km / 3,977 miles) is very close and some measurements put it slightly longer.'
  },
  {
    question: 'What is the hardest natural substance?',
    answer: '**Diamond** is the hardest known natural material on the Mohs scale (10/10). It\'s made of carbon atoms in a crystal lattice structure.'
  },
  {
    question: 'How many languages are spoken in the world?',
    answer: 'There are approximately **7,000+ living languages** worldwide. Papua New Guinea has the most (800+), while 23 languages account for over half the world\'s population.'
  },
  {
    question: 'What is the world population?',
    answer: 'As of 2024, the world population is approximately **8.1 billion** people. It reached 8 billion in November 2022.'
  },
];

/**
 * Initialize the learning cache with common answers
 * Call this once on app startup - runs in background
 */
export async function initializeCommonAnswers(): Promise<number> {
  console.log('[CommonAnswers] Initializing common answers cache...');
  let added = 0;

  // Process in batches to avoid blocking the event loop
  const BATCH_SIZE = 20;
  for (let i = 0; i < COMMON_QA.length; i += BATCH_SIZE) {
    const batch = COMMON_QA.slice(i, i + BATCH_SIZE);

    // Check all in parallel
    const existingResults = await Promise.all(
      batch.map(qa => learningCacheService.getCachedResponse(qa.question).catch(() => null))
    );

    // Cache missing ones in parallel
    const toCache = batch.filter((_, idx) => !existingResults[idx]);
    await Promise.all(
      toCache.map(qa => learningCacheService.cacheResponse(qa.question, qa.answer).catch(() => {}))
    );

    added += toCache.length;

    // Yield to event loop between batches
    await new Promise(r => setTimeout(r, 0));
  }

  console.log(`[CommonAnswers] Added ${added} new common answers to cache`);
  return added;
}

/**
 * Get all common questions (for display/search)
 */
export function getCommonQuestions(): string[] {
  return COMMON_QA.map(qa => qa.question);
}

/**
 * Search common answers by keyword
 */
export function searchCommonAnswers(query: string): Array<{ question: string; answer: string }> {
  const lowerQuery = query.toLowerCase();
  return COMMON_QA.filter(qa =>
    qa.question.toLowerCase().includes(lowerQuery) ||
    qa.answer.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get a random common answer (for variety)
 */
export function getRandomCommonAnswer(): { question: string; answer: string } {
  const idx = Math.floor(Math.random() * COMMON_QA.length);
  return COMMON_QA[idx];
}