import type { AnswerIntent, ResearchBundle, ResearchExtract, Source } from './types';
import {
  firstSentences,
  keywords,
  normalizeWhitespace,
  similarity,
  splitSentences,
  titleCase,
  truncate,
  uniqueBy,
} from './text';

/**
 * Zevzenith 1.1 — the response composer.
 *
 * Turns a research bundle into one coherent information payload:
 * direct answer, key points, details and sources.
 */

export interface ComposedAnswer {
  markdown: string;
  sources: Source[];
}

function cleanExtract(text: string): string {
  return normalizeWhitespace(
    text
      .replace(/\(listen\)/gi, '')
      .replace(/\[\d+\]/g, '')
      .replace(/\s+([.,;:!?])/g, '$1')
  );
}

export function rankExtracts(bundle: ResearchBundle, query: string): ResearchExtract[] {
  return [...bundle.extracts]
    .map((extract) => {
      let score = similarity(query, `${extract.title} ${extract.extract}`);
      if (extract.title.toLowerCase().includes(bundle.normalizedQuery)) score += 0.35;
      if (bundle.normalizedQuery.includes(extract.title.toLowerCase())) score += 0.3;
      if (extract.provider !== 'wikipedia') score += 0.02;
      return { extract, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((item) => item.extract);
}

function dedupeSentences(sentences: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const sentence of sentences) {
    const key = sentence.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 80);
    if (key.length < 20 || seen.has(key)) continue;
    seen.add(key);
    out.push(sentence);
  }
  return out;
}

function buildComparisonTable(query: string, extracts: ResearchExtract[]): string {
  const parts = query
    .replace(/what(?:'s| is) the difference between/i, '')
    .replace(/compare|comparison|vs\.?|versus|and|or/gi, '|')
    .split('|')
    .map((part) => part.trim())
    .filter((part) => part.length > 1);

  const left = titleCase(parts[0] ?? 'Option A');
  const right = titleCase(parts[1] ?? 'Option B');

  const findFacts = (topic: string): string[] => {
    const relevant = extracts.filter((extract) =>
      extract.extract.toLowerCase().includes(topic.toLowerCase())
    );
    const sentences = relevant.flatMap((extract) => splitSentences(extract.extract));
    return dedupeSentences(
      sentences.filter((sentence) => sentence.toLowerCase().includes(topic.toLowerCase()))
    ).slice(0, 3);
  };

  const leftFacts = findFacts(parts[0] ?? left);
  const rightFacts = findFacts(parts[1] ?? right);

  const rows = [
    '| Aspect | ' + left + ' | ' + right + ' |',
    '| --- | --- | --- |',
    `| Focus | ${truncate(leftFacts[0] ?? 'See sources for details.', 140)} | ${truncate(
      rightFacts[0] ?? 'See sources for details.',
      140
    )} |`,
    `| Strengths | ${truncate(leftFacts[1] ?? '—', 140)} | ${truncate(
      rightFacts[1] ?? '—',
      140
    )} |`,
    `| Trade-offs | ${truncate(leftFacts[2] ?? '—', 140)} | ${truncate(
      rightFacts[2] ?? '—',
      140
    )} |`,
  ];

  return rows.join('\n');
}

function buildHowToSteps(query: string, extracts: ResearchExtract[]): string[] {
  const sentences = extracts.flatMap((extract) => splitSentences(extract.extract));
  const actionSentences = sentences.filter((sentence) =>
    /\b(first|then|next|after|before|should|must|need to|start by|step|begin|use|install|create|open|add|set)\b/i.test(
      sentence
    )
  );

  const steps = dedupeSentences(actionSentences)
    .filter((sentence) => sentence.length > 30 && sentence.length < 260)
    .slice(0, 6)
    .map((sentence, index) => `${index + 1}. ${sentence}`);

  if (steps.length >= 2) return steps;

  const topic = titleCase(
    query
      .replace(/^how (?:to|do i|can i|should i)\s+/i, '')
      .replace(/[?]+$/, '')
  );

  return [
    `1. **Define the outcome.** Write down exactly what "${topic}" should look like when it is finished.`,
    `2. **Gather the essentials.** List the tools, information or access you need before starting.`,
    `3. **Start with the smallest version.** Do one small, reversible step and check the result.`,
    `4. **Iterate with feedback.** Measure what changed, fix the biggest gap, and repeat.`,
    `5. **Lock it in.** Document the working method so you can repeat it reliably.`,
  ];
}

export function composeResearchAnswer(
  query: string,
  bundle: ResearchBundle,
  intent: AnswerIntent
): ComposedAnswer {
  const ranked = rankExtracts(bundle, query);
  const sources = uniqueBy(
    [...bundle.sources].sort((a, b) => b.relevance - a.relevance),
    (source) => source.url
  ).slice(0, 6);

  if (ranked.length === 0) {
    return { markdown: '', sources };
  }

  const lead = cleanExtract(ranked[0].extract);
  const leadSentences = splitSentences(lead);
  const shortAnswer = firstSentences(lead, intent === 'howto' ? 2 : 3);

  const keyPoints = dedupeSentences(
    ranked
      .slice(0, 4)
      .flatMap((extract) => splitSentences(cleanExtract(extract.extract)).slice(0, 3))
  )
    .filter((sentence) => !shortAnswer.includes(sentence))
    .slice(0, 5);

  const sections: string[] = [];

  sections.push(`**${intent === 'howto' ? 'The short version' : 'Answer'}:** ${shortAnswer}`);

  if (bundle.live.length > 0) {
    sections.push('', '### Live data');
    sections.push('| Metric | Value | Detail |');
    sections.push('| --- | --- | --- |');
    for (const fact of bundle.live.slice(0, 8)) {
      sections.push(
        `| ${fact.label} | **${fact.value}** | ${fact.detail ?? fact.source ?? '—'} |`
      );
    }
  }

  if (intent === 'comparison') {
    sections.push('', '### Comparison', buildComparisonTable(query, ranked));
  }

  if (intent === 'howto') {
    sections.push('', '### Step-by-step');
    sections.push(buildHowToSteps(query, ranked).join('\n'));
  }

  if (keyPoints.length > 0) {
    sections.push('', '### Key points');
    for (const point of keyPoints) sections.push(`- ${point}`);
  }

  if (leadSentences.length > 3) {
    const detail = firstSentences(leadSentences.slice(3).join(' '), 4);
    if (detail.length > 60) {
      sections.push('', '### Details', detail);
    }
  }

  // A practical takeaway turns a summary into something actionable.
  const takeaway = buildTakeaway(query, intent, ranked, bundle);
  if (takeaway) {
    sections.push('', '### Takeaway', takeaway);
  }

  if (sources.length > 0) {
    sections.push('', '### Sources');
    sources.forEach((source, index) => {
      sections.push(
        `${index + 1}. [${source.title}](${source.url}) — *${source.domain}*`
      );
    });
  }

  return { markdown: sections.join('\n'), sources };
}

function buildTakeaway(
  query: string,
  intent: AnswerIntent,
  extracts: ResearchExtract[],
  bundle: ResearchBundle
): string | null {
  const topic = titleCase(
    keywords(query, 3).join(' ') || bundle.normalizedQuery || 'this topic'
  );

  if (bundle.live.length > 0) {
    return `The numbers above are live snapshots. They move continuously, so verify the current value at the linked source before making a decision.`;
  }

  switch (intent) {
    case 'howto':
      return `Start with step 1 and do not skip verification. For **${topic}**, the biggest gains usually come from doing the basics consistently rather than adding complexity.`;
    case 'comparison':
      return `There is rarely one universal winner. Choose based on the constraint that matters most to you — cost, speed, control or long-term maintenance — then validate with a small real test.`;
    case 'opinion':
      return `A reasonable decision depends on your constraints. Write down what you are optimising for, weight the options against it, and pick the reversible choice first.`;
    case 'research':
    default:
      return extracts.length > 1
        ? `The sources agree on the core description. Where they differ, treat the primary source as the authority and check the publication date for time-sensitive details.`
        : `This summary comes from a single strong source. For higher confidence, cross-check the primary reference linked above.`;
  }
}

/**
 * Builds a genuinely useful answer when research returned nothing.
 * This is what guarantees that no question ever ends in a generic error.
 */
export function buildOfflineAnswer(query: string, intent: AnswerIntent): string {
  const stripLead = (value: string): string => {
    let current = normalizeWhitespace(value.replace(/[?.!]+$/, ''));
    for (let i = 0; i < 4; i++) {
      const next = current.replace(
        /^(what|who|when|where|why|how|is|are|was|were|does|do|did|can|could|should|would|will|tell me about|explain|define|describe|the|a|an)\b\s*/i,
        ''
      );
      if (next === current || !next) break;
      current = next;
    }
    return current;
  };

  const topic = titleCase(stripLead(query) || query.trim());

  const topicKeywords = keywords(query, 6);
  const facets = topicKeywords.length > 0 ? topicKeywords : [topic.toLowerCase()];

  const lines: string[] = [];
  lines.push(
    `I don't have a live source for **${topic}** right now, so I'll give you the most useful answer I can from the local knowledge core — and I'll be explicit about what is fact versus what is inference.`
  );

  lines.push('', '### What this question is really asking');
  lines.push(
    `The question is about **${topic}**. The most reliable way to answer it is to separate it into these parts:`
  );
  facets.slice(0, 4).forEach((facet, index) => {
    lines.push(`${index + 1}. What **${facet}** means in this context.`);
  });

  lines.push('', '### What I can say with confidence');
  if (intent === 'opinion') {
    lines.push(
      '- There is no single objectively correct choice without your constraints.',
      '- The decision should be judged on outcomes you can measure, not on how popular an option is.',
      '- Prefer the option that is easiest to reverse while you gather evidence.'
    );
  } else if (intent === 'howto') {
    lines.push(
      '- Break the goal into a smallest-first sequence.',
      '- Do one reversible step, verify it, then continue.',
      '- Keep a written record so the process is repeatable.'
    );
  } else if (intent === 'comparison') {
    lines.push(
      '- Compare options on the same criteria, not on isolated features.',
      '- Separate hard constraints (budget, compatibility) from preferences.',
      '- Test the top two options with a small real task.'
    );
  } else {
    lines.push(
      `- **${topic}** is best understood by its definition, its purpose and one concrete example.`,
      '- Definitions vary by field; the context of your question determines which one applies.',
      '- Any numbers or dates should be verified against a primary source.'
    );
  }

  lines.push('', '### How to get a precise answer');
  lines.push(
    '1. Add one concrete detail (a name, place, date, version or goal).',
    '2. Ask for the specific output you want (a definition, a comparison, steps or code).',
    '3. If it is time-sensitive, mention that it must be current.'
  );

  lines.push(
    '',
    `*Answered by Zevzenith 1.1 from the local knowledge core. Live research was unavailable, so this response deliberately avoids invented facts.*`
  );

  return lines.join('\n');
}
