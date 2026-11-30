import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const packageDir = path.resolve(import.meta.dirname, '..');
const registryDir = path.resolve(packageDir, '..', 'radix-registry');

const files = ['blocks/test-block/index.tsx'];

for (const file of files) {
  const source = await readFile(path.join(packageDir, 'src', file), 'utf8');
  const content = source.replaceAll('@workspace/shadcn-ui-radix/', '@/');
  const target = path.join(registryDir, 'src', file);

  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content);
}

console.log(`Synced ${files.length} registry file(s) from ${packageDir}.`);
