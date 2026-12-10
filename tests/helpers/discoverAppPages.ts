import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** This app uses ordinary App Router routes. Fail explicitly for unsupported layouts. */
export function discoverAppPages(root = join(process.cwd(), 'src', 'app')): string[] {
  const routes = new Set<string>();
  function visit(directory: string, segments: string[]) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (entry.name.startsWith('_')) continue;
        if (entry.name.startsWith('@') || /^\(\.\.?\)/.test(entry.name) || entry.name.startsWith('(...)')) {
          throw new Error(`Route audit needs explicit support for parallel/intercepting route ${join(directory, entry.name)}.`);
        }
        visit(join(directory, entry.name), /^\([^)]*\)$/.test(entry.name) ? segments : [...segments, entry.name]);
      } else if (/^page\.(tsx|ts|jsx|js)$/.test(entry.name)) {
        routes.add(`/${segments.join('/')}`);
      }
    }
  }
  visit(root, []);
  return [...routes].sort();
}
