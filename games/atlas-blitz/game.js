import { setPage, shuffle, esc } from '../../shared/core.js';

const REGIONS = [
  ['JK','Jammu and Kashmir','jammu-and-kashmir','Union Territory'],
  ['LA','Ladakh','ladakh','Union Territory'],
  ['PB','Punjab','punjab','State'],
  ['HP','Himachal Pradesh','himachal-pradesh','State'],
  ['UK','Uttarakhand','uttarakhand','State'],
  ['HR','Haryana','haryana','State'],
  ['DL','Delhi','delhi','Union Territory'],
  ['AR','Arunachal Pradesh','arunachal-pradesh','State'],
  ['RJ','Rajasthan','rajasthan','State'],
  ['UP','Uttar Pradesh','uttar-pradesh','State'],
  ['SK','Sikkim','sikkim','State'],
  ['AS','Assam','assam','State'],
  ['NL','Nagaland','nagaland','State'],
  ['CH','Chandigarh','chandigarh','Union Territory'],
  ['MP','Madhya Pradesh','madhya-pradesh','State'],
  ['BR','Bihar','bihar','State'],
  ['ML','Meghalaya','meghalaya','State'],
  ['MN','Manipur','manipur','State'],
  ['GJ','Gujarat','gujarat','State'],
  ['JH','Jharkhand','jharkhand','State'],
  ['WB','West Bengal','west-bengal','State'],
  ['TR','Tripura','tripura','State'],
  ['MZ','Mizoram','mizoram','State'],
  ['CT','Chhattisgarh','chhattisgarh','State'],
  ['MH','Maharashtra','maharashtra','State'],
  ['TG','Telangana','telangana','State'],
  ['OD','Odisha','odisha','State'],
  ['GA','Goa','goa','State'],
  ['KA','Karnataka','karnataka','State'],
  ['AP','Andhra Pradesh','andhra-pradesh','State'],
  ['DH','Dadra and Nagar Haveli and Daman and Diu','dadra-and-nagar-haveli-and-daman-and-diu','Union Territory'],
  ['KL','Kerala','kerala','State'],
  ['TN','Tamil Nadu','tamil-nadu','State'],
  ['PY','Puducherry','puducherry','Union Territory'],
  ['LD','Lakshadweep','lakshadweep','Union Territory'],
  ['AN','Andaman and Nicobar Islands','andaman-and-nicobar-islands','Union Territory']
].map(([code,name,slug,type])=>({code,name,slug,type}));

const BY_SLUG = Object.fromEntries(REGIONS.map(region=>[region.slug,region]));
const BY_CODE = Object.fromEntries(REGIONS.map(region=>[region.code,region]));

