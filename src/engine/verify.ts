import type {
  EngineModelId,
  GeneratedFile,
  VerificationIssue,
  VerificationReport,
} from './types';
import { splitSentences } from './text';

/**
 * Zevzenith 1.1 — the verifier.
 *
 * Checks structure, citations, numbers and code. When it finds a problem it
 * assigns a precise fix job to the model that owns that domain.
 */

function scoreFromIssues(issues: VerificationIssue[]): number {
  let score = 100;
  for (const issue of issues) {
    if (issue.severity === 'error') score -= 22;
    else if (issue.severity === 'warning') score -= 9;
    else score -= 2;
  }
  return Math.max(0, Math.min(100, score));
}

function makeIssue(
  severity: VerificationIssue['severity'],
  type: VerificationIssue['type'],
  message: string,
  assignedTo: EngineModelId,
  autoFixed = false
): VerificationIssue {
  return { severity, type, message, assignedTo, autoFixed };
}

export function verifyAnswer(
  markdown: string,
  options: { hasSources: boolean; expectsCode?: boolean } = { hasSources: false }
): VerificationReport {
  const issues: VerificationIssue[] = [];
  const notes: string[] = [];

  if (!markdown.trim()) {
    issues.push(
      makeIssue('error', 'structure', 'The answer is empty.', 'zevzenith-1.2')
    );
  }

  if (markdown.trim().length > 0 && markdown.trim().length < 80) {
    issues.push(
      makeIssue(
        'warning',
        'coverage',
        'The answer is unusually short and may not fully address the question.',
        'zevzenith-1.2'
      )
    );
  }

  if (!options.hasSources && /\b(according to|study|research shows|scientists say|reportedly)\b/i.test(markdown)) {
    issues.push(
      makeIssue(
        'warning',
        'citation',
        'The answer references external evidence without a citation.',
        'zevzenith-1.0'
      )
    );
  }

  const sentences = splitSentences(markdown);
  const longSentences = sentences.filter((sentence) => sentence.split(/\s+/).length > 55);
  if (longSentences.length > 2) {
    issues.push(
      makeIssue(
        'info',
        'structure',
        `${longSentences.length} sentences are very long and could be split for readability.`,
        'zevzenith-1.2'
      )
    );
  }

  const unsafeLink = /\[[^\]]*\]\(javascript:/i.test(markdown);
  if (unsafeLink) {
    issues.push(
      makeIssue('error', 'safety', 'Unsafe javascript: link detected.', 'zevzenith-1.1', true)
    );
  }

  if (/lorem ipsum/i.test(markdown)) {
    issues.push(
      makeIssue('warning', 'coverage', 'Placeholder text (lorem ipsum) is present.', 'zevzenith-1.4')
    );
  }

  if (options.expectsCode) {
    const codeBlocks = [...markdown.matchAll(/```([\w+-]*)\n([\s\S]*?)```/g)];
    if (codeBlocks.length === 0) {
      issues.push(
        makeIssue(
          'warning',
          'coverage',
          'A coding request was detected but the answer contains no code block.',
          'zevzenus-1.1'
        )
      );
    }
    for (const block of codeBlocks) {
      const language = block[1].toLowerCase();
      const code = block[2];
      const codeIssues = verifyCode(code, language);
      issues.push(...codeIssues);
    }
  }

  if (issues.length === 0) {
    notes.push('Structure, citations and formatting checks passed.');
  }

  const score = scoreFromIssues(issues);
  return {
    score,
    issues,
    notes,
    passed: score >= 70 && !issues.some((issue) => issue.severity === 'error'),
  };
}

