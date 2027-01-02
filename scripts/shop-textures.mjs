// Original repeating, baked game textures. Regenerate with Node, Inkscape and ImageMagick.
// The game only loads the small WebP files; these authoring tools are not runtime dependencies.
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const out=new URL('../public/textures/shop/',import.meta.url);
mkdirSync(out,{recursive:true});
const tmp=mkdtempSync(join(tmpdir(),'pizza-textures-'));
let seed=39;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const oval=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const grad=(id,colors)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const flecks=(n,color,opacity,wide=1)=>Array.from({length:n},()=>oval((rand()*512).toFixed(1),(rand()*512).toFixed(1),(rand()*wide+.4).toFixed(1),(rand()*1.7+.3).toFixed(1),color,`opacity="${opacity}"`)).join('');
function save(id,body,defs='',size=512,viewWidth=512,viewHeight=512,height=size){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${height}" viewBox="0 0 ${viewWidth} ${viewHeight}" preserveAspectRatio="none"><defs>${defs}</defs>${body}</svg>`;
  writeFileSync(join(tmp,id+'.svg'),svg);
  execFileSync('inkscape',[join(tmp,id+'.svg'),'--export-filename='+join(tmp,id+'.png')],{stdio:'ignore'});
  execFileSync('convert',[join(tmp,id+'.png'),'-quality','91',new URL(id+'.webp',out).pathname]);
}
function pepperoni(x,y,r){return `<g>${oval(x,y,r,r,'#b94726','stroke="#9f381d" stroke-width="1.7"')}${oval(x-r*.19,y-r*.2,r*.76,r*.76,'#d75b2f')}${oval(x-r*.22,y-r*.31,r*.12,r*.12,'#f1ae76')}${oval(x+r*.31,y+r*.24,r*.1,r*.14,'#f0a865')}</g>`;}
function pizza(x,y,angle){return `<g transform="translate(${x} ${y}) rotate(${angle})">${oval(1,3,44,44,'#c38b52','opacity=".35"')}${oval(0,0,43,43,'#d38a39','stroke="#ad6728" stroke-width="2.5"')}${oval(0,-2,39,39,'#efb96b')}${oval(0,0,33,33,'#ca552c')}${oval(0,-1,30,30,'#f3c469')}${Array.from({length:6},(_,i)=>pepperoni(Math.cos(i*Math.PI/3)*18,Math.sin(i*Math.PI/3)*18,6.6)).join('')}${pepperoni(0,0,6)}<path d="M-34,-18 Q-20,-41 5,-38" stroke="#ffe0a2" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/></g>`;}
function slice(x,y,angle){return `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M-34,-30 Q0,-52 34,-30 L0,45Z" fill="#d8903c" stroke="#aa632b" stroke-width="2.5" stroke-linejoin="round"/><path d="M-26,-25 Q0,-42 26,-25 L0,35Z" fill="#f2bd61" stroke="#cb5e31" stroke-width="3"/>${pepperoni(-11,-17,7.5)}${pepperoni(12,-18,7.5)}${pepperoni(0,4,7)}<path d="M-29,-30 Q0,-47 30,-30" fill="none" stroke="#f9d79c" stroke-width="3" stroke-linecap="round"/></g>`;}
function basil(x,y,a){return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,11 Q-24,7 -19,-15 Q3,-14 0,11 M0,11 Q-1,-14 21,-19 Q27,5 0,11" fill="#8ea454" stroke="#647938" stroke-width="1.8"/><path d="M0,11 L-12,-7 M0,11 L13,-9" stroke="#d5d798" stroke-width="1.4" fill="none"/></g>`;}
const paper=rect(0,0,512,512,'#f3d9a8')+flecks(1800,'#a97d42',.12,2)+flecks(750,'#fff6d8',.36,2);
save('wallpaper',paper+pizza(91,92,-14)+slice(353,83,27)+slice(128,357,-22)+pizza(390,344,18)+basil(220,146,-30)+basil(44,238,25)+basil(293,258,64)+basil(236,463,-45)+basil(467,160,20)+oval(194,237,2,2,'#cbab76')+oval(444,448,2,2,'#cbab76'));
// Grout/brick/tile borders repeat exactly, including the staggered brick courses at the seam.
let brick=rect(0,0,512,512,'#d5bba0');
const bricks=['#b94d32','#b85b40','#c56b4a','#a94736','#c05a3b','#b85b40'];
for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
  const x=col*128+(row%2)*64+3,y=row*64+3,fill=bricks[(row*7+((col+4)%4)*3)%bricks.length];
  brick+=rect(x,y,122,58,fill,'rx="4" stroke="#9b523a" stroke-width="1.5"')+rect(x+3,y+3,116,3,'#e29a74','opacity=".65" rx="1"')+rect(x+3,y+52,116,3,'#793926','opacity=".28"');
}
save('brick',brick+flecks(3700,'#683126',.13,3)+flecks(2000,'#ffb986',.18,2));
function ceramic(fill,highlight,edge,x,y,w,h){return rect(x+3,y+3,w-6,h-6,edge,'rx="6"')+rect(x+6,y+5,w-12,h-11,fill,'rx="5"')+`<path d="M${x+12} ${y+11} H${x+w-13} M${x+10} ${y+14} V${y+h-14}" stroke="${highlight}" opacity=".53" stroke-width="3" fill="none" stroke-linecap="round"/>`;}
let floor=rect(0,0,512,512,'#c4a488');
for(let y=0;y<2;y++)for(let x=0;x<2;x++){
  const light=(x+y)%2===0;
  floor+=ceramic(light?'url(#ivory)':'url(#terra)',light?'#fff5cf':'#f3b77b',light?'#c9ad84':'#a85b39',x*256,y*256,256,256);
}
save('checker',floor+flecks(2100,'#8e5e3a',.085,2),grad('ivory',['#f5dfb9','#eed3aa','#e5c7a0'])+grad('terra',['#d68c54','#c77543','#b96a3d']));
let glaze=rect(0,0,512,512,'#d5c6a9');
for(let y=0;y<4;y++)for(let x=-1;x<2;x++)glaze+=ceramic('url(#sage)','#e5e8b6','#69794d',x*256+(y%2)*128,y*128,256,128);
save('glaze',glaze+flecks(850,'#e7e6bd',.14,2),grad('sage',['#aab785','#87996b','#798d61']));
let wood=rect(0,0,512,512,'url(#wood)');
for(let i=0;i<95;i++){
  const x=rand()*512,curve=rand()*19-9,shade=i%3?'#5e341b':'#f0b77b';
  wood+=`<path d="M${x.toFixed(1)},0 C${(x+curve).toFixed(1)},160 ${(x-curve).toFixed(1)},340 ${x.toFixed(1)},512" fill="none" stroke="${shade}" stroke-width="${(rand()*1.8+.4).toFixed(1)}" opacity="${(rand()*.16+.08).toFixed(2)}"/>`;
}
save('wood',wood+flecks(550,'#f2c08e',.16,2),grad('wood',['#b77946','#995b32','#a9683b','#b77946']),256);
let fabric=rect(0,0,512,512,'#f5ead1');
for(let i=0;i<512;i+=8){fabric+=rect(i,0,2,512,'#a99a81','opacity=".22"')+rect(0,i,512,2,'#fffdf1','opacity=".5"');}
save('fabric',fabric+flecks(800,'#8b7a60',.1,1.5),'',256);
let steel=rect(0,0,512,512,'url(#steel)');
for(let i=0;i<250;i++){const y=rand()*512;steel+=rect(0,y,512,.45+rand()*2,i%2?'#ffffff':'#52636a',`opacity="${(rand()*.16).toFixed(2)}"`);}
save('steel',steel,grad('steel',['#c6cbcc','#e2e4df','#aab5bb','#c6cbcc']),256);
save('stone',rect(0,0,512,512,'#e7d5b9')+flecks(2800,'#a89979',.15,3)+flecks(2300,'#fff5e3',.4,2),'',256);
let board=rect(0,0,512,512,'#35424a')+flecks(1200,'#b0b4a8',.12,3);
save('sign',board,'',256);
// Baked original lettering stays readable from the management camera and close-up.
const letters=(x,y,size,word)=>`<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${size}" font-weight="bold" text-anchor="middle" fill="#d5a96e" stroke="#1c3439" stroke-width="2" paint-order="stroke" transform="translate(0 3)">${word}</text><text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${size}" font-weight="bold" text-anchor="middle" fill="#fff0cf">${word}</text>`;
const framed=(w,h)=>rect(0,0,w,h,'#35424a')+rect(4,4,w-8,h-8,'none','rx="8" stroke="#d5a46d" stroke-width="5"')+rect(12,12,w-24,h-24,'none','rx="5" stroke="#f0c98e" stroke-width="1.5" opacity=".55"');
save('wordmark',framed(1024,144)+`<g transform="translate(120 72) scale(1.34)">${pizza(0,0,9)}</g>`+letters(590,105,106,'PIZZA'),'',1024,1024,144,256);
save('menu',framed(768,256)+letters(384,98,80,'MENU')+`<g transform="translate(150 180) scale(1.25)">${pizza(0,0,-12)}</g><g transform="translate(384 180) scale(1.1)">${slice(0,0,15)}</g><g transform="translate(618 180) scale(1.18)">${pizza(0,0,20)}</g>`,'',512,768,256,256);
rmSync(tmp,{recursive:true,force:true});
