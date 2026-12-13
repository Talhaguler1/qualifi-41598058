/* Budventure's original city mascots: Simit, an İstanbul street cat with a clipped ear tip
   (the mark of a neutered street cat), Bärli the Berlin bear and Lupa the Roman she-wolf.
   Inline SVG, no assets. */
(function(root){
const INK='#1c1d2d',FUR='#f2a65a',STRIPE='#d9822b',CREAM='#fde7c8',PINK='#ef8f9c',GREEN='#4c9d68',SUN='#ffcc4d';
function eyes(mood){
 switch(mood){
  case 'happy':case 'party':return `<path d="M44 47 Q49 41 54 47" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 47 Q71 41 76 47" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  case 'sleepy':return `<path d="M44 47 Q49 50 54 47" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M66 47 Q71 50 76 47" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  case 'worried':return `<g class="simit-eye"><ellipse cx="49" cy="47" rx="3.6" ry="4.4" fill="${INK}"/><ellipse cx="71" cy="47" rx="3.6" ry="4.4" fill="${INK}"/></g><path d="M43 41 L53 37" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M77 41 L67 37" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  default:return `<g class="simit-eye"><ellipse cx="49" cy="46" rx="4.4" ry="5.4" fill="${INK}"/><ellipse cx="71" cy="46" rx="4.4" ry="5.4" fill="${INK}"/><circle cx="50.6" cy="44" r="1.5" fill="#fff"/><circle cx="72.6" cy="44" r="1.5" fill="#fff"/></g>`;
 }}
function mouth(mood){
 if(mood==='party')return `<path d="M54 59 Q60 68 66 59 Z" fill="#b5475a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
 if(mood==='worried')return `<path d="M55 62 Q60 58 65 62" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
 return `<path d="M60 57 Q57 61 54 59" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M60 57 Q63 61 66 59" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
function extras(mood){
 if(mood==='worried')return `<path class="simit-drop" d="M93 30 q4 7 0 9 q-4 -2 0 -9z" fill="#7cc4f0" stroke="${INK}" stroke-width="1"/>`;
 if(mood==='sleepy')return `<text class="simit-z" x="88" y="22" font-size="14" font-weight="800" fill="${INK}" font-family="system-ui">z</text><text class="simit-z simit-z2" x="98" y="12" font-size="10" font-weight="800" fill="${INK}" font-family="system-ui">z</text>`;
 if(mood==='party')return `<path d="M44 10 L54 26 L36 24 Z" fill="${SUN}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="44" cy="9" r="3" fill="${GREEN}" stroke="${INK}" stroke-width="1.2"/>`;
 return ''}
// Three city mascots share one body and face: Simit the İstanbul street cat, Bärli the Berlin bear
// and Lupa the Roman she-wolf. Each carries Budventure's green backpack.
const KINDS={
 cat:{name:'Simit',animal:'cat',fur:FUR,dark:STRIPE,cream:CREAM},
 bear:{name:'Bärli',animal:'bear',fur:'#9a6a45',dark:'#6e4529',cream:'#e9c9a3'},
 wolf:{name:'Lupa',animal:'wolf',fur:'#a3abb7',dark:'#6b7482',cream:'#eef0f3'}
};
function ears(kind,k){
 if(kind==='bear')return `<circle cx="36" cy="27" r="11" fill="${k.fur}" stroke="${INK}" stroke-width="2.2"/><circle cx="36" cy="27" r="5.5" fill="${PINK}" opacity=".8"/><circle cx="84" cy="27" r="11" fill="${k.fur}" stroke="${INK}" stroke-width="2.2"/><circle cx="84" cy="27" r="5.5" fill="${PINK}" opacity=".8"/>`;
 if(kind==='wolf')return `<path d="M31 38 L33 4 L55 24 Z" fill="${k.fur}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 31 L37 13 L49 25 Z" fill="${k.dark}"/><path d="M89 38 L87 4 L65 24 Z" fill="${k.fur}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M84 31 L83 13 L71 25 Z" fill="${k.dark}"/>`;
 return `<path d="M33 36 L37 9 L55 25 Z" fill="${k.fur}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M38 31 L40 17 L49 26 Z" fill="${PINK}"/><path d="M87 36 L85 14 L79 11 L65 25 Z" fill="${k.fur}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M82 30 L81 19 L71 26 Z" fill="${PINK}"/>`}
function tail(kind,k){
 if(kind==='bear')return `<circle cx="88" cy="99" r="7" fill="${k.fur}" stroke="${INK}" stroke-width="2"/>`;
 if(kind==='wolf')return `<path class="simit-tail" d="M84 102 C110 104 118 80 104 64 C100 78 96 88 84 94 Z" fill="${k.fur}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path class="simit-tail" d="M104 64 C107 70 108 74 106 79 C103 74 102 70 104 64 Z" fill="${k.cream}"/>`;
 return `<path class="simit-tail" d="M86 100 C112 100 116 72 101 62" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path class="simit-tail" d="M86 100 C112 100 116 72 101 62" stroke="${k.dark}" stroke-width="8" fill="none" stroke-linecap="round"/>`}
function markings(kind,k){
 if(kind==='cat')return `<path d="M52 25 L54 33 M60 23 L60 32 M68 25 L66 33" stroke="${k.dark}" stroke-width="3" stroke-linecap="round"/><path d="M30 46 L38 47 M30 52 L38 51 M90 46 L82 47 M90 52 L82 51" stroke="${k.dark}" stroke-width="2.6" stroke-linecap="round"/>`;
 if(kind==='wolf')return `<path d="M60 24 L55 40 L60 44 L65 40 Z" fill="${k.dark}" opacity=".55"/><path d="M30 52 Q36 60 44 58 M90 52 Q84 60 76 58" stroke="${k.cream}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 return ''}
function nose(kind){
 if(kind==='cat')return `<path d="M56.5 54 L63.5 54 L60 57.5 Z" fill="${PINK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
 return `<ellipse cx="60" cy="54.5" rx="5" ry="3.4" fill="${INK}"/><ellipse cx="58.5" cy="53.6" rx="1.4" ry=".8" fill="#fff" opacity=".7"/>`}
function svg(mood='happy',size=120,label,kind='cat'){
 const k=KINDS[kind]||KINDS.cat;kind=KINDS[kind]?kind:'cat';label=label||`${k.name} the ${k.animal}`;
 const blush=['happy','party','curious'].includes(mood)?`<ellipse cx="40" cy="55" rx="5" ry="3" fill="${PINK}" opacity=".55"/><ellipse cx="80" cy="55" rx="5" ry="3" fill="${PINK}" opacity=".55"/>`:'';
 return `<svg class="simit simit-${mood} mascot-${kind}" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="${label}">
${tail(kind,k)}
<rect x="22" y="68" width="20" height="27" rx="6" fill="${GREEN}" stroke="${INK}" stroke-width="2"/><rect x="25" y="78" width="14" height="8" rx="3" fill="#3d8458" stroke="${INK}" stroke-width="1.4"/>
<ellipse cx="60" cy="90" rx="30" ry="25" fill="${k.fur}" stroke="${INK}" stroke-width="2.2"/>
<ellipse cx="60" cy="96" rx="15" ry="15" fill="${k.cream}"/>
<path d="M36 74 Q58 88 80 72" stroke="${GREEN}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
<ellipse cx="49" cy="112" rx="9" ry="5.5" fill="${k.cream}" stroke="${INK}" stroke-width="2"/><ellipse cx="71" cy="112" rx="9" ry="5.5" fill="${k.cream}" stroke="${INK}" stroke-width="2"/>
<g class="simit-head">
${ears(kind,k)}
<ellipse cx="60" cy="48" rx="31" ry="26" fill="${k.fur}" stroke="${INK}" stroke-width="2.2"/>
${markings(kind,k)}
<ellipse cx="60" cy="${kind==='cat'?59:58}" rx="${kind==='cat'?12.5:14.5}" ry="${kind==='cat'?8.5:10}" fill="${k.cream}"/>
${blush}${eyes(mood)}
${nose(kind)}
${mouth(mood)}
${kind==='cat'?`<path d="M47 58 L36 56 M47 61 L37 62 M73 58 L84 56 M73 61 L83 62" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".55"/>`:''}
</g>
${extras(mood)}
</svg>`}
const api={svg,KINDS};root.Simit=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
