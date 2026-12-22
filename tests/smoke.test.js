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

test('Atlas Blitz uses a local 36-region India SVG map', async () => {
  const page = await readFile(join(root,'games','atlas-blitz','index.html'),'utf8');
  const map = await readFile(join(root,'assets','maps','india-states.svg'),'utf8');
  const attribution = await readFile(join(root,'assets','maps','ATTRIBUTION.md'),'utf8');
  assert.match(page,/india-states\.svg/);
  assert.match(map,/data-feature-count="36"/);
  assert.equal((map.match(/class="map-region"/g) || []).length,36);
  assert.match(attribution,/MIT License/);
});

test('Metro Architect is a station-and-line network builder, not a route-placement puzzle', async () => {
  const source = await readFile(join(root,'games','metro-architect','game.js'),'utf8');
  const css = await readFile(join(root,'games','metro-architect','game.css'),'utf8');
  assert.match(source,/metro-city-map/);
  assert.match(source,/district-site/);
  assert.match(source,/new-line/);
  assert.match(source,/runSimulation/);
  assert.match(source,/networkMetrics/);
  assert.match(source,/STATION_COST/);
  assert.doesNotMatch(source,/metro-cell|metro-grid/);
  assert.match(css,/\.metro-city-map/);
  assert.match(css,/\.metro-line-chip/);
});

test('Metro Architect retains five campaign projects and saves the builder network locally', async () => {
  const source = await readFile(join(root,'games','metro-architect','game.js'),'utf8');
  const projects = (source.match(/name:'(?:The First Link|Cross-City|The Green Corridor|Harbour Express|The Grand Network)'/g) || []).length;
  assert.equal(projects,5);
  assert.match(source,/api\.getSave/);
  assert.match(source,/api\.setSave/);
  assert.match(source,/campaignRecorded/);
});

test('Atlas Blitz has at least one clue for every mapped state and Union Territory', async () => {
  const source = await readFile(join(root,'games','atlas-blitz','game.js'),'utf8');
  const regionStart = source.indexOf('const REGIONS = [');
  const regionEnd = source.indexOf('].map(([code,name,slug,type])', regionStart);
  const questionStart = source.indexOf('const Q = [');
  const questionEnd = source.indexOf('].map(([target,category,prompt,explain])', questionStart);
  assert.ok(regionStart >= 0 && regionEnd > regionStart);
  assert.ok(questionStart >= 0 && questionEnd > questionStart);
  const regionCodes = [...source.slice(regionStart,regionEnd).matchAll(/^\\s*\\['([A-Z]{2})'/gm)].map(match=>match[1]);
  const questionCodes = new Set([...source.slice(questionStart,questionEnd).matchAll(/^\\s*\\['([A-Z]{2})'/gm)].map(match=>match[1]));
  assert.equal(regionCodes.length,36);
  assert.equal(questionCodes.size,36);
  assert.deepEqual(regionCodes.filter(code=>!questionCodes.has(code)),[]);
});
