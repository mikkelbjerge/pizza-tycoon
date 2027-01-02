// Original repeating neighbourhood materials; bake once, ship compact WebP assets.
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const out=new URL('../public/textures/neighbourhood/',import.meta.url),tmp=mkdtempSync(join(tmpdir(),'pizza-town-'));
mkdirSync(out,{recursive:true});
let seed=71;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const ellipse=(x,y,rx,ry,c,op)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${op}"/>`;
const flecks=(n,c,op,max=2)=>Array.from({length:n},()=>ellipse((random()*512).toFixed(1),(random()*512).toFixed(1),(random()*max+.35).toFixed(1),(random()*1.5+.35).toFixed(1),c,op)).join('');
const grad=(id,colors)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
function bake(name,art,defs='',size=512){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512"><defs>${defs}</defs>${art}</svg>`;
  writeFileSync(join(tmp,name+'.svg'),svg);
  execFileSync('inkscape',[join(tmp,name+'.svg'),'--export-filename='+join(tmp,name+'.png')],{stdio:'ignore'});
  execFileSync('convert',[join(tmp,name+'.png'),'-quality','90',new URL(name+'.webp',out).pathname]);
}
// Soft, hand-painted grass strokes at different scales, repeating at small scale.
let grass=rect(0,0,512,512,'#e1ead5');
for(let i=0;i<1300;i++){
  const x=random()*512,y=random()*512,h=2+random()*5;
  grass+=`<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(random()*3-1.5).toFixed(1)},${(-h).toFixed(1)}" stroke="${i%3?'#aabf9b':'#f7f5df'}" stroke-width="${(.7+random()).toFixed(1)}" stroke-linecap="round" opacity=".45"/>`;
}
bake('grass',grass+flecks(900,'#d7e3ce',.4,2), '',256);
bake('asphalt',rect(0,0,512,512,'#647785')+flecks(5000,'#2d4352',.21,2)+flecks(4500,'#b4c2c6',.18,2),'',256);
let pavers=rect(0,0,512,512,'#b4aba0');
for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
  const x=col*128+(row%2)*64+2,y=row*64+2;
  pavers+=rect(x,y,124,60,['#e2d9ca','#ded5c7','#e7dfd1','#d9cebf'][(row+((col+4)%4)*3)%4],'rx="2"')+rect(x+2,y+2,120,2,'#f8f2e8','opacity=".7"');
}
bake('pavers',pavers+flecks(2100,'#8e8173',.1,2));
// Light neutral painted siding, tinted with each customer's existing house colour.
let siding=rect(0,0,512,512,'#eee8dc');
for(let row=0;row<8;row++){
  const y=row*64;
  siding+=rect(0,y,512,64,'url(#board)')+rect(0,y,512,3,'#faf5e8')+rect(0,y+61,512,3,'#aaa499');
}
bake('siding',siding+flecks(2600,'#978f82',.1,3),grad('board',['#f0ece4','#e7e1d8','#ded7cd']));
let shingles=rect(0,0,512,512,'#293943');
for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
  const x=col*128+(row%2)*64+2,y=row*64+2;
  shingles+=rect(x,y,124,60,['#526876','#536977','#465a68','#5e7180'][(row+((col+4)%4)*3)%4],'rx="3"')+rect(x+2,y+2,120,2,'#81939a','opacity=".55"')+rect(x+3,y+55,118,3,'#263b47','opacity=".55"');
}
bake('shingles',shingles+flecks(2400,'#b6bbc3',.13,2));
// Painted sky reflection with a subtle two-tone window sheen, not real reflections.
const glass=rect(0,0,512,512,'url(#sky)')+`<path d="M26 0 H147 L512 310 V414 Z M0 110 L470 512 H388 L0 180 Z" fill="#effaff" opacity=".36"/><path d="M12 12 H500 V500 H12 Z" fill="none" stroke="#d7f0f3" stroke-width="12" opacity=".75"/>`;
bake('glass',glass,grad('sky',['#e2f1e8','#9cced9','#659cae']),256);
rmSync(tmp,{recursive:true,force:true});
