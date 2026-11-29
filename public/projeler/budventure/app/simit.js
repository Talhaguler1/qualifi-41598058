/* Simit: Budventure's original mascot, an İstanbul street cat with a clipped ear tip
   (the mark of a neutered street cat) and Budventure's green backpack. Inline SVG, no assets. */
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
function svg(mood='happy',size=120,label='Simit the cat'){
 const blush=['happy','party','curious'].includes(mood)?`<ellipse cx="40" cy="55" rx="5" ry="3" fill="${PINK}" opacity=".55"/><ellipse cx="80" cy="55" rx="5" ry="3" fill="${PINK}" opacity=".55"/>`:'';
 return `<svg class="simit simit-${mood}" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="${label}">
<path class="simit-tail" d="M86 100 C112 100 116 72 101 62" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/>
<path class="simit-tail" d="M86 100 C112 100 116 72 101 62" stroke="${STRIPE}" stroke-width="8" fill="none" stroke-linecap="round"/>
<rect x="22" y="68" width="20" height="27" rx="6" fill="${GREEN}" stroke="${INK}" stroke-width="2"/><rect x="25" y="78" width="14" height="8" rx="3" fill="#3d8458" stroke="${INK}" stroke-width="1.4"/>
<ellipse cx="60" cy="90" rx="30" ry="25" fill="${FUR}" stroke="${INK}" stroke-width="2.2"/>
<ellipse cx="60" cy="96" rx="15" ry="15" fill="${CREAM}"/>
<path d="M36 74 Q58 88 80 72" stroke="${GREEN}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
<ellipse cx="49" cy="112" rx="9" ry="5.5" fill="${CREAM}" stroke="${INK}" stroke-width="2"/><ellipse cx="71" cy="112" rx="9" ry="5.5" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>
<g class="simit-head">
<path d="M33 36 L37 9 L55 25 Z" fill="${FUR}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M38 31 L40 17 L49 26 Z" fill="${PINK}"/>
<path d="M87 36 L85 14 L79 11 L65 25 Z" fill="${FUR}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M82 30 L81 19 L71 26 Z" fill="${PINK}"/>
<ellipse cx="60" cy="48" rx="31" ry="26" fill="${FUR}" stroke="${INK}" stroke-width="2.2"/>
<path d="M52 25 L54 33 M60 23 L60 32 M68 25 L66 33" stroke="${STRIPE}" stroke-width="3" stroke-linecap="round"/>
<path d="M30 46 L38 47 M30 52 L38 51 M90 46 L82 47 M90 52 L82 51" stroke="${STRIPE}" stroke-width="2.6" stroke-linecap="round"/>
<ellipse cx="60" cy="59" rx="12.5" ry="8.5" fill="${CREAM}"/>
${blush}${eyes(mood)}
<path d="M56.5 54 L63.5 54 L60 57.5 Z" fill="${PINK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
${mouth(mood)}
<path d="M47 58 L36 56 M47 61 L37 62 M73 58 L84 56 M73 61 L83 62" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".55"/>
</g>
${extras(mood)}
</svg>`}
const api={svg};root.Simit=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
