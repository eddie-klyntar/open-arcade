import { setPage, esc, shuffle } from '../../shared/core.js';

const COLORS=['#d95d39','#477b9a','#5c8667'];
const STATION_COST=18;
const LINE_COST=16;
const MOVE_COST=10;
const ROUTE_RATE=8;

const PROJECTS=[
 {name:'The First Link',city:'OLD QUARTER',budget:250,target:42,minStations:4,minConnected:3,minDestinations:1,brief:'The historic quarter is growing. Give residents a reliable connection between the old town, the market and the civic district.',sites:[
  ['old','Old Town',150,142,7600,'HERITAGE'],['market','Market Square',360,106,6500,'COMMERCE'],['campus','University',690,132,7200,'EDUCATION'],['river','Riverside',176,416,4200,'WATERFRONT'],['civic','Civic Centre',454,315,9300,'CIVIC'],['hospital','General Hospital',715,345,6100,'HEALTH'],['arena','Stadium',755,498,5600,'SPORT'],['south','South Quarter',430,510,8100,'RESIDENTIAL'],['dock','East Docks',92,300,4600,'INDUSTRY']]},
 {name:'Cross-City',city:'MERIDIAN',budget:265,target:47,minStations:5,minConnected:4,minDestinations:2,brief:'A new city centre has emerged between the old residential belt and the university district. Build a network that gives more than one neighbourhood a reason to ride.',sites:[
  ['old','North Gate',145,125,6800,'RESIDENTIAL'],['market','Exchange',385,100,8400,'COMMERCE'],['campus','University Park',700,145,7800,'EDUCATION'],['river','West Quay',100,410,5900,'WATERFRONT'],['civic','Meridian Centre',440,310,10500,'CIVIC'],['hospital','Medical Quarter',740,365,6800,'HEALTH'],['arena','Exhibition Ground',750,505,7200,'SPORT'],['south','Southbank',405,515,9000,'RESIDENTIAL'],['dock','Freight Yards',170,285,5200,'INDUSTRY']]},
 {name:'The Green Corridor',city:'VERDANT',budget:275,target:49,minStations:5,minConnected:4,minDestinations:2,brief:'A growing green city wants a public transport spine that links its university, botanical gardens, civic centre and residential districts without isolating the waterfront.',sites:[
  ['old','North Village',170,120,6100,'RESIDENTIAL'],['market','Garden Market',405,95,5800,'COMMERCE'],['campus','University',710,150,9200,'EDUCATION'],['river','Botanical Gardens',130,415,7300,'PARK'],['civic','Town Hall',450,300,8100,'CIVIC'],['hospital','Health Campus',735,355,6300,'HEALTH'],['arena','Sports Park',750,500,5100,'SPORT'],['south','South Gardens',410,510,9800,'RESIDENTIAL'],['dock','Lakefront',170,285,4700,'WATERFRONT']]},
 {name:'Harbour Express',city:'PORT MERIDIAN',budget:295,target:52,minStations:6,minConnected:5,minDestinations:3,brief:'The harbour is booming. Workers, visitors and residents need a joined-up system from the port to the old town, business centre and airport-side district.',sites:[
  ['old','Old Harbour',125,145,8500,'WATERFRONT'],['market','Trade Exchange',375,105,9600,'COMMERCE'],['campus','Airport District',730,130,7600,'AIRPORT'],['river','Ferry Terminal',105,420,7100,'WATERFRONT'],['civic','Business Centre',455,305,11800,'CIVIC'],['hospital','Medical City',710,355,6500,'HEALTH'],['arena','Convention Park',755,505,8800,'SPORT'],['south','Docklands',420,515,10400,'RESIDENTIAL'],['dock','Container Port',180,285,5900,'INDUSTRY']]},
 {name:'The Grand Network',city:'NOVA CITY',budget:325,target:56,minStations:7,minConnected:6,minDestinations:4,brief:'Nova City is preparing for its next decade. Build an integrated network that links its major destinations and makes public transport a credible alternative to the car.',sites:[
  ['old','Museum Quarter',155,128,6700,'HERITAGE'],['market','Central Exchange',390,100,11200,'COMMERCE'],['campus','Tech University',710,135,9500,'EDUCATION'],['river','West Gardens',105,415,6800,'PARK'],['civic','Civic & Finance',450,305,13200,'CIVIC'],['hospital','University Hospital',735,360,8700,'HEALTH'],['arena','National Arena',755,505,9400,'SPORT'],['south','South Residences',410,515,12100,'RESIDENTIAL'],['dock','Innovation Harbour',165,285,7800,'INDUSTRY']]} ,
 {name:'The University Loop',city:'NORTH CAMPUS',budget:285,target:50,minStations:5,minConnected:4,minDestinations:3,brief:'A university district has expanded beyond its original campus. Connect student housing, research facilities, the teaching hospital and the civic centre without leaving the older neighbourhoods behind.',sites:[
  ['old','West Dormitories',130,132,7800,'RESIDENTIAL'],['market','Innovation Plaza',360,108,9200,'COMMERCE'],['campus','Science Campus',685,138,12000,'EDUCATION'],['river','Campus Gardens',150,418,4700,'PARK'],['civic','Student Union',435,305,8500,'CIVIC'],['hospital','Teaching Hospital',720,360,7000,'HEALTH'],['arena','Athletics Park',760,495,5600,'SPORT'],['south','South Residences',435,515,9900,'RESIDENTIAL'],['dock','Research Works',195,285,5000,'INDUSTRY']]},
 {name:'Riverline Renewal',city:'RIVERWARD',budget:315,target:54,minStations:6,minConnected:5,minDestinations:3,brief:'Riverward’s old waterfront is being renewed. Build a connected system that links the ferry landing, market, civic quarter and new residential districts while keeping the hospital accessible.',sites:[
  ['old','North Quays',145,125,7200,'WATERFRONT'],['market','Riverside Market',380,102,9800,'COMMERCE'],['campus','Technical College',705,145,7600,'EDUCATION'],['river','Ferry Landing',110,420,8200,'WATERFRONT'],['civic','Riverward Hall',445,300,11000,'CIVIC'],['hospital','District Hospital',735,355,8500,'HEALTH'],['arena','Festival Grounds',760,500,6300,'SPORT'],['south','New Riverside',420,515,11700,'RESIDENTIAL'],['dock','Old Shipyards',175,285,6900,'INDUSTRY']]},
 {name:'The Airport Connector',city:'SKYPORT',budget:350,target:58,minStations:7,minConnected:6,minDestinations:4,brief:'Skyport has outgrown its road network. Create a reliable airport connection that also serves the business district, exhibition grounds, hospital and established residential quarters.',sites:[
  ['old','Old Town',145,130,7600,'HERITAGE'],['market','Business Exchange',385,100,12500,'COMMERCE'],['campus','Airport Terminal',735,138,10800,'AIRPORT'],['river','Canal Gardens',105,420,5600,'PARK'],['civic','Convention Centre',450,300,11800,'CIVIC'],['hospital','Medical City',735,355,9300,'HEALTH'],['arena','Exhibition Ground',765,500,9800,'SPORT'],['south','South Housing',425,515,13100,'RESIDENTIAL'],['dock','Logistics Park',180,285,8600,'INDUSTRY']]}

];

