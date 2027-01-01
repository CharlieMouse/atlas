import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TARGET_DIR = path.resolve(__dirname, '../docs/specs');

const DOCS = [
  {
    name: 'CAPABILITY_SPEC.md',
    id: '1COrTgTA924PjQ9uGmVQzRGMEU9cJnvJG1GZJItqZVTQ',
  },
  {
    name: 'TECHNICAL_SPEC.md',
    id: '1RPdZ-J1ablPrwGr0qyrPTmJx75rW8__irEKucK2e_8M',
  },
];

async function syncDoc({ name, id }) {
  const url = `https://docs.google.com/document/d/${id}/export?format=md`;
  console.log(`[sync] Fetching ${name}...`);

  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${name} (${response.status} ${response.statusText}). Check link sharing permissions.`
    );
  }

  const rawMarkdown = await response.text();
  // Normalise line endings
  const cleanMarkdown = rawMarkdown.replace(/\r\n/g, '\n');
  const targetPath = path.join(TARGET_DIR, name);

  fs.mkdirSync(TARGET_DIR, { recursive: true });
  fs.writeFileSync(targetPath, cleanMarkdown, 'utf-8');
  console.log(`[sync] Successfully updated ${targetPath}`);
}

async function main() {
  try {
    for (const doc of DOCS) {
      await syncDoc(doc);
    }
    console.log('\n[sync] Complete! Review changes using: git diff docs/specs');
  } catch (err) {
    console.error(`\n[sync error] ${err.message}`);
    process.exit(1);
  }
}

main();