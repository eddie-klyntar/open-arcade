import { setPage, esc } from '../../shared/core.js';

const LEVELS=[
 {name:'The First Link',size:6,budget:11,start:[0,0],stops:[{p:[0,3],n:'Old Town'}],goal:[5,5],blocks:[[1,1],[1,2],[2,2],[3,2],[4,4]],brief:'A small district needs a simple connection. Reach Old Town before terminating at Central.'},
 {name:'Cross-City',size:7,budget:15,start:[6,0],stops:[{p:[3,0],n:'Market'},{p:[1,3],n:'Museum'}],goal:[0,6],blocks:[[5,1],[4,1],[4,2],[3,2],[2,2],[2,4],[3,4],[4,4],[5,4],[5,5]],brief:'A longer line must serve both Market and Museum. Plan a route that threads between the blocked blocks.'},
 {name:'The Green Corridor',size:7,budget:17,start:[3,0],stops:[{p:[3,3],n:'Botanical'},{p:[0,3],n:'University'}],goal:[6,6],blocks:[[2,1],[4,1],[2,2],[4,2],[2,4],[2,5],[3,5],[4,5]],brief:'Two important stations sit on a corridor divided by construction. Go around the works without wasting track.'},
 {name:'Harbour Express',size:8,budget:18,start:[7,0],stops:[{p:[5,3],n:'Harbour'},{p:[2,4],n:'Exchange'}],goal:[0,7],blocks:[[6,1],[6,2],[4,1],[4,2],[4,4],[4,5],[3,5],[3,6],[1,6]],brief:'Connect the waterfront to the northern terminal through Harbour and Exchange. Track is limited.'},
 {name:'The Grand Loop',size:8,budget:19,start:[0,0],stops:[{p:[0,4],n:'Civic Centre'},{p:[4,4],n:'South Gate'}],goal:[7,7],blocks:[[1,1],[1,2],[2,2],[3,2],[3,3],[3,5],[5,4],[5,5],[6,5]],brief:'The final line must serve the civic district and South Gate before reaching the terminal.'}
];
const key=p=>`${p[0]},${p[1]}`;
const GRID_W=900, GRID_H=650, STEP_X=96, STEP_Y=72;

function coordinates(point, size){
  const x0=(GRID_W-(size-1)*STEP_X)/2;
  const y0=(GRID_H-(size-1)*STEP_Y)/2+22;
  return {x:x0+point[1]*STEP_X,y:y0+point[0]*STEP_Y};
}