const SITE_ICONS={HERITAGE:'◆',COMMERCE:'▦',EDUCATION:'✦',WATERFRONT:'≈',CIVIC:'✧',HEALTH:'+',SPORT:'▲',RESIDENTIAL:'⌂',INDUSTRY:'▥',PARK:'✳',AIRPORT:'✈'};
const DISTRICTS=PROJECTS[0].sites.map(site=>site[0]);
const siteById=(project,id)=>project.sites.find(site=>site[0]===id);
const distance=(a,b)=>Math.hypot(a[2]-b[2],a[3]-b[3]);

function freshNetwork(){
 return {stations:[],lines:[{id:'L1',name:'Red Line',color:COLORS[0],edges:[]}],activeLine:'L1',nextStation:1,nextLine:2,moveFees:0,simulation:null};
}
function lineById(network,id){return network.lines.find(line=>line.id===id);}
function connectedStationIds(network){
 const graph=new Map(network.stations.map(station=>[station.site,new Set()]));
 network.lines.forEach(line=>line.edges.forEach(([a,b])=>{
  if(graph.has(a)&&graph.has(b)){graph.get(a).add(b);graph.get(b).add(a);}
 }));
 const connected=new Set(),components=[];
 for(const start of graph.keys()){
  if(connected.has(start))continue;
  const stack=[start],component=[];connected.add(start);
  while(stack.length){const node=stack.pop();component.push(node);for(const next of graph.get(node)){if(!connected.has(next)){connected.add(next);stack.push(next);}}}
  components.push(component);
 }
 return {graph,components,connected};
}
function networkMetrics(project,network){
 const sites=project.sites;
 const built=new Set(network.stations.map(station=>station.site));
 const {graph,components}=connectedStationIds(network);
 const served=new Set();
 const connectedComponents=components.filter(component=>component.length>1);
 const connected=new Set(connectedComponents.flat());
 const catchment=(stationIds)=>{
  let population=0;
  sites.forEach(site=>{
   const covered=stationIds.some(id=>{const stationSite=siteById(project,id);return stationSite&&Math.hypot(site[2]-stationSite[2],site[3]-stationSite[3])<=185;});
   if(covered)population+=site[4];
  });
  return population;
 };
 const totalPopulation=sites.reduce((sum,site)=>sum+site[4],0);
 const connectedPopulation=catchment([...connected]);
 const servedPopulation=catchment([...built]);
 const coverage=Math.round(connectedPopulation/totalPopulation*100);
 const stationCoverage=Math.round(servedPopulation/totalPopulation*100);
 const destinations=network.stations.filter(station=>connected.has(station.site)&&!['RESIDENTIAL','INDUSTRY'].includes(siteById(project,station.site)?.[5])).length;
 const interchangeCount=network.stations.filter(station=>{
  const lineIds=network.lines.filter(line=>line.edges.some(edge=>edge.includes(station.site))).map(line=>line.id);
  return new Set(lineIds).size>1;
 }).length;
 const connections=network.lines.reduce((sum,line)=>sum+line.edges.length,0);
 const connectedStations=connected.size;
 const lineCount=network.lines.filter(line=>line.edges.length>0).length;
 const passengers=Math.round(connectedPopulation*.075);
 const monthlyRevenue=passengers*1.6;
 const score=Math.round(coverage*1.5+connectedStations*12+destinations*15+interchangeCount*18+lineCount*8);
 const passed=coverage>=project.target&&network.stations.length>=project.minStations&&connectedStations>=project.minConnected&&destinations>=project.minDestinations;
 return {totalPopulation,connectedPopulation,servedPopulation,coverage,stationCoverage,destinations,interchangeCount,connections,connectedStations,lineCount,passengers,monthlyRevenue,score,passed,components:components.map(c=>c.length)};
}

