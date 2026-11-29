/* Budventure mobile web app. Uses the pure budget model (model.js) and the Simit mascot (simit.js).
   All data stays in this browser's localStorage, shared with the classic walkthrough (classic.html). */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const euro=n=>(n<0?'−':'')+'€'+new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.abs(n));
const lira=n=>(n<0?'−':'')+'₺'+new Intl.NumberFormat('en-US',{maximumFractionDigits:Math.abs(n)<100&&n%1?2:0}).format(Math.abs(n));
const cityName=k=>Budget.cities[k].label;
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);

const cityMeta={
 Istanbul:{emoji:'⛴️',line:'Two continents, ferries and çay on every corner.',cat:'İstanbul? That’s my home! I know every simit cart in town.',tip:'Ferries are public transport here: same card, best views in the city.'},
 Ankara:{emoji:'🏛️',line:'The capital: big campuses, calm streets.',cat:'Ankara is calm and full of students. Your lira goes a bit further here.',tip:'EGO’s unlimited student pass is great value once you have your student card.'},
 Izmir:{emoji:'🌊',line:'Sea breeze, Kordon sunsets and boyoz.',cat:'İzmir! Sea breeze and boyoz breakfasts. Purrfect.',tip:'İzmir’s youth pass gives 100 rides, not unlimited. Count your trips.'},
 Eskisehir:{emoji:'🚋',line:'A true student city by the Porsuk river.',cat:'Eskişehir is full of students, and the cheapest city on my list.',tip:'Trams cover most of Eskişehir. Walking covers the rest.'},
 Antalya:{emoji:'☀️',line:'Sun, sea and the old town of Kaleiçi.',cat:'Antalya: sunshine all semester. Pack sunscreen, not a big budget.',tip:'Prices near the tourist areas are higher. Shop where locals shop.'}
};
const housingMeta=[['Student residence','🏢','Dorm','A private student residence, shared room'],['Shared apartment','🏠','Shared flat','Your own room, shared kitchen'],['Private apartment','🔑','Studio','A place all to yourself']];
const lifeEmoji=['🪙','☕','⚖️','✨'];
const categories=[['Food','🍲'],['Transport','🚇'],['Activities','🎟️'],['Personal','🧴'],['Phone','📱'],['Housing','🏠']];
const quick=[['🫖','Çay','Food',25],['🥯','Simit','Food',25],['☕','Coffee','Food',120],['🍲','Lunch','Food',350],['🛒','Groceries','Food',600],['🚇','Transit ride','Transport',27],['🎬','Night out','Activities',400],['🧴','Personal','Personal',150]];
const picks=[['🍲','Neighbourhood Lokanta','Home-style daily dishes','Food',350],['🥗','Campus Table','A simple, generous lunch','Food',220],['🫖','Çay Garden','Tea and simit between classes','Food',60],['☕','Corner Coffee','Study tables, fresh coffee','Food',120],['🌳','City Park','A free walk outdoors','Activities',0],['🎨','Small Gallery','Student admission','Activities',150],['🎬','Film Night','Independent cinema','Activities',250]];
const tips=['Ask for “öğrenci indirimi” (student discount) at museums and cinemas.','An esnaf lokantası serves home-style food at prices students love.','Carry a little cash: small shops and some minibuses may not take cards.','Bargaining is normal at bazaars, not in supermarkets.','Saying yes to a çay is the cheapest way to make friends here.','Log the small stuff too. Every çay makes my forecast smarter.','Your e-Devlet password (from PTT) unlocks many official services, IMEI registration included.'];

let state=load(),ui={tab:'home',ob:0,sheet:null,say:null,reaction:null,confirmReset:false,tip:0},deferredInstall=null;

