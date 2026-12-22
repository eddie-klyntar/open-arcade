import { setPage, shuffle, esc } from '../../shared/core.js';
const EVENTS = [
  {y:1757,t:'Battle of Plassey',c:'The East India Company defeated the Nawab of Bengal.',g:'India'},
  {y:1776,t:'Declaration of Independence',c:'The thirteen American colonies declared independence from Britain.',g:'World'},
  {y:1789,t:'French Revolution begins',c:'A revolution that transformed France and reshaped European politics.',g:'World'},
  {y:1853,t:'First passenger train in India',c:'A train ran between Bori Bunder and Thane near Bombay.',g:'India'},
  {y:1857,t:'Revolt of 1857',c:'A major uprising against East India Company rule began.',g:'India'},
  {y:1885,t:'Indian National Congress founded',c:'The organisation held its first session in Bombay.',g:'India'},
  {y:1903,t:'Wright brothers make powered flight',c:'The first successful powered, controlled aeroplane flight took place at Kitty Hawk.',g:'World'},
  {y:1911,t:'South Pole reached',c:'Roald Amundsen’s expedition reached the geographic South Pole.',g:'World'},
  {y:1914,t:'First World War begins',c:'The July Crisis escalated into a global conflict.',g:'World'},
  {y:1919,t:'Jallianwala Bagh massacre',c:'British troops fired on a gathering in Amritsar.',g:'India'},
  {y:1920,t:'Non-Cooperation Movement begins',c:'Gandhi led a nationwide campaign of non-violent non-cooperation.',g:'India'},
  {y:1929,t:'Great Depression begins',c:'The Wall Street Crash preceded a worldwide economic crisis.',g:'World'},
  {y:1930,t:'Dandi March begins',c:'Gandhi began the 24-day march to the Arabian Sea to oppose the salt tax.',g:'India'},
  {y:1939,t:'Second World War begins',c:'Germany invaded Poland; Britain and France declared war.',g:'World'},
  {y:1942,t:'Quit India Movement launched',c:'The Congress adopted the Quit India resolution in Bombay.',g:'India'},
  {y:1944,t:'D-Day landings',c:'Allied forces landed in Normandy, opening a major western front.',g:'World'},
  {y:1947,t:'India becomes independent',c:'British rule ended and two dominions, India and Pakistan, were created.',g:'India'},
  {y:1949,t:'Constitution of India adopted',c:'The Constituent Assembly adopted the Constitution on 26 November.',g:'India'},
  {y:1950,t:'India becomes a republic',c:'The Constitution came into effect on 26 January.',g:'India'},
  {y:1957,t:'Sputnik 1 launched',c:'The Soviet Union launched the first artificial Earth satellite.',g:'World'},
  {y:1961,t:'First human spaceflight',c:'Yuri Gagarin orbited Earth aboard Vostok 1.',g:'World'},
  {y:1969,t:'Apollo 11 Moon landing',c:'Neil Armstrong and Buzz Aldrin walked on the lunar surface.',g:'World'},
  {y:1971,t:'Bangladesh Liberation War',c:'Bangladesh emerged as an independent country after the war.',g:'South Asia'},
  {y:1975,t:'Emergency declared in India',c:'A national Emergency was proclaimed, lasting until 1977.',g:'India'},
  {y:1989,t:'Berlin Wall opens',c:'The opening of border crossings became a defining moment in the Cold War’s end.',g:'World'},
  {y:1991,t:'Soviet Union dissolves',c:'The USSR formally ceased to exist in December.',g:'World'},
  {y:1998,t:'Pokhran-II nuclear tests',c:'India conducted a series of underground nuclear tests in Rajasthan.',g:'India'},
  {y:2008,t:'Chandrayaan-1 launched',c:'India’s first lunar probe began its journey to the Moon.',g:'India'},
  {y:2014,t:'Mangalyaan enters Mars orbit',c:'India’s Mars Orbiter Mission reached Mars on its first attempt.',g:'India'},
  {y:2023,t:'Chandrayaan-3 lands near lunar south pole',c:'India achieved a successful soft landing on the Moon.',g:'India'},
  {y:1498,t:'Vasco da Gama reaches Calicut',c:'The Portuguese navigator arrived on the Malabar Coast, opening a direct sea route between Europe and India.',g:'South Asia'},
  {y:1526,t:'First Battle of Panipat',c:'Babur defeated Ibrahim Lodi, beginning Mughal rule in northern India.',g:'India'},
  {y:1600,t:'East India Company chartered',c:'Queen Elizabeth I granted a royal charter to the English East India Company.',g:'India'},
  {y:1829,t:'Sati abolished in Bengal Presidency',c:'The Bengal Sati Regulation made the practice illegal in the Company territories where it applied.',g:'India'},
  {y:1859,t:'On the Origin of Species published',c:'Charles Darwin presented his theory of evolution by natural selection.',g:'Science'},
  {y:1876,t:'Telephone patent granted to Alexander Graham Bell',c:'Bell received a United States patent for an apparatus for transmitting vocal sounds telegraphically.',g:'Technology'},
  {y:1895,t:'X-rays discovered',c:'Wilhelm Conrad Röntgen identified a new kind of radiation while experimenting with cathode rays.',g:'Science'},
  {y:1905,t:'Partition of Bengal announced',c:'The British colonial government divided Bengal, prompting widespread protest and the Swadeshi movement.',g:'India'},
  {y:1913,t:'Rabindranath Tagore wins the Nobel Prize',c:'Tagore became the first non-European Nobel laureate in Literature for Gitanjali and related work.',g:'India'},
  {y:1915,t:'Mahatma Gandhi returns to India',c:'After years in South Africa, Gandhi returned to India and began a new phase of public work.',g:'India'},
  {y:1918,t:'First World War armistice',c:'The armistice signed at Compiègne brought fighting on the Western Front to an end on 11 November.',g:'World'},
  {y:1928,t:'Penicillin discovered',c:'Alexander Fleming observed that a mould inhibited bacterial growth in a laboratory culture.',g:'Science'},
  {y:1945,t:'United Nations officially comes into existence',c:'The UN Charter entered into force on 24 October after ratification by the required states.',g:'World'},
  {y:1948,t:'Universal Declaration of Human Rights adopted',c:'The UN General Assembly adopted the declaration in Paris on 10 December.',g:'Civilisation'},
  {y:1956,t:'States Reorganisation Act passed',c:'India reorganised major state boundaries largely on linguistic lines under the new law.',g:'India'},
  {y:1962,t:'Sino-Indian War',c:'A border conflict between India and China broke out in the Himalayas.',g:'South Asia'},
  {y:1963,t:'India launches its first sounding rocket from Thumba',c:'The launch marked the beginning of India’s space research programme from the Thumba Equatorial Rocket Launching Station.',g:'Science'},
  {y:1974,t:'Pokhran-I nuclear test',c:'India conducted its first underground nuclear test in the Rajasthan desert.',g:'India'},
  {y:1983,t:'India wins its first Cricket World Cup',c:'India defeated the West Indies in the final at Lord’s.',g:'Sport'},
  {y:1984,t:'Bhopal gas disaster',c:'A toxic gas leak from a pesticide plant caused a major industrial disaster in Bhopal.',g:'India'},
  {y:1986,t:'Chernobyl nuclear disaster',c:'A reactor accident at the Chernobyl power plant in the Ukrainian SSR released radioactive material.',g:'Science'},
  {y:1995,t:'World Trade Organization begins operations',c:'The WTO was established on 1 January, succeeding the General Agreement on Tariffs and Trade framework.',g:'World'},
  {y:2000,t:'Chhattisgarh, Jharkhand and Uttarakhand formed',c:'Three new Indian states were created during November from territories of Madhya Pradesh, Bihar and Uttar Pradesh.',g:'India'},
  {y:2005,t:'Right to Information Act enacted',c:'India enacted a law giving citizens a framework to request information from public authorities.',g:'Civilisation'},
  {y:2009,t:'Water detected on the Moon by Chandrayaan-1',c:'Data from India’s first lunar mission helped confirm the presence of water molecules on the lunar surface.',g:'Science'},
  {y:2016,t:'Unified Payments Interface launched',c:'India’s UPI system began enabling interoperable real-time bank-to-bank payments through mobile applications.',g:'Technology'},
  {y:2019,t:'Chandrayaan-2 launched',c:'India launched its second lunar mission, carrying an orbiter, lander and rover.',g:'Science'},
  {y:2020,t:'Nationwide COVID-19 lockdown begins in India',c:'A nationwide lockdown took effect on 25 March in response to the COVID-19 pandemic.',g:'India'},
  {y:2022,t:'James Webb Space Telescope releases first images',c:'NASA and its partners revealed the observatory’s first full-colour science images in July.',g:'Science'},
  {y:2024,t:'Aditya-L1 placed in its halo orbit',c:'India’s first solar observatory reached its planned halo orbit around the Sun–Earth L1 point on 6 January.',g:'Science'},
];
const TOTAL = 6, PER_ROUND = 4;
setPage({slug:'chronology',title:'Chronology',eyebrow:'OPEN ARCADE ORIGINAL  /  01',subtitle:'History happened once. Can you put it back in the right order?',mount(api){
  const stage=api.stage; let round=0,score=0,events=[],locked=false,used=[];
  function start(){round=0;score=0;used=[];nextRound();}
  function nextRound(){
    if(round>=TOTAL){finish();return;}
    let pool=EVENTS.filter(e=>!used.includes(e.y));
    events=shuffle(pool).slice(0,PER_ROUND);used.push(...events.map(e=>e.y));events=shuffle(events);locked=false;render();
  }
  function render(){
    stage.innerHTML=`<div class="chrono-layout"><section class="timeline-board"><div class="round-line"><span>ROUND ${round+1} / ${TOTAL}</span><div class="round-pips">${Array.from({length:TOTAL},(_,i)=>`<i class="${i<round?'done':i===round?'active':''}"></i>`).join('')}</div></div><h2 class="instruction">Put these events in order.</h2><p class="instruction-sub">Drag cards into chronological order, or use the arrows for precise moves. Years are revealed after you lock your answer.</p><div class="event-list" aria-label="Events to arrange from earliest to latest">${events.map((e,i)=>`<article class="event-card" data-index="${i}" draggable="${locked?'false':'true'}" aria-roledescription="draggable event card"><span class="event-index">0${i+1}<i aria-hidden="true">⠿</i></span><div><div class="event-name">${esc(e.t)}</div><div class="event-context">${esc(e.g)} · ${esc(e.c)}</div></div><div class="event-controls"><button data-move="-1" data-index="${i}" aria-label="Move ${esc(e.t)} up" ${i===0||locked?'disabled':''}>↑</button><button data-move="1" data-index="${i}" aria-label="Move ${esc(e.t)} down" ${i===PER_ROUND-1||locked?'disabled':''}>↓</button></div></article>`).join('')}</div><div class="button-row"><button class="button" id="lock-order" ${locked?'disabled':''}>LOCK MY TIMELINE ↗</button><button class="button secondary" id="shuffle-order" ${locked?'disabled':''}>SHUFFLE AGAIN</button></div><div id="review" aria-live="polite"></div></section><aside class="chrono-side"><small>YOUR RUN</small><strong>${score}</strong><p>POINTS EARNED</p><div class="side-line"></div><small>PERSONAL BEST</small><strong>${api.fmt(api.stats().best)}</strong><p>Best score saved on this device.</p><small>SCORING</small><p>25 points for each event in its exact position. A perfect round earns a 25-point bonus.</p></aside></div>`;
    stage.querySelectorAll('[data-move]').forEach(btn=>btn.addEventListener('click',()=>move(Number(btn.dataset.index),Number(btn.dataset.move))));
    stage.querySelectorAll('.event-card[draggable="true"]').forEach(card=>{
      card.addEventListener('dragstart',event=>{
        card.classList.add('is-dragging');
        event.dataTransfer.effectAllowed='move';
        event.dataTransfer.setData('text/plain',card.dataset.index);
      });
      card.addEventListener('dragover',event=>{
        event.preventDefault();
        event.dataTransfer.dropEffect='move';
        card.classList.add('drop-target');
      });
      card.addEventListener('dragleave',()=>card.classList.remove('drop-target'));
      card.addEventListener('drop',event=>{
        event.preventDefault();
        card.classList.remove('drop-target');
        const from=Number(event.dataTransfer.getData('text/plain'));
        const to=Number(card.dataset.index);
        if(!Number.isInteger(from)||from<0||from>=events.length||from===to)return;
        const [picked]=events.splice(from,1);
        events.splice(to,0,picked);
        render();
      });
      card.addEventListener('dragend',()=>{
        card.classList.remove('is-dragging');
        stage.querySelectorAll('.event-card').forEach(item=>item.classList.remove('drop-target'));
      });
    });
    stage.querySelector('#shuffle-order').addEventListener('click',()=>{events=shuffle(events);render();});
    stage.querySelector('#lock-order').addEventListener('click',check);
  }
  function move(i,delta){const j=i+delta;if(locked||j<0||j>=events.length)return;[events[i],events[j]]=[events[j],events[i]];render();}
  function check(){
    if(locked)return;locked=true;
    const correct=[...events].sort((a,b)=>a.y-b.y);const points=events.reduce((sum,e,i)=>sum+(e.y===correct[i].y?25:0),0)+(pointsPerfect(events,correct)?25:0);score+=points;
    const exact=events.every((e,i)=>e.y===correct[i].y);
    stage.querySelectorAll('.event-card').forEach(card=>card.draggable=false);
    stage.querySelectorAll('.event-controls button').forEach(b=>b.disabled=true);
    stage.querySelector('#lock-order').disabled=true;stage.querySelector('#shuffle-order').disabled=true;
    const review=stage.querySelector('#review');review.className='chrono-review';
    review.innerHTML=`<div class="eyebrow">${exact?'PERFECT TIMELINE':'TIMELINE REVEALED'} · +${points} POINTS</div><div class="chrono-feedback">${exact?'<b>Beautifully done.</b> Every event landed in the right place.':'You got '+events.filter((e,i)=>e.y===correct[i].y).length+' of 4 events in the exact position. Here is the correct sequence:'}</div>${correct.map(e=>`<div class="review-row"><b class="review-year">${e.y}</b><div><b>${esc(e.t)}</b><span>${esc(e.c)}</span></div></div>`).join('')}<div class="button-row"><button class="button" id="next-round">${round===TOTAL-1?'SEE FINAL RESULT':'NEXT ROUND'} ↗</button></div>`;
    review.querySelector('#next-round').addEventListener('click',()=>{round++;nextRound();});
  }
  function pointsPerfect(a,b){return a.every((e,i)=>e.y===b[i].y);}
  function finish(){
    api.record(score,{rounds:TOTAL,game:'timeline'});
    stage.innerHTML=`<section class="result-panel"><div class="eyebrow">CHRONOLOGY / RUN COMPLETE</div><h2>YOU PUT HISTORY IN ITS PLACE.</h2><div class="result-number">${score}<small style="font:500 12px var(--mono);color:#bfc7b8"> / 750 POINTS</small></div><p>${score===750?'A flawless run. Your timeline instincts are formidable.':score>=400?'A strong historical instinct. There is more history to master.':'The past is stubborn. Give it another go and improve your timeline.'}</p><div class="button-row"><button class="button" id="play-again">PLAY ANOTHER RUN</button><button class="button secondary" id="share-score">SHARE RESULT ↗</button></div></section>`;
    stage.querySelector('#play-again').addEventListener('click',start);stage.querySelector('#share-score').addEventListener('click',()=>api.share({points:score,unit:'POINTS',detail:`${TOTAL} rounds · ${Math.round(score/750*100)}% of max score`}));
  }
  start();
}});
