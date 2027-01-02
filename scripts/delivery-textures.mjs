// Original, compact textures for the delivery uniforms and vehicles.
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const out=new URL('../public/textures/delivery/',import.meta.url),tmp=mkdtempSync(join(tmpdir(),'pizza-delivery-'));
mkdirSync(out,{recursive:true});
function bake(name,art,size=128){
  writeFileSync(join(tmp,name+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">${art}</svg>`);
  execFileSync('inkscape',[join(tmp,name+'.svg'),'--export-filename='+join(tmp,name+'.png')],{stdio:'ignore'});
  execFileSync('convert',[join(tmp,name+'.png'),'-quality','90',new URL(name+'.webp',out).pathname]);
}
const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
let fabric=rect(0,0,128,128,'#f1f0eb');
for(let i=0;i<128;i+=4)fabric+=rect(i,0,1,128,'#d7d6cf')+rect(0,i,128,1,'#e1e0da');
bake('fabric',fabric);
let seed=41;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let rust=rect(0,0,128,128,'#bf7852');
for(let i=0;i<500;i++)rust+=circle(rand()*128,rand()*128,rand()*3+.4,['#87432e','#dc9e69','#6b4a3e','#a55d3c'][i%4]);
bake('rust',rust);
let rubber=rect(0,0,128,128,'#3b4146');
for(let i=-16;i<144;i+=16)rubber+=`<path d="M0 ${i} L64 ${i+8} L128 ${i}" fill="none" stroke="#262c32" stroke-width="4"/>`;
bake('rubber',rubber);
const logo=circle(64,64,46,'#b84a32')+circle(64,64,38,'#f3bb63')+'<path d="M46 34 L94 54 L48 94 Z" fill="#fbe49c" stroke="#d58a45" stroke-width="5" stroke-linejoin="round"/>'+circle(57,49,6,'#b94b38')+circle(72,59,7,'#b94b38')+circle(54,75,5,'#b94b38');
bake('badge',rect(0,0,128,128,'#fff0d6')+logo);
bake('carton',rect(0,0,128,128,'#ecd0a0')+rect(4,4,120,120,'#f8deb4')+rect(0,8,128,7,'#c64c38')+rect(0,113,128,7,'#c64c38')+logo);
bake('face',rect(0,0,128,128,'#ecc098')+
  '<path d="M24 39 Q39 31 51 39 M77 39 Q90 31 104 39" stroke="#674c3c" stroke-width="5" fill="none" stroke-linecap="round"/>'+
  circle(40,56,10,'#35424a')+circle(88,56,10,'#35424a')+circle(37,53,3,'#fff')+circle(85,53,3,'#fff')+
  '<path d="M48 82 Q64 99 80 82" stroke="#914f43" stroke-width="5" fill="none" stroke-linecap="round"/>'+
  '<ellipse cx="22" cy="72" rx="8" ry="4" fill="#e2a38d"/><ellipse cx="106" cy="72" rx="8" ry="4" fill="#e2a38d"/>');
rmSync(tmp,{recursive:true,force:true});