function load(){let raw=null;try{raw=JSON.parse(localStorage.getItem('budventure-v3')||localStorage.getItem('budventure-v2')||localStorage.getItem('budventure-v1')||'null')}catch{}return Budget.normalize(raw)}
function persist(){try{localStorage.setItem('budventure-v3',JSON.stringify(state));return true}catch{toast('Storage is full or unavailable. Your change was not saved.');return false}}
function toast(t){const el=$('#toast');if(!el)return;el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3800)}
function istanbulHour(){return Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',hour12:false}).format(new Date()))%24}
function greeting(h=istanbulHour()){return h<5?['İyi geceler','Good night']:h<12?['Günaydın','Good morning']:h<18?['İyi günler','Good afternoon']:h<23?['İyi akşamlar','Good evening']:['İyi geceler','Good night']}
function daysBetween(a,b){return Budget.day(b)-Budget.day(a)}
function inTrip(date,c){return date>=state.start&&date<c.end&&date<=Budget.today()}

/* ---------- Simit's mood and words ---------- */
function mood(c,t,st,h=istanbulHour()){
 if(c.remaining<0||(!c.before&&!c.ended&&t.left<0))return 'worried';
 if(st.count>=3&&st.today)return 'party';
 if(h>=23||h<5)return 'sleepy';
 return 'happy'}
function imeiInfo(c){const x=c.setup.find(i=>i.id==='imei');if(!x||!x.included||x.remainingTRY<=0)return null;return {days:daysBetween(Budget.today(),c.imeiDeadline),date:c.imeiDeadline,item:x}}
function message(c,t,st){
 const name=esc(state.name.split(' ')[0]),im=imeiInfo(c);
 if(c.ended)return `Your trip is over, ${name}. What an adventure! Your history stays here.`;
 if(c.before){const d=daysBetween(Budget.today(),state.start);return `${d} day${d===1?'':'s'} until ${cityName(state.city)}! Let’s tick off your arrival quests first.`}
 if(im&&im.days<=30)return im.days>=0?`Your phone may be blocked in <b>${im.days} days</b>. Let’s look at the IMEI quest.`:'Your phone is past the ~120-day limit. Check the IMEI quest.';
 if(c.remaining<0)return 'We’ve spent more than the whole budget. Let’s look at the plan together.';
 if(t.left<0)return `We went <b>${lira(-t.left)}</b> over today. No stress: I’ll spread it over the coming days.`;
 if(!st.today)return `Log today’s spending, ${name}. Even a çay counts! Spent nothing? Tell me and keep your 🐟 streak.`;
 if(st.count>=3)return `🐟 ${st.count}-day streak! You still have <b>${lira(t.left)}</b> for today.`;
 return `Nice! You still have <b>${lira(t.left)}</b> for today. Maybe a simit by the water?`}

/* ---------- Onboarding ---------- */
const OB_LAST=8;
function obStep(){
 const c=Budget.calculate(state),days=c.days;
 switch(ui.ob){
  case 0:return {mood:'happy',size:170,say:'Merhaba! I’m <b>Simit</b>, an İstanbul street cat. I’ll help your euros last the whole semester.',body:`<h1 class="obtitle">Your semester in Türkiye,<br><em>budgeted.</em></h1><p class="muted center">Euro grant in, lira life out. Rent, paperwork, phone, çay: I’ll plan it with you. Everything stays on your phone.</p>`,next:'Let’s go'};
  case 1:return {mood:'curious',say:'First things first. What should I call you?',body:`<label class="field"><span>Your first name</span><input id="obname" maxlength="60" autocomplete="given-name" placeholder="e.g. Lena" value="${esc(state.name)}" oninput="state.name=this.value" onkeydown="if(event.key==='Enter')obNext()"></label>`,next:'Continue'};
  case 2:return {mood:'happy',say:ui.say||`Nice to meet you, ${esc(state.name.split(' ')[0])}! Which city are you heading to?`,body:`<div class="cards">${Object.keys(Budget.cities).map(k=>`<button class="choice ${state.city===k?'on':''}" onclick="pickCity('${k}')"><span class="emoji">${cityMeta[k].emoji}</span><span><b>${cityName(k)}</b><small>${cityMeta[k].line}</small></span></button>`).join('')}</div>`,next:'Continue'};
  case 3:return {mood:'curious',say:'When do you arrive, and how long will you stay?',body:`<label class="field"><span>Arrival date</span><input id="obstart" type="date" value="${state.start}" onchange="setStart(this.value)"></label><div class="field"><span>Length of stay</span><div class="chips">${[3,4,5,6,9,12].map(m=>`<button class="chip ${state.months===m?'on':''}" onclick="setMonths(${m})">${m} months</button>`).join('')}</div></div><p class="muted">That’s <b>${days} days</b>, until ${c.end}.</p>`,next:'Continue'};
  case 4:return {mood:'curious',say:'How much money do you have for the whole stay? Grant plus savings, in euros. I’ll do the lira maths.',body:`<label class="field money"><span>Total funding</span><div class="moneyin"><i>€</i><input id="obbudget" type="number" inputmode="decimal" min="1" max="1000000" step="50" value="${state.budget}" oninput="setBudget(this.value,'input')"></div></label><input id="obrange" class="range" type="range" min="500" max="15000" step="100" value="${Math.min(15000,Math.max(500,state.budget))}" oninput="setBudget(this.value,'range')" aria-label="Funding slider"><p class="conv" id="obconv">${convLine()}</p>`,next:'Continue'};
  case 5:return {mood:'happy',say:'Where will you live? Rent is the biggest piece of the budget.',body:`<div class="cards">${housingMeta.map(h=>`<button class="choice ${state.housing===h[0]?'on':''}" onclick="pick('housing','${h[0]}')"><span class="emoji">${h[1]}</span><span><b>${h[2]}</b><small>${h[3]} · about ${lira(Budget.calculate({...state,housing:h[0]}).rows[0][1])}/month</small></span></button>`).join('')}</div>`,next:'Continue'};
  case 6:return {mood:'happy',say:'Which life feels like you? Your priorities, not your income.',body:`<div class="cards">${Budget.lifestyles.map((l,i)=>`<button class="choice ${state.profile===i?'on':''}" onclick="pick('profile',${i})"><span class="emoji">${lifeEmoji[i]}</span><span><b>${l[0]}</b><small>${l[2]}</small></span></button>`).join('')}</div>`,next:'Continue'};
  case 7:{const bring=state.setup.imei!==false;return {mood:days>120&&bring?'curious':'happy',say:days>120?(bring?`Important: a phone from abroad works with a Turkish SIM for about <b>120 days</b>. Your stay is ${days} days, so it would be blocked around <b>${c.imeiDeadline}</b> unless you register it. I’ll reserve the fee.`:'Okay! No IMEI fee for you. You’ll still need a local SIM.'):`Your stay is ${days} days, under the ~120-day limit for phones from abroad, so you likely won’t need to register yours.`,body:`<div class="cards"><button class="choice ${bring?'on':''}" onclick="setPhone(true)"><span class="emoji">📱</span><span><b>I’m bringing my phone</b><small>IMEI registration is ${lira(Budget.calculate({...state,setup:{...state.setup,imei:true}}).setup.find(x=>x.id==='imei').cost)} for stays past ~120 days</small></span></button><button class="choice ${!bring?'on':''}" onclick="setPhone(false)"><span class="emoji">🛍️</span><span><b>I’ll use a phone bought in Türkiye</b><small>No IMEI fee, just a local SIM</small></span></button></div>`,next:'Show my plan'}}
  default:{const fits=!c.short;return {mood:fits?'party':'worried',say:fits?`Your plan works, ${esc(state.name.split(' ')[0])}! This is what you can spend each day on food, fun and the little things.`:`Hmm, your funding is about <b>${euro(c.short)}</b> short for this plan. A dorm or Budget Saver helps, or start anyway and I’ll keep you on track.`,body:`<div class="reveal"><small>SAFE DAILY ALLOWANCE</small><b id="reveal" data-value="${c.daily}">${lira(c.daily)}</b><span>after rent, transport, phone, paperwork and a 10% emergency reserve</span></div><div class="facts"><div><small>Monthly need</small><b>${lira(c.monthly)}</b><span>≈ ${euro(c.monthlyEUR)}</span></div><div><small>Arrival & paperwork</small><b>${euro(c.setupRemaining)}</b><span>reserved</span></div><div><small>${fits?'Cushion':'Short by'}</small><b class="${fits?'good':'bad'}">${euro(fits?state.budget-c.total:c.short)}</b><span>for ${state.months} months</span></div></div>${fits?'':'<button class="btn ghost" onclick="ui.ob=5;render()">Adjust housing or lifestyle</button>'}`,next:fits?'Start my adventure':'Start anyway'}}
 }}
function convLine(){return `≈ <b>${lira(state.budget*state.rate)}</b> at ₺${state.rate}/€ <small>(TCMB, ${Budget.RATE_DEFAULT.date}; editable later)</small>`}
function onboarding(){
 const s=obStep(),pct=Math.round(ui.ob/OB_LAST*100);
 return `<div class="ob step${ui.ob}">${ui.ob?`<div class="obtop"><button class="iconbtn" onclick="obBack()" aria-label="Back">←</button><div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>`:'<div class="obtop brandtop"><img src="assets/budventure-logo.png" alt="Budventure" class="oblogo"></div>'}
 <div class="obcat ${ui.ob?'':'hero'}"><div class="catwrap hop" onclick="petCat()">${Simit.svg(s.mood,s.size||104)}</div><div class="bubble" aria-live="polite">${s.say}</div></div>
 <div class="obbody">${s.body}</div>
 <div class="obfoot"><button class="btn primary big" onclick="obNext()">${s.next}</button>${ui.ob===0?'<p class="tiny center">A budgeting tool, not financial advice. No account, no server.</p>':''}</div></div>`}
function obNext(){
 if(ui.ob===1){state.name=($('#obname')?.value??state.name).trim();if(!state.name){toast('Tell Simit your name first 🐾');return}}
 if(ui.ob===4&&!(state.budget>=1&&state.budget<=1000000)){toast('Enter your funding in euros, between €1 and €1,000,000.');return}
 if(ui.ob>=OB_LAST){finishOnboarding();return}
 ui.ob++;ui.say=null;render()}
function obBack(){if(ui.ob>0){ui.ob--;ui.say=null;render()}}
function pickCity(k){state.city=k;ui.say=cityMeta[k].cat;render()}
function pick(key,value){state[key]=value;render()}
function setStart(v){if(v&&Number.isFinite(Budget.day(v))){state.start=v;render()}}
function setMonths(m){state.months=m;render()}
function setPhone(bring){state.setup.imei=bring?null:false;render()}
function setBudget(v,from){const n=Number(v);if(!Number.isFinite(n))return;state.budget=n;if(from==='range'&&$('#obbudget'))$('#obbudget').value=n;if(from==='input'&&$('#obrange'))$('#obrange').value=Math.min(15000,Math.max(500,n));if($('#obconv'))$('#obconv').innerHTML=convLine()}
function finishOnboarding(){state.created=true;state.cityReview=false;if(persist()){ui.tab='home';ui.reaction={mood:'party',text:`Welcome to ${cityName(state.city)}, ${esc(state.name.split(' ')[0])}! I’ll be right here. Tap me any time for a tip.`};render();confetti()}}

/* ---------- App screens ---------- */
function ring(value,total,label,sub){const pct=total>0?Math.max(0,Math.min(1,value/total)):0,r=52,len=2*Math.PI*r;return `<div class="ring ${value<0?'over':''}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="track"/><circle cx="60" cy="60" r="${r}" class="fill" stroke-dasharray="${len*pct} ${len}" transform="rotate(-90 60 60)"/></svg><div><b>${label}</b><small>${sub}</small></div></div>`}
function home(c,t,st){
 const m=ui.reaction?.mood||mood(c,t,st),say=ui.reaction?.text||message(c,t,st),setupDone=c.setup.filter(x=>x.included&&x.remainingTRY<=0).length,setupAll=c.setup.filter(x=>x.included).length,im=imeiInfo(c);
 const during=!c.before&&!c.ended,affordable=picks.filter(p=>p[4]<=Math.max(0,t.left)).slice(0,3);
 return `<section class="catcard"><div class="catwrap hop" onclick="petCat()" title="Tap Simit">${Simit.svg(m,92)}</div><div class="bubble" aria-live="polite">${say}</div></section>
 <section class="card today">${during?ring(t.left,t.start,lira(t.left),`left today of ${lira(t.start)}`):c.before?ring(1,1,lira(c.daily),'planned per day'):ring(0,1,'Trip complete','see your story in Me')}
 <div class="todayside"><div><small>Unspent funding</small><b>${euro(c.remaining)}</b><span>≈ ${lira(c.remainingTRY)}</span></div><div><small>${c.before?'Trip starts':'Days left'}</small><b>${c.before?esc(state.start):c.remainingDays}</b><span>${cityName(state.city)} ${cityMeta[state.city].emoji}</span></div></div></section>
 ${during?`<section><h2 class="h">Quick add</h2><div class="quick">${quick.map((q,i)=>`<button onclick="openAdd(${i})"><span>${q[0]}</span>${q[1]}<small>${lira(q[3])}</small></button>`).join('')}</div>${!st.today?`<button class="btn soft wide" onclick="checkIn()">🐟 I spent nothing today</button>`:''}</section>`:''}
 <button class="card questcard" onclick="go('arrival')"><div><small>ARRIVAL QUESTS</small><b>${setupDone}/${setupAll} done</b><div class="bar"><i style="width:${setupAll?setupDone/setupAll*100:0}%"></i></div></div><div class="questside">${im?`<b class="${im.days<=30?'bad':''}">${Math.max(0,im.days)}</b><small>days until the IMEI limit</small>`:'<b>🧳</b><small>Residence, insurance, SIM, card</small>'}</div></button>
 ${during?`<section><h2 class="h">Simit’s picks for today <small>demo places</small></h2>${affordable.length?affordable.map(p=>`<div class="pick"><span class="emoji">${p[0]}</span><div><b>${p[1]}</b><small>${p[2]}</small></div><button class="btn mini" onclick="openAdd(null,'${p[1]}','${p[3]}',${p[4]})">${p[4]?lira(p[4]):'Free'}</button></div>`).join(''):'<p class="muted">Today’s budget is used up. Parks, seaside walks and a çay with friends cost little or nothing. 🐾</p>'}</section>`:''}
 <section><h2 class="h">Recent</h2>${recentList(4)}</section>`}
function recentList(n){const list=state.expenses.slice().sort((a,b)=>b.date.localeCompare(a.date)||0).slice(0,n);return list.length?`<div class="list">${list.map(e=>`<div class="row"><span class="emoji">${e.category==='Setup'?'🧳':(categories.find(x=>x[0]===e.category)||['','🧾'])[1]}</span><div><b>${esc(e.title||e.category)}</b><small>${esc(e.date)} · ${esc(e.category==='Setup'?'Arrival & paperwork':e.category)}</small></div><b>${lira(e.amount)}</b>${!e.visitId?`<button class="x" onclick="deleteExpense('${esc(e.id)}')" aria-label="Delete ${esc(e.title||'expense')}">×</button>`:''}</div>`).join('')}</div>`:'<p class="muted">Nothing logged yet. Your first çay is waiting. ☕</p>'}
function plan(c){
 const max=Math.max(...c.rows.map(r=>r[1])),locked=state.expenses.length>0,elapsedPct=c.days?c.elapsed/c.days*100:0,d=Budget.RATE_DEFAULT,a=Budget.ASSUMPTIONS;
 return `<h1 class="screentitle">Your plan</h1>
 <section class="card fund"><small>UNSPENT FUNDING</small><b class="big">${euro(c.remaining)}</b><span>≈ ${lira(c.remainingTRY)} · ${lira(c.spentTRY)} spent so far</span><div class="bar trip"><i style="width:${elapsedPct}%"></i></div><small>${state.start} → ${c.end} · ${c.elapsed}/${c.days} days</small></section>
 <section class="card forecast ${c.projectedGap?'warn':''}"><div class="fhead">${Simit.svg(c.projectedGap?'worried':'happy',54)}<div><small>${c.hasTrend?'BASED ON YOUR RECENT SPENDING':'EARLY ESTIMATE'}</small><b>${c.projectedGap?`Heading for a ${euro(c.projectedGap)} gap`:`On track, ${euro(Math.max(0,state.budget-c.projected))} to spare`}</b></div></div><p class="muted">${c.hasTrend?`Your recent pace is ${lira(c.rate)} a day in flexible spending.`:'Log spending (or tap “I spent nothing today”) on 3 days and I’ll use your real pace.'} Estimated trip total: <b>${euro(c.projected)}</b>.</p></section>
 <section class="card"><h2 class="h">Every month <small>${lira(c.monthly)} ≈ ${euro(c.monthlyEUR)}</small></h2>${c.rows.map(r=>`<div class="barrow"><span>${r[0]}</span><div class="bar"><i style="width:${r[1]/max*100}%"></i></div><b>${lira(r[1])}</b></div>`).join('')}</section>
 <section class="card"><h2 class="h">Money assumptions</h2><label class="field"><span>Exchange rate, ₺ per €1</span><input id="rate" type="number" inputmode="decimal" step="0.01" min="1" max="1000" value="${state.rate}" onchange="setAssumption('rate',this.value)"><small>Default ₺${d.rate}: ${d.source}. Not live: use the rate you actually get.</small></label><div class="two"><label class="field"><span>Lira prices rise, %/month</span><input id="inflation" type="number" step="0.1" min="-5" max="30" value="${state.inflation}" onchange="setAssumption('inflation',this.value)"><small>Default ${a.inflation}%: TÜİK CPI 29.77%/year (Oct 2026).</small></label><label class="field"><span>Lira weakens vs €, %/month</span><input id="fx" type="number" step="0.1" min="-5" max="30" value="${state.fx}" onchange="setAssumption('fx',this.value)"><small>Default ${a.fx}%: estimate from the past year.</small></label></div><p class="tiny">${c.drift>0.05?`Your euros lose about ${c.drift.toFixed(1)}% of their buying power each month.`:c.drift<-0.05?`Your euros gain about ${Math.abs(c.drift).toFixed(1)}% buying power each month.`:'Your euros keep their buying power.'} Assumptions, not forecasts. <button class="link" onclick="resetAssumptions()">Reset</button></p></section>
 <section class="card"><h2 class="h">Trip settings</h2><div class="two"><label class="field"><span>City</span><select ${locked&&!state.cityReview?'disabled':''} onchange="setTrip('city',this.value)">${Object.keys(Budget.cities).map(k=>`<option value="${k}" ${k===state.city?'selected':''}>${cityName(k)}</option>`).join('')}</select></label><label class="field"><span>Months</span><select ${locked?'disabled':''} onchange="setTrip('months',Number(this.value))">${[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>`<option ${m===state.months?'selected':''}>${m}</option>`).join('')}</select></label><label class="field"><span>Housing</span><select onchange="setTrip('housing',this.value)">${housingMeta.map(h=>`<option value="${h[0]}" ${h[0]===state.housing?'selected':''}>${h[2]}</option>`).join('')}</select></label><label class="field"><span>Lifestyle</span><select onchange="setTrip('profile',Number(this.value))">${Budget.lifestyles.map((l,i)=>`<option value="${i}" ${i===state.profile?'selected':''}>${l[0]}</option>`).join('')}</select></label><label class="field"><span>Funding (€)</span><input type="number" min="1" max="1000000" step="50" value="${state.budget}" onchange="setTrip('budget',Number(this.value))"></label></div>${locked?'<p class="tiny">City and dates are locked once you have spending, so your history stays accurate.</p>':''}</section>
 <p class="tiny center">City costs: November 2026 prices, sources and estimates in <a href="assets/SOURCES.md">SOURCES.md</a>. A budgeting tool, not financial advice.</p>`}
function arrival(c){
 const during=!c.before&&!c.ended,im=imeiInfo(c);
 return `<h1 class="screentitle">Arrival quests</h1>
 <section class="catcard small"><div class="catwrap hop" onclick="petCat()">${Simit.svg(ui.reaction?.mood||'curious',70)}</div><div class="bubble" aria-live="polite">${ui.reaction?.text||'Paperwork first, fun after. Every quest you finish frees its reserve.'} Reserved now: <b>${euro(c.setupRemaining)}</b>.</div></section>
 ${im?`<section class="card imei ${im.days<=30?'urgent':''}"><div class="count"><b>${Math.max(0,im.days)}</b><small>days</small></div><div><b>Phone from abroad: IMEI limit</b><p class="muted">Around <b>${im.date}</b> (120 days after arrival) a phone brought from abroad stops working with a Turkish SIM unless its IMEI is registered.</p></div></section>`:''}
 <div class="quests">${c.setup.map(x=>{const done=x.included&&x.remainingTRY<=0;return `<div class="quest ${done?'done':''} ${x.included?'':'off'}"><button class="check" onclick="toggleSetup('${x.id}',${!x.included})" aria-pressed="${x.included}" aria-label="${x.included?'Remove':'Add'} ${esc(x.label)}">${done?'✓':x.included?'':'+'}</button><div class="qbody"><b>${esc(x.label)}</b><small>${lira(x.cost)}${x.perMonth?` · ${state.months} months`:''} · ${x.projected?'estimate for '+state.start.slice(0,4):x.official?'official 2026 tariff':'estimate'}</small><details><summary>What is this?</summary><p>${esc(x.note)}</p></details>${x.included&&x.paid>0&&!done?`<small class="good">Paid ${lira(x.paid)} · ${lira(x.remainingTRY)} left</small>`:''}</div>${x.included&&!done?(during?`<button class="btn mini" onclick="markPaid('${x.id}')">Mark paid</button>`:''):''}</div>`}).join('')}</div>
 ${!during?'<p class="tiny center">You can mark quests as paid once your trip has started.</p>':''}
 <p class="tiny center">Rules and fees change, especially each January. Check with your host university’s international office.</p>`}
function me(c,st){
 const days=[...Array(14)].map((_,i)=>Budget.fromDay(Budget.day(Budget.today())-13+i)),logged=new Set([...state.expenses.map(e=>e.date),...state.checkins]),ios=/iphone|ipad|ipod/i.test(globalThis.navigator?.userAgent||''),standalone=globalThis.navigator?.standalone||globalThis.matchMedia?.('(display-mode: standalone)').matches;
 return `<section class="profilehead"><span class="avatar">${esc(state.name[0]?.toUpperCase()||'B')}</span><div><b>${esc(state.name)}</b><small>${cityName(state.city)} · ${state.start} → ${c.end}</small></div></section>
 <section class="card streakcard"><div class="fish">🐟<b>${st.count}</b></div><div><b>${st.count?`${st.count}-day logging streak`:'Start your streak today'}</b><small>A day counts when you log something or tell Simit you spent nothing.</small><div class="dots">${days.map(d=>`<i class="${logged.has(d)?'on':''} ${d===Budget.today()?'today':''} ${d<state.start?'pre':''}" title="${d}"></i>`).join('')}</div></div></section>
 ${!standalone?`<section class="card install">${Simit.svg('happy',54)}<div><b>Put Budventure on your home screen</b><small>${deferredInstall?'It opens like an app and works offline.':ios?'In Safari: tap Share, then “Add to Home Screen”.':'In your browser menu: “Install app” or “Add to Home screen”.'}</small>${deferredInstall?'<button class="btn mini" onclick="installApp()">Install</button>':''}</div></section>`:''}
 <section><h2 class="h">Spending history <small>${state.expenses.length}</small></h2>${recentList(200)}</section>
 <section class="card"><h2 class="h">Your data</h2><p class="muted">Everything stays on this device: no account, no server, no ads tracking. Clearing your browser data removes it.</p><p class="tiny"><a href="classic.html">Open the classic walkthrough</a> (reviews and receipt photos) · <a href="assets/SOURCES.md">Sources</a></p>${ui.confirmReset?'<div class="two"><button class="btn danger" onclick="resetAll()">Yes, delete everything</button><button class="btn ghost" onclick="ui.confirmReset=false;render()">Keep my data</button></div>':'<button class="btn ghost" onclick="ui.confirmReset=true;render()">Start over</button>'}</section>`}
function addSheet(c){
 const s=ui.sheet,during=!c.before&&!c.ended;
 return `<div class="sheetwrap" onclick="if(event.target===this)closeSheet()"><div class="sheet" role="dialog" aria-modal="true" aria-label="Log spending"><div class="grab"></div>
 ${!during?`<div class="sheetcat">${Simit.svg('sleepy',64)}<p>${c.before?`Spending logs open on <b>${state.start}</b>, when your trip starts. Until then, let’s finish your arrival quests!`:'Your trip is over, so there is nothing more to log.'}</p></div><button class="btn primary big" onclick="closeSheet();go('arrival')">${c.before?'Go to arrival quests':'Close'}</button>`:
 `<form onsubmit="addExpense(event)"><div class="amount"><i>₺</i><input id="amount" name="amount" type="number" inputmode="decimal" min="0.01" max="10000000" step="0.01" required value="${s.amount??''}" placeholder="0" autofocus></div>
 <div class="chips cats">${categories.map(k=>`<button type="button" class="chip ${s.category===k[0]?'on':''}" onclick="ui.sheet.category='${k[0]}';syncSheet();render()">${k[1]} ${k[0]}</button>`).join('')}</div>
 <label class="field"><span>What was it?</span><input id="title" name="title" maxlength="80" value="${esc(s.title||'')}" placeholder="e.g. lunch with friends"></label>
 <label class="field"><span>Date</span><input id="date" name="date" type="date" min="${state.start}" max="${Budget.today()}" value="${s.date||Budget.today()}"></label>
 <button class="btn primary big" type="submit">Save</button></form>`}</div></div>`}

/* ---------- Actions ---------- */
function go(tab){ui.tab=tab;ui.reaction=null;ui.confirmReset=false;render();$('.screen')?.scrollTo?.(0,0)}
function openAdd(i,title,category,amount){const q=i!=null?quick[i]:null;ui.sheet={title:q?q[1]:title||'',category:q?q[2]:category||'Food',amount:q?q[3]:amount??''};render();setTimeout(()=>$('#amount')?.focus?.(),60)}
function syncSheet(){if(!ui.sheet)return;for(const k of ['amount','title','date']){const el=$('#'+k);if(el&&el.value!==undefined&&el.value!=='')ui.sheet[k]=el.value}}
function closeSheet(){ui.sheet=null;render()}
function addExpense(e){
 e.preventDefault?.();const c=Budget.calculate(state),f=e.target?.elements?e.target.elements:{},val=k=>(f[k]?.value??ui.sheet?.[k]??''),amount=Number(val('amount')),date=String(val('date')||Budget.today()),title=String(val('title')||'').trim()||ui.sheet?.category||'Expense',category=ui.sheet?.category||'Food';
 if(!state.created||!inTrip(date,c)||!Number.isFinite(amount)||amount<=0){toast('Enter an amount and a date during your trip, no later than today.');return false}
 const before=Budget.streak(state);state.expenses.push({id:uid(),title,category,amount,date,rate:state.rate});
 if(!persist()){state.expenses.pop();return false}
 ui.sheet=null;const t=Budget.todayBudget(state),st=Budget.streak(state);
 const fixed=Budget.FIXED.includes(category);
 ui.reaction=t.left<0&&!fixed&&date===Budget.today()?{mood:'worried',text:`That’s <b>${lira(-t.left)}</b> over today’s budget. It’s okay: tomorrow will be a little tighter.`}:{mood:st.count>before.count&&[3,7,14,30].includes(st.count)?'party':'happy',text:st.count>before.count&&[3,7,14,30].includes(st.count)?`🐟 ${st.count}-day streak! You’re a budgeting legend.`:fixed?`Saved. That ${category.toLowerCase()} payment came out of its reserve, so your daily budget stays the same.`:`Saved! ${lira(Math.max(0,t.left))} left for today.`};
 if(ui.reaction.mood==='party')confetti();
 ui.tab='home';render();return true}
function checkIn(){const today=Budget.today(),c=Budget.calculate(state);if(!state.created||!inTrip(today,c)||state.checkins.includes(today))return;const before=Budget.streak(state);state.checkins.push(today);if(!persist()){state.checkins.pop();return}const st=Budget.streak(state);ui.reaction={mood:'party',text:st.count>1?`🐟 ${st.count}-day streak! A no-spend day still counts.`:'Noted: a no-spend day! That keeps my forecast honest. 🐟'};render();if(st.count>before.count)confetti()}
function deleteExpense(id){const old=state.expenses;state.expenses=old.filter(e=>e.id!==id||e.visitId);if(persist()){toast('Removed. Your budget is updated.');render()}else state.expenses=old}
function toggleSetup(key,on){state.setup[key]=!!on;persist();render()}
function markPaid(key){const c=Budget.calculate(state),x=c.setup.find(i=>i.id===key),date=Budget.today();if(!x||!state.created||!inTrip(date,c)||x.remainingTRY<=0)return;state.expenses.push({id:uid(),title:x.label,category:'Setup',setupId:key,amount:Math.round(x.remainingTRY*100)/100,date,rate:state.rate});if(!persist()){state.expenses.pop();return}const left=Budget.calculate(state).setup.filter(i=>i.included&&i.remainingTRY>0).length;ui.reaction={mood:'party',text:left?`Quest complete! ${left} to go.`:'All arrival quests done! Now go and enjoy the city. 🎉'};confetti();render()}
function setAssumption(key,v){const n=Number(v),ok=key==='rate'?n>=1&&n<=1000:n>=-5&&n<=30;if(!Number.isFinite(n)||!ok){toast(key==='rate'?'Enter a rate between ₺1 and ₺1,000 per euro.':'Enter a monthly assumption between −5% and 30%.');render();return}state[key]=n;persist();render()}
function resetAssumptions(){state.rate=Budget.RATE_DEFAULT.rate;state.inflation=Budget.ASSUMPTIONS.inflation;state.fx=Budget.ASSUMPTIONS.fx;persist();render()}
function setTrip(key,v){if(key==='budget'&&!(v>=1&&v<=1000000)){toast('Enter your funding between €1 and €1,000,000.');render();return}if(['city','months'].includes(key)&&state.expenses.length&&!(key==='city'&&state.cityReview)){toast('Your trip has spending history, so its city and dates are locked.');render();return}state[key]=v;if(key==='city')state.cityReview=false;persist();render()}
function resetAll(){try{localStorage.removeItem('budventure-v3')}catch{}state=Budget.normalize(null);ui={tab:'home',ob:0,sheet:null,say:null,reaction:null,confirmReset:false,tip:0};render()}
function petCat(){ui.tip=(ui.tip+1)%tips.length;const text=`${state.created&&ui.tip%3===0?cityMeta[state.city].tip:tips[ui.tip]}`;if(state.created){ui.reaction={mood:'happy',text:`<b>Tip:</b> ${text}`};render()}else toast('Purr… 🐾 '+text);const cat=$('.catwrap');if(cat?.classList){cat.classList.remove('hop');void cat.offsetWidth;cat.classList.add('hop')}}
async function installApp(){if(!deferredInstall)return;deferredInstall.prompt();try{await deferredInstall.userChoice}catch{}deferredInstall=null;render()}
function confetti(){const host=$('.app')||$('#root');if(!host||!document.createElement||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;const colors=['#ffcc4d','#4c9d68','#6546b5','#f2a65a','#ef8f9c'];for(let i=0;i<36;i++){const p=document.createElement('i');p.className='confetti';p.style.left=Math.random()*100+'%';p.style.background=colors[i%colors.length];p.style.animationDelay=Math.random()*.4+'s';p.style.transform=`rotate(${Math.random()*360}deg)`;host.appendChild(p);setTimeout(()=>p.remove(),2600)}}
function countUp(){const el=$('#reveal');if(!el||typeof requestAnimationFrame!=='function')return;const target=Number(el.dataset.value),t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);el.textContent=lira(Math.round(target*e));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

/* ---------- Render ---------- */
function render(){
 const root=$('#root');if(!root)return;
 if(!state.created){root.innerHTML=`<div class="app onboarding">${onboarding()}</div>`;if(ui.ob===OB_LAST)countUp();return}
 const c=Budget.calculate(state),t=Budget.todayBudget(state),st=Budget.streak(state),[tr,en]=greeting();
 const screens={home:()=>home(c,t,st),plan:()=>plan(c),arrival:()=>arrival(c),me:()=>me(c,st)};
 root.innerHTML=`<div class="app"><header class="topbar"><div><small>${tr} · ${en}</small><b>${esc(state.name)}</b></div><button class="streakpill ${st.today?'lit':''}" onclick="go('me')" aria-label="${st.count}-day streak">🐟 ${st.count}</button></header>
 ${state.migratedFromEUR&&state.cityReview?`<div class="banner">Budventure now plans student life in Türkiye. Your earlier plan (${esc(state.legacyCity||'')}) moved to ${cityName(state.city)}: pick your host city in <button class="link" onclick="go('plan')">Plan</button>.</div>`:''}
 <main class="screen" data-tab="${ui.tab}">${(screens[ui.tab]||screens.home)()}</main>
 <nav class="tabbar">${[['home','🏠','Home'],['plan','📊','Plan'],['add','＋',''],['arrival','🧳','Arrival'],['me','🐾','Me']].map(x=>x[0]==='add'?'<button class="fab" onclick="openAdd(null)" aria-label="Log spending">＋</button>':`<button class="${ui.tab===x[0]?'on':''}" onclick="go('${x[0]}')" ${ui.tab===x[0]?'aria-current="page"':''}><span>${x[1]}</span>${x[2]}</button>`).join('')}</nav>
 ${ui.sheet?addSheet(c):''}</div>`}

globalThis.addEventListener?.('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;if(ui.tab==='me')render()});
render();