function routePath(a,b,offset=0){
 const dx=b[2]-a[2],dy=b[3]-a[3];
 const bend=Math.max(-48,Math.min(48,(dx+dy)*.06))+offset;
 const mx=(a[2]+b[2])/2,my=(a[3]+b[3])/2;
 return `M ${a[2]} ${a[3]} Q ${mx-bend} ${my+bend} ${b[2]} ${b[3]}`;
}

function cityMap(project,network,mode,selectedSite,firstConnection){
 const sites=project.sites;
 const stationIds=new Set(network.stations.map(station=>station.site));
 const streetPaths=[
  'M 0 220 C 190 185 280 245 450 210 S 720 170 900 215',
  'M 0 365 C 160 330 300 390 470 360 S 720 320 900 370',
  'M 240 0 C 205 150 260 250 235 390 S 210 520 230 600',
  'M 545 0 C 500 145 560 250 535 385 S 510 500 540 600',
  'M 0 80 C 180 65 270 105 410 80 S 690 45 900 85',
  'M 0 510 C 190 475 310 545 485 500 S 700 470 900 525'
 ];
 const blocks=[
  [34,35,102,92],[250,25,95,72],[435,22,82,72],[755,28,105,88],
  [32,255,90,73],[275,235,96,83],[615,235,82,78],[790,245,80,65],
  [285,410,96,63],[560,405,102,62],[760,400,80,67],[30,485,80,48]
 ];
 const parks=[[355,190,92,58],[660,445,82,56],[410,545,80,36]];
 const blockSvg=blocks.map(([x,y,w,h],i)=>`<g class="city-block"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><path d="M${x+12} ${y+18}h${w-24} M${x+12} ${y+h-18}h${w-24}"/><rect class="building" x="${x+13+(i%3)*3}" y="${y+25}" width="${w-26}" height="${Math.max(12,h-45)}" rx="3"/></g>`).join('');
 const parkSvg=parks.map(([x,y,w,h])=>`<g class="city-park"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><path d="M${x+12} ${y+h*.55}Q${x+w*.45} ${y+h*.25} ${x+w-12} ${y+h*.55}"/><circle cx="${x+w*.25}" cy="${y+h*.3}" r="5"/><circle cx="${x+w*.7}" cy="${y+h*.72}" r="4"/></g>`).join('');
 const routes=network.lines.flatMap((line,index)=>line.edges.map(edge=>{
  const a=siteById(project,edge[0]),b=siteById(project,edge[1]);
  if(!a||!b)return '';
  const token=`${line.id}|${edge[0]}|${edge[1]}`;
  const d=routePath(a,b,(index-1)*11);
  return `<g class="route-segment"><path class="route-hit-area" d="${d}" data-route="${token}" role="button" tabindex="${mode==='remove'?0:-1}" aria-label="Remove ${esc(line.name)} connection between ${esc(a[1])} and ${esc(b[1])}"/><path class="built-route" d="${d}" stroke="${line.color}" style="--line-color:${line.color}"/></g>`;
 })).join('');
 const connections=network.lines.flatMap(line=>line.edges.map(edge=>{
  const a=siteById(project,edge[0]),b=siteById(project,edge[1]);
  if(!a||!b)return '';
  return `<path class="route-casing" d="${routePath(a,b)}"/>`;
 })).join('');
 const stations=sites.map(site=>{
  const built=stationIds.has(site[0]),selected=selectedSite===site[0],isFirst=firstConnection===site[0];
  const icon=SITE_ICONS[site[5]]||'•';
  const label=esc(site[1]);
  return `<g class="district-site ${built?'is-built':'is-open'} ${selected?'is-selected':''} ${isFirst?'is-first':''}" data-site="${site[0]}" role="button" tabindex="0" aria-label="${built?'Station at ':'Build station at '}${label}, population ${site[4]}">
    <circle class="site-hit" cx="${site[2]}" cy="${site[3]}" r="28"/>
    <circle class="site-halo" cx="${site[2]}" cy="${site[3]}" r="19"/>
    <circle class="site-core" cx="${site[2]}" cy="${site[3]}" r="12"/>
    <text class="site-symbol" x="${site[2]}" y="${site[3]+4}">${built?'●':icon}</text>
    <text class="site-label" x="${site[2]}" y="${site[3]+34}" text-anchor="middle">${label}</text>
    <text class="site-population" x="${site[2]}" y="${site[3]+46}" text-anchor="middle">${built?'STATION':'POP '+(site[4]/1000).toFixed(1)+'K'}</text>
  </g>`;
 }).join('');
 const selectedLine=lineById(network,network.activeLine);
 const compass='<g class="city-compass" transform="translate(842 82)"><circle r="19"/><path d="M0 -12L5 5L0 2L-5 5Z"/><text x="0" y="-25">N</text></g>';
 return `<svg class="metro-city-map mode-${mode}" viewBox="0 0 900 600" role="group" aria-label="Interactive city plan showing districts, potential stations and railway connections">
  <defs>
   <pattern id="metro-map-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="#c6c8bc"/></pattern>
   <filter id="metro-track-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#273b3b" flood-opacity=".18"/></filter>
  </defs>
  <rect width="900" height="600" fill="#e9e7dc"/><rect width="900" height="600" fill="url(#metro-map-grid)" opacity=".55"/>
  <path class="city-river" d="M-25 458 C120 405 165 475 285 430 S490 410 565 455 S760 520 925 460"/>
  <g class="city-streets">${streetPaths.map(d=>`<path d="${d}"/>`).join('')}</g>
  <g class="city-blocks">${blockSvg}${parkSvg}</g>
  <g class="route-layer">${connections}${routes}</g>
  <g class="district-layer">${stations}</g>${compass}
  <text class="city-plan-label" x="22" y="24">URBAN DEVELOPMENT PLAN / ${esc(project.city)}</text>
  <text class="city-plan-label" x="22" y="580">DISTRICT POPULATION / SCHEMATIC DEVELOPMENT MAP</text>
  <text class="city-plan-label" x="878" y="580" text-anchor="end">ACTIVE / ${esc(selectedLine?.name||'NO LINE')}</text>
 </svg>`;
}

