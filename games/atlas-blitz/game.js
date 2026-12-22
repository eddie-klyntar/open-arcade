import { setPage, shuffle, esc } from '../../shared/core.js';
const PLACES = [
 ['JK','Jammu and Kashmir',4,1],['LA','Ladakh',5,1],['PB','Punjab',3,2],['HP','Himachal Pradesh',4,2],['UK','Uttarakhand',5,2],
 ['HR','Haryana',4,3],['DL','Delhi',5,3],['AR','Arunachal Pradesh',10,3],['RJ','Rajasthan',2,4],['UP','Uttar Pradesh',5,4],['SK','Sikkim',8,4],['AS','Assam',9,4],['NL','Nagaland',10,4],['CH','Chandigarh',6,3],
 ['MP','Madhya Pradesh',4,5],['BR','Bihar',6,5],['ML','Meghalaya',8,5],['MN','Manipur',9,5],['GJ','Gujarat',2,6],['JH','Jharkhand',6,6],['WB','West Bengal',7,6],['TR','Tripura',8,6],['MZ','Mizoram',9,6],['CT','Chhattisgarh',5,6],
 ['MH','Maharashtra',3,7],['TG','Telangana',4,7],['OD','Odisha',7,7],['GA','Goa',3,8],['KA','Karnataka',4,8],['AP','Andhra Pradesh',5,8],['DH','Dadra and Nagar Haveli and Daman and Diu',2,8],['KL','Kerala',4,9],['TN','Tamil Nadu',5,9],['PY','Puducherry',6,9],['LD','Lakshadweep',1,10],['AN','Andaman and Nicobar Islands',10,10]
].map(([code,name,col,row])=>({code,name,col,row}));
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
 ['GJ','NATURAL LANDMARKS','Gir National Park, the last natural habitat of Asiatic lions, is here.','Gir is in Gujarat.']
].map(([target,category,prompt,explain])=>({target,category,prompt,explain}));
setPage({slug:'atlas-blitz',title:'Atlas Blitz',eyebrow:'OPEN ARCADE ORIGINAL  /  02',subtitle:'Find the place. Read the map. Trust your sense of direction.',mount(api){
 const stage=api.stage;let questions=[],index=0,score=0,locked=false,answered=[];
 function start(){const unique=[];for(const q of shuffle(Q)){if(!unique.some(item=>item.target===q.target))unique.push(q);if(unique.length===10)break;}questions=unique;index=0;score=0;answered=[];render();}
 function render(){
  if(index>=questions.length){finish();return;}
  const q=questions[index];locked=false;
  stage.innerHTML=`<div class="atlas-layout"><section class="atlas-map-panel"><div class="map-topline"><span>INDIA / STATE & UNION TERRITORY TILE ATLAS</span><span>MAP 01—36</span></div><div class="tile-map" role="group" aria-label="Schematic tile map of Indian states and union territories">${PLACES.map(p=>`<button class="map-tile" style="--c:${p.col};--r:${p.row}" data-code="${p.code}" title="${esc(p.name)}" aria-label="${esc(p.name)}">${p.code}</button>`).join('')}</div><div class="map-sea-label">ARABIAN SEA ← &nbsp;&nbsp; SCHEMATIC TILE MAP · NOT TO SCALE &nbsp;&nbsp; → BAY OF BENGAL</div><div class="atlas-key"><span>Correct territory</span><span>Your selection</span></div></section><aside class="atlas-side"><div class="eyebrow">MAP CHALLENGE / ${String(index+1).padStart(2,'0')}</div><h2>FIND THE PLACE.</h2><p>Read the clue, then tap the correct tile on the map. Every correct answer earns 100 points.</p><div class="clue-box"><small>${esc(q.category)}</small><b>${esc(q.prompt)}</b></div><div class="atlas-progress"><span>QUESTION <strong>${index+1} / 10</strong></span><span>SCORE <strong>${score}</strong></span></div><div id="atlas-feedback"></div><div class="atlas-controls"><span class="tag">+100 / CORRECT</span><button class="button" id="next-question" hidden>NEXT CLUE ↗</button></div></aside></div>`;
  stage.querySelectorAll('.map-tile').forEach(tile=>tile.addEventListener('click',()=>choose(tile.dataset.code)));
  stage.querySelector('#next-question').addEventListener('click',()=>{index++;render();});
 }
 function choose(code){if(locked)return;locked=true;const q=questions[index],correct=code===q.target,place=PLACES.find(p=>p.code===q.target);if(correct)score+=100;answered.push(correct);
  stage.querySelectorAll('.map-tile').forEach(tile=>{tile.disabled=true;if(tile.dataset.code===q.target)tile.classList.add('correct');if(tile.dataset.code===code&&!correct)tile.classList.add('wrong');});
  stage.querySelector('#atlas-feedback').innerHTML=`<div class="atlas-feedback"><b>${correct?'ON THE MAP. +100 POINTS':'NOT QUITE. THE ANSWER IS '+esc(place.name.toUpperCase())+'.'}</b><br>${esc(q.explain)}</div>`;
  const next=stage.querySelector('#next-question');next.hidden=false;next.textContent=index===9?'SEE YOUR RESULT ↗':'NEXT CLUE ↗';
 }
 function finish(){api.record(score,{questions:10,correct:answered.filter(Boolean).length});stage.innerHTML=`<section class="result-panel"><div class="eyebrow">ATLAS BLITZ / EXPEDITION COMPLETE</div><h2>YOU KNOW YOUR WAY AROUND.</h2><div class="result-number">${score}<small style="font:500 12px var(--mono);color:#bec6b8"> / 1,000 POINTS</small></div><p>You located ${answered.filter(Boolean).length} of 10 places. ${score===1000?'Flawless navigation. You know this atlas inside out.':score>=700?'Strong geographical instincts. There are a few more corners to learn.':'The map has more secrets. Study the clues and try another expedition.'}</p><div class="button-row"><button class="button" id="atlas-again">ANOTHER EXPEDITION</button><button class="button secondary" id="atlas-share">SHARE RESULT ↗</button></div></section>`;stage.querySelector('#atlas-again').addEventListener('click',start);stage.querySelector('#atlas-share').addEventListener('click',()=>api.share({points:score,unit:'POINTS',detail:`${answered.filter(Boolean).length}/10 locations found`}));}
 start();
}});
