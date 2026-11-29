/* Pure budget model for exchange students in Türkiye.
   Funding (grant + savings) is entered in EUR. Living costs and expenses are in TRY.
   Every figure and its source is listed in assets/SOURCES.md. */
(function(root){
// City costs per month, in TRY at November 2026 prices (PRICE_BASE). Single student.
// dorm = private student residence, multi-bed room, meals not included; shared = one room in a shared flat incl. bills.
const PRICE_BASE='2026-11-01';
const cities={
 Istanbul:{label:'İstanbul',dorm:18000,shared:22000,food:13000,transit:653,phone:800,fun:6000,personal:3000,card:'İstanbulkart',cardFee:140},
 Ankara:{label:'Ankara',dorm:17500,shared:15000,food:11500,transit:650,phone:800,fun:4500,personal:2500,card:'AnkaraKart',cardFee:100},
 Izmir:{label:'İzmir',dorm:16000,shared:15000,food:12000,transit:740,phone:800,fun:5000,personal:2500,card:'İzmirim Kart',cardFee:100},
 Eskisehir:{label:'Eskişehir',dorm:12000,shared:9500,food:10500,transit:500,phone:800,fun:4000,personal:2500,card:'Es Kart',cardFee:100},
 Antalya:{label:'Antalya',dorm:16000,shared:13000,food:12000,transit:1000,phone:800,fun:5000,personal:2500,card:'Antalyakart',cardFee:100}
};
const housingTypes={'Student residence':'dorm','Shared apartment':'shared','Private apartment':'private'};
const PRIVATE_FACTOR=1.8; // studio ≈ 1.8 × a room in a shared flat (estimate)
// Default money assumptions, editable by the student.
const RATE_DEFAULT={rate:55.61,date:'2026-11-27',source:'TCMB indicative EUR selling rate (27 Nov 2026)'};
const ASSUMPTIONS={inflation:2.2,fx:1.0}; // % per month: TRY price rise; TRY weakening vs EUR
const FIXED=['Housing','Transport','Phone'];
// One-off arrival items. Amounts are 2026 tariffs in TRY.
const setupItems=[
 {id:'residence',label:'Residence permit card',amount:964,year:2026,official:true,note:'Students are exempt from the residence permit fee (harç) and pay only the card fee. Needed for stays over 90 days.'},
 {id:'insurance',label:'Health insurance (GSS student premium)',amount:1321.20,perMonth:true,year:2026,official:true,note:'Required for the residence permit. GSS for foreign students is ₺1,321.20 per month in 2026; apply within 3 months of enrolment. Some exchange students must use private insurance instead; ask your host university.'},
 {id:'imei',label:'IMEI registration for a phone from abroad',amount:54258,year:2026,official:true,note:'A phone brought from abroad works with a Turkish SIM for about 120 days. After that, the line is blocked unless the IMEI is registered (fee paid at a tax office or bank, then registered on e-Devlet or at an operator).'},
 {id:'sim',label:'Local SIM starter pack',amount:1500,year:2026,official:false,note:'Prepaid starter packs reported at about ₺1,000–1,800 in 2026. Bring your passport.'},
 {id:'transit',label:'Transit card',amount:null,year:2026,official:false,note:'Student discounts usually need a student certificate and sometimes a residence permit. Until then you pay full fares.'}
];
const lifestyles=[['Budget Saver','♧','Spend less, discover more. Everyday savings and free experiences.'],['Student Lifestyle','☕','Student menus, neighbourhood cafés and a social life that fits.'],['Balanced Lifestyle','⚖','Save where it matters. Make room for a little comfort.'],['Comfort Seeker','✦','More room for comfort, special meals and memorable experiences.']];
const factors=[.76,1,1.2,1.65];
const MONTH=30.4375;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const day=s=>Date.parse(s+'T00:00:00Z')/86400000;
const fromDay=n=>new Date(n*86400000).toISOString().slice(0,10);
function endDate(start,months){const d=new Date(start+'T00:00:00Z'),target=d.getUTCMonth()+months,last=new Date(Date.UTC(d.getUTCFullYear(),target+1,0)).getUTCDate();return new Date(Date.UTC(d.getUTCFullYear(),target,Math.min(d.getUTCDate(),last))).toISOString().slice(0,10)}
function defaults(){return {version:3,name:'',created:false,city:'Istanbul',months:5,budget:5500,profile:1,housing:'Shared apartment',start:today(),rate:RATE_DEFAULT.rate,inflation:ASSUMPTIONS.inflation,fx:ASSUMPTIONS.fx,setup:{residence:null,insurance:null,imei:null,sim:null,transit:null},expenses:[],reviews:[]}}
const cityAliases={'İstanbul':'Istanbul','istanbul':'Istanbul','İzmir':'Izmir','izmir':'Izmir','Eskişehir':'Eskisehir','eskisehir':'Eskisehir','ankara':'Ankara','antalya':'Antalya'};
const legacyNames={Milano:'Milan',Lizbon:'Lisbon',Prag:'Prague'};
const num=(v,min,max,fallback)=>Number.isFinite(v)&&v>=min&&v<=max?v:fallback;
function normalize(raw){
 raw=raw&&typeof raw==='object'?raw:null;
 // Profiles before version 3 were planned for European cities and stored amounts in EUR.
 const legacy=!!raw&&!(raw.version>=3);
 let s={...defaults(),...(raw||{})};s.version=3;
 s.city=cityAliases[s.city]||s.city;
 if(!cities[s.city]){if(legacy&&raw.city){s.legacyCity=legacyNames[raw.city]||String(raw.city).slice(0,40);s.cityReview=true}s.city='Istanbul'}
 s.housing=({'Öğrenci yurdu':'Student residence','Paylaşımlı ev':'Shared apartment','Özel daire':'Private apartment'}[s.housing]||s.housing);if(!housingTypes[s.housing])s.housing='Shared apartment';
 if(!Number.isFinite(s.budget)||s.budget<=0)s.budget=defaults().budget;
 if(!Number.isInteger(s.months)||s.months<1||s.months>12)s.months=defaults().months;
 if(!Number.isInteger(s.profile)||s.profile<0||s.profile>3)s.profile=1;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s.start)||!Number.isFinite(day(s.start)))s.start=today();
 s.rate=num(s.rate,1,1000,RATE_DEFAULT.rate);s.inflation=num(s.inflation,-5,30,ASSUMPTIONS.inflation);s.fx=num(s.fx,-5,30,ASSUMPTIONS.fx);
 const setup={...defaults().setup};for(const k of Object.keys(setup)){const v=s.setup&&s.setup[k];setup[k]=v===true||v===false?v:null}s.setup=setup;
 s.name=String(s.name||'').slice(0,60);
 // Legacy EUR amounts become TRY at the default rate; the stored rate keeps their EUR value exact.
 const toTRY=(amount)=>legacy?amount*RATE_DEFAULT.rate:amount;
 s.expenses=(Array.isArray(s.expenses)?s.expenses:[]).filter(e=>e&&Number.isFinite(e.amount)&&e.amount>=0).map((e,i)=>({...e,id:e.id||'legacy-expense-'+i,category:e.category||'Food',date:String(e.date||s.start).slice(0,10),amount:toTRY(e.amount),rate:legacy?RATE_DEFAULT.rate:num(e.rate,1,1000,s.rate),...(legacy?{originalEUR:e.amount}:{})}));
 s.reviews=(Array.isArray(s.reviews)?s.reviews:[]).filter(Boolean).map((r,i)=>({...r,id:r.id||'legacy-review-'+i,...(legacy&&Number.isFinite(r.amount)?{amount:r.amount*RATE_DEFAULT.rate,originalEUR:r.amount}:{})}));
 // Days the student confirmed spending nothing; they count as logged days.
 s.checkins=[...new Set((Array.isArray(s.checkins)?s.checkins:[]).filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(day(d))))].sort().slice(-400);
 // Ticked items of the first-30-days arrival checklist.
 const ck={};if(s.checklist&&typeof s.checklist==='object')for(const it of CHECKLIST)if(s.checklist[it.id]===true)ck[it.id]=true;s.checklist=ck;
 if(legacy)s.migratedFromEUR=true;
 return s}