const Q = [
 ['RJ','CAPITALS','Tap the state whose capital is Jaipur.','Jaipur is the capital of Rajasthan.'],
 ['AS','NATURAL LANDMARKS','Kaziranga National Park, famous for the one-horned rhinoceros, is here.','Kaziranga is in Assam, in the Brahmaputra valley.'],
 ['GJ','HISTORY','The ancient city of Dholavira, a major Harappan site, is located here.','Dholavira is on Khadir Bet in Gujarat’s Rann of Kutch.'],
 ['OD','CULTURE & HERITAGE','The Sun Temple at Konark stands in this state.','The 13th-century Konark Sun Temple is in Odisha.'],
 ['KA','HISTORY','The historic ruins of Hampi, capital of the Vijayanagara Empire, are here.','Hampi is in Karnataka, on the Tungabhadra River.'],
 ['MP','RIVERS','The Narmada River flows westward through this state, passing the marble rocks at Bhedaghat.','Bhedaghat is near Jabalpur in Madhya Pradesh.'],
 ['MH','RIVERS','The Godavari River rises near Trimbakeshwar in this state.','The Godavari originates in Maharashtra’s Nashik district.'],
 ['UK','NATURAL LANDMARKS','The Valley of Flowers National Park is located in this Himalayan state.','The Valley of Flowers is in Uttarakhand’s Chamoli district.'],
 ['MN','NATURAL LANDMARKS','Loktak Lake, known for its floating phumdis, is found here.','Loktak Lake is in Manipur.'],
 ['WB','NATURAL LANDMARKS','The Indian part of the Sundarbans mangrove region is in this state.','The Sundarbans extend across West Bengal and Bangladesh.'],
 ['KL','GEOGRAPHY','The southern stretch of the Western Ghats and the backwaters around Alappuzha are associated with this state.','Kerala lies along India’s southwestern Malabar Coast.'],
 ['TN','CAPITALS','Tap the state whose capital is Chennai.','Chennai is the capital of Tamil Nadu.'],
 ['PB','CULTURE','The Golden Temple is located in Amritsar, in this state.','Amritsar is in Punjab.'],
 ['HP','NATURAL LANDMARKS','The hill station of Shimla, once the summer capital of British India, is here.','Shimla is the capital of Himachal Pradesh.'],
 ['UP','HISTORY','The Taj Mahal stands in Agra, in this state.','Agra is in Uttar Pradesh.'],
 ['AR','GEOGRAPHY','Tawang Monastery, one of the largest Buddhist monasteries in India, is here.','Tawang is in Arunachal Pradesh.'],
 ['TG','CAPITALS','Hyderabad is the capital of this state.','Hyderabad is the capital of Telangana.'],
 ['BR','ANCIENT HISTORY','The ancient city of Nalanda and the remains of its celebrated learning centre are here.','Nalanda is in Bihar.'],
 ['CT','RIVERS','The Chitrakote Falls on the Indravati River are found in this state.','Chitrakote Falls are in Bastar district, Chhattisgarh.'],
 ['GA','COAST','India’s smallest state by area, known for its Konkan coastline, is this one.','Goa is India’s smallest state by area.'],
 ['SK','MOUNTAINS','The world’s third-highest mountain, Kangchenjunga, borders this state.','Sikkim borders the Kangchenjunga massif.'],
 ['LA','GEOGRAPHY','Leh is the largest town and the administrative centre of this Union Territory.','Leh is in Ladakh.'],
 ['JK','GEOGRAPHY','Srinagar and Jammu are the two seasonal capitals associated with this Union Territory.','Jammu and Kashmir is a Union Territory.'],
 ['DL','CAPITALS','India’s national capital territory is this one.','New Delhi is the seat of India’s Union government, within Delhi.'],
 ['AN','ISLANDS','Port Blair is the capital of this island group in the Bay of Bengal.','The Andaman and Nicobar Islands are in the Bay of Bengal.'],
 ['LD','ISLANDS','Kavaratti is the capital of this small Arabian Sea archipelago.','Lakshadweep is India’s smallest Union Territory by area.'],
 ['PY','COAST','A Union Territory with enclaves including Puducherry, Karaikal, Mahe and Yanam is this one.','Puducherry has geographically separated districts on different coasts.'],
 ['CH','PLANNING','The planned city designed by Le Corbusier serves as the capital of Punjab and Haryana and is a Union Territory.','Chandigarh is a Union Territory and the shared capital of both states.'],
 ['DH','UNION TERRITORIES','Daman and Silvassa belong to this combined Union Territory, formed in 2020.','Dadra and Nagar Haveli and Daman and Diu became one Union Territory in January 2020.'],
 ['OD','NATURAL LANDMARKS','Chilika, a large brackish-water lagoon, is on the coast of this state.','Chilika Lake is in Odisha.'],
 ['GJ','NATURAL LANDMARKS','Gir National Park, the last natural habitat of Asiatic lions, is here.','Gir is in Gujarat.'],
 ['HR','HISTORY','The sacred Brahma Sarovar at Kurukshetra is in this state.','Brahma Sarovar is a historic pilgrimage site in Kurukshetra, Haryana.'],
 ['NL','CAPITALS','Kohima is the capital of this north-eastern hill state.','Kohima is the capital of Nagaland.'],
 ['ML','CAPITALS','Shillong, set in the Khasi Hills, is the capital of this state.','Shillong is the capital of Meghalaya, in the Khasi Hills.'],
 ['JH','NATURAL LANDMARKS','Betla National Park, part of the Palamau Tiger Reserve, is in this state.','Betla National Park falls in Latehar district of Jharkhand.'],
 ['TR','HISTORY','Ujjayanta Palace stands in Agartala, the capital of this north-eastern state.','Ujjayanta Palace is in Agartala, the capital of Tripura.'],
 ['MZ','CAPITALS','Aizawl, built along a high ridge, is the capital of this hill state.','Aizawl is the capital of Mizoram and sits on a ridge.'],
 ['AP','CULTURE & HERITAGE','The hill shrine of Sri Venkateswara at Tirumala is in this state.','Tirumala, home of Sri Venkateswara Temple, is in Tirupati district of Andhra Pradesh.'],
  ['JK','WATER BODIES','Wular Lake, one of the largest freshwater lakes in South Asia, lies in this Union Territory.','Wular Lake is in the Kashmir Valley, in Jammu and Kashmir.'],
  ['LA','HIGH-ALTITUDE LAKES','Tso Moriri, a high-altitude lake in the Changthang region, is in this Union Territory.','Tso Moriri is in the Changthang region of Ladakh.'],
  ['PB','WETLANDS','Harike Wetland lies near the meeting point of the Beas and Sutlej rivers in this state.','Harike Wetland is in Punjab, near the Beas–Sutlej confluence.'],
  ['HP','MOUNTAIN PASSES','Rohtang Pass connects the Kullu Valley with the Lahaul region in this state.','Rohtang Pass is in Himachal Pradesh, north of Manali.'],
  ['UK','NATIONAL PARKS','Nanda Devi National Park, part of a UNESCO World Heritage property, is in this Himalayan state.','Nanda Devi National Park is in Uttarakhand.'],
  ['HR','WILDLIFE & WETLANDS','Sultanpur National Park, a bird sanctuary near Gurugram, is in this state.','Sultanpur National Park is in Haryana.'],
  ['DL','ARCHITECTURE & HISTORY','The Red Fort, built by Mughal emperor Shah Jahan, stands in this Union Territory.','The Red Fort is in Old Delhi, within the National Capital Territory of Delhi.'],
  ['AR','NATIONAL PARKS','Namdapha National Park, near the Patkai range, is in this north-eastern state.','Namdapha National Park is in Arunachal Pradesh, in Changlang district.'],
  ['RJ','WILDLIFE & WETLANDS','Keoladeo National Park, a celebrated bird habitat near Bharatpur, is in this state.','Keoladeo National Park is in Rajasthan.'],
  ['UP','RIVERS','The historic Sangam at Prayagraj marks the meeting of the Ganga and Yamuna rivers in this state.','Prayagraj is in Uttar Pradesh, where the Ganga and Yamuna meet.'],
  ['SK','MOUNTAIN PASSES','Nathu La, a historic mountain pass on the route to Tibet, is in this Himalayan state.','Nathu La is in Sikkim, near the India–China border.'],
  ['AS','RIVER ISLANDS','Majuli, a large inhabited river island in the Brahmaputra, belongs to this state.','Majuli is in Assam, in the Brahmaputra River.'],
  ['NL','MODERN HISTORY','The Kohima War Cemetery commemorates Allied soldiers who died during the 1944 Battle of Kohima in this state.','Kohima is the capital of Nagaland and the site of the 1944 battle.'],
  ['CH','URBAN LANDMARKS','Sukhna Lake, a reservoir at the foothills of the Shivalik range, is in this Union Territory.','Sukhna Lake is in Chandigarh.'],
  ['MP','WORLD HERITAGE','The Buddhist monuments at Sanchi, including its famous stupa, are in this state.','Sanchi is in Madhya Pradesh, near Bhopal.'],
  ['BR','BUDDHIST HERITAGE','The remains of the ancient Vikramashila Mahavihara are near Bhagalpur in this state.','Vikramashila was a major Buddhist learning centre in present-day Bihar.'],
  ['ML','CLIMATE & LANDSCAPES','Mawsynram, often cited among the wettest inhabited places on Earth, is in this state.','Mawsynram is in the Khasi Hills of Meghalaya.'],
  ['MN','NATIONAL PARKS','Keibul Lamjao, the world’s only floating national park, is on Loktak Lake in this state.','Keibul Lamjao National Park is in Manipur.'],
  ['GJ','COASTAL LANDSCAPES','The Great Rann, a vast seasonal salt marsh, is found in this state.','The Great Rann of Kutch is in Gujarat.'],
  ['JH','WATERFALLS','Hundru Falls, formed by the Subarnarekha River, is a well-known waterfall in this state.','Hundru Falls is near Ranchi in Jharkhand.'],
  ['WB','RAILWAYS & HERITAGE','The Darjeeling Himalayan Railway, a UNESCO-listed mountain railway, runs through this state.','The Darjeeling Himalayan Railway is in West Bengal.'],
  ['TR','PALACES & LAKES','Neermahal Palace stands in the middle of Rudrasagar Lake in this north-eastern state.','Neermahal is in Tripura.'],
  ['MZ','MOUNTAINS & PARKS','Phawngpui, also called the Blue Mountain, is the highest peak in this state.','Phawngpui is in Mizoram, near the Myanmar border.'],
  ['CT','NATIONAL PARKS','Kanger Valley National Park, known for limestone caves and forest, is in this state.','Kanger Valley National Park is in Chhattisgarh, near Jagdalpur.'],
  ['MH','WORLD HERITAGE','The rock-cut Buddhist caves at Ajanta are in this state.','The Ajanta Caves are in Maharashtra’s Aurangabad region.'],
  ['TG','WORLD HERITAGE','The Kakatiya Rudreshwara (Ramappa) Temple, inscribed on the UNESCO World Heritage List in 2021, is in this state.','Ramappa Temple is near Palampet in Telangana.'],
  ['OD','NATIONAL PARKS','Similipal National Park and Tiger Reserve is in this eastern state.','Similipal is in Mayurbhanj district of Odisha.'],
  ['GA','ARCHITECTURE & HERITAGE','The Basilica of Bom Jesus, a UNESCO-listed church, is in Old Goa in this state.','The Basilica of Bom Jesus is in Goa.'],
  ['KA','WATERFALLS','Jog Falls, created by the Sharavathi River, is in this state.','Jog Falls is in Karnataka’s Shivamogga district.'],
  ['AP','HIGHLANDS & VALLEYS','Araku Valley, known for its hill scenery and coffee plantations, is in this state.','Araku Valley is in the Eastern Ghats of Andhra Pradesh.'],
  ['DH','COASTAL FORTS','The historic Diu Fort overlooks the Arabian Sea in this Union Territory.','Diu is part of the Union Territory of Dadra and Nagar Haveli and Daman and Diu.'],
  ['KL','NATIONAL PARKS','Silent Valley National Park protects a rainforest region in this state.','Silent Valley National Park is in Kerala’s Nilgiri Hills region.'],
  ['TN','RAILWAYS & HERITAGE','The Nilgiri Mountain Railway climbs from Mettupalayam towards Ooty in this state.','The Nilgiri Mountain Railway is in Tamil Nadu and forms part of a UNESCO World Heritage property.'],
  ['PY','COLONIAL ARCHITECTURE','The White Town, with its historic French-era streets, is in the coastal town that gives this Union Territory its name.','Puducherry’s White Town is in the Puducherry district of the Union Territory.'],
  ['LD','ISLANDS & TRANSPORT','Agatti, home to the Union Territory’s airport, is one of the islands in this Arabian Sea archipelago.','Agatti Island is part of Lakshadweep.'],
  ['AN','VOLCANOES & ISLANDS','Barren Island, home to India’s only confirmed active volcano, belongs to this Bay of Bengal island group.','Barren Island is in the Andaman Sea, within the Andaman and Nicobar Islands.']
].map(([target,category,prompt,explain])=>({target,category,prompt,explain}));

