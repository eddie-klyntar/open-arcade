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
  const source = await readFile(join(root,'games','atlas-blitz','game.js'),'utf8');
  const map = await readFile(join(root,'assets','maps','india-states.svg'),'utf8');
  const attribution = await readFile(join(root,'assets','maps','ATTRIBUTION.md'),'utf8');
  assert.match(source,/\.\.\/\.\.\/assets\/maps\/india-states\.svg/);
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
  const regionCodes = [...source.slice(regionStart,regionEnd).matchAll(/^\s*\['([A-Z]{2})'/gm)].map(match=>match[1]);
  const questionCodes = new Set([...source.slice(questionStart,questionEnd).matchAll(/^\s*\['([A-Z]{2})'/gm)].map(match=>match[1]));
  assert.equal(regionCodes.length,36);
  assert.equal(questionCodes.size,36);
  assert.deepEqual(regionCodes.filter(code=>!questionCodes.has(code)),[]);
});

test('0.0.0.2 release is visible in the launcher and shared game frame', async () => {
  const home = await readFile(join(root,'index.html'),'utf8');
  const core = await readFile(join(root,'shared','core.js'),'utf8');
  const changelog = await readFile(join(root,'CHANGELOG.md'),'utf8');
  assert.match(core,/ARCADE_VERSION = '0\.0\.0\.2'/);
  assert.match(core,/WHAT’S NEW/);
  assert.match(home,/id="release-notes"/);
  assert.match(home,/data-arcade-version/);
  assert.match(changelog,/0\.0\.0\.1/);
  assert.match(changelog,/0\.0\.0\.2/);
});

test('shared save status reports local-storage failures and respects reduced motion', async () => {
  const core = await readFile(join(root,'shared','core.js'),'utf8');
  const css = await readFile(join(root,'shared','core.css'),'utf8');
  assert.match(core,/arcade:save-status/);
  assert.match(core,/SAVE UNAVAILABLE/);
  assert.match(css,/prefers-reduced-motion/);
});

test('Chronology supports drag ordering and retains precise move controls', async () => {
  const source = await readFile(join(root,'games','chronology','game.js'),'utf8');
  const css = await readFile(join(root,'games','chronology','game.css'),'utf8');
  assert.match(source,/dragstart/);
  assert.match(source,/dataTransfer\.setData/);
  assert.match(source,/data-move/);
  assert.match(source,/api\.stats\(\)\.best/);
  assert.match(css,/\.event-card\.is-dragging/);
});

test('The Archive retains per-case records and records the completed campaign once', async () => {
  const source = await readFile(join(root,'games','the-archive','game.js'),'utf8');
  const css = await readFile(join(root,'games','the-archive','game.css'),'utf8');
  assert.match(source,/caseScores/);
  assert.match(source,/campaignRecorded/);
  assert.match(source,/api\.record\(campaignBest/);
  assert.match(css,/\.evidence-card:hover/);
});

test('Empire Ledger reports the resource changes caused by each turn', async () => {
  const source = await readFile(join(root,'games','empire-ledger','game.js'),'utf8');
  const css = await readFile(join(root,'games','empire-ledger','game.css'),'utf8');
  assert.match(source,/const deltas=Object\.fromEntries/);
  assert.match(source,/resource-delta/);
  assert.match(css,/\.resource-delta/);
});

test('Metro Architect supports station relocation, station removal and route removal', async () => {
  const source = await readFile(join(root,'games','metro-architect','game.js'),'utf8');
  const css = await readFile(join(root,'games','metro-architect','game.css'),'utf8');
  for (const token of ['function startMoveSelected','function removeStation','function removeRoute','MOVE_COST','data-route','data-remove-line']) {
    assert.ok(source.includes(token), `Metro Architect missing ${token}`);
  }
  assert.match(source,/network\.moveFees/);
  assert.match(css,/\.route-hit-area/);
  assert.match(css,/\.metro-selected-card/);
});

test('Service worker cache is refreshed for the 0.0.0.2 assets', async () => {
  const sw = await readFile(join(root,'sw.js'),'utf8');
  assert.match(sw,/open-arcade-shell-v4/);
  assert.ok(sw.includes('./games/metro-architect/game.js'));
  assert.ok(sw.includes('./assets/launcher.js'));
});