function metroMapSvg(levelIndex, level, path){
  const n=level.size;
  const blocked=new Set(level.blocks.map(key));
  const visited=new Set(path.map(key));
  const last=path[path.length-1];
  const lastKey=key(last);
  const x0=(GRID_W-(n-1)*STEP_X)/2;
  const y0=(GRID_H-(n-1)*STEP_Y)/2+22;
  const xLast=x0+(n-1)*STEP_X;
  const yLast=y0+(n-1)*STEP_Y;
  const stopByKey=new Map(level.stops.map(stop=>[key(stop.p),stop.n]));
  const parcels=[];

  for(let r=0;r<n-1;r++){
    for(let c=0;c<n-1;c++){
      const x=x0+c*STEP_X+13;
      const y=y0+r*STEP_Y+10;
      const w=STEP_X-26;
      const h=STEP_Y-20;
      const park=(r*3+c+levelIndex)%7===0;
      if(park){
        parcels.push(`<g class="city-parcel park-parcel"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><path d="M${x+12} ${y+h*.55} Q${x+w*.48} ${y+h*.28} ${x+w-12} ${y+h*.58}"/><circle cx="${x+w*.24}" cy="${y+h*.32}" r="5"/><circle cx="${x+w*.73}" cy="${y+h*.71}" r="5"/></g>`);
      }else{
        const inset=(r+c+levelIndex)%3;
        const bx=x+9+inset*3, by=y+8+(inset%2)*4, bw=w-18-inset*4, bh=h-16;
        parcels.push(`<g class="city-parcel building-parcel"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/><rect class="building-footprint" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3"/><path class="building-detail" d="M${bx+7} ${by+bh*.34}H${bx+bw-7} M${bx+7} ${by+bh*.68}H${bx+bw-7}"/></g>`);
      }
    }
  }

  const roads=[];
  for(let r=0;r<n;r++){
    const y=y0+r*STEP_Y;
    roads.push(`<g class="street"><line x1="${x0}" y1="${y}" x2="${xLast}" y2="${y}"/><line class="street-center" x1="${x0}" y1="${y}" x2="${xLast}" y2="${y}"/></g>`);
  }
  for(let c=0;c<n;c++){
    const x=x0+c*STEP_X;
    roads.push(`<g class="street"><line x1="${x}" y1="${y0}" x2="${x}" y2="${yLast}"/><line class="street-center" x1="${x}" y1="${y0}" x2="${x}" y2="${yLast}"/></g>`);
  }

  const routePoints=path.map(point=>{const p=coordinates(point,n);return `${p.x},${p.y}`;}).join(' ');
  const route=path.length>1?`<polyline class="route-casing" points="${routePoints}"/><polyline class="route-line" points="${routePoints}"/>`:'';
  const construction=level.blocks.map(block=>{
    const p=coordinates(block,n);
    return `<g class="construction-site"><rect x="${p.x-18}" y="${p.y-15}" width="36" height="30" rx="3"/><path d="M${p.x-12} ${p.y-9}L${p.x+12} ${p.y+9} M${p.x+12} ${p.y-9}L${p.x-12} ${p.y+9}"/><text x="${p.x}" y="${p.y+3}" text-anchor="middle">×</text></g>`;
  }).join('');

  const stations=[];
  const stationPoints=[
    {point:level.start,label:'ORIGIN',kind:'origin',letter:'A'},
    ...level.stops.map(stop=>({point:stop.p,label:stop.n,kind:'required',letter:'◆'})),
    {point:level.goal,label:'CENTRAL',kind:'terminal',letter:'B'}
  ];
  stationPoints.forEach(station=>{
    const p=coordinates(station.point,n);
    const visitedHere=visited.has(key(station.point));
    const labelY=station.kind==='origin'?p.y-23:p.y+30;
    stations.push(`<g class="station-marker ${station.kind} ${visitedHere?'is-connected':''}"><circle class="station-ring" cx="${p.x}" cy="${p.y}" r="${station.kind==='required'?12:15}"/><circle class="station-core" cx="${p.x}" cy="${p.y}" r="${station.kind==='required'?4:6}"/><text class="station-letter" x="${p.x}" y="${p.y+3}">${station.letter}</text><text class="station-label" x="${p.x}" y="${labelY}" text-anchor="middle">${esc(station.label.toUpperCase())}</text></g>`);
  });

  const nodes=[];
  for(let r=0;r<n;r++){
    for(let c=0;c<n;c++){
      const point=[r,c],k=key(point),p=coordinates(point,n);
      if(blocked.has(k)) continue;
      const onRoute=visited.has(k);
      const isStation=k===key(level.start)||k===key(level.goal)||stopByKey.has(k);
      const distance=Math.abs(r-last[0])+Math.abs(c-last[1]);
      const available=distance===1&&!onRoute&&path.length-1<level.budget&&lastKey!==key(level.goal);
      const nodeClass=['metro-intersection',onRoute?'is-routed':'',isStation?'is-station':'',available?'is-available':''].filter(Boolean).join(' ');
      nodes.push(`<g class="${nodeClass}" data-cell="${k}" role="button" tabindex="${available?'0':'-1'}" aria-disabled="${available?'false':'true'}" aria-label="Street intersection, row ${r+1}, column ${c+1}"><circle class="intersection-hit" cx="${p.x}" cy="${p.y}" r="19"/><circle class="intersection-dot" cx="${p.x}" cy="${p.y}" r="${onRoute?5:3.5}"/></g>`);
    }
  }

  const streetNames=[
    `<text class="map-label" x="${x0}" y="${y0-48}">NORTH QUARTER</text>`,
    `<text class="map-label" x="${xLast}" y="${y0-48}" text-anchor="end">CITY TRANSIT PLAN / 0${levelIndex+1}</text>`,
    `<text class="map-label" x="${x0}" y="${yLast+50}">DISTRICT STREET NETWORK</text>`,
    `<text class="map-label" x="${xLast}" y="${yLast+50}" text-anchor="end">SCALE / SCHEMATIC</text>`
  ].join('');

  return `<svg class="metro-city-map" viewBox="0 0 ${GRID_W} ${GRID_H}" role="group" aria-label="Schematic city street map. Select an available street intersection to extend the railway route.">
    <defs>
      <pattern id="metro-paper-grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#c6c8bc" opacity=".55"/></pattern>
      <pattern id="metro-work-stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="8" fill="#c47d4d" opacity=".5"/></pattern>
      <filter id="metro-soft-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#273b3b" flood-opacity=".12"/></filter>
    </defs>
    <rect width="${GRID_W}" height="${GRID_H}" fill="#e9e7dc"/>
    <rect width="${GRID_W}" height="${GRID_H}" fill="url(#metro-paper-grid)"/>
    <path class="city-river" d="M0 ${yLast+4} C150 ${yLast-50},230 ${yLast+68},390 ${yLast+16} S650 ${yLast-40},900 ${yLast+24}"/>
    <g class="city-parcels">${parcels.join('')}</g>
    <g class="city-streets">${roads.join('')}</g>
    <g class="street-labels">${streetNames}</g>
    <g class="route-layer">${route}</g>
    <g class="construction-layer">${construction}</g>
    <g class="station-layer">${stations.join('')}</g>
    <g class="intersection-layer">${nodes.join('')}</g>
    <g class="map-compass" transform="translate(840 90)"><circle r="20"/><path d="M0 -12L5 5L0 2L-5 5Z"/><text x="0" y="-28" text-anchor="middle">N</text></g>
  </svg>`;
}

