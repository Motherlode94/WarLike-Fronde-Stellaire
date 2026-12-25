// Joue des parties sans navigateur pour vérifier la logique du jeu.
// Usage : node tools/autopilot.js [nombre de parties]
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const js = html.match(/<script>\n([\s\S]*)<\/script>/)[1];
const games = +process.argv[2] || 30;

const stub = `
const g2d=()=>new Proxy({},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:()=>true});
const el=()=>({textContent:'',hidden:false,innerHTML:'',className:'',style:{},offsetWidth:0,width:0,height:0,
  classList:{add(){},remove(){},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},
  getBoundingClientRect:()=>({width:400,height:760}),getContext:g2d});
const els={};
globalThis.document={hidden:false,addEventListener(){},getElementById:id=>els[id]||(els[id]=el()),createElement:el};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};
globalThis.localStorage={getItem:()=>null,setItem(){}};
globalThis.requestAnimationFrame=()=>{};globalThis.setTimeout=f=>{f();return 0};globalThis.clearTimeout=()=>{};
`;
const test = `
;let tol=.35;const aim=()=>{if(pl.mode!=='orbit')return;const q=planets[pl.p.i+1];if(!q)return;const dx=-Math.sin(pl.ang)*pl.dir,dy=Math.cos(pl.ang)*pl.dir;
  const lead=Math.hypot(q.x-pl.x,q.y-pl.y)/speed();let qx=q.x+(q.vx||0)*lead;if(qx<62)qx=124-qx;if(qx>WW-62)qx=2*(WW-62)-qx;const rx=qx-pl.x,ry=q.y-pl.y;
  if(!(rx*dx+ry*dy>0&&Math.abs(rx*dy-ry*dx)<q.orb*tol))return;
  const L=rx*dx+ry*dy;for(const k of rocks){if(k.hit)continue;const ax=k.x-pl.x,ay=k.y-pl.y,along=ax*dx+ay*dy;if(along>-10&&along<L+10&&Math.abs(ax*dy-ay*dx)<19)return}   // évite les astéroïdes sur la trajectoire
  tap()};
// Campagne : chaque niveau doit être finissable (25 essais au plus), et son parcours identique d'un essai à l'autre.
const tries=[];let sig='';
for(let n=1;n<=LV_MAX;n++){let ok=false,k=0;
  for(;k<25&&!ok;k++){tol=.08+Math.random()*.4;start('lv',n);const g=planets.map(p=>Math.round(p.x)+','+Math.round(p.y)).join(';');
    if(k===0)sig=g;else if(g!==sig)throw new Error('niveau '+n+' : parcours différent entre deux essais');
    if(!planets[lvN-1].goal||planets.length!==lvN)throw new Error('niveau '+n+' : portail mal placé');
    let c=0;while(state==='play'&&c++<300000){aim();update(1/120);draw()}
    ok=state==='won'}
  if(!ok)throw new Error('niveau '+n+' non terminé en 25 essais (mort planète '+(maxIdx+1)+'/'+lvN+')');
  tries.push(k)}
console.log('campagne : '+LV_MAX+' niveaux terminés | essais par niveau',tries.join(' '));
console.log('médailles',Object.values(save.lv).reduce((a,b)=>a+b,0)+'/'+LV_MAX*3,'| niveau débloqué',save.lvMax);
if(!/Niveau|Rejouer/.test(els.go.textContent))throw new Error('bouton de fin de niveau vide');
;const res=[];let sect=0;
for(let g=0;g<${games};g++){start('inf');let n=0;
  while(state==='play'&&n<300000&&score<600){n++;
    if(pl.mode==='orbit'){const q=planets[pl.p.i+1],dx=-Math.sin(pl.ang)*pl.dir,dy=Math.cos(pl.ang)*pl.dir,rx=q.x-pl.x,ry=q.y-pl.y;
      if(rx*dx+ry*dy>0&&Math.abs(rx*dy-ry*dx)<q.orb*0.35)tap();}
    update(1/120);draw();}
  sect=Math.max(sect,sectOf(maxIdx)+1);res.push(score);}
res.sort((a,b)=>a-b);
console.log('scores',res.join(' '));
console.log('médiane',res[res.length>>1],'| secteur max',sect,'| étoiles',save.stars,'| missions',save.misDone,'| rang',rankOf(save.xp)+1,'| sommet',save.bestIdx);
if(res[res.length>>1]<50)throw new Error('médiane trop basse : le parcours est-il jouable ?');
if(!els.mis.innerHTML||!els.rankName.textContent)throw new Error('écran de fin incomplet');
`;
vm.runInThisContext(stub + js + test, { filename: 'index.html<script>' });
console.log('OK');