function monthlyRows(s,profile=s.profile,housing=s.housing){
 const c=cities[s.city],f=factors[profile],type=housingTypes[housing],rent=type==='private'?c.shared*PRIVATE_FACTOR:c[type];
 return {rent,rows:[['Housing',rent],['Food',c.food*f],['Transport',c.transit],['Phone',c.phone],['Activities',c.fun*f],['Personal',c.personal*f]]}}
// Price index (TRY inflation) and EUR→TRY path, both from the monthly assumptions.
function paths(s,now){const i=s.inflation/100,d=s.fx/100,nowD=day(now),baseD=day(PRICE_BASE);
 const P=dn=>Math.pow(1+i,Math.max(0,(dn-baseD)/MONTH)),R=dn=>s.rate*Math.pow(1+d,Math.max(0,(dn-nowD)/MONTH));
 // EUR needed on day dn to buy goods that cost 1 TRY today.
 const g=dn=>P(dn)/P(nowD)/R(dn);return {P,R,g,nowD}}
function setupPlan(s,now,days){
 const {P,R,nowD}=paths(s,now),startD=day(s.start),payD=Math.max(startD,nowD),startYear=Number(s.start.slice(0,4)),yearly=Math.pow(1+s.inflation/100,12);
 return setupItems.map(item=>{
  const auto=item.id==='residence'?days>90:item.id==='imei'?days>120:true,included=s.setup[item.id]===null?auto:s.setup[item.id];
  const base=(item.id==='transit'?cities[s.city].cardFee:item.amount)*(item.perMonth?s.months:1),years=Math.max(0,startYear-item.year),projected=years>0;
  const cost=base*Math.pow(yearly,years),paid=s.expenses.filter(e=>e.category==='Setup'&&e.setupId===item.id).reduce((a,e)=>a+e.amount,0),remainingTRY=included?Math.max(0,cost-paid):0;
  return {...item,label:item.id==='transit'?`${cities[s.city].card} (transit card)`:item.label,auto,included,cost,paid,remainingTRY,remaining:remainingTRY/R(payD),costEUR:included?cost/R(payD):0,projected}})}
