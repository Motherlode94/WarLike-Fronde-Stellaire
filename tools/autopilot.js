// Joue des parties sans navigateur pour vérifier la logique du jeu.
// Usage : node tools/autopilot.js [nombre de parties]
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const js = html.match(/<script>\n([\s\S]*)<\/script>/)[1];
const games = +process.argv[2] || 30;

const stub = `
const g2d=()=>new Proxy({},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:()=>true});
const el=()=>({textContent:'',hidden:false,innerHTML:'',className:'',style:{},offsetWidth:0,width:0,height:0,
  classList:{add(){},remove(){},toggle(){}},addEventListener(){},appendChild(){},
  getBoundingClientRect:()=>({width:400,height:760}),getContext:g2d});
const els={};
globalThis.document={hidden:false,addEventListener(){},getElementById:id=>els[id]||(els[id]=el()),createElement:el};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};
globalThis.localStorage={getItem:()=>null,setItem(){}};
globalThis.requestAnimationFrame=()=>{};globalThis.setTimeout=f=>{f();return 0};globalThis.clearTimeout=()=>{};
`;
const test = `
;const res=[];let sect=0;
for(let g=0;g<${games};g++){start();let n=0;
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