setPage({
  slug:'metro-architect',
  title:'Metro Architect',
  eyebrow:'OPEN ARCADE ORIGINAL  /  04',
  subtitle:'Connect the city. Dodge the dead ends. Build a better route.',
  mount(api){
    const stage=api.stage;
    const saved=api.getSave({level:0,path:[],solved:[],score:0});
    let level=Math.min(Math.max(0,Number(saved.level)||0),LEVELS.length-1);
    let path=[],message='',solved=Array.isArray(saved.solved)?saved.solved:[],score=Number(saved.score)||0;

    function persist(){api.setSave({level,path,solved,score});}

    function startLevel(){
      const current=LEVELS[level];
      path=Array.isArray(saved.path)&&saved.level===level&&saved.path.length?saved.path:[current.start];
      saved.level=level;
      message='Select one of the highlighted intersections to lay the next section of track.';
      persist();
      render();
    }

    function render(){
      const current=LEVELS[level];
      const blocked=new Set(current.blocks.map(key));
      const visited=new Set(path.map(key));
      const last=path[path.length-1];
      const reachedGoal=key(last)===key(current.goal);
      const servedStops=current.stops.filter(stop=>visited.has(key(stop.p)));

      stage.innerHTML=`
        <div class="metro-layout">
          <section class="metro-board">
            <div class="metro-board-head">
              <div><div class="eyebrow">NETWORK DESIGN / LEVEL 0${level+1}</div><h2>${esc(current.name)}</h2></div>
              <span class="metro-map-stamp"><i></i> LIVE CITY PLAN</span>
            </div>
            <div class="metro-map-frame">
              <div class="metro-map-topline"><span>URBAN STREET GRID / ${current.size} × ${current.size}</span><span>TRACK PLAN 0${level+1}</span></div>
              ${metroMapSvg(level,current,path)}
              <div class="metro-map-foot"><span><i class="map-foot-dot route-dot"></i> YOUR RAIL LINE</span><span><i class="map-foot-dot stop-dot"></i> STATION</span><span><i class="map-foot-dot works-dot"></i> CLOSED / WORKS</span></div>
            </div>
            <div class="metro-interaction-note"><span class="interaction-pulse"></span><span>${esc(message)}</span></div>
            <div class="button-row">
              <button class="button secondary" id="undo-track" ${path.length<=1?'disabled':''}>UNDO LAST</button>
              <button class="button secondary" id="reset-track">RESET ROUTE</button>
              <button class="button" id="submit-route" ${!reachedGoal||servedStops.length!==current.stops.length?'disabled':''}>SUBMIT ROUTE ↗</button>
            </div>
          </section>
          <aside class="metro-side">
            <div class="eyebrow">CITY NETWORK / BRIEFING</div>
            <h3>${esc(current.name)}</h3>
            <p>${esc(current.brief)}</p>
            <div class="metro-stats">
              <div class="metro-stat"><small>TRACK LAID</small><b>${path.length-1}<i> / ${current.budget}</i></b></div>
              <div class="metro-stat"><small>NETWORK STATUS</small><b class="status-value">${solved.includes(level)?'✓':reachedGoal?'END':'BUILD'}</b></div>
            </div>
            <div class="metro-budget-track"><span style="width:${Math.min(100,(path.length-1)/current.budget*100)}%"></span></div>
            <div class="eyebrow metro-side-label">REQUIRED STATIONS</div>
            <div class="station-list">
              ${current.stops.map(stop=>`<span class="station-pill ${visited.has(key(stop.p))?'done':''}">${visited.has(key(stop.p))?'✓ ':''}${esc(stop.n)}</span>`).join('')}
              <span class="station-pill ${reachedGoal?'done':''}">${reachedGoal?'✓ ':''}Central Terminal</span>
            </div>
            <p class="metro-howto">Start at A. Extend the red rail line one adjacent intersection at a time. Serve every marked station before reaching B.</p>
            <div class="eyebrow metro-side-label">CITY PLANS</div>
            <div class="level-select">${LEVELS.map((item,i)=>`<button data-level="${i}" class="${i===level?'active':''}" aria-label="Select city plan ${i+1}" ${solved.includes(i)?'data-solved="true"':''}>${String(i+1).padStart(2,'0')}${solved.includes(i)?' ✓':''}</button>`).join('')}</div>
            <button class="button secondary metro-next" id="next-level" ${!solved.includes(level)||level===LEVELS.length-1?'disabled':''}>NEXT CITY PLAN ↗</button>
          </aside>
        </div>`;

      stage.querySelectorAll('.metro-intersection[data-cell]').forEach(node=>{
        node.addEventListener('click',()=>extend(node.dataset.cell));
        node.addEventListener('keydown',event=>{
          if(event.key==='Enter'||event.key===' '){
            event.preventDefault();
            extend(node.dataset.cell);
          }
        });
      });
      stage.querySelector('#undo-track').addEventListener('click',()=>{
        if(path.length>1){path.pop();message='Last track segment removed.';persist();render();}
      });
      stage.querySelector('#reset-track').addEventListener('click',()=>{
        path=[current.start];message='Route cleared. Start again from the depot.';persist();render();
      });
      stage.querySelector('#submit-route').addEventListener('click',submit);
      stage.querySelectorAll('[data-level]').forEach(button=>{
        button.addEventListener('click',()=>{
          level=Number(button.dataset.level);
          saved.level=level;
          saved.path=[];
          startLevel();
        });
      });
      stage.querySelector('#next-level').addEventListener('click',()=>{
        level++;saved.level=level;saved.path=[];startLevel();
      });
    }

    function extend(cell){
      const current=LEVELS[level];
      const point=cell.split(',').map(Number);
      const previous=path[path.length-1];
      const distance=Math.abs(point[0]-previous[0])+Math.abs(point[1]-previous[1]);
      const blocked=new Set(current.blocks.map(key));
      if(distance!==1||blocked.has(cell)||path.some(item=>key(item)===cell)) return;
      if(path.length-1>=current.budget){
        message='Track budget reached. Undo a segment or reset the route.';
        render();return;
      }
      if(key(previous)===key(current.goal)) return;
      path.push(point);
      const allStops=current.stops.every(stop=>path.some(item=>key(item)===key(stop.p)));
      if(cell===key(current.goal)){
        message=allStops?'Terminal reached. Your network is ready for inspection.':'You reached the terminal before serving every required station. Undo and reroute.';
      }else{
        const stop=current.stops.find(item=>key(item.p)===cell);
        message=stop?`${stop.n} connected. Keep the line moving.`:'Track segment laid. Continue to the next station.';
      }
      persist();render();
    }

    function submit(){
      const current=LEVELS[level];
      const used=path.length-1;
      const points=Math.max(100,300-used*8);
      const firstCompletion=!solved.includes(level);
      if(firstCompletion){score+=points;solved.push(level);}
      const all=solved.length===LEVELS.length;
      path=[current.start];
      saved.level=level;saved.path=[];
      persist();
      stage.innerHTML=`<section class="result-panel">
        <div class="eyebrow">NETWORK COMPLETE / LEVEL 0${level+1}</div>
        <h2>${level===4?'THE CITY IS CONNECTED.':'ROUTE ACCEPTED.'}</h2>
        <div class="result-number">+${points}<small style="font:500 12px var(--mono);color:#bec6b8"> LEVEL POINTS</small></div>
        <p>You used ${used} track segments within a budget of ${current.budget}. ${all?'Every network in the city plan is now connected.':`You have completed ${solved.length} of 5 city networks.`}</p>
        <div class="button-row"><button class="button" id="metro-continue">${all?'SEE CAMPAIGN RESULT':'NEXT NETWORK'} ↗</button><button class="button secondary" id="metro-share">SHARE RESULT ↗</button></div>
      </section>`;
      stage.querySelector('#metro-continue').addEventListener('click',()=>{
        if(all) finish();
        else{level=Math.min(level+1,LEVELS.length-1);saved.level=level;saved.path=[];startLevel();}
      });
      stage.querySelector('#metro-share').addEventListener('click',()=>api.share({points:score,unit:'POINTS',detail:`${solved.length}/5 networks connected`}));
    }

    function finish(){
      api.record(score,{levels:5,game:'network-planner'});
      stage.innerHTML=`<section class="result-panel">
        <div class="eyebrow">METRO ARCHITECT / MASTER PLAN</div>
        <h2>YOU BUILT A BETTER CITY.</h2>
        <div class="result-number">${score}<small style="font:500 12px var(--mono);color:#bec6b8"> CAMPAIGN POINTS</small></div>
        <p>All five networks connected. A good transit system is not just a line on a map — it is a promise that every neighbourhood can reach the city.</p>
        <div class="button-row"><button class="button" id="metro-replay">REBUILD THE CITY</button><button class="button secondary" id="metro-final-share">SHARE RESULT ↗</button></div>
      </section>`;
      stage.querySelector('#metro-replay').addEventListener('click',()=>{
        level=0;score=0;solved=[];saved.path=[];saved.level=0;persist();startLevel();
      });
      stage.querySelector('#metro-final-share').addEventListener('click',()=>api.share({points:score,unit:'POINTS',detail:'5/5 city networks connected'}));
    }

    startLevel();
  }
});
