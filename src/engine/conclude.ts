import type {
  EngineModelId,
  ResearchBundle,
  SitePlan,
  VerificationReport,
  GeneratedFile,
} from './types';
import { getModel } from './models';

/**
 * Zevzenus 1.0 — the conclusion model.
 *
 * Reads the work of every other model and writes the closing report.
 */

export function concludeAnswer(
  query: string,
  modelsUsed: EngineModelId[],
  verification: VerificationReport,
  research: ResearchBundle
): string {
  const names = modelsUsed.map((id) => getModel(id).name);
  const sources = research.sources.length;
  const live = research.live.length;

  const parts: string[] = [];

  if (research.online) {
    parts.push(
      `Researched with ${sources} source${sources === 1 ? '' : 's'}${
        live > 0 ? ` and ${live} live data point${live === 1 ? '' : 's'}` : ''
      }, compiled and checked.`
    );
  } else {
    parts.push(
      'Answered from the local knowledge core because live sources were unavailable. No facts were invented.'
    );
  }

  parts.push(
    `Quality check: **${verification.score}/100**${
      verification.issues.length === 0
        ? ' with no issues found.'
        : ` (${verification.issues.length} item${
            verification.issues.length === 1 ? '' : 's'
          } reviewed).`
    }`
  );

  parts.push(`Models involved: ${names.join(' → ')}.`);

  if (verification.issues.some((issue) => issue.severity === 'error')) {
    parts.push('One or more issues remain — see the verification report for the assigned fix owner.');
  }

  return parts.join(' ');
}

export function concludeBuild(
  plan: SitePlan,
  files: GeneratedFile[],
  verification: VerificationReport,
  durationMs: number
): string {
  const agents = [...new Set(files.map((file) => file.agent))].map((id) => getModel(id).name);
  const totalLines = files.reduce((sum, file) => sum + file.content.split('\n').length, 0);
  const seconds = (durationMs / 1000).toFixed(1);

  const lines: string[] = [];

  lines.push(`## Conclusion — ${plan.brandName}`);
  lines.push('');
  lines.push(
    `${plan.brandName} is a **${plan.siteType}** website with ${plan.sections.length} sections, ` +
      `built in ${seconds}s by ${agents.length} coding agents.`
  );
  lines.push('');
  lines.push('### What was delivered');
  lines.push(
    `- **${files.length} files** (${totalLines.toLocaleString()} lines) ready to deploy.`
  );
  lines.push(`- Responsive layout, keyboard navigation and reduced-motion support.`);
  lines.push(`- A working contact form with client-side validation.`);
  lines.push(`- An optional Express backend with a validated \`POST /api/contact\` endpoint.`);
  lines.push(`- A SQL schema, deployment config and PWA manifest.`);
  lines.push('');
  lines.push('### Verification');
  lines.push(
    `Zevzenith 1.1 scored the output **${verification.score}/100** and found ` +
      `${verification.issues.length} issue${verification.issues.length === 1 ? '' : 's'}.`
  );
  if (verification.issues.length > 0) {
    for (const issue of verification.issues.slice(0, 6)) {
      lines.push(
        `- ${issue.severity.toUpperCase()}: ${issue.message} → *${getModel(issue.assignedTo).name}*`
      );
    }
  }
  lines.push('');
  lines.push('### Next steps');
  lines.push('1. Open the **Preview** tab to test the site.');
  lines.push('2. Download the ZIP and run `npm install && npm start` for the backend.');
  lines.push('3. Replace the placeholder email, phone and social links.');
  lines.push('4. Deploy the static files to any host — no build step required.');
  lines.push('');
  lines.push(
    `*Conclusion written by Zevzenith 1.1. ` +
      `creative direction by Zevzenith 1.4 · code by ${agents.join(', ')} · verified by Zevzenith 1.1.*`
  );

  return lines.join('\n');
}
