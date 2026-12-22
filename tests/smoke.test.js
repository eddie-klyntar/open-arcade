import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const games = ['chronology','atlas-blitz','the-archive','metro-architect','empire-ledger'];

test('launcher links to all five direct game pages', async () => {
  const html = await readFile(join(root,'index.html'),'utf8');
  for (const slug of games) assert.ok(html.includes(`games/${slug}/`), `launcher missing ${slug}`);
});

test('each game page includes its own stylesheet and module entry point', async () => {
  for (const slug of games) {
    const dir = join(root,'games',slug);
    const html = await readFile(join(dir,'index.html'),'utf8');
    assert.ok(html.includes('game.css'), `${slug} missing stylesheet`);
    assert.ok(html.includes('game.js'), `${slug} missing entry point`);
    await access(join(dir,'game.css'));
    await access(join(dir,'game.js'));
  }
});

test('shared runtime includes local persistence and score sharing', async () => {
  const core = await readFile(join(root,'shared/core.js'),'utf8');
  assert.match(core,/localStorage/);
  assert.match(core,/twitter\.com\/intent\/tweet/);
  assert.match(core,/reddit\.com\/submit/);
  assert.match(core,/toDataURL/);
});

test('all five games are standalone static modules', async () => {
  for (const slug of games) {
    const source = await readFile(join(root,'games',slug,'game.js'),'utf8');
    assert.match(source,/setPage\(/, `${slug} does not mount as standalone page`);
    assert.doesNotMatch(source,/fetch\s*\(/, `${slug} unexpectedly requires a network API`);
  }
});

test('service worker precaches all five independent game pages', async () => {
  const sw = await readFile(join(root,'sw.js'),'utf8');
  for (const slug of games) assert.ok(sw.includes(`./games/${slug}/`), `offline cache missing ${slug}`);
});
