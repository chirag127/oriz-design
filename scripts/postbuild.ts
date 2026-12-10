// Runs after `next build`. With basePath '/design' the export keeps files at the root of out/ and every URL
// starts with /design/ (wrangler assets.base_path '/design' maps them back).
// 1. Flattens Next.js 16 RSC segment prefetch folders into the dotted names the client router requests.
// 2. Fails if any HTML page has an asset URL without the /design prefix.
// 3. Fails above 19,000 output files (the Workers free plan allows 20,000 per version).
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(process.cwd(), 'out');
const MAX_FILES = 19_000;

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

function allFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? allFiles(full) : [full];
  });
}

const flattened = flattenSegments(out);
const files = allFiles(out);
const html = files.filter((f) => f.endsWith('.html'));
const bad = html.filter((file) => /(?:src|href)="\/_next\//.test(readFileSync(file, 'utf8')));
if (bad.length > 0) {
  console.error(`Asset URLs without the /design prefix in: ${bad.join(', ')}`);
  process.exit(1);
}
if (files.length > MAX_FILES) {
  console.error(`out/ has ${files.length} files, above the ${MAX_FILES} limit (Workers allows 20,000).`);
  process.exit(1);
}
console.log(`postbuild: flattened ${flattened} RSC segment files.`);
console.log(
  `postbuild: ${files.length} files (limit ${MAX_FILES}), ${html.length} HTML pages, all under /design.`,
);