setPage({
  slug:'atlas-blitz',
  title:'Atlas Blitz',
  eyebrow:'OPEN ARCADE ORIGINAL  /  02',
  subtitle:'Find the place. Read the map. Trust your sense of direction.',
  mount(api){
    const stage=api.stage;
    let questions=[],index=0,score=0,locked=false,answered=[],mapDoc=null,mapRegions=[],selectedCode=null;

    let challengeMode='mixed';
    const challengeLabels={mixed:'FULL ATLAS',states:'STATES ONLY',territories:'UNION TERRITORIES'};
    const targetLabels={mixed:'regions',states:'states',territories:'Union Territories'};
    function start(mode='mixed'){
      challengeMode=challengeLabels[mode]?mode:'mixed';
      const allowed=Q.filter(q=>{
        const type=BY_CODE[q.target]?.type;
        return challengeMode==='mixed'||(challengeMode==='states'&&type==='State')||(challengeMode==='territories'&&type==='Union Territory');
      });
      const targetCount=challengeMode==='territories'?8:10;
      const unique=[];
      for(const q of shuffle(allowed)){
        if(!unique.some(item=>item.target===q.target)) unique.push(q);
        if(unique.length===targetCount) break;
      }
      questions=unique;
      index=0;
      score=0;
      answered=[];
      render();
    }

    function render(){
      stage.innerHTML=`
        <div class="atlas-layout">
          <section class="atlas-map-panel">
            <div class="atlas-map-topline">
              <div><span class="eyebrow">INDIA / NATIONAL ATLAS</span><strong>THE REGIONAL MAP</strong></div>
              <span class="atlas-map-count">28 STATES <i>·</i> 8 UNION TERRITORIES</span>
            </div>
            <div class="atlas-map-stage">
              <div class="atlas-map-grid" aria-hidden="true"></div>
              <object id="india-map-object" class="india-map-object" type="image/svg+xml" data="../../assets/maps/india-states.svg" aria-label="Interactive map of India's 28 states and 8 Union Territories">
                <span>Map unavailable. Use the region selector below.</span>
              </object>
              <div class="atlas-map-caption"><span>▲ NORTH</span><span>INDIA / 36 REGIONS</span><span>NOT TO SCALE</span></div>
            </div>
            <div class="atlas-map-readout" id="atlas-map-readout"><span class="readout-dot"></span><span>SELECT A REGION ON THE MAP</span><b>36 / 36</b></div>
            <div class="atlas-region-picker">
              <label for="atlas-region-select">SMALL OR REMOTE REGION?</label>
              <div class="atlas-picker-controls">
                <select id="atlas-region-select">
                  <option value="">Choose a state or Union Territory…</option>
                  ${REGIONS.map(r=>`<option value="${r.code}">${esc(r.name)} · ${r.type==='State'?'STATE':'UT'}</option>`).join('')}
                </select>
                <button class="button secondary" id="atlas-region-submit" type="button">SELECT ↗</button>
              </div>
            </div>
            <div class="atlas-map-legend"><span><i class="legend-region"></i> REGION</span><span><i class="legend-hover"></i> HOVER / FOCUS</span><span><i class="legend-picked"></i> YOUR PICK</span><span><i class="legend-answer"></i> CORRECT ANSWER</span></div>
          </section>
          <aside class="atlas-side">
            <div class="eyebrow">MAP CHALLENGE / ${String(index+1).padStart(2,'0')}</div>
            <div class="atlas-mode-switch" role="group" aria-label="Choose an atlas challenge">
              <button type="button" data-challenge-mode="mixed" class="${challengeMode==='mixed'?'active':''}" aria-pressed="${challengeMode==='mixed'}">FULL ATLAS · 10</button>
              <button type="button" data-challenge-mode="states" class="${challengeMode==='states'?'active':''}" aria-pressed="${challengeMode==='states'}">STATES · 10</button>
              <button type="button" data-challenge-mode="territories" class="${challengeMode==='territories'?'active':''}" aria-pressed="${challengeMode==='territories'}">UTs · 08</button>
            </div>
            <h2>FIND THE PLACE.</h2>
            <p class="atlas-instructions">Read the clue, then select the correct region on the map. Every correct answer earns 100 points.</p>
            <div class="clue-box"><small id="atlas-category"></small><b id="atlas-clue"></b></div>
            <div class="atlas-progress"><span>QUESTION <strong id="atlas-question-count"></strong></span><span>SCORE <strong id="atlas-score"></strong></span></div>
            <div id="atlas-feedback" aria-live="polite"></div>
            <div class="atlas-controls"><span class="tag">+100 / CORRECT</span><button class="button" id="next-question" type="button" hidden>NEXT CLUE ↗</button></div>
            <div class="atlas-side-note"><span class="atlas-compass">✳</span><span>36 REGION EXPEDITION<br><b>Explore the whole map.</b></span></div>
          </aside>
        </div>`;

      stage.querySelectorAll('[data-challenge-mode]').forEach(btn=>btn.addEventListener('click',()=>start(btn.dataset.challengeMode)));
      const mapObject=stage.querySelector('#india-map-object');
      mapObject.addEventListener('load',bindMap,{once:true});
      mapObject.addEventListener('error',()=>{stage.querySelector('#atlas-map-readout').lastElementChild.textContent='USE REGION SELECTOR';},{once:true});
      stage.querySelector('#atlas-region-submit').addEventListener('click',()=>{
        const code=stage.querySelector('#atlas-region-select').value;
        if(code) choose(code);
      });
      stage.querySelector('#atlas-region-select').addEventListener('keydown',event=>{
        if(event.key==='Enter'){
          const code=event.currentTarget.value;
          if(code) choose(code);
        }
      });
      stage.querySelector('#next-question').addEventListener('click',()=>{
        index++;
        if(index>=questions.length){finish();return;}
        updateQuestion();
      });
      updateQuestion();
    }

    function bindMap(){
      const object=stage.querySelector('#india-map-object');
      mapDoc=object?.contentDocument;
      const svg=mapDoc?.querySelector('svg');
      if(!svg) return;
      svg.setAttribute('preserveAspectRatio','xMidYMid meet');
      svg.setAttribute('width','100%');
      svg.setAttribute('height','100%');
      const style=mapDoc.createElementNS('http://www.w3.org/2000/svg','style');
      style.textContent=`
        .map-region{cursor:pointer;outline:none}
        .map-region path{fill:#f4f1e7;stroke:#74877b;stroke-width:1.55;stroke-linejoin:round;vector-effect:non-scaling-stroke;transition:fill .16s,stroke .16s,opacity .16s}
        .map-region:hover path,.map-region:focus path,.map-region.is-hover path{fill:#e9bf78;stroke:#9b6b3b;stroke-width:2.1}
        .map-region.is-correct path{fill:#5f866e;stroke:#345b46;stroke-width:2.2}
        .map-region.is-selected:not(.is-correct) path{fill:#d95d39;stroke:#9f422c;stroke-width:2.2}
        .map-region.is-muted path{opacity:.72}
      `;
      svg.insertBefore(style,svg.firstChild);
      mapRegions=[...svg.querySelectorAll('.map-region')];
      mapRegions.forEach(region=>{
        const item=BY_SLUG[region.dataset.slug];
        if(!item) return;
        region.dataset.code=item.code;
        region.setAttribute('role','button');
        region.setAttribute('tabindex','0');
        region.setAttribute('aria-label',`${item.name}, ${item.type}. Select region.`);
        region.addEventListener('click',()=>choose(item.code));
        region.addEventListener('keydown',event=>{
          if(event.key==='Enter'||event.key===' '){
            event.preventDefault();
            choose(item.code);
          }
        });
        region.addEventListener('mouseenter',()=>showRegion(item));
        region.addEventListener('focus',()=>showRegion(item));
        region.addEventListener('mouseleave',()=>restoreReadout());
        region.addEventListener('blur',()=>restoreReadout());
      });
      restoreReadout();
      updateMapState();
    }

    function showRegion(region){
      const readout=stage.querySelector('#atlas-map-readout');
      if(!readout) return;
      readout.children[1].textContent=region.name.toUpperCase();
      readout.lastElementChild.textContent=region.type==='State'?'STATE':'UNION TERRITORY';
    }

    function restoreReadout(){
      const readout=stage.querySelector('#atlas-map-readout');
      if(!readout) return;
      const q=questions[index];
      if(locked&&q){
        const target=BY_CODE[q.target];
        readout.children[1].textContent=target?.name.toUpperCase()||'ANSWER REVEALED';
        readout.lastElementChild.textContent='ANSWER';
      }else{
        readout.children[1].textContent='SELECT A REGION ON THE MAP';
        readout.lastElementChild.textContent='36 / 36';
      }
    }

    function updateMapState(){
      mapRegions.forEach(region=>{
        region.classList.remove('is-correct','is-selected','is-muted');
        region.setAttribute('aria-disabled',locked?'true':'false');
      });
      if(locked&&questions[index]){
        const targetCode=questions[index].target;
        mapRegions.forEach(region=>{
          if(region.dataset.code===targetCode) region.classList.add('is-correct');
          else region.classList.add('is-muted');
          if(region.dataset.code===selectedCode&&selectedCode!==targetCode) region.classList.add('is-selected');
        });
      }
    }

    function updateQuestion(){
      locked=false;
      selectedCode=null;
      updateMapState();
      const q=questions[index];
      stage.querySelector('#atlas-category').textContent=q.category;
      stage.querySelector('#atlas-clue').textContent=q.prompt;
      stage.querySelector('#atlas-question-count').textContent=`${index+1} / ${questions.length}`;
      stage.querySelector('#atlas-score').textContent=score;
      stage.querySelector('#atlas-feedback').innerHTML='';
      stage.querySelector('#next-question').hidden=true;
      stage.querySelector('#atlas-region-select').value='';
      stage.querySelector('#atlas-region-submit').disabled=false;
      restoreReadout();
    }

    function choose(code){
      if(locked) return;
      const q=questions[index];
      if(!q||!BY_CODE[code]) return;
      locked=true;
      selectedCode=code;
      const correct=code===q.target;
      const target=BY_CODE[q.target];
      const selected=BY_CODE[code];
      if(correct) score+=100;
      answered.push(correct);
      mapRegions.forEach(region=>{
        const regionCode=region.dataset.code;
        if(regionCode===q.target) region.classList.add('is-correct');
        else region.classList.add('is-muted');
        if(regionCode===code&&!correct) region.classList.add('is-selected');
        region.setAttribute('aria-disabled','true');
      });
      const feedback=stage.querySelector('#atlas-feedback');
      feedback.className='atlas-feedback '+(correct?'is-correct':'is-wrong');
      feedback.innerHTML=`<b>${correct?'ON THE MAP. +100 POINTS':'NOT QUITE. THE ANSWER IS '+esc(target.name.toUpperCase())+'.'}</b><span>${esc(q.explain)}</span>`;
      stage.querySelector('#atlas-score').textContent=score;
      stage.querySelector('#atlas-region-submit').disabled=true;
      stage.querySelector('#atlas-region-select').disabled=true;
      const next=stage.querySelector('#next-question');
      next.hidden=false;
      next.textContent=index===questions.length-1?'SEE YOUR RESULT ↗':'NEXT CLUE ↗';
      showRegion(target);
    }

    function finish(){
      api.record(score,{questions:questions.length,correct:answered.filter(Boolean).length,mode:challengeMode});
      stage.innerHTML=`<section class="result-panel">
        <div class="eyebrow">ATLAS BLITZ / EXPEDITION COMPLETE</div>
        <h2>YOU KNOW YOUR WAY AROUND.</h2>
        <div class="result-number">${score}<small style="font:500 12px var(--mono);color:#bec6b8"> / ${questions.length*100} POINTS</small></div>
        <p>You located ${answered.filter(Boolean).length} of ${questions.length} ${targetLabels[challengeMode]}. ${score===questions.length*100?'Flawless navigation. You know this atlas inside out.':score>=700?'Strong geographical instincts. There are a few more corners to learn.':'The map has more secrets. Study the clues and try another expedition.'}</p>
        <div class="button-row"><button class="button" id="atlas-again">ANOTHER EXPEDITION</button><button class="button secondary" id="atlas-share">SHARE RESULT ↗</button></div>
      </section>`;
      stage.querySelector('#atlas-again').addEventListener('click',start);
      stage.querySelector('#atlas-share').addEventListener('click',()=>api.share({points:score,unit:'POINTS',detail:`${challengeLabels[challengeMode]} · ${answered.filter(Boolean).length}/${questions.length} correct`}));
    }

    start();
  }
});