setPage({
 slug:'metro-architect',
 title:'Metro Architect',
 eyebrow:'OPEN ARCADE ORIGINAL  /  04',
 subtitle:'Design the network. Connect the districts. Keep the city moving.',
 mount(api){
  const stage=api.stage;
  const raw=api.getSave({});
  const migrated=raw.version===2;
  let level=migrated?Math.min(Math.max(0,Number(raw.level)||0),PROJECTS.length-1):0;
  let solved=migrated&&Array.isArray(raw.solved)?raw.solved:[];
  let score=migrated?Number(raw.score)||0:0;
  let campaignRecorded=migrated&&raw.campaignVersion===2&&Boolean(raw.campaignRecorded);
  let projects=migrated&&raw.projects&&typeof raw.projects==='object'?raw.projects:{};
  let mode='station',message='Choose a district to build your first station.',selectedSite=null,firstConnection=null,moveFrom=null,undoStack=[];
  let network=loadProject(level);
  function freshProject(){return freshNetwork();}
  function loadProject(index){
   const key='project-'+index;
   const source=projects[key];
   if(!source)return freshProject();
   const copy=JSON.parse(JSON.stringify(source));
   copy.stations=Array.isArray(copy.stations)?copy.stations:[];
   copy.lines=Array.isArray(copy.lines)&&copy.lines.length?copy.lines:[{id:'L1',name:'Red Line',color:COLORS[0],edges:[]}];
   const stationSequence=copy.stations.map(item=>Number(String(item.id||'').replace(/^S/,''))||0);
   const lineSequence=copy.lines.map(item=>Number(String(item.id||'').replace(/^L/,''))||0);
   copy.nextStation=Math.max(Number(copy.nextStation)||1,...stationSequence.map(value=>value+1));
   copy.nextLine=Math.max(Number(copy.nextLine)||1,...lineSequence.map(value=>value+1));
   copy.moveFees=Math.max(0,Number(copy.moveFees)||0);
   if(!copy.lines.some(line=>line.id===copy.activeLine))copy.activeLine=copy.lines[0].id;
   return copy;
  }
  function persist(){
   projects['project-'+level]=network;
   api.setSave({version:2,campaignVersion:2,level,solved,score,campaignRecorded,projects});
  }
  function checkpoint(){
   undoStack.push(JSON.stringify(network));
   if(undoStack.length>24)undoStack.shift();
  }
  function switchMode(next){
   mode=next;firstConnection=null;moveFrom=null;selectedSite=null;
   const hints={
    station:'BUILD: choose an open district to place a station.',
    connect:'CONNECT: choose two built stations to join them on the active line.',
    move:'MOVE: choose a station, then choose an unoccupied district as its new location.',
    remove:'REMOVE: select a station, a railway segment or an extra line to remove it.',
    inspect:'INSPECT: select any district to review its population and current service.'
   };
   message=hints[next]||hints.station;
   render();
  }
  function render(){
   const project=PROJECTS[level],metrics=networkMetrics(project,network);
   const active=lineById(network,network.activeLine)||network.lines[0];
   const available=project.budget-networkCost();
   const selectedDistrict=selectedSite?siteById(project,selectedSite):null;
   const selectedStation=selectedDistrict?network.stations.find(item=>item.site===selectedSite):null;
   const selectedLines=selectedStation?network.lines.filter(line=>line.edges.some(edge=>edge.includes(selectedSite))):[];
   stage.innerHTML=`
    <div class="metro-layout">
     <section class="metro-builder">
      <div class="metro-project-head">
       <div><div class="eyebrow">CITY DEVELOPMENT / PROJECT 0${level+1}</div><h2>${esc(project.name)}</h2><p>${esc(project.brief)}</p></div>
       <div class="metro-project-index"><b>0${level+1}</b><span>OF ${String(PROJECTS.length).padStart(2,'0')}</span></div>
      </div>
      <div class="metro-map-toolbar">
       <div class="metro-mode-tabs" role="group" aria-label="City construction tools">
        <button data-mode="station" aria-pressed="${mode==='station'}" class="${mode==='station'?'active':''}" title="Build stations">＋ BUILD</button>
        <button data-mode="connect" aria-pressed="${mode==='connect'}" class="${mode==='connect'?'active':''}" title="Connect two stations">↗ CONNECT</button>
        <button data-mode="move" aria-pressed="${mode==='move'}" class="${mode==='move'?'active':''}" title="Relocate a station">⇄ MOVE</button>
        <button data-mode="remove" aria-pressed="${mode==='remove'}" class="${mode==='remove'?'active':''}" title="Remove stations and track">− REMOVE</button>
        <button data-mode="inspect" aria-pressed="${mode==='inspect'}" class="${mode==='inspect'?'active':''}" title="Inspect a district">ⓘ INSPECT</button>
       </div>
       <span class="metro-map-live"><i></i> CITY PLAN LIVE</span>
      </div>
      <div class="metro-map-shell">
       <div class="metro-map-topline"><span>${esc(project.city)} / DISTRICT PLAN</span><span>${network.stations.length} STATIONS · ${network.lines.reduce((sum,line)=>sum+line.edges.length,0)} CONNECTIONS</span></div>
       ${cityMap(project,network,mode,selectedSite,firstConnection)}
       <div class="metro-map-legend"><span><i class="legend-open"></i> AVAILABLE SITE</span><span><i class="legend-built"></i> BUILT STATION</span><span><i class="legend-track"></i> RAILWAY TRACK</span></div>
      </div>
      <div class="metro-builder-message"><i></i><span>${esc(message)}</span></div>
      <div class="metro-line-management">
       <div class="metro-line-heading"><span class="eyebrow">YOUR RAILWAY LINES</span><button id="new-line" ${network.lines.length>=3||available<LINE_COST?'disabled':''}>＋ NEW LINE · ${LINE_COST}</button></div>
       <div class="metro-line-list">
        ${network.lines.map(line=>`<div class="metro-line-item"><button data-line="${line.id}" class="metro-line-chip ${line.id===network.activeLine?'active':''}" aria-pressed="${line.id===network.activeLine}"><i style="--line-color:${line.color}"></i><span>${esc(line.name)}</span><small>${line.edges.length} LINKS</small></button><button class="metro-line-remove" data-remove-line="${line.id}" title="Remove ${esc(line.name)}" aria-label="Remove ${esc(line.name)}" ${network.lines.length<=1?'disabled':''}>×</button></div>`).join('')}
       </div>
      </div>
      <div class="metro-builder-actions">
       <button class="button secondary" id="undo-action" ${undoStack.length?'':'disabled'}>UNDO BUILD</button>
       <button class="button secondary" id="reset-project">RESET CITY</button>
       <button class="button" id="run-simulation" ${network.stations.length<2||network.lines.every(line=>!line.edges.length)?'disabled':''}>RUN NETWORK SIMULATION ↗</button>
      </div>
     </section>
     <aside class="metro-control-panel">
      <div class="eyebrow">CITY NETWORK / BRIEFING</div>
      <h3>${esc(project.city)}</h3>
      <p class="metro-brief">${esc(project.brief)}</p>
      <div class="metro-budget-card"><small>CONSTRUCTION BUDGET</small><b>${available.toLocaleString('en-IN')}</b><span>OF ${project.budget.toLocaleString('en-IN')} CREDITS REMAINING</span><div class="budget-bar"><i style="width:${Math.max(0,available/project.budget*100)}%"></i></div></div>
      <div class="metro-cost-list"><span>STATION <b>${STATION_COST}</b></span><span>NEW LINE <b>${LINE_COST}</b></span><span>MOVE <b>${MOVE_COST}</b></span><span>TRACK <b>8 / 80 MAP UNITS</b></span></div>
      <div class="metro-live-stats"><div><small>STATIONS</small><b>${network.stations.length}</b></div><div><small>LINES</small><b>${network.lines.filter(line=>line.edges.length).length}</b></div><div><small>LINKS</small><b>${metrics.connections}</b></div><div><small>INTERCHANGES</small><b>${metrics.interchangeCount}</b></div></div>
      ${selectedDistrict?`<section class="metro-selected-card"><div class="eyebrow">DISTRICT INSPECTION</div><h4>${esc(selectedDistrict[1])}</h4><div class="metro-selected-meta"><span>${selectedDistrict[4].toLocaleString('en-IN')} residents</span><span>${esc(selectedDistrict[5].toLowerCase())}</span></div><p>${selectedStation?'Station operational':'No station constructed here.'}${selectedStation&&selectedLines.length?` Served by ${selectedLines.map(line=>esc(line.name)).join(', ')}.`:''}</p>${selectedStation?`<div class="metro-selected-actions"><button id="move-selected">MOVE STATION · ${MOVE_COST}</button><button id="remove-selected">REMOVE STATION</button></div>`:''}</section>`:''}
      <div class="eyebrow metro-side-label">PROJECT OBJECTIVES</div>
      <div class="metro-objectives">
       <div class="${network.stations.length>=project.minStations?'complete':''}"><i>${network.stations.length>=project.minStations?'✓':'01'}</i><span>Build at least ${project.minStations} stations</span></div>
       <div class="${metrics.connectedStations>=project.minConnected?'complete':''}"><i>${metrics.connectedStations>=project.minConnected?'✓':'02'}</i><span>Connect at least ${project.minConnected} stations</span></div>
       <div class="${metrics.destinations>=project.minDestinations?'complete':''}"><i>${metrics.destinations>=project.minDestinations?'✓':'03'}</i><span>Serve ${project.minDestinations} key destinations</span></div>
       <div class="${metrics.coverage>=project.target?'complete':''}"><i>${metrics.coverage>=project.target?'✓':'04'}</i><span>Reach ${project.target}% population coverage</span></div>
      </div>
      <div class="eyebrow metro-side-label">CAMPAIGN PROJECTS</div>
      <div class="metro-campaign-list">
       ${PROJECTS.map((item,i)=>`<button data-project="${i}" class="${i===level?'active':''} ${solved.includes(i)?'solved':''}"><span>0${i+1}</span><b>${esc(item.name)}</b><i>${solved.includes(i)?'✓':i===level?'NOW':'↗'}</i></button>`).join('')}
      </div>
      <div class="metro-control-note">Build stations, connect them with lines, then run the network to measure real passenger coverage.</div>
     </aside>
    </div>`;
   bind();
  }
  function networkCost(){
   const project=PROJECTS[level];
   const stationCost=network.stations.length*STATION_COST;
   const lineCost=Math.max(0,network.lines.length-1)*LINE_COST;
   const trackCost=network.lines.reduce((sum,line)=>sum+line.edges.reduce((edgeSum,edge)=>{
    const a=siteById(project,edge[0]),b=siteById(project,edge[1]);
    return edgeSum+(a&&b?Math.ceil(distance(a,b)/80)*ROUTE_RATE:0);
   },0),0);
   return stationCost+lineCost+trackCost+(Math.max(0,Number(network.moveFees)||0)*MOVE_COST);
  }
  function bind(){
   stage.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>switchMode(button.dataset.mode)));
   stage.querySelectorAll('[data-line]').forEach(button=>button.addEventListener('click',()=>{
    network.activeLine=button.dataset.line;firstConnection=null;message=`Active line changed to ${lineById(network,network.activeLine)?.name||'selected line'}.`;persist();render();
   }));
   stage.querySelectorAll('[data-remove-line]').forEach(button=>button.addEventListener('click',()=>removeLine(button.dataset.removeLine)));
   stage.querySelectorAll('[data-route]').forEach(route=>{
    route.addEventListener('click',()=>removeRoute(route.dataset.route));
    route.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();removeRoute(route.dataset.route);}});
   });
   stage.querySelectorAll('[data-site]').forEach(node=>{
    node.addEventListener('click',()=>handleSite(node.dataset.site));
    node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();handleSite(node.dataset.site);}});
   });
   stage.querySelector('#new-line').addEventListener('click',createLine);
   stage.querySelector('#undo-action').addEventListener('click',undo);
   stage.querySelector('#reset-project').addEventListener('click',resetProject);
   stage.querySelector('#run-simulation').addEventListener('click',runSimulation);
   stage.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>changeProject(Number(button.dataset.project))));
   stage.querySelector('#move-selected')?.addEventListener('click',startMoveSelected);
   stage.querySelector('#remove-selected')?.addEventListener('click',()=>removeStation(selectedSite));
  }
  function handleSite(id){
   const project=PROJECTS[level],site=siteById(project,id);
   if(!site)return;
   const station=network.stations.find(item=>item.site===id);
   if(mode==='station'){
    if(station){selectedSite=id;message=`${site[1]} already has a station. Inspect it, move it or connect it to a line.`;render();return;}
    if(networkCost()+STATION_COST>project.budget){message='Budget exhausted. Remove or relocate infrastructure before building again.';render();return;}
    checkpoint();network.stations.push({id:`S${network.nextStation++}`,site:id});
    selectedSite=id;message=`${site[1]} station commissioned. It is ready to join a line.`;
   }else if(mode==='connect'){
    if(!station){message='Build a station at this district before connecting it.';render();return;}
    if(!firstConnection){firstConnection=id;selectedSite=id;message=`Origin selected: ${site[1]}. Now choose a second station on ${lineById(network,network.activeLine)?.name||'the active line'}.`;}
    else{
     if(firstConnection===id){firstConnection=null;message='Connection cancelled. Select a different station as the origin.';render();return;}
     const line=lineById(network,network.activeLine);
     if(!line){message='Select a railway line first.';render();return;}
     const exists=line.edges.some(edge=>(edge[0]===firstConnection&&edge[1]===id)||(edge[1]===firstConnection&&edge[0]===id));
     if(exists){firstConnection=id;selectedSite=id;message='Those two stations are already connected on this line. Choose another destination.';render();return;}
     const a=siteById(project,firstConnection),b=site;
     const cost=Math.ceil(distance(a,b)/80)*ROUTE_RATE;
     if(networkCost()+cost>project.budget){message=`Not enough budget for this link (${cost} credits). Choose a closer station or revise the network.`;firstConnection=null;render();return;}
     checkpoint();line.edges.push([firstConnection,id]);
     message=`${a[1]} ↔ ${b[1]} connected on the ${line.name}. Track cost: ${cost} credits.`;
     firstConnection=null;selectedSite=id;
    }
   }else if(mode==='move'){
    if(!moveFrom){
     if(!station){message='Choose an existing station to begin relocating it.';render();return;}
     moveFrom=id;selectedSite=id;message=`${site[1]} selected. Now choose an unoccupied district for the new station location.`;
    }else if(id===moveFrom){
     moveFrom=null;selectedSite=id;message='Station relocation cancelled.'; 
    }else if(station){
     selectedSite=id;message='That district already has a station. Choose an unoccupied destination.';
    }else if(networkCost()+MOVE_COST>project.budget){
     moveFrom=null;message='Not enough credits to relocate this station.'; 
    }else{
     const origin=siteById(project,moveFrom);
     const previousId=moveFrom;
     checkpoint();
     const moving=network.stations.find(item=>item.site===previousId);
     if(moving)moving.site=id;
     network.lines.forEach(line=>line.edges=line.edges.map(edge=>edge.map(siteId=>siteId===previousId?id:siteId)));
     network.moveFees=(Number(network.moveFees)||0)+1;
     if(networkCost()>project.budget){
      network=JSON.parse(undoStack.pop());
      selectedSite=previousId;moveFrom=previousId;
      message='That relocation would exceed the remaining construction budget. Choose another district.';
      render();return;
     }
     message=`${origin[1]} station relocated to ${site[1]}. Existing line connections were preserved; relocation fee: ${MOVE_COST} credits.`;
     selectedSite=id;moveFrom=null;
    }
   }else if(mode==='remove'){
    if(station){removeStation(id);return;}
    selectedSite=id;message='No station at this district. Switch to a route segment or built station to remove infrastructure.';render();return;
   }else{
    selectedSite=id;
    const servedBy=station?network.lines.filter(line=>line.edges.some(edge=>edge.includes(id))).map(line=>line.name):[];
    message=`${site[1]} · ${site[4].toLocaleString('en-IN')} residents · ${site[5].toLowerCase()} district. ${station?servedBy.length?`Station active on ${servedBy.join(', ')}.`:'Station built but not connected.':'No station has been built here yet.'}`;
   }
   persist();render();
  }
  function startMoveSelected(){
   if(!selectedSite||!network.stations.some(item=>item.site===selectedSite))return;
   mode='move';moveFrom=selectedSite;firstConnection=null;
   message=`${siteById(PROJECTS[level],selectedSite)[1]} selected. Choose an unoccupied district as the new location.`;
   render();
  }
  function removeStation(id){
   const station=network.stations.find(item=>item.site===id);
   if(!station)return;
   const site=siteById(PROJECTS[level],id);
   checkpoint();
   network.stations=network.stations.filter(item=>item.site!==id);
   network.lines.forEach(line=>line.edges=line.edges.filter(edge=>!edge.includes(id)));
   if(firstConnection===id)firstConnection=null;
   if(moveFrom===id)moveFrom=null;
   selectedSite=null;
   message=`${site?.[1]||'Station'} removed. All track segments connected to it were removed too.`;
   persist();render();
  }
  function removeRoute(token){
   if(mode!=='remove')return;
   const [lineId,a,b]=token.split('|');
   const line=lineById(network,lineId);
   if(!line)return;
   const edgeIndex=line.edges.findIndex(edge=>(edge[0]===a&&edge[1]===b)||(edge[0]===b&&edge[1]===a));
   if(edgeIndex<0)return;
   checkpoint();line.edges.splice(edgeIndex,1);
   message=`${line.name} connection removed. Run the simulation again to review the revised network.`;
   firstConnection=null;persist();render();
  }
  function removeLine(id){
   if(network.lines.length<=1){message='Keep at least one railway line in the city plan.';render();return;}
   const line=lineById(network,id);
   if(!line)return;
   checkpoint();
   network.lines=network.lines.filter(item=>item.id!==id);
   if(network.activeLine===id)network.activeLine=network.lines[0].id;
   message=`${line.name} removed with its ${line.edges.length} track connections.`;
   firstConnection=null;persist();render();
  }
  function createLine(){
   if(network.lines.length>=3)return;
   const project=PROJECTS[level];
   if(networkCost()+LINE_COST>project.budget){message='Not enough construction credits to open another line.';render();return;}
   checkpoint();
   const palette=[{name:'Red Line',color:COLORS[0]},{name:'Blue Line',color:COLORS[1]},{name:'Green Line',color:COLORS[2]}];
   const availableLine=palette.find(option=>!network.lines.some(line=>line.name===option.name));
   if(!availableLine){message='All three line colours are already in use.';render();return;}
   network.nextLine=Math.max(Number(network.nextLine)||1,...network.lines.map(line=>Number(String(line.id).replace(/^L/,''))+1));
   const id=`L${network.nextLine++}`;
   network.lines.push({id,name:availableLine.name,color:availableLine.color,edges:[]});
   network.activeLine=id;message=`${availableLine.name} opened. Select two stations to begin this route.`;
   persist();render();
  }
  function undo(){
   const previous=undoStack.pop();
   if(!previous)return;
   network=JSON.parse(previous);firstConnection=null;message='Last construction action undone.';persist();render();
  }
  function resetProject(){
   if(!confirm('Reset this city plan? All stations and track built in this project will be removed.'))return;
   network=freshProject();undoStack=[];firstConnection=null;moveFrom=null;selectedSite=null;mode='station';message='City plan reset. Choose a district to begin building.';persist();render();
  }
  function runSimulation(){
   const project=PROJECTS[level],metrics=networkMetrics(project,network);
   network.simulation=metrics;
   const passed=metrics.passed;
   if(passed&&!solved.includes(level)){solved.push(level);score+=metrics.score;}
   if(solved.length===PROJECTS.length&&!campaignRecorded){api.record(score,{projects:PROJECTS.length,game:'network-builder'});campaignRecorded=true;}
   persist();
   stage.innerHTML=`
    <section class="metro-results">
     <div class="eyebrow">NETWORK SIMULATION / ${esc(project.city)}</div>
     <div class="metro-results-head"><div><h2>${passed?'THE CITY IS MOVING.':'NETWORK NEEDS WORK.'}</h2><p>${passed?'Your transport plan meets the city brief. Excellent urban planning.':'The simulation found gaps in your network. Return to planning and strengthen the connections.'}</p></div><span class="metro-grade ${passed?'pass':'review'}">${passed?'APPROVED':'REVISE'}</span></div>
     <div class="metro-results-grid">
      <div class="result-metric featured"><small>POPULATION CONNECTED</small><b>${metrics.coverage}%</b><span>${metrics.connectedPopulation.toLocaleString('en-IN')} residents in station catchments</span></div>
      <div class="result-metric"><small>EST. DAILY PASSENGERS</small><b>${metrics.passengers.toLocaleString('en-IN')}</b><span>Projected network usage</span></div>
      <div class="result-metric"><small>MONTHLY FARE REVENUE</small><b>${Math.round(metrics.monthlyRevenue).toLocaleString('en-IN')}</b><span>Illustrative city forecast</span></div>
      <div class="result-metric"><small>CONNECTED STATIONS</small><b>${metrics.connectedStations}</b><span>Across ${metrics.lineCount} active lines</span></div>
      <div class="result-metric"><small>INTERCHANGES</small><b>${metrics.interchangeCount}</b><span>Stations served by multiple lines</span></div>
      <div class="result-metric"><small>DESTINATIONS SERVED</small><b>${metrics.destinations}</b><span>Key places on the network</span></div>
     </div>
     <div class="metro-results-brief"><div class="eyebrow">PLANNING REVIEW</div><p>${passed?'Your network meets the minimum requirements for this city. The next project introduces a larger and more demanding transport brief.':'The city needs at least '+project.minStations+' stations, '+project.minConnected+' connected stations, '+project.minDestinations+' key destinations and '+project.target+'% population coverage. You can revise your plan without losing your current build.'}</p></div>
     <div class="button-row"><button class="button" id="back-to-plan">RETURN TO CITY PLAN</button><button class="button secondary" id="next-project" ${!passed||level===PROJECTS.length-1?'disabled':''}>${level===PROJECTS.length-1?'CAMPAIGN COMPLETE':'NEXT CITY PROJECT ↗'}</button><button class="button secondary" id="share-network">SHARE NETWORK ↗</button></div>
    </section>`;
   stage.querySelector('#back-to-plan').addEventListener('click',()=>{network.simulation=null;mode='station';message='Revise your network or run the simulation again.';persist();render();});
   stage.querySelector('#next-project').addEventListener('click',()=>{if(!passed||level===PROJECTS.length-1)return;level++;network=loadProject(level);undoStack=[];firstConnection=null;moveFrom=null;selectedSite=null;mode='station';message='New city project. Start planning your network.';persist();render();});
   stage.querySelector('#share-network').addEventListener('click',()=>api.share({points:metrics.score,unit:'NETWORK POINTS',detail:`${metrics.coverage}% population coverage · ${metrics.connectedStations} connected stations`}));
  }
  function changeProject(index){
   if(index<0||index>=PROJECTS.length)return;
   level=index;network=loadProject(level);undoStack=[];firstConnection=null;moveFrom=null;selectedSite=null;mode='station';message=`Project loaded: ${PROJECTS[level].name}. Continue building your network.`;persist();render();
  }
  render();
 }
});
