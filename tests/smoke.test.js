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

test('Metro Architect retains eight campaign projects and saves the builder network locally', async () => {
  const source = await readFile(join(root,'games','metro-architect','game.js'),'utf8');
  const projects = (source.match(/name:'(?:The First Link|Cross-City|The Green Corridor|Harbour Express|The Grand Network|The University Loop|Riverline Renewal|The Airport Connector)'/g) || []).length;
  assert.equal(projects,8);
  assert.match(source,/api\.getSave/);
  assert.match(source,/api\.setSave/);
  assert.match(source,/campaignRecordedFor/);
});

test('Atlas Blitz has multiple clues for every region and three expedition modes', async () => {
  const source = await readFile(join(root,'games','atlas-blitz','game.js'),'utf8');
  const regionStart = source.indexOf('const REGIONS = [');
  const regionEnd = source.indexOf('].map(([code,name,slug,type])', regionStart);
  const questionStart = source.indexOf('const Q = [');
  const questionEnd = source.indexOf('].map(([target,category,prompt,explain])', questionStart);
  assert.ok(regionStart >= 0 && regionEnd > regionStart);
  assert.ok(questionStart >= 0 && questionEnd > questionStart);
  const regionCodes = [...source.slice(regionStart,regionEnd).matchAll(/^\s*\['([A-Z]{2})'/gm)].map(match=>match[1]);
  const questionCodes = [...source.slice(questionStart,questionEnd).matchAll(/^\s*\['([A-Z]{2})'/gm)].map(match=>match[1]);
  assert.equal(regionCodes.length,36);
  assert.equal(questionCodes.length,74);
  assert.deepEqual(regionCodes.filter(code=>questionCodes.filter(value=>value===code).length<2),[]);
  for (const mode of ['mixed','states','territories']) assert.ok(source.includes('data-challenge-mode="'+mode+'"'));
});

test('0.0.0.3 release is visible in the launcher and shared game frame', async () => {
  const home = await readFile(join(root,'index.html'),'utf8');
  const core = await readFile(join(root,'shared','core.js'),'utf8');
  const changelog = await readFile(join(root,'CHANGELOG.md'),'utf8');
  const readme = await readFile(join(root,'README.md'),'utf8');
  const packageJson = JSON.parse(await readFile(join(root,'package.json'),'utf8'));
  assert.equal(packageJson.version,'0.0.0.3');
  assert.match(core,/ARCADE_VERSION = '0\.0\.0\.3'/);
  assert.match(core,/WHAT’S NEW/);
  assert.match(home,/id="release-notes"/);
  assert.match(home,/data-arcade-version/);
  assert.match(changelog,/0\.0\.0\.1/);
  assert.match(changelog,/0\.0\.0\.2/);
  assert.match(changelog,/0\.0\.0\.3/);
  assert.match(readme,/0\.0\.0\.3/);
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

test('Service worker cache is refreshed for the 0.0.0.3 assets', async () => {
  const sw = await readFile(join(root,'sw.js'),'utf8');
  assert.match(sw,/open-arcade-shell-v5/);
  assert.ok(sw.includes('./games/metro-architect/game.js'));
  assert.ok(sw.includes('./assets/launcher.js'));
});

test('Chronology contains 60 unique historical events across six rounds', async () => {
  const source = await readFile(join(root,'games','chronology','game.js'),'utf8');
  const eventYears = [...source.matchAll(/\{y:(\d+),t:/g)].map(match=>Number(match[1]));
  assert.equal(eventYears.length,60);
  assert.equal(new Set(eventYears).size,60);
  assert.match(source,/const TOTAL = 6, PER_ROUND = 4/);
  for (const category of ['India','World','Science','Technology','Sport','Civilisation']) {
    assert.ok(source.includes("g:'"+category+"'"), "Chronology missing "+category+" content");
  }
});

test('The Archive contains six distinct case files and a versioned campaign record', async () => {
  const source = await readFile(join(root,'games','the-archive','game.js'),'utf8');
  const cases = [...source.matchAll(/\{id:'(\d+)',title:/g)].map(match=>match[1]);
  assert.equal(cases.length,6);
  assert.equal(new Set(cases).size,6);
  for (const title of ['The Observatory Register','The Double Dispatch','The Floodgate Plan']) {
    assert.ok(source.includes(title), "Missing new case: "+title);
  }
  assert.match(source,/campaignRecordedFor/);
  assert.match(source,/CASES\.length/);
  assert.match(source,/CASES\.length\*300/);
  assert.match(source,/files:CASES\.length/);
});

test('Metro Architect has eight city projects including the three new campaign locations', async () => {
  const source = await readFile(join(root,'games','metro-architect','game.js'),'utf8');
  const projects = [...source.matchAll(/\{name:'([^']+)',city:/g)].map(match=>match[1]);
  assert.equal(projects.length,8);
  for (const name of ['The University Loop','Riverline Renewal','The Airport Connector']) {
    assert.ok(projects.includes(name), "Missing city project: "+name);
  }
  assert.match(source,/campaignVersion:2/);
  assert.match(source,/PROJECTS\.length/);
});

test('Empire Ledger has 24 events, 11 actions and a safe event-deck migration', async () => {
  const source = await readFile(join(root,'games','empire-ledger','game.js'),'utf8');
  const events = (source.match(/\{name:'[^']+'/g) || []).length;
  const actions = (source.match(/\{id:'[^']+'/g) || []).length;
  assert.equal(events,24);
  assert.equal(actions,11);
  for (const policy of ['irrigation','granaries','scholarship']) {
    assert.ok(source.includes(policy), "Missing policy system: "+policy);
  }
  assert.match(source,/eventVersion/);
  assert.match(source,/s\.eventDeck\.push\(\.\.\.shuffle\(added\)\)/);
  assert.match(source,/const event=EVENTS\[eventId\];event\.apply\(s\)/);
});

test('0.0.0.3 release notes and changelog describe the expanded Founding Five', async () => {
  const home = await readFile(join(root,'index.html'),'utf8');
  const core = await readFile(join(root,'shared','core.js'),'utf8');
  const changelog = await readFile(join(root,'CHANGELOG.md'),'utf8');
  const readme = await readFile(join(root,'README.md'),'utf8');
  assert.match(core,/ARCADE_VERSION = '0\.0\.0\.3'/);
  assert.match(core,/RELEASE_NAME = 'More to Play'/);
  assert.match(home,/CONTENT EXPANSION/);
  assert.match(home,/60 historical events/);
  assert.match(home,/74 clues/);
  assert.match(changelog,/0\.0\.0\.2/);
  assert.match(changelog,/0\.0\.0\.3/);
  assert.match(readme,/0\.0\.0\.3/);
});

test('All eight Metro Architect projects have a feasible connected plan within budget', async () => {
  const source = await readFile(join(root,'games','metro-architect','game.js'),'utf8');
  const start = source.indexOf('const PROJECTS=[');
  const end = source.indexOf('\n];',start);
  assert.ok(start >= 0 && end > start);
  const projects = new Function(source.slice(start,end+3)+';return PROJECTS;')();
  const combinations = (items,size,from=0,picked=[],out=[]) => {
    if(picked.length===size){out.push([...picked]);return out;}
    for(let i=from;i<items.length;i++) combinations(items,size,i+1,[...picked,items[i]],out);
    return out;
  };
  const treeCost = stations => {
    const connected = new Set([0]);
    let cost = 0;
    while(connected.size<stations.length){
      let cheapest = Infinity, next = -1;
      for(const from of connected){
        for(let to=0;to<stations.length;to++){
          if(connected.has(to)) continue;
          const a=stations[from],b=stations[to];
          const distance=Math.hypot(a[2]-b[2],a[3]-b[3]);
          const price=Math.ceil(distance/80)*8;
          if(price<cheapest){cheapest=price;next=to;}
        }
      }
      if(next<0) return Infinity;
      connected.add(next);cost+=cheapest;
    }
    return cost;
  };
  for(const project of projects){
    const total=project.sites.reduce((sum,site)=>sum+site[4],0);
    const candidates=combinations(project.sites,project.minStations);
    const feasible=candidates.some(stations=>{
      const destinations=stations.filter(site=>!['RESIDENTIAL','INDUSTRY'].includes(site[5])).length;
      if(destinations<project.minDestinations||stations.length<project.minConnected) return false;
      const served=project.sites.filter(site=>stations.some(station=>Math.hypot(site[2]-station[2],site[3]-station[3])<=185)).reduce((sum,site)=>sum+site[4],0);
      const coverage=Math.round(served/total*100);
      if(coverage<project.target) return false;
      const cost=stations.length*18+treeCost(stations);
      return cost<=project.budget;
    });
    assert.ok(feasible,project.name+' has no affordable qualifying starter network');
  }
});
