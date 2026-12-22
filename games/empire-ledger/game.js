import { setPage, esc, shuffle } from '../../shared/core.js';
const ACTIONS=[
 {id:'harvest',name:'Harvest',desc:'Gather food and a little timber from the surrounding land.',cost:'NO COST',can:s=>true,do:s=>{s.food+=25;s.timber+=3;}},
 {id:'trade',name:'Open trade routes',desc:'Sell surplus stores and bring in coin and building timber.',cost:'8 FOOD',can:s=>s.food>=8,do:s=>{s.food-=8;s.coin+=17;s.timber+=3;}},
 {id:'farm',name:'Build a farm',desc:'Invest in farmland. Each farm strengthens annual food production.',cost:'12 TIMBER · 8 COIN',can:s=>s.timber>=12&&s.coin>=8&&s.farms<5,do:s=>{s.timber-=12;s.coin-=8;s.farms++;}},
 {id:'workshop',name:'Build a workshop',desc:'Create a productive guild. Workshops improve annual coin and timber income.',cost:'10 TIMBER · 12 COIN',can:s=>s.timber>=10&&s.coin>=12&&s.workshops<4,do:s=>{s.timber-=10;s.coin-=12;s.workshops++;}},
 {id:'library',name:'Build a library',desc:'Invest in learning. Libraries generate knowledge each year.',cost:'8 TIMBER · 15 COIN',can:s=>s.timber>=8&&s.coin>=15&&s.libraries<4,do:s=>{s.timber-=8;s.coin-=15;s.libraries++;}},
 {id:'research',name:'Fund research',desc:'Support scholars and improve the empire’s accumulated knowledge.',cost:'10 FOOD · 10 COIN',can:s=>s.food>=10&&s.coin>=10,do:s=>{s.food-=10;s.coin-=10;s.knowledge+=10;}},
 {id:'festival',name:'Hold a festival',desc:'Bring the population together. Morale rises, but the celebration costs stores.',cost:'8 FOOD · 7 COIN',can:s=>s.food>=8&&s.coin>=7,do:s=>{s.food-=8;s.coin-=7;s.morale=Math.min(100,s.morale+14);}},
 {id:'levy',name:'Raise a levy',desc:'Collect an extra tax contribution. The people will not love it.',cost:'MORALE −9',can:s=>true,do:s=>{s.coin+=15;s.morale=Math.max(0,s.morale-9);}},
 {id:'irrigation',name:'Issue an irrigation charter',desc:'Fund canals and water channels. Each charter improves the annual food balance.',cost:'14 TIMBER · 10 COIN',can:s=>s.policies.irrigation<2&&s.timber>=14&&s.coin>=10,do:s=>{s.timber-=14;s.coin-=10;s.policies.irrigation++;}},
 {id:'granary',name:'Build a granary',desc:'Create secure food stores. Granaries soften the impact of poor harvests and droughts.',cost:'12 TIMBER · 8 COIN',can:s=>s.policies.granaries<2&&s.timber>=12&&s.coin>=8,do:s=>{s.timber-=12;s.coin-=8;s.policies.granaries++;}},
 {id:'scholarship',name:'Found a scholars’ charter',desc:'Support libraries and public learning. Every library produces more knowledge each year.',cost:'10 FOOD · 12 COIN',can:s=>!s.policies.scholarship&&s.food>=10&&s.coin>=12,do:s=>{s.food-=10;s.coin-=12;s.policies.scholarship=true;}}
];
const EVENTS=[
 {name:'A generous monsoon',text:'Rain arrives at the right moment. Granaries fill and the fields recover.',apply:s=>{s.food+=11;}},
 {name:'A dry season',text:'The rains are late. The harvest is weaker than expected.',apply:s=>{s.food-=9;}},
 {name:'A lively trade fair',text:'Merchants arrive from distant towns and spend freely.',apply:s=>{s.coin+=10;}},
 {name:'Timber caravan',text:'A caravan brings construction timber from the hills.',apply:s=>{s.timber+=8;}},
 {name:'Festival season',text:'A public celebration lifts the spirit across the realm.',apply:s=>{s.morale=Math.min(100,s.morale+7);s.food-=3;}},
 {name:'New families arrive',text:'Settlers arrive looking for work and a safer future.',apply:s=>{s.people+=2;s.food-=2;}},
 {name:'A difficult winter',text:'Illness spreads through the crowded quarter. The healers are stretched.',apply:s=>{s.people=Math.max(5,s.people-1);s.morale=Math.max(0,s.morale-4);}},
 {name:'A visiting scholar',text:'A travelling scholar shares a useful set of observations.',apply:s=>{s.knowledge+=s.libraries?5:2;}},
 {name:'Road toll dispute',text:'Repairs to the eastern road cost more than expected.',apply:s=>{s.coin-=7;}},
 {name:'A strong harvest',text:'Good weather and careful planting produce an excellent harvest.',apply:s=>{s.food+=7;}},
 {name:'Quarry opened',text:'A nearby quarry begins supplying stone and usable timber offcuts.',apply:s=>{s.timber+=5;}},
 {name:'A quiet year',text:'No major disruption reaches the realm. Stability is its own reward.',apply:s=>{s.morale=Math.min(100,s.morale+2);}},
 {name:'A dry-season warning',text:'The rains are delayed. Granaries and irrigation can soften the harvest loss.',apply:s=>{const loss=Math.max(3,10-(s.policies.granaries*3)-(s.policies.irrigation*2));s.food-=loss;}},
 {name:'Canal crews finish a section',text:'A new stretch of canal brings food into the stores. Irrigation charters increase the benefit.',apply:s=>{s.food+=3+s.policies.irrigation*4;}},
 {name:'A merchant convoy arrives',text:'A caravan reaches the market before the seasonal roads become difficult.',apply:s=>{s.coin+=s.workshops?15:7;s.food+=2;}},
 {name:'A bridge needs repairs',text:'Storm damage closes a minor crossing. Materials and labour cost more than expected.',apply:s=>{s.coin-=6;s.timber-=2;}},
 {name:'A scholars’ gathering',text:'Visiting scholars exchange ideas. Libraries and the scholars’ charter strengthen the exchange.',apply:s=>{s.knowledge+=s.policies.scholarship?(s.libraries?9:5):(s.libraries?5:2);}},
 {name:'A poor grain harvest',text:'Blight affects the fields. Granary reserves and irrigation can reduce the loss.',apply:s=>{const loss=Math.max(3,12-(s.policies.granaries*4)-(s.policies.irrigation*2));s.food-=loss;}},
 {name:'Artisans petition the council',text:'Craft workers offer to train apprentices if the guilds can keep their workshops open.',apply:s=>{if(s.workshops){s.knowledge+=4;s.coin+=5;}else{s.morale=Math.min(100,s.morale+3);}}},
 {name:'A festival of learning',text:'A public celebration brings teachers, storytellers and students to the capital.',apply:s=>{s.morale=Math.min(100,s.morale+5);s.knowledge+=s.policies.scholarship?5:2;}},
 {name:'Floodwater reaches the low fields',text:'Floodwater damages the low fields. Granaries can protect part of the stored harvest.',apply:s=>{const loss=Math.max(2,7-(s.policies.granaries*2));s.food-=loss;}},
 {name:'The market charter attracts traders',text:'New trading privileges bring merchants from neighbouring towns.',apply:s=>{s.coin+=s.workshops?14:8;s.food+=2;}},
 {name:'A council audit',text:'The council audits this year’s policy. A harsh levy may carry an additional public-trust cost.',apply:s=>{if(s.lastPolicy==='levy'){s.coin-=4;s.morale=Math.max(0,s.morale-3);}else{s.knowledge+=3;}}},
 {name:'A physician opens a travelling clinic',text:'A small medical team visits the settlements and treats residents who could not reach the capital.',apply:s=>{s.morale=Math.min(100,s.morale+4);s.people+=1;}}
];
function initial(){return {year:1,food:40,timber:30,coin:35,knowledge:0,people:20,morale:60,farms:1,workshops:0,libraries:0,policies:{irrigation:0,granaries:0,scholarship:false},lastPolicy:null,eventVersion:2,history:[],eventDeck:shuffle(EVENTS.map((_,i)=>i)),ended:false};}
setPage({slug:'empire-ledger',title:'Empire Ledger',eyebrow:'OPEN ARCADE ORIGINAL  /  05',subtitle:'Balance the books. Guide a civilisation. Make every turn count.',mount(api){
 const stage=api.stage;const stored=api.getSave({run:null});let s=stored.run&&!stored.run.ended?stored.run:initial();const resumed=Boolean(stored.run&&!stored.run.ended);
 s.policies={irrigation:0,granaries:0,scholarship:false,...(s.policies||{})};
 s.history=Array.isArray(s.history)?s.history:[];
 s.eventDeck=Array.isArray(s.eventDeck)?s.eventDeck:[];
 if((Number(s.eventVersion)||0)<2){
  const legacyDeck=new Set(s.eventDeck);
  const added=Array.from({length:Math.max(0,EVENTS.length-12)},(_,index)=>index+12).filter(id=>!legacyDeck.has(id));
  s.eventDeck.push(...shuffle(added));
  s.eventVersion=2;
 }
 function render(){const done=s.ended;stage.innerHTML=`<div class="empire-intro"><section class="empire-brief"><div class="eyebrow">A TWELVE-YEAR STEWARDSHIP</div><h2>Prosperity is a balancing act.</h2><p>You inherit a small but promising realm. Choose one policy each year, respond to shifting conditions and build an economy that can outlast a single good harvest. ${resumed?'Your previous reign has been restored on this device.':''}</p></section><aside class="empire-year"><small>YEAR / TWELVE</small><b>${String(Math.min(s.year,12)).padStart(2,'0')}</b><span class="tag">${s.year<=4?'FOUNDATION':s.year<=8?'EXPANSION':'LEGACY'}</span></aside></div><div class="resource-grid">${[['FOOD','food','🌾'],['TIMBER','timber','▥'],['COIN','coin','◉'],['KNOWLEDGE','knowledge','✦'],['PEOPLE','people','♙'],['MORALE','morale','♥']].map(([label,key,icon])=>{const delta=Number(s.history[s.history.length-1]?.deltas?.[key]||0);return `<div class="resource" data-resource="${key}"><small>${icon} ${label}</small><b>${s[key]}</b><i>${key==='morale'?'OUT OF 100':key==='people'?'POPULATION': 'AVAILABLE'}</i>${delta?`<span class="resource-delta ${delta<0?'negative':''}">${delta>0?'▲':'▼'} ${delta>0?'+':''}${delta} LAST TURN</span>`:''}</div>`;}).join('')}</div><div class="empire-progress"><span style="width:${Math.min(100,(s.year-1)/12*100)}%"></span></div><div class="empire-main"><section class="action-board"><div class="eyebrow">THE COUNCIL / YEAR ${Math.min(s.year,12)}</div><h3>${done?'The ledger is closed.':'Choose this year’s priority.'}</h3><p>${done?'Review the state of your civilisation and compare it with your next reign.':'Choose one action. Its effects are immediate; the annual economy and a surprise event follow.'}</p>${done?'':`<div class="action-grid">${ACTIONS.map(a=>`<button class="action-card" data-action="${a.id}" ${a.can(s)?'':'disabled'}><b>${a.name}</b><p>${a.desc}</p><small>${a.cost}</small></button>`).join('')}</div>`}${done?`<div class="end-summary"><div class="end-stat"><small>POPULATION</small><b>${s.people}</b></div><div class="end-stat"><small>MORALE</small><b>${s.morale}</b></div><div class="end-stat"><small>KNOWLEDGE</small><b>${s.knowledge}</b></div></div><div class="button-row"><button class="button" id="new-reign">BEGIN A NEW REIGN</button><button class="button secondary" id="empire-share">SHARE THE LEDGER ↗</button></div>`:''}</section><aside class="empire-log"><div class="eyebrow">THE ROYAL LEDGER</div><h3>Yearly dispatch.</h3><div class="log-event"><b>${s.history.length?s.history[s.history.length-1].title:'The realm awaits'}</b><p>${s.history.length?esc(s.history[s.history.length-1].text):'No decisions have been recorded yet. Your first policy will set the direction.'}</p></div><div class="ledger-line"><span>FARMS</span><strong>${s.farms}</strong></div><div class="ledger-line"><span>WORKSHOPS</span><strong>${s.workshops}</strong></div><div class="ledger-line"><span>LIBRARIES</span><strong>${s.libraries}</strong></div><div class="ledger-line"><span>IRRIGATION CHARTERS</span><strong>${s.policies.irrigation} / 2</strong></div><div class="ledger-line"><span>GRANARIES</span><strong>${s.policies.granaries} / 2</strong></div><div class="ledger-line"><span>SCHOLARS’ CHARTER</span><strong>${s.policies.scholarship?'ACTIVE':'—'}</strong></div><div class="ledger-line"><span>YEARS COMPLETE</span><strong>${Math.min(s.year-1,12)} / 12</strong></div></aside></div>`;
  stage.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>takeAction(btn.dataset.action)));
  if(done){stage.querySelector('#new-reign').addEventListener('click',()=>{s=initial();api.setSave({run:null});render();});stage.querySelector('#empire-share').addEventListener('click',()=>api.share({points:finalScore(),unit:'LEGACY POINTS',detail:`${s.people} people · ${s.morale} morale · ${s.knowledge} knowledge`}));}
 }
 function takeAction(id){const a=ACTIONS.find(x=>x.id===id);if(!a||!a.can(s))return;const before={food:s.food,timber:s.timber,coin:s.coin,knowledge:s.knowledge,people:s.people,morale:s.morale};a.do(s);s.lastPolicy=id;const eventId=s.eventDeck.length?s.eventDeck.pop():Math.floor(Math.random()*EVENTS.length);const event=EVENTS[eventId];event.apply(s);
  // The yearly economy: farms feed the population, workshops generate trade income, libraries produce knowledge.
  const foodNet=12+s.farms*4+(s.policies.irrigation*3)-Math.ceil(s.people*.55);s.food+=foodNet;s.coin+=s.workshops*5-2;s.timber+=s.workshops;
  if(s.food<0){s.people=Math.max(5,s.people-2);s.morale=Math.max(0,s.morale-13);s.food=0;}else if(s.food<8){s.morale=Math.max(0,s.morale-6);}else{s.morale=Math.min(100,s.morale+1);}
  s.knowledge+=s.libraries*(3+(s.policies.scholarship?2:0));
  if(s.morale>=72&&s.food>=22&&s.year%3===0){s.people+=1;}
  const deltas=Object.fromEntries(Object.keys(before).map(key=>[key,s[key]-before[key]]));const report={title:`${a.name} · ${event.name}`,text:`${event.text} Annual balance: food ${foodNet>=0?'+':''}${foodNet}, coin ${s.workshops*5-2>=0?'+':''}${s.workshops*5-2}. ${s.food<8?'Stores are dangerously low.':s.morale>=75?'The people are optimistic.':'The council records the year.'}`,deltas};s.history.push(report);s.year++;
  if(s.year>12){s.ended=true;api.setSave({run:null});api.record(finalScore(),{years:12,population:s.people,morale:s.morale,knowledge:s.knowledge});}else{api.setSave({run:s});}
  render();
 }
 function finalScore(){return s.people*10+s.morale*4+s.knowledge*4+s.food+s.timber+s.coin+s.farms*12+s.workshops*12+s.libraries*18+s.policies.irrigation*10+s.policies.granaries*10+(s.policies.scholarship?16:0);}
 render();
}});