function planTotal(s,now,profile,housing){const {P,R}=paths(s,now),{rows}=monthlyRows(s,profile,housing),base=rows.reduce((a,r)=>a+r[1],0);let t=0;for(let m=0;m<s.months;m++){const a=day(endDate(s.start,m)),b=day(endDate(s.start,m+1)),mid=(a+b)/2;t+=base*1.1*P(mid)/R(mid)}return t}
function calculate(s,now=today()){
 const c=cities[s.city],f=factors[s.profile],{P,R,g,nowD}=paths(s,now),{rent,rows}=monthlyRows(s),base=rows.reduce((a,r)=>a+r[1],0),startD=day(s.start);
 const end=endDate(s.start,s.months),endD=day(end),days=endD-startD,elapsed=Math.min(days,Math.max(0,nowD-startD)),remainingDays=Math.max(0,days-elapsed),before=now<s.start,ended=now>=end;
 // Plan in EUR month by month: TRY prices rise with inflation, EUR buys more TRY as the lira weakens.
 let total=0,fixedTotal=0,reserve=0;const fixedBase=rent+c.transit+c.phone;
 for(let m=0;m<s.months;m++){const a=day(endDate(s.start,m)),b=day(endDate(s.start,m+1)),mid=(a+b)/2,k=P(mid)/R(mid);total+=base*1.1*k;fixedTotal+=fixedBase*k;reserve+=base*.1*k}
 const setup=setupPlan(s,now,days),setupTotal=setup.reduce((a,x)=>a+x.costEUR,0),setupRemaining=setup.reduce((a,x)=>a+x.remaining,0);total+=setupTotal;
 const viewD=Math.max(startD,nowD),level=P(viewD),shownRows=rows.map(r=>[r[0],r[1]*level]);shownRows.push(['Emergency reserve',base*.1*level]);const monthly=base*1.1*level;
 const eur=e=>e.amount/(e.rate||s.rate),valid=s.expenses.filter(e=>e.date>=s.start&&e.date<end&&e.date<=now);
 const spent=valid.reduce((a,e)=>a+eur(e),0),spentTRY=valid.reduce((a,e)=>a+e.amount,0),fixedSpent=valid.filter(e=>FIXED.includes(e.category)).reduce((a,e)=>a+eur(e),0);
 const isFlex=e=>!FIXED.includes(e.category)&&e.category!=='Setup';
 // Already paid housing/transport/phone and one-off items release their earmarked reserve.
 const fixedRemaining=Math.max(0,fixedTotal-fixedSpent),remaining=s.budget-spent,flexRemaining=remaining-fixedRemaining-reserve-setupRemaining;
 let G=0;for(let k=0;k<remainingDays;k++)G+=g(viewD+k);
 const daily=G>0?Math.max(0,flexRemaining/G):0;
 const plannedFlexMonthly=(c.food+c.fun+c.personal)*f*level;
 const completed=valid.filter(e=>e.date<now&&isFlex(e)),recent=completed.filter(e=>day(e.date)>=Math.max(startD,nowD-14)),windowDays=Math.min(14,elapsed),distinct=new Set([...recent.map(e=>e.date),...(s.checkins||[]).filter(d=>d<now&&d>=s.start&&day(d)>=Math.max(startD,nowD-14))]).size,hasTrend=windowDays>=3&&distinct>=3,rate=hasTrend?recent.reduce((a,e)=>a+e.amount,0)/windowDays:plannedFlexMonthly*s.months/days;
 const todayFlex=valid.filter(e=>e.date===now&&isFlex(e)).reduce((a,e)=>a+e.amount,0),g0=g(nowD),futureFlexible=before?rate*G:ended?0:rate*(G-g0)+Math.max(0,rate-todayFlex)*g0;
 const projected=spent+fixedRemaining+futureFlexible+reserve+setupRemaining,projectedGap=Math.max(0,projected-s.budget),short=Math.max(0,total-s.budget);
 const required=setup.filter(x=>x.included&&x.official).reduce((a,x)=>a+x.costEUR,0),minimum=planTotal(s,now,0,'Student residence')+required;
 const drift=((1+s.inflation/100)/(1+s.fx/100)-1)*100;
 return {rows:shownRows,monthly,monthlyEUR:monthly/R(viewD),total,reserve,days,elapsed,remainingDays,end,before,ended,spent,spentTRY,remaining,remainingTRY:remaining*s.rate,fixedRemaining,flexRemaining,daily,rate,hasTrend,projected,projectedGap,short,minimum,overBudget:remaining<0,setup,setupTotal,setupRemaining,drift,imeiDeadline:fromDay(startD+120)};
}
// Today's flexible budget: the allowance at the start of today minus today's flexible spending.
function todayBudget(s,now=today()){const flex=e=>e.date===now&&!FIXED.includes(e.category)&&e.category!=='Setup',start=calculate({...s,expenses:s.expenses.filter(e=>!flex(e))},now).daily,spent=s.expenses.filter(flex).reduce((a,e)=>a+e.amount,0);return {start,spent,left:start-spent}}
// Consecutive logged days (an expense or a no-spend check-in). Today does not break the streak until it is over.
function streak(s,now=today()){const logged=new Set([...s.expenses.map(e=>e.date),...(s.checkins||[])]),nowD=day(now);let d=logged.has(now)?nowD:nowD-1,count=0;while(logged.has(fromDay(d))){count++;d--}return {count,today:logged.has(now)}}
// First 30 days after arrival (plus the IMEI deadline). Due dates are days after the start date.
// Deadlines vary by university and city: the app shows them as guidance, not as legal dates.
const CHECKLIST=[
 {id:'register',title:'Register at your host university',detail:'Get your student certificate (öğrenci belgesi). You need it for the residence permit, transit card and bank.',due:3,cost:null,guide:null},
 {id:'sim',title:'Get a local SIM',detail:'Bring your passport. A Turkish number is needed for bank SMS codes and e-Devlet.',due:3,setup:'sim',guide:'imei'},
 {id:'tax',title:'Get a tax number',detail:'Free, with your passport, at a tax office or online. Many banks and offices ask for it.',due:7,cost:0,guide:'banking'},
 {id:'residence',title:'Apply for your residence permit',detail:'Online on e-ikamet, then documents and card fee. Many universities set a shorter deadline: check yours.',due:30,setup:'residence',guide:'residence-permit'},
 {id:'insurance',title:'Sort out health insurance',detail:'Required for the residence permit: GSS for foreign students or private insurance accepted by your university.',due:30,setup:'insurance',guide:'residence-permit'},
 {id:'transit',title:'Apply for a student transit card',detail:'Usually needs your student certificate. Until then you pay full fares.',due:14,setup:'transit',guide:'transport'},
 {id:'bank',title:'Open a bank account (optional)',detail:'Compare exchange rates and card fees first. Requirements differ by bank and branch.',due:21,cost:0,guide:'banking'},
 {id:'imei',title:'Register your phone from abroad (IMEI)',detail:'Only if you bring a phone and stay longer than about 120 days.',due:120,setup:'imei',guide:'imei'}
];
function arrivalChecklist(s,now=today()){
 const c=calculate(s,now),startD=day(s.start),nowD=day(now);
 return CHECKLIST.map(it=>{
  const set=it.setup?c.setup.find(x=>x.id===it.setup):null;
  if(set&&!set.included)return null;
  const dueDate=fromDay(startD+it.due),done=!!(s.checklist&&s.checklist[it.id])||(set?set.remainingTRY<=0&&set.paid>0:false),daysLeft=startD+it.due-nowD;
  return {...it,dueDate,done,daysLeft,overdue:!done&&daysLeft<0,cost:set?set.cost:it.cost??null,status:done?'done':daysLeft<0?'overdue':daysLeft<=3?'soon':'upcoming'};
 }).filter(Boolean)}
const api={todayBudget,streak,fromDay,arrivalChecklist,CHECKLIST,cities,housingTypes,lifestyles,setupItems,FIXED,PRICE_BASE,RATE_DEFAULT,ASSUMPTIONS,today,day,endDate,defaults,normalize,calculate};root.Budget=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
