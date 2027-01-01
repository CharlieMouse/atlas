import { execSync } from 'node:child_process';

// Patterns that require an accompanying ADR if modified
const SENSITIVE_PATTERNS = [
  /^packages\/schemas\//,
  /^packages\/contracts\//,
  /^services\/matching-engine\//,
  /^docs\/specs\/(CAPABILITY|TECHNICAL)_SPEC\.md/,
];

function getChangedFiles() {
  try {
    // Check against main branch if in CI, or staged/working tree if local
    const base = process.env.CI ? 'origin/main...HEAD' : 'HEAD';
    const output = execSync(`git diff --name-only ${base}`, { encoding: 'utf-8' });
    return output.trim().split('\n').filter(Boolean);
  } catch {
    return [];
  }
}

const changed = getChangedFiles();
const touchedSensitive = changed.filter((file) =>
  SENSITIVE_PATTERNS.some((pattern) => pattern.test(file))
);
const hasAdrChange = changed.some(
  (file) => file.startsWith('docs/specs/adr/') && file.endsWith('.md') && !file.endsWith('TEMPLATE.md')
);

if (touchedSensitive.length > 0 && !hasAdrChange) {
  console.error('\n❌ [ADR Check Failed]');
  console.error('The following architectural files were modified without an accompanying ADR in docs/specs/adr/:');
  touchedSensitive.forEach((f) => console.error(`  - ${f}`));
  console.error('\nPlease copy docs/specs/adr/TEMPLATE.md to a new numbered record (e.g., 0002-your-decision.md).');
  console.error('If this change is purely cosmetic, add [skip-adr] to your commit message.\n');
  process.exit(1);
}

console.log('✅ ADR check passed.');