export function verifyCode(code: string, language: string): VerificationIssue[] {
  const issues: VerificationIssue[] = [];
  const lower = language.toLowerCase();

  const openBraces = (code.match(/{/g) ?? []).length;
  const closeBraces = (code.match(/}/g) ?? []).length;
  if (['js', 'javascript', 'ts', 'typescript', 'jsx', 'tsx', 'json', 'css', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'php'].includes(lower)) {
    if (openBraces !== closeBraces) {
      issues.push(
        makeIssue(
          'error',
          'code',
          `Unbalanced braces in ${language} block (${openBraces} open, ${closeBraces} close).`,
          'zevzenus-1.1'
        )
      );
    }
  }

  if (['js', 'javascript', 'ts', 'typescript'].includes(lower)) {
    try {
      // `new Function` parses module syntax poorly, so strip module keywords
      // and import.meta before checking the remaining syntax.
      const parseable = code
        .replace(/^\s*import\s+[^;\n]*;?\s*$/gm, '')
        .replace(/^\s*import\s*["'][^"']+["'];?\s*$/gm, '')
        .replace(/\bimport\.meta\b/g, '({})')
        .replace(/\bexport\s*\{[^}]*\}\s*;?/g, '')
        .replace(/\bexport\s+(default\s+)?/g, '');
      // Function constructor parses but does not execute the body.
      new Function(parseable);
    } catch (error) {
      issues.push(
        makeIssue(
          'error',
          'code',
          `JavaScript syntax error: ${error instanceof Error ? error.message : 'invalid syntax'}`,
          'zevzenus-1.1'
        )
      );
    }
  }

  if (lower === 'html' || code.trim().startsWith('<!DOCTYPE') || code.trim().startsWith('<html')) {
    const required = ['<html', '<head', '<body', '<title'];
    for (const tag of required) {
      if (!code.toLowerCase().includes(tag)) {
        issues.push(
          makeIssue('warning', 'code', `HTML document is missing ${tag}>.`, 'zevzenith-1.3')
        );
      }
    }
    if (!/name=["']viewport["']/i.test(code)) {
      issues.push(
        makeIssue('warning', 'code', 'HTML is missing a responsive viewport meta tag.', 'zevzenith-1.3')
      );
    }
    const images = code.match(/<img\b[^>]*>/gi) ?? [];
    for (const image of images) {
      if (!/\balt=/.test(image)) {
        issues.push(
          makeIssue('warning', 'code', 'An <img> tag is missing alt text.', 'zevzenith-1.3')
        );
        break;
      }
    }
  }

  if (lower === 'css') {
    const open = (code.match(/{/g) ?? []).length;
    const close = (code.match(/}/g) ?? []).length;
    if (open !== close) {
      issues.push(
        makeIssue('error', 'code', 'CSS braces are unbalanced.', 'zevzenith-1.3')
      );
    }
  }

  return issues;
}

export function verifyFiles(files: GeneratedFile[]): VerificationReport {
  const issues: VerificationIssue[] = [];

  const html = files.find((file) => file.path.endsWith('.html'));
  const css = files.find((file) => file.path.endsWith('.css'));
  const js = files.find((file) => file.path.endsWith('.js') || file.path.endsWith('.ts'));

  if (!html) {
    issues.push(
      makeIssue('error', 'structure', 'No HTML entry point was generated.', 'zevzenith-1.3')
    );
  }
  if (!css) {
    issues.push(
      makeIssue('warning', 'structure', 'No stylesheet was generated.', 'zevzenith-1.3')
    );
  }
  if (!js) {
    issues.push(
      makeIssue('warning', 'structure', 'No JavaScript file was generated.', 'zevzenith-1.3')
    );
  }

  for (const file of files) {
    issues.push(...verifyCode(file.content, file.language));
  }

  if (html) {
    if (!/<main\b/i.test(html.content)) {
      issues.push(
        makeIssue('info', 'structure', 'The page has no <main> landmark.', 'zevzenith-1.3')
      );
    }
    if (!/<h1\b/i.test(html.content)) {
      issues.push(
        makeIssue('warning', 'structure', 'The page is missing an <h1> heading.', 'zevzenith-1.3')
      );
    }
    if (/href=["']#["']/.test(html.content)) {
      issues.push(
        makeIssue('info', 'structure', 'Some links use a placeholder "#" target.', 'zevzenith-1.3')
      );
    }
  }

  const unique = new Map<string, VerificationIssue>();
  for (const issue of issues) {
    unique.set(`${issue.type}:${issue.message}`, issue);
  }
  const deduped = [...unique.values()];

  const score = scoreFromIssues(deduped);
  return {
    score,
    issues: deduped,
    notes:
      deduped.length === 0
        ? ['All generated files passed syntax, structure and accessibility checks.']
        : [`Checked ${files.length} files across ${new Set(files.map((f) => f.agent)).size} agents.`],
    passed: score >= 70 && !deduped.some((issue) => issue.severity === 'error'),
  };
}

export function summarizeVerification(report: VerificationReport): string {
  const errors = report.issues.filter((issue) => issue.severity === 'error').length;
  const warnings = report.issues.filter((issue) => issue.severity === 'warning').length;
  const passed = report.issues.filter((issue) => issue.autoFixed).length;

  if (report.issues.length === 0) {
    return `Verification passed with a score of ${report.score}/100. No issues found.`;
  }
  return (
    `Verification score ${report.score}/100 — ${errors} error(s), ${warnings} warning(s), ` +
    `${passed} auto-fixed. Fix jobs were routed to the owning models.`
  );
}
